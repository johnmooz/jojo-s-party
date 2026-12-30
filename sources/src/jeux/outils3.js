// Aides de la cinquième série : dessins, tours de manivelle, formes à suivre
import{V,DT,borne,lerp}from'../moteur.js';import{dir4}from'./b.js';
const{sin,cos,atan2,hypot,min,max,abs,floor}=Math,PI=Math.PI;
export const rr=(C,x,y,w,h,c,r=10,b,e=5)=>{C.fillStyle=c;C.beginPath();C.roundRect(x,y,w,h,r);C.fill();if(b){C.strokeStyle=b;C.lineWidth=e;C.stroke()}};
export const rond=(C,x,y,r,c,b,e=5,k=1)=>{C.fillStyle=c;C.beginPath();C.ellipse(x,y,r,r*k,0,0,7);C.fill();if(b){C.strokeStyle=b;C.lineWidth=e;C.stroke()}};
export const trait=(C,P,c,e=8,f)=>{C.lineCap=C.lineJoin='round';C.strokeStyle=c;C.lineWidth=e;C.beginPath();for(const q of P)C.lineTo(q[0],q[1]);if(f){C.closePath();C.fillStyle=f;C.fill()}C.stroke()};
// tours de manivelle faits pendant ce tick (positif : sens des aiguilles d'une montre)
export const tourne=p=>{const{x,y}=p.inp;if(hypot(x,y)<.45){p.mA=null;return 0}const a=atan2(y,x);if(p.mA==null){p.mA=a;return 0}let d=atan2(sin(a-p.mA),cos(a-p.mA));p.mA=a;if(abs(d)>2.4)d=0;return borne(d/(2*PI),-.26,.26)};
// l'ordinateur tourne à v tours par seconde
export const manivelle=(p,o,v)=>{p.tA=(p.tA||0)+v*2*PI*DT;o.x=cos(p.tA);o.y=sin(p.tA)};
// contours à suivre, dans un carré de -1 à 1, n points régulièrement espacés
const FO={maison:[[-.7,.85],[-.7,-.1],[-.95,-.1],[0,-.9],[.95,-.1],[.7,-.1],[.7,.85]],etoile:Array.from({length:10},(_,i)=>{const a=i*PI/5-PI/2,r=i%2?.42:.95;return[cos(a)*r,sin(a)*r]}),chat:[[-.8,.2],[-.8,-.9],[-.35,-.5],[.35,-.5],[.8,-.9],[.8,.2],[.45,.75],[-.45,.75]],poisson:[[-.95,0],[-.5,-.5],[.1,-.55],[.5,-.15],[.95,-.6],[.95,.6],[.5,.15],[.1,.55],[-.5,.5]],sapin:[[0,-.95],[.5,-.35],[.25,-.35],[.7,.2],[.3,.2],[.85,.65],[.18,.65],[.18,.95],[-.18,.95],[-.18,.65],[-.85,.65],[-.3,.2],[-.7,.2],[-.25,-.35],[-.5,-.35]],fusee:[[0,-.95],[.4,-.4],[.4,.4],[.8,.85],[.3,.7],[-.3,.7],[-.8,.85],[-.4,.4],[-.4,-.4]],coeur:Array.from({length:30},(_,i)=>{const t=i/30*2*PI+PI;return[.95*sin(t)**3,-(.8*cos(t)-.31*cos(2*t)-.12*cos(3*t)-.06*cos(4*t))]})};
export const FORMES=Object.keys(FO);
export const contour=(nom,n=120)=>{const S=FO[nom],L=[];let l=0;const T=S.map((a,i)=>{const b=S[(i+1)%S.length],d=hypot(b[0]-a[0],b[1]-a[1]);l+=d;return[a,b,d]});let k=0,s=0;for(let i=0;i<n;i++){const c=i/n*l;while(c>s+T[k][2]&&k<T.length-1){s+=T[k][2];k++}const u=(c-s)/T[k][2];L.push([lerp(T[k][0][0],T[k][1][0],u),lerp(T[k][0][1],T[k][1][1],u)])}L.long=l;return L};
// dessins simples de 100 unités de côté, centrés
const DE={ciseaux(C){for(const s of[-1,1]){trait(C,[[-8*s,8],[22*s,-44]],'#dfe8f5',11);C.strokeStyle='#ff4a5e';C.lineWidth=9;C.beginPath();C.arc(-18*s,26,14,0,7);C.stroke()}},bombe(C){rond(C,-4,8,32,'#2a2438','#120c20',5);trait(C,[[18,-18],[28,-32],[40,-30]],'#c8a060',7);rond(C,42,-31,8,'#ffcf2e');rond(C,-15,-3,7,'#8a84a0')},canard(C){rond(C,4,16,32,'#ffcf2e','#c88a00',5,.72);rond(C,-20,-18,20,'#ffcf2e','#c88a00',5);trait(C,[[-36,-16],[-52,-12],[-36,-8]],'#ff8a1f',5,'#ff8a1f');rond(C,-24,-23,4,'#1c1428')},banane(C){C.lineCap='round';C.strokeStyle='#c89a00';C.lineWidth=27;C.beginPath();C.arc(6,-28,46,.5,2.5);C.stroke();C.strokeStyle='#ffe04a';C.lineWidth=18;C.stroke()},brosse(C){rr(C,-46,2,92,16,'#5ad8ff',8,'#1f8ab8');rr(C,-46,-20,40,22,'#ffffff',4,'#a8b8c8')},cle(C){C.strokeStyle='#ffb81f';C.lineWidth=11;C.beginPath();C.arc(-24,0,17,0,7);C.stroke();trait(C,[[-6,0],[44,0],[44,18]],'#ffb81f',11);trait(C,[[26,0],[26,15]],'#ffb81f',11)},poisson(C){rond(C,-6,0,32,'#5aa0ff','#1f5ab8',5,.62);trait(C,[[22,0],[46,-20],[46,20]],'#1f5ab8',5,'#5aa0ff');rond(C,-20,-5,4,'#1c1428')},etoile(C){trait(C,FO.etoile.map(q=>[q[0]*42,q[1]*42]).concat([[0,-40]]),'#c88a00',5,'#ffcf2e')}};
export const DESSINS=Object.keys(DE);
export const dessin=(C,k,x,y,s=1)=>{C.save();C.translate(x,y);C.scale(s,s);DE[k](C);C.restore()};
// tableaux de cases dessinés avec des dièses
export const motif=s=>s.trim().split('/').map(l=>[...l].map(c=>c=='#'?1:0));
