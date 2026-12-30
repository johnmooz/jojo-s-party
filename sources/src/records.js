// Records : les 5 meilleures performances de chaque mini-jeu et de chaque plateau, gardées sur l'appareil et partagées en ligne.
// Purement visuel : n'influence jamais la partie (rien ici n'est lu par la simulation).
import{JEUX}from'./moteur.js';import{PLATEAUX}from'./plateau.js';import{etatE,xr}from'./entree.js';import{MOB}from'./rendu.js';
const SERV='https://records-jeux.johnmooz.workers.dev',SECOURS='https://johnmooz.github.io/news/records.json',CLE='jojos-party';
const TEMPS=new Set('haies grimpe luge karts soleil labyrinthe portes nenuphars sacs nage wagonnets lianes chemin gonflette draisine canoe relais iles rougebleu rafales souffle friable piolets cent aviron marathon triathlon biathlon taquin tuyaux valise lumieres entrepot crepes labybille biscuit dunes cordee brouette coiffeur barbier couture topiaire electricien archeo monnaie livres dactylo horloger piqueur potier puits clous momie forgeduo billeduo'.split(' ')),VICT=new Set(['gardien','musee']);
const UN={burger:' ingrédients',colline:' s',couronnette:' s',longueur:' m',marteau:' m',trampoline:' m',bascule:' m',rouleau:' %',menage:' objets chassés',foot:' buts',volley:' points',pong:' points',gemmes:' gemmes',scierie:' bûches',paniersduo:' points',brancard:' points',marmite:' points',drap:' sauvetages',drapeau:' drapeaux',pilons:' s'};
let mem=null,ecrit=()=>{},loin={},pret=0,envoi=0;const LOC=()=>mem.rec??={},FILE=()=>mem.recF??=[];
const equipe=d=>d.type=='1v3'||d.type=='2v2';
/** Règle d'un classement : plus grand est mieux ?, unité, décimales, ce qu'on mesure. */
export function regle(k){if(k[0]=='#'){const[p,t]=k.slice(1).split(':');return{up:true,pl:1,nom:`Plateau ${PLATEAUX.find(q=>q.id==p)?.nom||p}, ${t} tours`,u:' pts',dec:0}}
 const d=JEUX.find(j=>j.id==k);if(!d)return null;const r={d,nom:d.nom,up:true,u:'',dec:0};
 if(d.id=='chrono')return{...r,up:false,u:' s',dec:2,quoi:'Plus petit écart'};if(d.id=='moutons')return{...r,up:false,quoi:'Plus petit écart',u:' d’écart'};if(TEMPS.has(d.id))return{...r,up:false,u:' s',dec:2,quoi:'Meilleur temps',t:1};
 if(equipe(d)&&(VICT.has(d.id)||d.survie||SANS.has(d.id)))return{...r,up:false,u:' s',dec:1,quoi:'Victoire la plus rapide',vi:1};
 if(d.survie)return{...r,u:' s',dec:1,quoi:'Plus longue survie',su:1};
 const f=d.fmt&&!UN[d.id]?String(d.fmt(12)).replace(/^[\d.,\s]+/,''):'';r.u=UN[d.id]||(f?' '+f:d.unite?' '+d.unite.trim():' pts');r.dec=/^ (m|s)$/.test(r.u)?(d.id=='longueur'||d.id=='perche'?2:1):0;r.quoi='Meilleur score';return r}
