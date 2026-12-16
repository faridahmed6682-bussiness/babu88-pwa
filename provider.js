/* BABU88 Demo — game provider adapter.
   Admin panel-এ API config বসালেই: game list load + demo launch.
   Demo only: real-money mode এই adapter-এ নেই।
   সতর্কতা: browser-এ বসানো key সবাই দেখতে পারে — শুধু demo/public key ব্যবহার করো,
   secret key অবশ্যই নিজের backend server-এ রাখতে হবে। */
(function (root) {
  "use strict";
  var KEY = "babu88ProviderConfig";
  var defaults = {
    enabled: false, name: "Custom Provider", baseUrl: "", apiLogin: "", apiKey: "",
    authMode: "bearer", gamesPath: "/games", launchPath: "/games/{gameId}/demo",
    launchMethod: "GET", currency: "BDT", language: "bn"
  };
  function loadConfig() {
    try {
      var raw = localStorage.getItem(KEY);
      if (!raw) return Object.assign({}, defaults);
      return Object.assign({}, defaults, JSON.parse(raw));
    } catch (e) { return Object.assign({}, defaults); }
  }
  function saveConfig(cfg) {
    var clean = Object.assign({}, defaults, cfg || {});
    localStorage.setItem(KEY, JSON.stringify(clean));
    return clean;
  }
  function clearConfig() { localStorage.removeItem(KEY); }
  function isSafeUrl(u) {
    try {
      var url = new URL(u);
      if (url.protocol === "https:") return true;
      return url.protocol === "http:" && ["localhost", "127.0.0.1"].indexOf(url.hostname) >= 0;
    } catch (e) { return false; }
  }
  function buildUrl(cfg, path, gameId) {
    var base = String(cfg.baseUrl || "").trim().replace(/\/+$/, "");
    var p = String(path || "").trim();
    if (!base) throw new Error("API Base URL দেওয়া হয়নি");
    if (!isSafeUrl(base)) throw new Error("Base URL অবশ্যই https:// হতে হবে");
    p = p.replace(/\{gameId\}/g, encodeURIComponent(gameId || ""))
         .replace(/\{apiKey\}/g, encodeURIComponent(cfg.apiKey || ""))
         .replace(/\{currency\}/g, encodeURIComponent(cfg.currency || "BDT"))
         .replace(/\{language\}/g, encodeURIComponent(cfg.language || "bn"));
    var url = /^https?:\/\//i.test(p) ? p : base + (p.charAt(0) === "/" ? p : "/" + p);
    if (cfg.authMode === "query" && cfg.apiKey && url.indexOf("api_key=") < 0) {
      url += (url.indexOf("?") >= 0 ? "&" : "?") + "api_key=" + encodeURIComponent(cfg.apiKey);
    }
    if (!isSafeUrl(url)) throw new Error("API URL নিরাপদ নয় (https লাগবে)");
    return url;
  }
  function headers(cfg) {
    var h = { "Accept": "application/json" };
    if (cfg.apiLogin) h["X-Api-Login"] = cfg.apiLogin;
    if (cfg.apiKey && cfg.authMode === "bearer") h["Authorization"] = "Bearer " + cfg.apiKey;
    if (cfg.apiKey && cfg.authMode === "x-api-key") h["X-Api-Key"] = cfg.apiKey;
    return h;
  }
  function fetchJson(url, opts) {
    var ctrl = ("AbortController" in window) ? new AbortController() : null;
    var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, 15000) : null;
    var o = Object.assign({}, opts || {});
    if (ctrl) o.signal = ctrl.signal;
    return fetch(url, o).then(function (r) {
      if (timer) clearTimeout(timer);
      return r.text().then(function (t) {
        var data = null;
        try { data = t ? JSON.parse(t) : null; } catch (e) { /* non-JSON */ }
        if (!r.ok) throw new Error("API error " + r.status + (data && (data.message || data.error) ? ": " + (data.message || data.error) : ""));
        if (data === null) throw new Error("API JSON response দেয়নি");
        return data;
      });
    }, function (e) {
      if (timer) clearTimeout(timer);
      if (e && e.name === "AbortError") throw new Error("API timeout (15s) — Base URL / network check করো");
      throw new Error("API connect হয়নি — Base URL, CORS বা network সমস্যা হতে পারে");
    });
  }
  function pickArray(data) {
    if (Array.isArray(data)) return data;
    if (!data || typeof data !== "object") return [];
    var keys = ["games", "data", "items", "result", "results", "list"];
    for (var i = 0; i < keys.length; i++) {
      if (Array.isArray(data[keys[i]])) return data[keys[i]];
      if (data[keys[i]] && Array.isArray(data[keys[i]].games)) return data[keys[i]].games;
    }
    return [];
  }
  function normalizeGames(data) {
    return pickArray(data).map(function (g, i) {
      g = g || {};
      return {
        id: String(g.id != null ? g.id : (g.game_id != null ? g.game_id : (g.code || g.slug || i))),
        name: String(g.name || g.title || g.game_name || ("Game " + (i + 1))),
        category: String(g.category || g.type || g.provider || "Demo"),
        provider: String(g.provider || g.studio || ""),
        image: (g.image || g.thumbnail || g.icon || g.cover || ""),
        rtp: g.rtp != null ? String(g.rtp) : "",
        demoUrl: g.demo_url || g.demoUrl || g.url || "",
        api: true
      };
    }).filter(function (g) { return g.name; });
  }
  function fetchGames(cfg) {
    return fetchJson(buildUrl(cfg, cfg.gamesPath), { method: "GET", headers: headers(cfg) })
      .then(function (data) {
        var list = normalizeGames(data);
        if (!list.length) throw new Error("API থেকে কোনো game পাওয়া যায়নি — Games path / response format check করো");
        return list;
      });
  }
  function extractLaunchUrl(data) {
    if (!data) return "";
    if (typeof data === "string") return data;
    var direct = data.url || data.launch_url || data.launchUrl || data.demo_url || data.demoUrl || data.game_url || data.link;
    if (direct) return String(direct);
    if (data.data) return extractLaunchUrl(data.data);
    if (data.result) return extractLaunchUrl(data.result);
    return "";
  }
  function launchDemo(cfg, game) {
    if (game && game.demoUrl && isSafeUrl(game.demoUrl)) return Promise.resolve(game.demoUrl);
    var url = buildUrl(cfg, cfg.launchPath, game && game.id);
    var method = (cfg.launchMethod || "GET").toUpperCase();
    var opts = { method: method, headers: headers(cfg) };
    if (method === "POST") {
      opts.headers["Content-Type"] = "application/json";
      opts.body = JSON.stringify({
        game_id: game && game.id, mode: "demo",
        currency: cfg.currency || "BDT", language: cfg.language || "bn"
      });
    }
    return fetchJson(url, opts).then(function (data) {
      var u = extractLaunchUrl(data);
      if (!u) throw new Error("API demo launch URL দেয়নি — Launch path check করো");
      if (!isSafeUrl(u)) throw new Error("Launch URL নিরাপদ নয় (https লাগবে)");
      try { if (new URL(u).origin === location.origin) throw new Error("Launch URL site-এর নিজের domain-এর হতে পারবে না"); } catch (e) { if (e.message.indexOf("নিজের") >= 0) throw e; }
      return u;
    });
  }
  function escapeHtml(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  root.BabuProvider = {
    defaults: defaults, loadConfig: loadConfig, saveConfig: saveConfig,
    clearConfig: clearConfig, isSafeUrl: isSafeUrl, buildUrl: buildUrl,
    fetchGames: fetchGames, launchDemo: launchDemo,
    normalizeGames: normalizeGames, extractLaunchUrl: extractLaunchUrl,
    escapeHtml: escapeHtml
  };
})(window);
