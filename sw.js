/* Das Geheimland – Service Worker (Offline-Cache), wie in "Reise nach Japan".
   Zwei Caches:
   - CACHE (Code, klein): Version zaehlt tools/commit.ps1 bei jeder Aenderung am Spiel hoch. Bei einer
     neuen Version wird der Code frisch geholt – am HTTP-Cache des Browsers vorbei (GitHub Pages
     schickt max-age=600, sonst kaeme bis zu 10 min lang die alte Datei in den neuen Cache).
   - MODELLE (gross, *_glb.js / *_snd.js): eigene Version, zaehlt nur hoch, wenn sich ein Modell
     aendert. So muss nicht bei jedem Update alles neu geladen werden. */
const CACHE   = 'das-geheimland-v80';
const MODELLE = 'das-geheimland-modelle-v18';

/* Kern-Dateien: sofort bei der Installation cachen. */
const CORE = [
  './',
  './index.html',
  './manifest.json',
  './story.js',
  './kulisse.js',
  './pwa.js',
  './objekte.js',
  './sternbilder.js',
  './texturen.js',
  './insel.js',
  './steg.js',
  './huette_innen.js',
  './ausruestung.js',
  './joshi_kopf.js',
  './segeln.js',
  './wasserspuren.js',
  './globus.js',
  './notizbuch.js',
  './waldinsel.js',
  './hoehle.js',
  './hoehle_innen.js',
  './fallschirm.js',
  './wueste.js',
  './observatorium_innen.js',
  './teleskop.js',
  './mond.js',
  './mondbasis_innen.js',
  './mikroskop.js',
  './engine/engine.js',
  './engine/three.min.js',
  './engine/GLTFLoader.js',
  './engine/sounds.js',
  './engine/ambient.js',
  './icon-192.png',
  './icon-512.png',
  './icon-maskable-512.png'
];
const istModell = (url) => /_(glb|snd)\.js$/.test(new URL(url).pathname);   // Modelle + grosse Sounds

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE)
      // cache:'reload' = am HTTP-Cache vorbei, wirklich die neue Datei vom Server
      .then((c) => c.addAll(CORE.map((u) => new Request(u, { cache: 'reload' }))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      // nur die eigenen Caches: die anderen Spiele (Flugspiel, Reise nach Japan) liegen unter derselben Adresse
      // (workflow42.github.io) und teilen sich den Speicher – deren Caches bleiben unangetastet
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('das-geheimland-') && k !== CACHE && k !== MODELLE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

/* Cache-first mit Nachfuellen (Modelle in ihren eigenen Cache). */
self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const ziel = istModell(req.url) ? MODELLE : CACHE;
  event.respondWith(
    caches.open(ziel).then((c) => c.match(req, { ignoreSearch: true })).then((cached) => {
      if (cached) return cached;
      return fetch(req).then((res) => {
        if (res && res.ok && res.type === 'basic') {
          const copy = res.clone();
          caches.open(ziel).then((c) => c.put(req, copy));
        }
        return res;
      }).catch(() => cached);
    })
  );
});
