const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const games=[
["Cricket Exchange","Cricket","🏏","linear-gradient(135deg,#0a7a42,#f7b500)","HOT","98.2%","12,480"],
["Live Casino","Casino","🃏","linear-gradient(135deg,#7b1fa2,#e91e63)","HOT","97.5%","8,214"],
["Mega Slot","Slot","🎰","linear-gradient(135deg,#f7b500,#e65100)","HOT","96.8%","15,902"],
["Crash Rocket","Crash","🚀","linear-gradient(135deg,#1677ff,#00bcd4)","NEW","97.0%","6,731"],
["Aviator Demo","Crash","✈️","linear-gradient(135deg,#b71c1c,#f7b500)","HOT","97.0%","19,340"],
["Fortune Tiger","Slot","🐯","linear-gradient(135deg,#e65100,#ffd34d)","NEW","96.5%","11,208"],
["Table Games","Casino","🎲","linear-gradient(135deg,#283593,#7b1fa2)","","97.3%","3,455"],
["Fishing King","Slot","🐠","linear-gradient(135deg,#00695c,#26a69a)","","96.1%","4,876"],
["Sportsbook","Cricket","⚽","linear-gradient(135deg,#1565c0,#42a5f5)","","95.8%","9,664"],
["Lottery 4D","Lottery","🎟️","linear-gradient(135deg,#c2185b,#ff9800)","FREE","","22,110"],
["Fast Games","Crash","⚡","linear-gradient(135deg,#4527a0,#00acc1)","NEW","96.9%","5,392"],
["VIP Roulette","Casino","🎡","linear-gradient(135deg,#311b92,#b71c1c)","VIP","97.3%","2,918"]];
let builtinGames=games.map(g=>({id:g[0],name:g[0],category:g[1],icon:g[2],bg:g[3],badge:g[4],rtp:g[5],players:g[6],api:false}));
let gameList=builtinGames;
let cat="All",coins=parseFloat(localStorage.getItem("demoCoins"));if(!isFinite(coins)||coins<0)coins=10000;
const fmt=n=>Math.round(n).toLocaleString("en-US");
function saveCoins(){$("#coins").textContent=fmt(coins);localStorage.setItem("demoCoins",coins)}
let toastT;function toast(m){const t=$("#toast");t.textContent=m;t.classList.add("show");clearTimeout(toastT);toastT=setTimeout(()=>t.classList.remove("show"),2800)}
/* ticker */
const wins=[["Rahim***","12,500"],["Sakib***","8,200"],["Tanvir***","25,000"],["Arif***","5,750"],["Mehedi***","18,400"],["Rasel***","9,900"]];
$("#ticker").innerHTML=[...wins,...wins].map(w=>`<span>🎉 ${w[0]} won <b>${w[1]} demo coins</b></span>`).join("");
/* live matches (demo odds) */
const matches=[["Bangladesh Premier League","Dhaka Capitals","Rangpur Riders","142/4 (16.2 ov)","1.85","1.95"],
["International T20","Bangladesh","Sri Lanka","98/2 (11.0 ov)","1.72","2.10"],
["IPL Demo","Mumbai","Chennai","Starts 7:30 PM","1.90","1.90"]];
$("#matches").innerHTML=matches.map(m=>`<article class="match"><div class="matchTop"><span>${m[0]}</span><b>● LIVE</b></div>
<div class="teams"><span>${m[1]}</span><span class="vs">VS</span><span>${m[2]}</span></div><div class="score">${m[3]} • Demo odds</div>
<div class="odds"><button data-odds="${m[1]} ${m[4]}">${m[1].split(" ")[0]}<b>${m[4]}</b></button><button data-odds="${m[2]} ${m[5]}">${m[2].split(" ")[0]}<b>${m[5]}</b></button></div></article>`).join("");
$("#matches").onclick=e=>{const b=e.target.closest("[data-odds]");if(b)toast("Demo pick: "+b.dataset.odds+" — real bet নয়")};
/* hero carousel */
let slide=0;const nSlides=$$(".slide").length;
$("#dots").innerHTML=Array.from({length:nSlides},(_,i)=>`<button aria-label="Slide ${i+1}" data-i="${i}"></button>`).join("");
function goSlide(i){slide=(i+nSlides)%nSlides;$("#slides").style.transform=`translateX(-${slide*100}%)`;$$("#dots button").forEach((d,j)=>d.classList.toggle("on",j===slide))}
$("#dots").onclick=e=>{if(e.target.dataset.i!==undefined)goSlide(+e.target.dataset.i)};
setInterval(()=>{if(!document.hidden)goSlide(slide+1)},4500);goSlide(0);
/* games */
function renderCats(){const cats=["All",...new Set(gameList.map(g=>g.category))];
if(!cats.includes(cat))cat="All";
$("#cats").innerHTML=cats.map(c=>`<button class="${c===cat?'on':''}" data-cat="${BabuProvider.escapeHtml(c)}">${BabuProvider.escapeHtml(c)}</button>`).join("")}
renderCats();
$("#cats").onclick=e=>{if(!e.target.dataset.cat)return;cat=e.target.dataset.cat;$$("#cats button").forEach(b=>b.classList.toggle("on",b.dataset.cat===cat));render()};
function badgeCls(b){return b==="NEW"?"badge new":b==="VIP"||b==="FREE"?"badge vipB":"badge"}
function render(){const q=$("#search").value.toLowerCase();const esc=BabuProvider.escapeHtml;
const list=gameList.filter(g=>(cat==="All"||g.category===cat)&&g.name.toLowerCase().includes(q));
$("#grid").innerHTML=list.map(g=>{const i=gameList.indexOf(g);
const thumb=g.image&&BabuProvider.isSafeUrl(g.image)?`<img src="${esc(g.image)}" alt="" loading="lazy">`:esc(g.icon||"🎰");
return `<button class="card" data-game-idx="${i}">${g.badge?`<span class="${badgeCls(g.badge)}">${esc(g.badge)}</span>`:""}<div class="thumb" style="background:${esc(g.bg||"linear-gradient(135deg,#123a6e,#f7b500)")}">${thumb}</div><div class="cardBody"><strong>${esc(g.name)}</strong><br><small>${esc(g.category)}${g.provider?" • "+esc(g.provider):""} • Demo</small><div class="cardMeta"><span>${g.rtp?"RTP "+esc(g.rtp):"FREE DEMO"}</span><span>${g.players?"👥 "+esc(g.players):"▶ Play Demo"}</span></div></div></button>`}).join("");
$("#empty").hidden=list.length>0}
$("#search").oninput=render;
$("#grid").onclick=async e=>{const c=e.target.closest("[data-game-idx]");if(!c)return;
const g=gameList[+c.dataset.gameIdx];if(!g)return;
if(!g.api){const target=g.category==="Crash"?"#crash":g.category==="Slot"?"#slotSection":g.category==="Cricket"?"#live":"#slotSection";
document.querySelector(target).scrollIntoView({behavior:"smooth"});
toast(g.name+" — নিচে demo খেলো। Admin Panel-এ API বসালে provider game launch হবে");return}
const cfg=BabuProvider.loadConfig();openGame(g.name);const token=++launchToken;
try{const url=await BabuProvider.launchDemo(cfg,g);
if(token!==launchToken||!$("#gameModal").open)return;
$("#gameFrame").src=url;$("#gameLoading").textContent="🎮 "+g.name+" — demo mode (real টাকা নয়)"}
catch(err){$("#gameLoading").textContent="❌ "+err.message;toast("❌ "+err.message)}};
let launchToken=0;
function openGame(title){$("#gameTitle").textContent=title;$("#gameFrame").removeAttribute("src");
$("#gameLoading").textContent="🎮 Demo game load হচ্ছে...";const d=$("#gameModal");if(!d.open)d.showModal()}
$("#closeGame").onclick=()=>$("#gameModal").close();
$("#gameModal").addEventListener("close",()=>{launchToken++;$("#gameFrame").removeAttribute("src")});
/* provider API: admin panel-এ config থাকলে game list API থেকে আসবে */
async function loadProvider(){const cfg=BabuProvider.loadConfig();const chip=$("#providerChip");
if(!cfg.enabled||!cfg.baseUrl){chip.textContent="Built-in demo";return}
chip.textContent="🔌 "+(cfg.name||"Provider")+" loading...";
try{gameList=await BabuProvider.fetchGames(cfg);renderCats();render();
chip.textContent="✅ API: "+(cfg.name||"Provider")+" • "+gameList.length+" games"}
catch(err){gameList=builtinGames;renderCats();render();
chip.textContent="⚠ API fail — built-in demo";toast("⚠ Provider API: "+err.message)}}
/* auth / profile */
function openModal(mode="Join Now"){$("#authTitle").textContent=mode;$("#authSubmit").textContent=mode==="Login"?"Login (Demo)":"Create Demo Account";$("#auth").showModal()}
window.openModal=openModal;
$("#loginBtn").onclick=()=>openModal("Login");$("#joinBtn").onclick=()=>openModal("Join Now");
$("#closeAuth").onclick=()=>$("#auth").close();
$("#authForm").addEventListener("submit",e=>{e.preventDefault();const name=$("#name").value.trim();localStorage.setItem("demoUser",name);$("#auth").close();toast("Welcome "+name+"! Demo account ready 🎉 10,000 demo coins")});
$("#profileBtn").onclick=()=>{const u=localStorage.getItem("demoUser");
if(u)showInfo("👤 "+u,"Balance: "+fmt(coins)+" demo coins • VIP Level 1 • Demo account (শুধু এই phone-এ)",true);
else openModal("Join Now")};
$("#menuBtn").onclick=()=>{const m=$("#mainMenu");m.classList.toggle("open");
$("#menuBtn").setAttribute("aria-expanded",m.classList.contains("open"))};
$("#mainMenu").addEventListener("click",e=>{if(e.target.closest("a"))$("#mainMenu").classList.remove("open")});
document.addEventListener("click",e=>{const m=$("#mainMenu");
if(m.classList.contains("open")&&!e.target.closest("#mainMenu")&&!e.target.closest("#menuBtn"))m.classList.remove("open")});
document.addEventListener("keydown",e=>{if(e.key==="Escape")$("#mainMenu").classList.remove("open")});
/* category links (menu + tiles) filter করে games-এ নিয়ে যায় */
$$("[data-cat-link]").forEach(l=>l.addEventListener("click",()=>{
const want=l.dataset.catLink;cat=gameList.some(g=>g.category===want)?want:"All";
renderCats();render();toast("🎰 "+want+" games (demo)")}));
/* info dialog (footer support + profile) */
function showInfo(title,body,logout=false){$("#infoTitle").textContent=title;$("#infoBody").textContent=body;
$("#logoutBtn").hidden=!logout;const d=$("#infoModal");if(!d.open)d.showModal()}
$("#closeInfo").onclick=()=>$("#infoModal").close();
$("#infoOk").onclick=()=>$("#infoModal").close();
$("#logoutBtn").onclick=()=>{localStorage.removeItem("demoUser");$("#infoModal").close();toast("Logout হয়েছে (demo)")};
$$("[data-info]").forEach(l=>l.addEventListener("click",e=>{e.preventDefault();showInfo(l.textContent.trim(),l.dataset.info)}));
$("#copyRef").onclick=async()=>{try{await navigator.clipboard.writeText(location.href.split("#")[0]+"#ref=demo500");toast("Referral link copy হয়েছে 🎉")}catch{toast("Referral: "+location.href.split("#")[0]+"#ref=demo500")}};
$("#vipBtn").onclick=()=>{const today=new Date().toDateString();
if(localStorage.getItem("vipClaim")===today)return toast("👑 আজকের VIP demo reward নেওয়া হয়েছে, কাল আবার");
localStorage.setItem("vipClaim",today);coins+=500;saveCoins();toast("👑 VIP daily reward: +500 demo coins")};
$("#passBtn").onclick=()=>{const today=new Date().toDateString();
if(localStorage.getItem("passDate")!==today){localStorage.setItem("passDate",today);localStorage.setItem("passTask","0")}
let n=+localStorage.getItem("passTask")||0;
if(n>=5)return toast("🎟️ Betting Pass: আজকের সব demo task complete ✅");
n++;localStorage.setItem("passTask",n);coins+=100;saveCoins();
toast("🎟️ Task "+n+"/5 complete: +100 demo coins")};
$("#lottoBtn").onclick=()=>{const num=String(Math.floor(1000+Math.random()*9000));
localStorage.setItem("lottoEntry",num);toast("🎫 Daily 4D demo entry: তোমার number "+num+" (free)")};
/* lottery countdown to 19:30 */
function lottoTick(){const now=new Date(),t=new Date(now);t.setHours(19,30,0,0);if(t<=now)t.setDate(t.getDate()+1);
const s=Math.floor((t-now)/1000),p=n=>String(n).padStart(2,"0");
$("#lottoTimer").textContent=p(Math.floor(s/3600))+":"+p(Math.floor(s%3600/60))+":"+p(s%60)}
lottoTick();setInterval(lottoTick,1000);
/* crash */
let timer=null,multi=1,betAmt=0,crashAt=0;
$$(".quick button").forEach(b=>b.onclick=()=>$("#bet").value=b.dataset.bet);
$("#startCrash").onclick=()=>{betAmt=+$("#bet").value;if(!isFinite(betAmt)||betAmt<10||betAmt>coins)return toast("Bet ঠিক করো / demo coin কম — refill নাও");
coins-=betAmt;saveCoins();multi=1;crashAt=1.2+Math.random()*4;$("#startCrash").disabled=true;$("#cashCrash").disabled=false;$("#crashMsg").textContent="🚀 Rocket উড়ছে... সময়মতো cash out করো!";
timer=setInterval(()=>{multi*=1.03;$("#multi").textContent=multi.toFixed(2)+"x";$("#barFill").style.width=Math.min(100,(multi-1)*25)+"%";
$("#rocket").style.transform=`translate(${Math.min(120,(multi-1)*45)}px,${-Math.min(36,(multi-1)*14)}px) rotate(12deg)`;
if(multi>=crashAt){clearInterval(timer);timer=null;$("#multi").textContent="💥 "+multi.toFixed(2)+"x";$("#crashMsg").textContent="💥 Crash! "+fmt(betAmt)+" demo coin গেল।";$("#startCrash").disabled=false;$("#cashCrash").disabled=true}},120)};
$("#cashCrash").onclick=()=>{if(!timer)return;clearInterval(timer);timer=null;const win=betAmt*multi;coins+=win;saveCoins();
$("#crashMsg").textContent="✅ "+fmt(win)+" demo coin পেলে ("+multi.toFixed(2)+"x)";$("#startCrash").disabled=false;$("#cashCrash").disabled=true};
/* slot & dice */
const symbols=["🍒","🍋","⭐","💎","7️⃣","🔔"];
let spinning=false;$("#spinBtn").onclick=()=>{if(spinning)return;if(coins<50)return toast("Demo coin কম — refill নাও");coins-=50;spinning=true;let n=0;
const iv=setInterval(()=>{$("#slotDemo").textContent=[0,0,0].map(()=>symbols[Math.floor(Math.random()*symbols.length)]).join(" ");if(++n>7){clearInterval(iv);spinning=false;
const s=$("#slotDemo").textContent.split(" ");let win=0;if(s[0]===s[1]&&s[1]===s[2])win=1000;else if(s[0]===s[1]||s[1]===s[2]||s[0]===s[2])win=120;
coins+=win;saveCoins();$("#slotMsg").textContent=win?("✅ "+win+" demo coin জিতলে!"):"আবার try করো (demo)"}},80);saveCoins()};
$("#diceBtn").onclick=()=>{if(coins<50)return toast("Demo coin কম — refill নাও");coins-=50;const d=1+Math.floor(Math.random()*6);
$("#slotDemo").textContent=["","⚀","⚁","⚂","⚃","⚄","⚅"][d];const win=d===6?300:d>=4?100:0;coins+=win;saveCoins();
$("#slotMsg").textContent="Dice "+d+(win?(" • ✅ "+win+" demo coin"):" • demo coin গেল")};
/* refill / install / sw */
function refill(){if(coins>=10000)return toast("🪙 Balance already "+fmt(coins)+" demo coins");coins=10000;saveCoins();toast("🪙 Demo coin refill হয়েছে: 10,000")}
$("#refillBtn").onclick=refill;$("#plusCoin").onclick=refill;
let deferred;addEventListener("beforeinstallprompt",e=>{e.preventDefault();deferred=e;$("#installBtn").hidden=false});
$("#installBtn").onclick=async()=>{if(deferred){deferred.prompt();await deferred.userChoice;deferred=null}
else toast("📲 Install: browser menu (⋮) → Add to Home screen / Install app")};
if("serviceWorker" in navigator)navigator.serviceWorker.register("sw.js");
if(coins<10)coins=10000;
saveCoins();render();loadProvider();

$$(".bottom a").forEach(l=>l.addEventListener("click",()=>{
$$(".bottom a").forEach(x=>x.classList.remove("on"));l.classList.add("on")}));
