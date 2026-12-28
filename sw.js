/* Sparar hela webbappen i telefonen. VERSION och FILES fylls i av plugin.ts när appen byggs. */
const VERSION = '81713dd5c8a3'
const FILES = ["./","./assets/Journey-pqKrfAEM.js","./assets/Shore-vPT8Fh39.js","./assets/comfortaa-cyrillic-ext-wght-normal-Bbyo-ZHz.woff2","./assets/comfortaa-cyrillic-wght-normal-D14l-6cu.woff2","./assets/comfortaa-greek-wght-normal-C_9s1t5x.woff2","./assets/comfortaa-latin-ext-wght-normal-CYL25BRH.woff2","./assets/comfortaa-latin-wght-normal-CLB3k12Y.woff2","./assets/comfortaa-vietnamese-wght-normal-BegpjMof.woff2","./assets/commissioner-cyrillic-ext-wght-normal-BnWI7fIG.woff2","./assets/commissioner-cyrillic-wght-normal-bgdX5wL6.woff2","./assets/commissioner-greek-wght-normal-M9Lxztrh.woff2","./assets/commissioner-latin-ext-wght-normal-rva7dkhN.woff2","./assets/commissioner-latin-wght-normal-BAwLJtOy.woff2","./assets/commissioner-vietnamese-wght-normal-DEkWUU3X.woff2","./assets/el-B61farN0.js","./assets/el-BdBUDEww.js","./assets/en-CKvGp08y.js","./assets/en-DVyXEB_W.js","./assets/index-C8EEPup1.css","./assets/index-CC5nLYxV.js","./assets/lessons-CVHA7gUK.js","./assets/pictures-B-khfCA7.js","./assets/respell-CKaeC8qn.js","./assets/spellName-C2lBoh-P.js","./assets/sr-DVYM7BzL.js","./assets/sr-ZAFwn0cv.js","./assets/stories-mFK1Lgci.js","./assets/sv-BbNe38me.js","./assets/sv-DX4ouk5n.js","./assets/things-DorZjtGU.js","./assets/useIsle-CpKVbXgW.js","./assets/web-C3uEXFIf.js","./assets/web-C65tP_Re.js","./assets/web-CkdsYO5A.js","./assets/web-CmTxhy80.js","./assets/web-Kd-6rpb5.js","./assets/web-U_AimPah.js","./icon-180.png","./icon-192.png","./icon-512.png","./icon.svg","./manifest.webmanifest"]
const PREFIX = 'beba-'
const OWN = PREFIX + 'v2-'
const NAME = OWN + VERSION
/** Versioner från före v2 kan inte be om bytet själva. */
const older = () => caches.keys().then((all) => all.some((k) => k.startsWith(PREFIX) && !k.startsWith(OWN)))

// Går en enda fil inte att hämta behålls den gamla versionen, hel.
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(NAME).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' }))))
    .then(older).then((stuck) => stuck && self.skipWaiting()))
})

// En ny version tar över när appen säger till, så att den aldrig byts mitt i en övning.
self.addEventListener('message', (e) => { if (e.data === 'take-over') self.skipWaiting() })

self.addEventListener('activate', (e) => {
  e.waitUntil(older().then(async (stuck) => {
    const all = await caches.keys()
    await Promise.all(all.filter((k) => k.startsWith(PREFIX) && k !== NAME).map((k) => caches.delete(k)))
    await self.clients.claim()
    // Väntar inte på sidorna: de kan inte laddas förrän det här är klart.
    if (stuck) for (const c of await self.clients.matchAll({ type: 'window' })) c.navigate(c.url).catch(() => undefined)
  }))
})

self.addEventListener('fetch', (e) => {
  const { method, mode, url } = e.request
  if (method !== 'GET' || !url.startsWith(self.registration.scope)) return
  e.respondWith(caches.open(NAME)
    .then((c) => c.match(mode === 'navigate' ? './' : e.request, { ignoreSearch: true, ignoreVary: true }))
    .then((found) => found ?? fetch(e.request)))
})
