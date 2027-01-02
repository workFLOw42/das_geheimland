/* Das Geheimland – Service Worker (Offline-Cache), gebaut wie im Flugspiel.
   CACHE zaehlt tools/commit.ps1 bei jeder Aenderung am Spiel hoch: eine neue sw.js ist fuer den Browser das Signal "Update".
   Jede Datei des Spiels liegt in DATEI_CACHE unter ihrem git-Blob-Hash (DATEIEN, beim Commit aus dem Index geschrieben:
   tools/ladeliste.ps1). Eine neue Version laedt nur, was sich geaendert hat; alles andere kommt aus dem Cache. Beim Herunterladen
   meldet der Worker der Seite die Bytes (Ladebalken), und gespeichert wird nur, was den erwarteten Hash hat (liefert das CDN kurz
   nach dem Push noch die alte Datei, wird sie nicht gemerkt).
   Das Flugspiel und die anderen Spiele liegen unter derselben Adresse (workflow42.github.io) und teilen sich den Speicher:
   aufgeraeumt werden nur Caches mit dem eigenen Praefix. */
const CACHE = 'das-geheimland-v81';
const DATEI_CACHE = 'das-geheimland-dateien';
const PRAEFIX = 'das-geheimland-';

// <DATEIEN>
const DATEIEN = {
  "adler1_snd.js": ["86c7f28a76c612f5339ff84edab9cd2a8809f89d", 0],
  "adler2_snd.js": ["a0f4d6bfbfc0a328b16b0cfe22f68fb5a1cdebc9", 76951],
  "alien_glb.js": ["d698e3262574e830e56d7552425e8f8798043828", 5299851],
  "ausruestung.js": ["b729e3bd5536bb2a3f20d4bdd1e1c315e5511858", 68575],
  "computer_glb.js": ["bf6167c36604dc5f15ef5e510df7e64483a58832", 3996368],
  "eichhoernchen_glb.js": ["079b43be04349a32518daa93b441735d8a46367c", 520685],
  "elch_glb.js": ["35a241404c6bf50e34929839801e13f2454c50e8", 966524],
  "engine/ambient.js": ["033a24683df29a72df188f99f5356565ce7d83bc", 2123124],
  "engine/boat_glb.js": ["ae8bbbf05c17df2baf0f4997339ac0eb778c7f86", 31953424],
  "engine/chute2_glb.js": ["71143ba6f5417aedcef20afdf743e763e860ba71", 454653],
  "engine/container_glb.js": ["21e55fab3103f922e5e29794c1370c361ec6041c", 1415870],
  "engine/crater_glb.js": ["18ae76bcca877197248ce0327e1c03ec615c5ea5", 1845742],
  "engine/cruise_glb.js": ["ebcf70c58a28001b36bda49e8580a5aa166bf27c", 514015],
  "engine/empty_glb.js": ["6885d09f4a1b58baf58779cd7bcde95fcd7931dd", 2388314],
  "engine/engine.js": ["b375a30ff4463c69f0927debbf049a76014852e7", 987657],
  "engine/firetruck_glb.js": ["433a60f069fd291416a65dbe2ad6aa08089bd734", 230465],
  "engine/forelle_glb.js": ["9d69ffb31b92729f0513e66925e8450e7de04883", 702959],
  "engine/GLTFLoader.js": ["cfa518ede1b0893f1da14347d78fcd19355f3686", 96550],
  "engine/liberty_glb.js": ["3a49e77393a14a1b247a577c1c2f18dfead45a38", 2309716],
  "engine/milkyway_glb.js": ["0888983d8192d6032c7a1b74003ea100cf55d5a7", 455351],
  "engine/moon_glb.js": ["2e0b42385adde9da98517ba244f809343c4213e0", 289068],
  "engine/moonbase_glb.js": ["53301e3a3bebfad23c569cfd894a90c797626621", 3706456],
  "engine/mustang_glb.js": ["f457b6221336dc0ad664dd6c7996a1a3796c0a06", 4099475],
  "engine/orca_glb.js": ["a644d90d4f55b5329374afd22cade8a461508cfd", 660388],
  "engine/robbe_glb.js": ["0a8ca8f0437ae4833747188415c79bc429cc1d5b", 1076241],
  "engine/rochen_glb.js": ["6365590e25506efa69453d5cd5eb980012740d70", 507357],
  "engine/seeloewe_glb.js": ["1f6d007de3d542cf4467b879ed2c8ac97ebdc572", 1616276],
  "engine/sounds.js": ["9a01e0f7bdded51d9199453f059f834d5ce6defb", 654525],
  "engine/stars_glb.js": ["31ece4083c868b492e6e6776fb71ce3445f03da5", 127141],
  "engine/submarine_glb.js": ["0b96c516936c911897a6cb7c5b3ed776ad0d45c4", 5244944],
  "engine/three.min.js": ["b14f47c0908bab15e890b468d53bb07db0be3a18", 603445],
  "engine/xwing_glb.js": ["6c71dcebcf42f23b5cf0ee74f59e65c972513175", 10296805],
  "entchen_glb.js": ["0abc11d8468e36302979d20399c24820a668ce1b", 278847],
  "eule_glb.js": ["8c8da5857946f6c5df8651e2a19e770cbd8cfc1b", 461268],
  "eule_snd.js": ["cef8e0fefa2ca6b8940624081cc25d4dd142db87", 87085],
  "fallschirm.js": ["d328165390f7a6f16b2e57a358f63e04fe030838", 16686],
  "feder_glb.js": ["58849332653a4bca4fccd0d4c0aedd8c60e629d0", 59585],
  "figur_glb.js": ["088389613afaf83d7ac92a153321d10d07ab213b", 9978577],
  "fuchs_glb.js": ["236a06f60896d0cae2dba2bd6396c68ce167a46c", 7095853],
  "funk_snd.js": ["e7b7dae2e09ec84d3dbe00f942a59cfb5e6c8a79", 1463725],
  "gitarre_saal_glb.js": ["5ef23e0d7b2e161d43eed36afee916198e12ed9a", 1057524],
  "gitarre_snd.js": ["bdec053c9b13055067110b307c119c18127c1651", 543952],
  "globus.js": ["9df2a2ebeb020b51f07a2e6086ab278e4f6ceffa", 25722],
  "gorilla_glb.js": ["c39b89b8d4a5474457d68ffcde8dc020793bda76", 1872855],
  "gorilla_snd.js": ["c42521ba66529c64158a0909bb768fc7052c7abc", 343088],
  "hammer_glb.js": ["e17a7a74282eeefde776749b36b49fb7e1b45647", 462678],
  "hase_glb.js": ["27bf260baf2233e26f311a3717f528a64e97b3d4", 1119404],
  "hasenbaby_glb.js": ["813f7874ad8c3d57a3aceb9eb875925ea9e2f096", 577281],
  "heimflug.js": ["e525655c4ffc98beb3e933b07ff4b8a8f9684e6c", 22102],
  "heimkehr.js": ["3b40cdcf639f9c243c4a650f2a614fd78b9786a6", 21300],
  "hoehle.js": ["aed32800658c93fdf74a6de9b4100ed2f000442f", 47283],
  "hoehle_innen.js": ["d7610ced274910e4871b7225aa8f4461f38cf085", 46350],
  "holz_snd.js": ["9642813a835ab553834f40fd563470f32d4433ad", 345557],
  "holzfuchs_glb.js": ["2f94608d260732389bfe0848f1f1d5f0a197231d", 785225],
  "huette_innen.js": ["d81cba8123d7a42a633eff7d908dbd393c96f3c0", 30394],
  "index.html": ["d0320ad9e292302120ddbe5acdd776fc44929c17", 25294],
  "insel.js": ["50dde9d3548d191d3445b70567b8555f258f6ba8", 32940],
  "joshi_kopf.js": ["a191169c9821abf5ede62f19fba90e05dbcbea06", 57978],
  "kamera_glb.js": ["fb9a6758e20c4d5c3444e9ddb8ec43840c082f88", 2095506],
  "kinderzimmer.js": ["5313235d6e26f6cc0bc4929b6cb2aeaf107c898d", 47669],
  "knochen_glb.js": ["8f2961ab2f0981dd25554c962b85a61fd5c67640", 117383],
  "kompass_glb.js": ["7c371cb3a2ed97095337cb4dfb89f601cc56d934", 747475],
  "kristall_dunkel_glb.js": ["747c96839405537c308f39a7ebfee7f612cc66c4", 181791],
  "kristall_glb.js": ["a8e27b51601226fa677ef21f44dc7d51e3a1bd1e", 63184],
  "kulisse.js": ["f6aae8a13f8506c67f1b2d4b00536233806c696b", 4198],
  "laborglas_glb.js": ["4128d9a0c1624e08cdf3a2313dfaeb8946dc7244", 1251089],
  "ladeliste.js": ["b36fb2c0e237a86ec6af6da7730d2b4587aa533e", 3427],
  "lagerfeuer_glb.js": ["7c494044668d9199db607227ebfb60f54a159f0b", 1233450],
  "lama_glb.js": ["7f1e4aa76dfa46bb32c26b77dc127d3dda19380b", 1198524],
  "lupe_glb.js": ["a22f4395a59bdf45fa5e6fa31e90a5a52ce9d6d9", 858092],
  "meeresschildkroete_baby_glb.js": ["b317e7f7cc47c1ad02b55a4d5a25f81f6126c217", 835447],
  "meeresschildkroete_glb.js": ["a2f0dbb2eeba1f3f413666a9f75c5da6bd54e009", 1165986],
  "messer_glb.js": ["bec9880fb141b3b8520cd8be55e4a917e26ba5d5", 568150],
  "mikroskop.js": ["f1c2970acb08711db8723c43bb8b3e0ce3cf09ca", 27725],
  "mikroskop_glb.js": ["ecbfe1cdead15cd1b2c652e83c9e51625f1bd265", 3043937],
  "moewe_glb.js": ["e9f76389388606ab18282b492f89f9e165cb0d34", 2770115],
  "mond.js": ["1514da82c0f9545ab316ab8ec83632834e6f6bbd", 62519],
  "mondbasis_innen.js": ["419dae481226c131eec11fe9b7cd7b60a8491aa8", 65794],
  "mondfest.js": ["d2ee1287f90ae92759eb1ace9514ae592c9652a2", 44897],
  "notizbuch.js": ["844dbf3a7fa7299e298dc8c7f7bb0c8fe25e3c16", 110999],
  "notizbuch_glb.js": ["5d166399090263130d601155f3c571e5f5460655", 2791365],
  "objekte.js": ["d49202fac6597ce5882038454e9cf92682165a41", 43836],
  "observatorium_glb.js": ["923eb5765bd964f9659e64874627838d6bf926c7", 1255293],
  "observatorium_innen.js": ["a626c599a1f7322f55d05dba931ec3f175340cb3", 92018],
  "pflanze_glb.js": ["b0f44b592c8e67186307a93331fc78418511b6f9", 445399],
  "planet_erde_glb.js": ["4b74e55dd3d406bfac389dcccf44f1a35a811af9", 966951],
  "planet_jupiter_glb.js": ["2ee6af985362a893020c76953867756df2952816", 656478],
  "planet_mars_glb.js": ["55a1044f54dd73e5c92d5d3fc0abbd40525fe35a", 815291],
  "planet_merkur_glb.js": ["5661a9f91b5c3fe1a6e671ac347a603e357f7fd7", 666169],
  "planet_mond_glb.js": ["d6bca48adb84ac19ce18f1b5fb6d96c6caba71b8", 778119],
  "planet_neptun_glb.js": ["961434bf6a473a4d48b8dcdba633030a8763a536", 376253],
  "planet_pluto_glb.js": ["b12009c87a06bb76999381454c6818d3d1afb1fb", 556700],
  "planet_saturn_glb.js": ["c3a8ac44f5ffe9d4a0bbb33c7c09e6fdcf34a3ce", 655849],
  "planet_sonne_glb.js": ["ba2f093d68f1bbf275b89ea4d34cb3168a961486", 967484],
  "planet_uranus_glb.js": ["a02ecfed0e3c4236ec9e234cdc6a4299c41a9039", 305101],
  "planet_venus_glb.js": ["436afa2eb99345419211b48cf27d17ba031bec3b", 841124],
  "pwa.js": ["835dc0bbde7033025b98c70e5fbdaaf285647eb8", 3973],
  "rakete_glb.js": ["24e2255b803adfe48d0fce62c45cfcfe444457c3", 598126],
  "rakete_snd.js": ["4d8f57c55081974dfdbe9cf9c2a5aa4cd213865b", 59183],
  "reagenzglaeser_glb.js": ["66f283a81ff19d7eff8474fa4808faade098b2c9", 1261550],
  "reh_glb.js": ["656ada6018c35ab3dafd342f8efc83c4f10ebd62", 1926015],
  "rucksack_glb.js": ["10fa77bb1186a2973c1c8583a54ec21500dd4467", 539304],
  "samu_glb.js": ["1b5de031cdac0fcbc4c75e8ce3fcadab85254ecc", 4798612],
  "schlagzeug_glb.js": ["505b35fbb09fc23ee576f4ff7e43de66c2ff8d94", 1474858],
  "schlagzeug_snd.js": ["92af7f0ff0dec8a3c7112687af548452b1825752", 906931],
  "schluessel_glb.js": ["9c9bc46ece6872180da428a4410a876e1ee154d6", 236562],
  "schmetterling_glb.js": ["ed530bbf1bfa397232e119ed4b4a57c1ffd66fea", 2150653],
  "schnitzen_snd.js": ["132944f1b0cd3f4293b3ae48a6945f5f4b14c107", 275506],
  "schritte_snd.js": ["27e396325e973bb662c761781bbce59fe13b0bed", 140809],
  "segelboot_glb.js": ["71fb77bfba88d4dd6eb0c319d9ac597299f0ae09", 403861],
  "segeln.js": ["5aed4b9f59e26adf94bac002eb191ff200fc72e8", 27670],
  "seil_tex.js": ["dd3ffc1301b29963581574dedaa5db5ae088b3c4", 61026],
  "shiba_glb.js": ["1c9a98fa4395c9a0d8880de77fcf2653eea40dca", 1670637],
  "steg.js": ["b7226be8414594c90ec27e547aa6020f6be0c0ce", 37570],
  "sternbilder.js": ["bcd04c5c6d023d1e2f8f3948e486f8a6d3d7df3d", 7098],
  "stift_glb.js": ["78354ee68a887039e0c946185c59865b7ae422b9", 49245],
  "stift_snd.js": ["963debc26ddbeb760300f1b4b89b505222213d06", 332846],
  "story.js": ["918ad09e86e7786f2747804b05309562a84c3230", 189349],
  "teleskop.js": ["6090a1af2e6c4ce5976e02fe7833872819d3f68a", 34048],
  "teleskop_bilder.js": ["af00d69db8950f508a5578e7e204cfc26ffe8b1f", 127026],
  "teleskop_glb.js": ["d5fa15a26cf934fefca75795e0c64727797a95d3", 5441688],
  "texturen.js": ["8c771265c0f5a51f3d010740eceac5354803bf52", 5333],
  "tropfen_glb.js": ["015d6b4efefd6603c23c8c0709c4db6be3c28624", 125135],
  "voegel_snd.js": ["d5e266d205c7aff8aa2aa5ed1127ce42b64e2e01", 838195],
  "vogel_blau_glb.js": ["d3bf2cd0e0cb32f23d944939153869e86432f90a", 130410],
  "vogel_meise_glb.js": ["ee0eddd6ed3c0b07d0f7732701a94657dcc116ab", 127427],
  "waldinsel.js": ["a3c218c29e2964f75d402249e72ba4010f6701ad", 96909],
  "wasserspuren.js": ["ba8475b685cf1e5b80bbfa7de561088332b59fe4", 6277],
  "weihnachtslied_snd.js": ["9b6c89dbbf48ccaf8c19975304bb244e70cf00d9", 2145667],
  "wueste.js": ["a9a500ffb0496e100ac46798bde0648e2324ef44", 48044],
  "wuestenwind_snd.js": ["86d436da578b07b89eb06ca4e4d653d2c8382088", 1382104],
};
// </DATEIEN>

