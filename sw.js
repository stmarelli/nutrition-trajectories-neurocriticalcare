/* Service worker di Nutrition Trajectories in NeuroCriticalCare: tiene una copia dei file dell'app per usarla offline.
   Con la rete disponibile scarica sempre la versione più recente; senza rete usa la copia salvata.
   Non tocca i dati dei pazienti (stanno in localStorage, non qui). */
const CACHE = 'nutrition-trajectories-v1.0';
const FILES = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './apple-touch-icon.png', './assets/styles.css', './assets/traj.js', './assets/pages.js', './assets/nutrizione.js', './assets/gi.js', './assets/lesioni.js', './assets/muscolo.js', './assets/approccio.js', './assets/ingresso.js', './assets/monitoraggio.js', './assets/calorimetria.js', './assets/esami.js', './assets/eco.html', './assets/fogli/calorimetria_qnrg.html', './assets/fogli/calorimetria_qnrg.pdf', './assets/regole.js', './assets/m3.js', './fonts/inter-latin-wght-normal.woff2', './fonts/BricolageGrotesque-var.woff2'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// Prima la rete (aggiorna la copia), se non c'è rete la copia salvata
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    fetch(e.request)
      .then(r => { const copia = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copia)); return r; })
      .catch(() => caches.match(e.request))
  );
});
