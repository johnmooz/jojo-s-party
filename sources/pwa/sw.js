// Jeu hors connexion : garde une copie de tous les fichiers et ne retélécharge que ceux qui ont changé.
const F=/*LISTE*/{}/*FIN*/,C='jojos-party',R=new URL('./',self.location).href;let neuf=false;
const cle=n=>R+n+'?h='+F[n],nom=u=>{const p=new URL(u);const x=(p.origin+p.pathname).replace(R,'');return x===''?'index.html':x};
const dire=async m=>{for(const c of await self.clients.matchAll({includeUncontrolled:true}))c.postMessage(m)};
async function remplir(){const c=await caches.open(C),N=Object.keys(F);let fait=0;const file=N.slice();const un=async()=>{while(file.length){const n=file.shift();if(!await c.match(cle(n))){const r=await fetch(R+n,{cache:'no-cache'});if(!r.ok)throw Error(n+' '+r.status);await c.put(cle(n),r)}fait++;if(fait%5==0||fait==N.length)dire({k:'avance',fait,total:N.length})}};await Promise.all([un(),un(),un(),un()])}
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(remplir())});
self.addEventListener('activate',e=>e.waitUntil((async()=>{const c=await caches.open(C),ok=new Set(Object.keys(F).map(cle));for(const q of await c.keys())if(!ok.has(q.url))await c.delete(q);await self.clients.claim();dire({k:'pret'})})()));
const local=async n=>(await caches.open(C)).match(cle(n));
// La page vient du réseau si possible (tout le monde a la même version en ligne), sinon de la copie.
async function page(q,n){const a=await local(n);try{const s=new AbortController(),t=setTimeout(()=>s.abort(),a?3500:20000),r=await fetch(q.url,{cache:'no-cache',signal:s.signal});clearTimeout(t);if(!r.ok&&a)return a;if(n=='index.html'&&a)neuf=await r.clone().text()!==await a.clone().text();return r}catch(e){if(a){neuf=false;return a}throw e}}
self.addEventListener('fetch',e=>{const q=e.request;if(q.method!='GET'||!q.url.startsWith(R))return;const n=nom(q.url);if(!(n in F))return;if(q.mode=='navigate')return e.respondWith(page(q,n));e.respondWith((async()=>{const a=await local(n);if(a&&!neuf)return a;try{const r=await fetch(q);if(r.ok||!a)return r}catch(x){if(!a)throw x}return a})())});
self.addEventListener('message',e=>{if(e.data=='etat')e.waitUntil((async()=>{const c=await caches.open(C),N=Object.keys(F);let k=0;for(const n of N)if(await c.match(cle(n)))k++;e.source?.postMessage(k==N.length?{k:'pret'}:{k:'avance',fait:k,total:N.length})})())});
