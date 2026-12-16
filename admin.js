const $=s=>document.querySelector(s);
const P=window.BabuProvider, esc=P.escapeHtml;
let toastT;function toast(m){const t=$("#toast");t.textContent=m;t.classList.add("show");clearTimeout(toastT);toastT=setTimeout(()=>t.classList.remove("show"),2800)}
function msg(m,ok){const el=$("#adminMsg");el.textContent=m;el.className=ok?"ok":"err"}
function readForm(){return{enabled:true,name:$("#fName").value.trim()||"Custom Provider",baseUrl:$("#fBase").value.trim(),
apiLogin:$("#fLogin").value.trim(),apiKey:$("#fKey").value.trim(),authMode:$("#fAuth").value,
gamesPath:$("#fGames").value.trim()||"/games",launchPath:$("#fLaunch").value.trim()||"/games/{gameId}/demo",
launchMethod:$("#fMethod").value,currency:$("#fCurrency").value.trim()||"BDT",language:$("#fLang").value.trim()||"bn"}}
function fillForm(c){$("#fName").value=c.name||"";$("#fBase").value=c.baseUrl||"";$("#fLogin").value=c.apiLogin||"";
$("#fKey").value=c.apiKey||"";$("#fAuth").value=c.authMode||"bearer";$("#fGames").value=c.gamesPath||"/games";
$("#fLaunch").value=c.launchPath||"/games/{gameId}/demo";$("#fMethod").value=c.launchMethod||"GET";
$("#fCurrency").value=c.currency||"BDT";$("#fLang").value=c.language||"bn";status(c)}
function status(c){const pill=$("#statusPill");
if(c&&c.enabled&&c.baseUrl){pill.textContent="● API Active: "+(c.name||"Provider");pill.classList.remove("off")}
else{pill.textContent="● Built-in demo";pill.classList.add("off")}}
function preview(list){$("#preview").innerHTML="<b>✅ "+list.length+"টা game পাওয়া গেছে (প্রথম 10টা):</b>"+
list.slice(0,10).map(g=>'<div class="pvRow">'+(g.image&&P.isSafeUrl(g.image)?'<img src="'+esc(g.image)+'" alt="">':"🎰")+
"<div><b>"+esc(g.name)+"</b><br><small>"+esc(g.category)+(g.provider?" • "+esc(g.provider):"")+" • ID: "+esc(g.id)+"</small></div></div>").join("")}
async function test(cfg){msg("🔌 API connect হচ্ছে...",true);$("#preview").innerHTML="";
$("#testBtn").disabled=true;$("#saveBtn").disabled=true;
try{const list=await P.fetchGames(cfg);preview(list);msg("✅ Connection OK — "+list.length+"টা game এসেছে। এখন Save & Activate চাপো।",true);return list}
catch(e){msg("❌ "+e.message,false);return null}
finally{$("#testBtn").disabled=false;$("#saveBtn").disabled=false}}
$("#testBtn").onclick=()=>test(readForm());
$("#saveBtn").onclick=async()=>{const cfg=readForm();
if(!cfg.baseUrl)return msg("❌ আগে API Base URL বসাও",false);
if(!P.isSafeUrl(cfg.baseUrl))return msg("❌ Base URL অবশ্যই https:// হতে হবে",false);
const list=await test(cfg);if(!list)return;
msg("🎮 Demo launch test হচ্ছে...",true);
try{await P.launchDemo(cfg,list[0])}
catch(e){return msg("❌ Games এসেছে কিন্তু demo launch fail: "+e.message+" — Launch path ঠিক করো",false)}
P.saveConfig(cfg);status(cfg);if(window.BabuFirebase)BabuFirebase.saveProviderConfig(cfg).then(ok=>{if(ok)toast("☁️ Firebase-এ sync হয়েছে")}).catch(()=>toast("⚠ Local save হয়েছে, Firebase sync হয়নি"));msg("✅ Save হয়েছে! Site খুললেই API game গুলো আসবে, click করলে demo launch হবে।",true);toast("✅ Provider API active")};
$("#disableBtn").onclick=()=>{const c=P.loadConfig();c.enabled=false;P.saveConfig(c);status(c);if(window.BabuFirebase)BabuFirebase.saveProviderConfig(c).catch(()=>{});
msg("Built-in demo চালু হলো। API config save আছে, আবার Activate করলেই চলবে।",true)};
$("#clearBtn").onclick=async()=>{if(!confirm("API config পুরো মুছে ফেলবে?"))return;if(window.BabuFirebase)await BabuFirebase.deleteProviderConfig().catch(()=>{});P.clearConfig();fillForm(P.defaults);
$("#preview").innerHTML="";msg("Config মুছে গেছে। Built-in demo চলবে।",true)};
$("#showKey").onclick=()=>{const i=$("#fKey");i.type=i.type==="password"?"text":"password"};
$("#preset").onchange=e=>{const v=e.target.value;
if(v==="aggregator"){$("#fName").value="Aggregator Provider";$("#fGames").value="/api/games";$("#fLaunch").value="/api/games/{gameId}/demo";$("#fMethod").value="GET";
msg("Aggregator template বসানো হয়েছে — provider-এর doc অনুযায়ী path মিলিয়ে Test করো।",true)}
else if(v==="builtin"){$("#disableBtn").click()}
else{$("#fGames").value="/games";$("#fLaunch").value="/games/{gameId}/demo"}};
$("#exportBtn").onclick=()=>{const blob=new Blob([JSON.stringify(P.loadConfig(),null,2)],{type:"application/json"});
const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="babu88-provider-config.json";a.click();
setTimeout(()=>URL.revokeObjectURL(a.href),2000);toast("⬇ Config export হয়েছে (key আছে — share করো না)")};
$("#importFile").onchange=async e=>{const f=e.target.files[0];if(!f)return;
try{const cfg=Object.assign({},P.defaults,JSON.parse(await f.text()));
if(cfg.baseUrl&&!P.isSafeUrl(cfg.baseUrl))throw new Error("Base URL https নয়");
fillForm(cfg);msg("✅ Import হয়েছে — Test করে Save & Activate চাপো।",true)}
catch(err){msg("❌ Import হয়নি: "+err.message,false)}e.target.value=""};
/* optional local PIN */
const PIN_KEY="babu88AdminPinHash";
async function hashPin(pin){const buf=await crypto.subtle.digest("SHA-256",new TextEncoder().encode("babu88:"+pin));
return[...new Uint8Array(buf)].map(b=>b.toString(16).padStart(2,"0")).join("")}
$("#setPinBtn").onclick=async()=>{const pin=$("#newPin").value.trim();
if(!/^[0-9]{4,8}$/.test(pin))return toast("PIN 4-8 সংখ্যার হতে হবে");
localStorage.setItem(PIN_KEY,await hashPin(pin));$("#newPin").value="";toast("🔒 Admin PIN set হয়েছে")};
$("#removePinBtn").onclick=()=>{localStorage.removeItem(PIN_KEY);toast("Admin PIN সরানো হয়েছে")};
$("#unlockBtn").onclick=async()=>{const pin=$("#unlockPin").value.trim();
const fb=window.BabuFirebase&&BabuFirebase.state;if(fb&&fb.configured&&!fb.isAdmin)return toast("⛔ আগে admin Google login করো");if(await hashPin(pin)===localStorage.getItem(PIN_KEY)){$("#lockCard").hidden=true;$("#panel").hidden=false;fillForm(P.loadConfig());
sessionStorage.setItem("babu88AdminUnlocked","1");toast("🔓 Panel খুলেছে")}
else toast("❌ PIN ভুল")};
$("#resetPinBtn").onclick=async()=>{if(!confirm("PIN + API config reset হবে। ঠিক আছে?"))return;if(window.BabuFirebase)await BabuFirebase.deleteProviderConfig().catch(()=>{});
localStorage.removeItem(PIN_KEY);P.clearConfig();location.reload()};
const _fc=window.BABU88_FIREBASE_CONFIG;const FB_CONFIGURED=!!(_fc&&_fc.apiKey&&_fc.projectId&&_fc.authDomain);if(_fc&&!FB_CONFIGURED){$("#panel").hidden=true;$("#lockCard").hidden=true;document.addEventListener("DOMContentLoaded",()=>{});setTimeout(()=>{$("#firebaseStatus").textContent="⛔ Firebase config অসম্পূর্ণ — নিরাপত্তার জন্য panel বন্ধ।"},0)}
if(!FB_CONFIGURED){
 if(localStorage.getItem(PIN_KEY)&&sessionStorage.getItem("babu88AdminUnlocked")!=="1"){
  $("#lockCard").hidden=false;$("#panel").hidden=true;}
 else{$("#panel").hidden=false;fillForm(P.loadConfig());}
}

