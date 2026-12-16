
const $=s=>document.querySelector(s);
const games=[
["Cricket Exchange","Cricket","🏏","linear-gradient(135deg,#0a7a42,#f7b500)"],["Live Casino","Casino","🃏","linear-gradient(135deg,#7b1fa2,#e91e63)"],
["Mega Slot","Slot","🎰","linear-gradient(135deg,#f7b500,#e65100)"],["Crash Rocket","Crash","🚀","linear-gradient(135deg,#1677ff,#00bcd4)"],
["Table Games","Casino","🎲","linear-gradient(135deg,#283593,#7b1fa2)"],["Fishing King","Slot","🐠","linear-gradient(135deg,#00695c,#26a69a)"],
["Sportsbook","Cricket","⚽","linear-gradient(135deg,#1565c0,#42a5f5)"],["Lottery 4D","Lottery","🎟️","linear-gradient(135deg,#c2185b,#ff9800)"],
["Fast Games","Crash","⚡","linear-gradient(135deg,#4527a0,#00acc1)"],["VIP Roulette","Casino","🎡","linear-gradient(135deg,#b71c1c,#f7b500)"]];
let cat="All",coins=parseFloat(localStorage.getItem("demoCoins"));if(!isFinite(coins)||coins<0)coins=10000;
const fmt=n=>Math.round(n).toLocaleString("en-US");
function saveCoins(){$("#coins").textContent=fmt(coins);localStorage.setItem("demoCoins",coins)}
function toast(m){const t=$("#toast");t.textContent=m;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),2600)}
const cats=["All",...new Set(games.map(g=>g[1]))];
$("#cats").innerHTML=cats.map(c=>`<button class="${c===cat?'on':''}" data-cat="${c}">${c}</button>`).join("");
$("#cats").onclick=e=>{if(!e.target.dataset.cat)return;cat=e.target.dataset.cat;document.querySelectorAll("#cats button").forEach(b=>b.classList.toggle("on",b.dataset.cat===cat));render()};
function render(){const q=$("#search").value.toLowerCase();const list=games.filter(g=>(cat==="All"||g[1]===cat)&&g[0].toLowerCase().includes(q));
$("#grid").innerHTML=list.map(g=>`<button class="card" data-game="${g[0]}"><div class="thumb" style="background:${g[3]}">${g[2]}</div><div><strong>${g[0]}</strong><br><small>${g[1]} • Demo</small></div></button>`).join("");
$("#empty").hidden=list.length>0}
$("#search").oninput=render;
$("#grid").onclick=e=>{const c=e.target.closest("[data-game]");if(c)toast(c.dataset.game+" demo — real game provider connect করা নেই")};
function openModal(mode="Join Now"){$("#authTitle").textContent=mode;$("#auth").showModal()}
window.openModal=openModal;
$("#loginBtn").onclick=()=>openModal("Login");$("#joinBtn").onclick=()=>openModal("Join Now");
$("#profileBtn").onclick=()=>{const u=localStorage.getItem("demoUser");toast(u?("Profile: "+u+" • "+fmt(coins)+" demo coins"):"আগে demo account বানাও")};
$("#authForm").addEventListener("submit",e=>{e.preventDefault();localStorage.setItem("demoUser",$("#name").value.trim());$("#auth").close();toast("Welcome "+$("#name").value.trim()+"! Demo account ready 🎉")});
$("#copyRef").onclick=async()=>{try{await navigator.clipboard.writeText(location.href+"#ref=demo500");toast("Referral link copy হয়েছে")}catch{toast("Referral: "+location.href+"#ref=demo500")}};
let timer=null,multi=1,betAmt=0,crashAt=0;
$("#startCrash").onclick=()=>{betAmt=+$("#bet").value;if(betAmt<10||betAmt>coins)return toast("Bet ঠিক করো / coin কম");
coins-=betAmt;saveCoins();multi=1;crashAt=1.2+Math.random()*4;$("#startCrash").disabled=true;$("#cashCrash").disabled=false;$("#crashMsg").textContent="Rocket উড়ছে...";
timer=setInterval(()=>{multi*=1.03;$("#multi").textContent=multi.toFixed(2)+"x";$("#barFill").style.width=Math.min(100,(multi-1)*25)+"%";
if(multi>=crashAt){clearInterval(timer);timer=null;$("#crashMsg").textContent="💥 Crash! "+betAmt+" demo coin গেল।";$("#startCrash").disabled=false;$("#cashCrash").disabled=true}},120)};
$("#cashCrash").onclick=()=>{if(!timer)return;clearInterval(timer);timer=null;const win=betAmt*multi;coins+=win;saveCoins();
$("#crashMsg").textContent="✅ "+fmt(win)+" demo coin পেলে ("+multi.toFixed(2)+"x)";$("#startCrash").disabled=false;$("#cashCrash").disabled=true};
let deferred;addEventListener("beforeinstallprompt",e=>{e.preventDefault();deferred=e;$("#installBtn").hidden=false});
$("#installBtn").onclick=async()=>{if(deferred){deferred.prompt();await deferred.userChoice;deferred=null;$("#installBtn").hidden=true}};
if("serviceWorker" in navigator)navigator.serviceWorker.register("sw.js");
saveCoins();render();

const symbols=["🍒","🍋","⭐","💎","7️⃣","🔔"];
$("#spinBtn").onclick=()=>{if(coins<50)return toast("Coin কম");coins-=50;const s=[0,0,0].map(()=>symbols[Math.floor(Math.random()*symbols.length)]);
$("#slotDemo").textContent=s.join(" ");let win=0;if(s[0]===s[1]&&s[1]===s[2])win=1000;else if(s[0]===s[1]||s[1]===s[2]||s[0]===s[2])win=120;
coins+=win;saveCoins();$("#slotMsg").textContent=win?("✅ "+win+" demo coin জিতলে!"):"আবার try করো (demo)"};
$("#diceBtn").onclick=()=>{if(coins<50)return toast("Coin কম");coins-=50;const d=1+Math.floor(Math.random()*6);
$("#slotDemo").textContent=["","⚀","⚁","⚂","⚃","⚄","⚅"][d];const win=d===6?300:d>=4?100:0;coins+=win;saveCoins();
$("#slotMsg").textContent="Dice "+d+(win?(" • ✅ "+win+" demo coin"):" • demo coin গেল")};

$("#closeAuth").onclick=()=>$("#auth").close();
$("#refillBtn").onclick=()=>{coins=10000;saveCoins();toast("Demo coin refill হয়েছে: 10,000")};
if(coins<10){coins=10000;saveCoins()}