/* Kleinkram ausserhalb der Liste (Manifest, Symbole): je Version neu */
const REST = ['./manifest.json', './icon-192.png', './icon-512.png', './icon-maskable-512.png'];
const BASIS = new URL('./', self.location).href;

const hex = (buf) => Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, '0')).join('');
async function blobHash(daten){                      // wie git hash-object: sha1("blob <n>\0" + Inhalt)
  const kopf = new TextEncoder().encode('blob ' + daten.byteLength + '\0'), alles = new Uint8Array(kopf.length + daten.byteLength);
  alles.set(kopf, 0); alles.set(new Uint8Array(daten), kopf.length);
  return hex(await crypto.subtle.digest('SHA-1', alles));
}
// Kopfzeilen fuer die eigene Antwort: ohne Kompression/Laenge (der Inhalt ist schon entpackt)
function kopf(h){ const k = new Headers(h); k.delete('content-encoding'); k.delete('content-length'); return k; }
const adresse = (name) => new URL('./' + name, self.location).href;
const schluessel = (name) => adresse(name) + '?h=' + DATEIEN[name][0];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((c) => c.addAll(REST)).catch(() => {}).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const dc = await caches.open(DATEI_CACHE);
    // Alte eigene Caches (Versions- und Modell-Cache, dort lag alles unter der Adresse): was unveraendert ist, einmal uebernehmen
    // (Hash geprueft), dann loeschen. Fremde Caches (andere Spiele) bleiben unangetastet.
    for(const k of await caches.keys()){
      if(k === DATEI_CACHE || k === CACHE || !k.startsWith(PRAEFIX)) continue;
      const alt = await caches.open(k);
      for(const n of Object.keys(DATEIEN)){
        try {
          const key = schluessel(n); if(await dc.match(key)) continue;
          let r = await alt.match(adresse(n), { ignoreSearch: true });
          if(!r && n === 'index.html') r = await alt.match(BASIS, { ignoreSearch: true });
          if(!r) continue;
          const buf = await r.arrayBuffer();
          if(buf.byteLength === DATEIEN[n][1] && await blobHash(buf) === DATEIEN[n][0]) await dc.put(key, new Response(buf, { headers: kopf(r.headers) }));
        } catch(e){}
      }
      await caches.delete(k);
    }
    const gueltig = new Set(Object.keys(DATEIEN).map(schluessel));     // nicht mehr gebrauchte Staende weg
    for(const r of await dc.keys()) if(!gueltig.has(r.url)) await dc.delete(r);
    await self.clients.claim();
  })());
});

