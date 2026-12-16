# BABU88 Demo PWA

Babu88-style design demo PWA. Demo coins only — no real-money gambling, no payment, no cash-out.

## Admin Panel / Game Provider API
Site footer → **Admin Panel** (`admin.html`):
1. Provider-এর demo **Base URL + API Login/Key** বসাও
2. **Test Connection** — game list এলে ঠিক আছে
3. **Save & Activate** — site-এ API game আসবে, click করলে demo launch হবে (iframe)

Adapter (`provider.js`) generic REST: games path `/games`, launch path `/games/{gameId}/demo`
(path admin panel-এ বদলানো যায়; `{gameId}` auto বসে)। Response-এ `games/data/items` list আর
launch-এ `url/launch_url/demo_url` থাকলেই চলবে। Auth: Bearer / X-Api-Key / ?api_key= / none.

⚠ Browser-এ বসানো key সবাই দেখতে পারে — শুধু demo/public key। Secret key-র জন্য backend server লাগবে।
API fail হলে built-in demo games auto fallback করে।

Features: hot games, categories, search, demo crash/slot/dice, demo account (local only), installable/offline PWA.

Deploy: Render Static Site (`render.yaml`) — https://babu88-pwa.onrender.com