$("#unlockPin").addEventListener("keydown",e=>{if(e.key==="Enter")$("#unlockBtn").click()});
$("#newPin").addEventListener("keydown",e=>{if(e.key==="Enter")$("#setPinBtn").click()});

/* Firebase admin gate */
(function(){
 const st=$("#firebaseStatus"),inB=$("#googleSignInBtn"),outB=$("#googleSignOutBtn"),loadB=$("#cloudLoadBtn");
 function render(s){
  if(!s.configured){if(!localStorage.getItem(PIN_KEY)||sessionStorage.getItem("babu88AdminUnlocked")==="1"){$("#panel").hidden=false;fillForm(P.loadConfig())}st.textContent="⚠ Firebase connected নয় — firebase-config.js-এ console থেকে web config বসালে Google admin login চালু হবে। এখন local mode।";return}
  if(!s.user){fillForm(P.defaults);sessionStorage.removeItem("babu88AdminUnlocked");st.textContent="🔒 Firebase connected। শুধু main admin Google login করলেই panel খুলবে।";inB.hidden=false;outB.hidden=true;loadB.hidden=true;$("#panel").hidden=true;$("#lockCard").hidden=true;return}
  outB.hidden=false;inB.hidden=true;
  if(s.isAdmin){st.textContent="✅ Admin login: "+s.user.email+" — provider config Firebase-এ sync হবে।";loadB.hidden=!!(localStorage.getItem(PIN_KEY)&&sessionStorage.getItem("babu88AdminUnlocked")!=="1");
   if(localStorage.getItem(PIN_KEY)&&sessionStorage.getItem("babu88AdminUnlocked")!=="1"){$("#lockCard").hidden=false;$("#panel").hidden=true}
   else{$("#lockCard").hidden=true;$("#panel").hidden=false;fillForm(P.loadConfig())}}
  else{st.textContent="⛔ এই account admin নয়: "+s.user.email+" — panel বন্ধ থাকবে।";loadB.hidden=true;$("#panel").hidden=true;$("#lockCard").hidden=true;fillForm(P.defaults);sessionStorage.removeItem("babu88AdminUnlocked")}
 }
 window.onBabuFirebaseAuth=render;
 inB.onclick=()=>BabuFirebase.signIn().catch(e=>toast("❌ Login হয়নি: "+e.message));
 outB.onclick=()=>BabuFirebase.signOut();
 loadB.onclick=async()=>{try{const c=await BabuFirebase.loadProviderConfig();
  if(c){const cfg=Object.assign({},P.defaults,c);if(cfg.baseUrl&&!P.isSafeUrl(cfg.baseUrl))throw new Error("Cloud config-এর Base URL https নয়");P.saveConfig(cfg);fillForm(cfg);toast("☁️ Cloud config এসেছে")}
  else toast("Cloud-এ কোনো config নেই — Save & Activate করলেই উঠবে")}
  catch(e){toast("❌ Cloud load হয়নি: "+e.message)}};
 BabuFirebase.init().then(render).catch(e=>{$("#panel").hidden=true;$("#lockCard").hidden=true;fillForm(P.defaults);st.textContent="❌ Firebase error: "+e.message+" — নিরাপত্তার জন্য panel বন্ধ। Network check করে reload করো।"});
})();