function melde(cid, name, geladen, gesamt){
  if(!cid) return;
  self.clients.get(cid).then((c) => { if(c) c.postMessage({ fs: 'laden', name, geladen, gesamt }); }).catch(() => {});
}

async function datei(name, cid){
  const [hash, groesse] = DATEIEN[name], key = schluessel(name), dc = await caches.open(DATEI_CACHE);
  const da = await dc.match(key);
  if(da){ melde(cid, name, groesse, groesse); return da; }
  let res;
  try { res = await fetch(adresse(name), { cache: 'no-cache' }); }
  catch(e){ const alt = await dc.match(adresse(name), { ignoreSearch: true }); if(alt) return alt; throw e; }   // offline: irgendein Stand
  if(!res.ok || !res.body) return res;
  // Durchreichen und dabei zaehlen; die Stuecke sammeln und erst mit passendem Hash speichern
  const leser = res.body.getReader(), teile = []; let n = 0, gemeldet = 0;
  const strom = new ReadableStream({
    async pull(ctl){
      const { done, value } = await leser.read();
      if(done){
        ctl.close(); melde(cid, name, groesse, groesse);
        try {
          const buf = new Uint8Array(n); let o = 0; for(const t of teile){ buf.set(t, o); o += t.length; }
          if(await blobHash(buf.buffer) === hash) await dc.put(key, new Response(buf, { headers: kopf(res.headers) }));
        } catch(e){}
        return;
      }
      teile.push(value); n += value.length; ctl.enqueue(value);
      if(n - gemeldet > 262144){ gemeldet = n; melde(cid, name, n, groesse); }
    },
    cancel(){ leser.cancel(); }
  });
  return new Response(strom, { status: res.status, statusText: res.statusText, headers: kopf(res.headers) });
}

