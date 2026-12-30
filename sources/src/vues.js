// Vue de chaque joueur : quand un joueur humain sort de l'image, la caméra revient sur lui. À plusieurs sur le même écran, l'image se partage.
import{T,VU}from'./rendu.js';
const S='haies grimpe luge portes nenuphars draisine canoe sacs nage wagonnets lianes relais iles rougebleu rafales souffle friable piolets cent aviron marathon triathlon biathlon dunes cordee brouette fuite longueur soleil gratteciel'.split(' ');
// jeux d'adresse : on ne suit que ceux qui n'ont pas encore lancé
const C={javelot:p=>p.et==0,marteau:p=>p.ph<2,grutiers:()=>1};for(const i of S)C[i]=()=>1;
const V=()=>new T.Vector3(),a=V(),c=new T.PerspectiveCamera(),{abs,max,min}=Math;
const ndc=(P,R,fov,asp,p)=>{c.fov=fov;c.aspect=asp;c.position.copy(P);c.lookAt(R);c.updateProjectionMatrix();c.updateMatrixWorld();a.copy(p).project(c);return a};
const gene=q=>q.z>1?9:max(0,abs(q.x)-.5)+max(0,-.6-q.y)+max(0,q.y-.5);// 0 : bien placé
const hors=(q,k,b=.17)=>q.z>1||abs(q.x)>k||q.y<-k-.02||q.y>k-b;
export class Vues{
 constructor(g){this.g=g;this.ok=C[g.def.id];this.H=[];this.E=new Map();this.w=0;this.k=null}
 // renvoie la vue unique à appliquer, ou null ; remplit VU.l quand l'écran se partage
 maj(dt,loc,cam){VU.l=null;const g=this.g;if(!this.ok||!loc||g.phase=='pret')return null;const P=g.camP,R=g.camR,H=this.H,d=H[H.length-1];
  if(!d||d.P.distanceTo(P)+d.R.distanceTo(R)>.12){H.push({P:P.clone(),R:R.clone(),f:g.fov});if(H.length>1500)H.splice(1,1)}
  const asp=cam.aspect,O=[],ici=[];let nb=0;
  if(g.phase=='jeu')for(const p of g.J){if(!loc.includes(p.siege)||!p.vivant||p.cache||p.fin||!this.ok(p))continue;nb++;const o=g.oeil?.(p)||V().copy(p.pos).setY(p.pos.y+.8*p.ech);let e=this.E.get(p);const q=ndc(P,R,g.fov,asp,o);
   if(!e?.on){if(hors(q,.92)){e??={};e.on=1;e.P=P.clone();e.R=R.clone();e.t=0;e.n=1;this.E.set(p,e)}}else{e.t=hors(q,.74)?0:e.t+dt;if(e.t>.5)e.on=0}
   if(e?.on){this.vise(e,o,asp);const k=e.n?1:1-Math.exp(-dt*7);e.n=0;e.P.lerp(e.cP,k);e.R.lerp(e.cR,k);e.p=p;e.o=o;O.push(e)}else ici.push(p)}
  // deux retardataires proches partagent la même vue
  const L=[],moy=(E,k)=>E.reduce((v,e)=>v.add(e[k]),V()).multiplyScalar(1/E.length);for(const e of O){const m=L.find(z=>{const E=[...z.E,e],A=moy(E,'P'),B=moy(E,'R');return E.every(x=>!hors(ndc(A,B,g.fov,asp,x.o),e.gr?.96:.84,.06))});e.gr=m?1:0;if(m){m.E.push(e);m.J.push(e.p);m.P=moy(m.E,'P');m.R=moy(m.E,'R')}else L.push({P:e.P,R:e.R,J:[e.p],E:[e]})}if(ici.length)L.unshift({P,R,J:ici,m:1});L.sort((x,y)=>x.J[0].i-y.J[0].i);
  if(L.length>1&&!VU.seul){this.w=1;this.k=null;this.partage(L,asp);return null}
  const u=VU.seul?L.find(z=>!z.m)||L[0]:L[0];if(u&&!u.m){const k=this.k?1-Math.exp(-dt*9):1;this.k??={P:V(),R:V()};this.k.P.lerp(u.P,k);this.k.R.lerp(u.R,k)}this.w=max(0,min(1,this.w+(u&&!u.m?dt*2.2:-dt*2.2)));if(!this.w||!this.k)return null;const s=this.w*this.w*(3-2*this.w);return{P:P.clone().lerp(this.k.P,s),R:R.clone().lerp(this.k.R,s)}}
 // la caméra du premier est déjà passée par là : on reprend le meilleur moment de son trajet, sinon on prolonge
 vise(e,o,asp){const H=this.H,g=this.g;if(e.i!=null&&(e.h=(e.h||0)+1)%4&&e.cP)return;let b=0,m=99;for(let i=H.length-1;i>=0;i--){const k=H[i],v=gene(ndc(k.P,k.R,k.f,asp,o));if(v<m-1e-4){m=v;b=i;if(!v)break}}
  let{P,R}=H[b];if(m>.06){const D=this.axe(),B=H[H.length-1];for(const[Z,s]of[[H[b],1],[H[b],-1],[B,1]])for(let t=0;t<70;t+=.4){const x=P.clone().copy(Z.P).addScaledVector(D,t*s),y=R.clone().copy(Z.R).addScaledVector(D,t*s),v=gene(ndc(x,y,g.fov,asp,o));if(v<m-1e-3){m=v;P=x;R=y}if(!v)break}}e.i=b;e.cP=P.clone();e.cR=R.clone()}
 axe(){const H=this.H,d=V().copy(H[H.length-1].R).sub(H[0].R);if(d.length()<.5){const f=V().copy(H[0].P).sub(H[0].R).setY(0);return f.length()>.1?f.normalize():V().set(0,0,1)}return d.normalize()}
 partage(L,asp){const g=this.g,n=L.length,D=this.axe(),cote=abs(D.x)>.7,haut=abs(D.y)>.7&&n==2;VU.l=L.slice(0,4).map((z,i)=>{const r=haut?[i*.5,0,.5,1]:n==2?[0,i?.54:0,1,i?.46:.54]:n==3&&i==2?[0,.54,1,.46]:[i%2*.5,i>1?.54:0,.5,i>1?.46:.54],q=new T.PerspectiveCamera(g.fov*(cote&&r[2]==1?(r[1]?.74:.84):1),asp*r[2]/r[3],.1,600);q.position.copy(z.P);q.lookAt(z.R);q.updateMatrixWorld();if(haut){const X=z.J.map(p=>(g.oeil?.(p)||p.pos).x),d=Math.hypot(z.P.z-z.R.z,z.P.y-z.R.y),dem=Math.tan(g.fov*Math.PI/360)*d*q.aspect,mi=(max(...X)+min(...X))/2,la=(max(...X)-min(...X))/2;if(la>dem*.8){q.fov=Math.atan(la/.8/q.aspect/d)*360/Math.PI}const s=max(0,abs(mi)-max(0,dem*.55-la))*Math.sign(mi);z.x=s;q.position.x+=s;q.updateMatrixWorld()}else if(!r[1])q.setViewOffset(100*q.aspect,100,0,-9,100*q.aspect,100);q.updateProjectionMatrix();for(let k=0;k<12&&z.J.some(p=>{a.copy(g.oeil?.(p)||p.pos);const y=a.y;a.project(q);const u=a.y;if(a.z>1||abs(a.x)>.93||u<-.93)return 1;a.copy(g.oeil?.(p)||p.pos).setY(y+(g.oeil?0:1.7*p.ech)).project(q);return a.y>(r[1]?.97:.8)});k++){q.fov*=1.07;q.updateProjectionMatrix()}const f=g.suivre?V().copy(g.suivre).add(z.R).sub(g.camR):null;return{r,cam:q,J:z.J,avant(){if(f)g.dec.suivre(f)}}})}}
