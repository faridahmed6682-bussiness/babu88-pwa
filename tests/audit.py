
import json,pathlib,sys
r=pathlib.Path(__file__).parent.parent
ok=[]
def chk(name,cond): ok.append((name,bool(cond)))
for f in ["index.html","styles.css","app.js","provider.js","admin.html","admin.js","admin.css","manifest.webmanifest","sw.js","icons/icon-192.png","icons/icon-512.png","render.yaml"]:
    chk(f+" exists",(r/f).exists() and (r/f).stat().st_size>0)
m=json.loads((r/"manifest.webmanifest").read_text()); chk("manifest standalone",m["display"]=="standalone"); chk("manifest icons",len(m["icons"])>=2)
html=(r/"index.html").read_text(); js=(r/"app.js").read_text()
for s in ["BABU","Hot Games","Login","Join Now","manifest.webmanifest","bottom"]: chk("html "+s,s in html)
chk("no real payment api",all(x not in (html+js).lower() for x in ["stripe","bkash api","paymentgateway","deposit("]))
chk("demo disclaimer","no real" in html.lower() or "real টাকা" in html)
chk("sw cache","caches.open" in (r/"sw.js").read_text())
chk("no redacted","<redacted>" not in html+js)
for n,v in ok: print(("PASS " if v else "FAIL ")+n)

admin=(r/"admin.html").read_text(); prov=(r/"provider.js").read_text()
chk("admin panel api form",all(x in admin for x in ["fBase","fKey","testBtn","saveBtn","Test Connection"]))
chk("provider adapter",all(x in prov for x in ["fetchGames","launchDemo","escapeHtml","isSafeUrl"]))
chk("demo only adapter","real-money" in prov.lower() or "demo only" in prov.lower())
chk("no hardcoded key","apiKey:" not in prov.replace('apiKey: ""',''))
print(f"TOTAL {sum(v for _,v in ok)}/{len(ok)} passed")
sys.exit(0 if all(v for _,v in ok) else 1)