// Nachfuellen (die Seite schickt {fs:'fuellen'} nach dem Laden): beim allerersten Besuch steuert der Service Worker die Seite noch nicht,
// die Dateien kamen also am Cache vorbei. Was fehlt, holt er hier nach – mit force-cache zuerst aus dem Browser-Cache, in dem die
// gerade geladenen Dateien noch liegen, sonst aus dem Netz. Eine Datei nach der anderen, nur mit passendem Hash.
let fuelltGerade = null;
function fuellen(){
  if(fuelltGerade) return fuelltGerade;
  fuelltGerade = (async () => {
    const dc = await caches.open(DATEI_CACHE);
    for(const name of Object.keys(DATEIEN)){
      const [hash, groesse] = DATEIEN[name], key = schluessel(name);
      try {
        if(await dc.match(key)) continue;
        const r = await fetch(adresse(name), { cache: 'force-cache' }); if(!r.ok) continue;
        const buf = await r.arrayBuffer();
        if(buf.byteLength === groesse && await blobHash(buf) === hash) await dc.put(key, new Response(buf, { headers: kopf(r.headers) }));
      } catch(e){}
    }
  })().finally(() => { fuelltGerade = null; });
  return fuelltGerade;
}
self.addEventListener('message', (event) => { if(event.data && event.data.fs === 'fuellen') event.waitUntil(fuellen()); });

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if(req.method !== 'GET') return;
  const url = new URL(req.url);
  if(url.origin !== self.location.origin || !url.href.startsWith(BASIS)) return;
  const name = decodeURIComponent(url.pathname.slice(new URL(BASIS).pathname.length)) || 'index.html';
  if(DATEIEN[name] && !url.search){ event.respondWith(datei(name, event.clientId || event.resultingClientId)); return; }
  event.respondWith(
    caches.open(CACHE).then((c) => c.match(req)).then((cached) => cached || fetch(req).then((res) => {
      if(res && res.ok && res.type === 'basic'){ const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); }
      return res;
    })).catch(() => caches.open(CACHE).then((c) => c.match(req)))
  );
});