const SANS=new Set('fantome remorque pontpiege souris corde2 gratteciel pieuvre berger araignee arroseur carottes'.split(' '));
export const texte=(R,v,r)=>R.pl?`${Math.floor(v/1000)} couronne${v>=2000?'s':''}, ${v%1000} pièce${v%1000>1?'s':''}`:(v.toLocaleString('fr-FR',{minimumFractionDigits:R.dec,maximumFractionDigits:R.dec})+(Math.abs(v)<2?R.u.replace(/s( |$)/g,(m,a,i)=>i>2?a:m):R.u));
const mieux=(R,a,b)=>R.up?a>b:a<b;
export function appareil(j){if(j.dist)return'En ligne';const ua=navigator.userAgent,q=/OculusBrowser|Quest/i.test(ua);if(xr.actif)return'Casque Quest, réalité virtuelle';const lieu=window.pont?'PC Windows':q?'Casque Quest':/iPad/i.test(ua)||/Macintosh/i.test(ua)&&navigator.maxTouchPoints>1||/Android/i.test(ua)&&!/Mobile/i.test(ua)?'Tablette':MOB||/iPhone|Android/i.test(ua)?'Téléphone':'PC, navigateur';
 const c=j.app||'',seul=etatE.auto,k=seul?etatE.dern:c=='tac'?'tactile':c[0]=='m'?'manette':c[0]=='c'?'clavier':etatE.dern;return lieu+', '+(k=='tactile'?'tactile sans manette':k)}
const jour=()=>{const d=new Date(),z=n=>String(n).padStart(2,'0');return`${d.getFullYear()}-${z(d.getMonth()+1)}-${z(d.getDate())} ${z(d.getHours())}:${z(d.getMinutes())}`};
export const quand=(s,h)=>{const[a,b]=String(s||'').split(' '),p=a.split('-');return p.length==3?`${p[2]}/${p[1]}/${p[0]}`+(h&&b?' à '+b.replace(':','h'):''):''};
/** Les 5 meilleurs : appareil et en ligne réunis. */
export function top(k){const R=regle(k);if(!R||!mem)return[];const L=[...(loin[k]||[]),...(LOC()[k]||[])],V=new Set(),o=[];for(const e of L){const c=e.j+'|'+e.v;if(V.has(c)||!isFinite(e.v))continue;V.add(c);o.push(e)}return o.sort((a,b)=>a.v==b.v?String(a.d).localeCompare(b.d):mieux(R,a.v,b.v)?-1:1).slice(0,5)}
export const record=k=>top(k)[0]||null;
export const liste=()=>[...new Set([...Object.keys(loin),...Object.keys(LOC())])].filter(k=>regle(k)&&record(k));
/* ---------- fin d'un mini-jeu ou d'une partie ---------- */
function mesures(def,g,JS){const R=regle(def.id),o=[],hum=p=>JS.find(j=>j.i==p.siege),H=p=>!p.bot,a=x=>+x.toFixed(R.dec),plein=g.t>=g.duree-.06;
 if(equipe(def)){const c=g.classement(),e=c[0].p.eq;if(c.every(q=>q.rang==1))return o;const L=g.J.filter(p=>p.eq==e),h=L.filter(H);if(!h.length)return o;let v;if(R.vi){if(plein)return o;v=g.t}else{v=g.scE?.[e];if(v==null)return o;if(R.t){if(v<1500)return o;v=3000-v}else if(v<=0)return o}
  o.push({J:h.map(hum),v:a(v),x:(def.type=='1v3'?(e==0?'seul contre '+(g.n-1):'à '+L.length+' contre 1'):'')+(h.length<L.length?(def.type=='1v3'?', ':'')+'avec '+(L.length-h.length>1?'des ordinateurs':'un ordinateur'):'')});return o}
 for(const p of g.J){if(!H(p))continue;let v=p.score;if(def.id=='gonflette'){if(v<100)continue;v=g.t}else if(R.t){if(v<1500)continue;v=3000-v}else if(R.su)v=Math.min(g.duree,p.vivant?g.t:p.mort??v);else if(R.up&&v<=0)continue;if(!isFinite(v)||!R.up&&v>=900)continue;o.push({J:[hum(p)],v:a(v),x:''})}return o}
function inscrire(k,L){const R=regle(k);let best=null;for(const m of L.sort((a,b)=>R.up?b.v-a.v:a.v-b.v)){if(m.J.some(j=>!j))continue;const T=top(k),av=T[0],nom=m.J.map(j=>j.nom).join(' + ').slice(0,30);let r=T.findIndex(e=>mieux(R,m.v,e.v));if(r<0)r=T.length;if(r>4)continue;if(T.some(e=>e.j==nom&&e.v==m.v))continue;
  const e={j:nom,v:m.v,d:jour(),r:[appareil(m.J[0]),m.x].filter(Boolean).join(' · ').slice(0,80)};const l=LOC()[k]??=[];l.push(e);l.sort((a,b)=>mieux(R,a.v,b.v)?-1:a.v==b.v?0:1);l.length=Math.min(5,l.length);
  if(!m.J[0].dist&&!window.__TEST){const F=FILE();F.push({k,j:e.j,v:e.v,r:e.r});if(F.length>150)F.shift()}
  if(!best||r+1<best.rang)best={rang:r+1,e,av:av&&{...av},R}}ecrit();vider();return best}
export function finMini(S){const g=S.mj,def=S.bilan.def,k=def.id,b=inscrire(k,mesures(def,g,S.J));S.bilan.rec={R:regle(k),k,b,r:record(k)}}
export function finPlateau(S){const st=S.st,k='#'+st.plat+':'+st.tours;const L=st.J.filter(j=>j.type!='ordi').map(j=>({J:[S.J.find(q=>q.i==j.i)||j],v:j.co*1000+Math.min(999,j.pi),x:''})).filter(m=>m.v>0),b=inscrire(k,L);S.recP={R:regle(k),k,b,r:record(k)}}
/* ---------- en ligne ---------- */
const net=(u,o={})=>{const c=new AbortController(),t=setTimeout(()=>c.abort(),15000);return fetch(u,{cache:'no-store',signal:c.signal,...o}).finally(()=>clearTimeout(t))};
const cleDe=m=>{const p=/^Plateau (.+), (\d+) tours$/.exec(m||'');if(p){const q=PLATEAUX.find(q=>q.nom==p[1]);return q?`#${q.id}:${p[2]}`:null}return JEUX.find(j=>j.nom.slice(0,40).trim()==m)?.id||null};
const prend=e=>{const k=e&&e.jeu==CLE&&cleDe(e.mode);if(k)loin[k]=(e.scores||[]).map(s=>({j:String(s.joueur).slice(0,30),v:+s.score,d:s.date,r:String(s.remarque||'').slice(0,80),n:1}))};
async function charger(){for(const u of[SERV+'/records',SECOURS+'?t='+Date.now()])try{const r=await net(u);if(!r.ok)continue;const L=await r.json();if(Array.isArray(L)){L.forEach(prend);pret=1;return}}catch(e){}}
async function vider(){if(envoi||window.__TEST||!mem)return;envoi=1;try{while(FILE().length){const f=FILE()[0],R=regle(f.k);if(!R||!isFinite(f.v)){FILE().shift();continue}const l=loin[f.k]||[];if(l.length>4&&!l.some(e=>mieux(R,f.v,e.v))){FILE().shift();continue}
  const q=await net(SERV+'/score',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({jeu:CLE,mode:R.nom.slice(0,40),joueur:f.j,score:f.v,remarque:(R.pl?texte(R,f.v)+' · ':'')+f.r,plusGrandEstMieux:R.up,titre:'Jojo’s Party',page:'',unite:R.u.length>8?'':R.u})});
  if(q.status>=500||q.status==409||q.status==429)break;const x=await q.json().catch(()=>null);FILE().shift();if(x?.entree)prend(x.entree);ecrit()}}catch(e){}envoi=0}
export function init(m,e){mem=m;ecrit=e;if(window.__TEST)return;charger().then(vider);addEventListener('online',()=>charger().then(vider));setInterval(()=>{if(!document.hidden)charger().then(vider)},300000)}
export const enLigne=()=>pret,enAttente=()=>mem?FILE().length:0,_test=e=>prend(e);
