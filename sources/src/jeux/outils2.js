// Aides de la quatrième série : grilles dessinées, pas à pas, arrivées
import{V,borne,lerp,DT}from'../moteur.js';import{son}from'../son.js';import{dir4}from'./b.js';import{dire}from'./outils.js';
const{min,max,floor,abs}=Math,PI=Math.PI;
// un pas de grille par pression (avec répétition si on maintient)
export const pas=(p,rep=.2)=>{const d=dir4(p.inp);if(d<0){p.pdT=0;p.pd_=-1;return-1}if(p.pd_!=d){p.pd_=d;p.pdT=.32;return d}p.pdT-=DT;if(p.pdT<=0){p.pdT=rep;return d}return-1};
// l'ordinateur joue un coup toutes les « d » secondes : f() rend 0..3 (direction), 'a', 'b' ou rien
export const joue=(g,p,o,d,f)=>{p.joT=(p.joT??d*g.h.entre(1,2))-DT;if(p.joT>0)return;p.joT=max(.05,d*g.h.entre(.7,1.35));const r=f();if(r==null)return;if(r=='a')o.a=true;else if(r=='b')o.b=true;else{o.x=[0,1,0,-1][r];o.y=[-1,0,1,0][r]}};
// personnages en rang sous leurs grilles
export const devant=(g,o={})=>{g.J.forEach((p,i)=>{p.x0=(i-(g.n-1)/2)*3.48;p.pos.set(p.x0,0,0);p.cap=0;p.sansMarq=0});g.cam(0,3.6,11,0,3.3,0,40);g.rect(18,3.4,o.sol||'bois:#c48a50',.8)};
export const centre=(g,i)=>960+(i-(g.n-1)/2)*470;
// un cadre par joueur ; f(C,p,x,y,taille) dessine dans un carré de côté 420
export const cadres=(g,u,f,o={})=>{const{C}=u,t=o.t||420,y=o.y||186;g.J.forEach((p,i)=>{const x=centre(g,i)-t/2;u.pan(x-12,y-12,t+24,(o.h||t)+24,{c:o.c||'#fff7e6',b:p.c,e:9,r:26,ombre:8});C.save();C.beginPath();C.roundRect(x,y,t,o.h||t,16);C.clip();f(C,p,x,y,t);C.restore();if(p.fin&&!o.muet){C.save();C.globalAlpha=.8;C.fillStyle='#2a1650';C.beginPath();C.roundRect(x,y,t,o.h||t,16);C.fill();C.restore();u.txt(p.rgA==1?'Premier !':'Fini !',x+t/2,y+(o.h||t)/2-20,72,{b:9,c:'#ffcf2e'});u.txt(p.txt,x+t/2,y+(o.h||t)/2+50,48,{b:7})}})};
export const curseur=(C,x,y,w,h,c,t)=>{C.lineWidth=9;C.strokeStyle='#2a1650';C.beginPath();C.roundRect(x+3,y+3,w-6,h-6,12);C.stroke();C.lineWidth=5;C.strokeStyle=Math.sin(t*9)>0?'#fff':c;C.stroke()};
// course de réflexion : score = 3000 - temps à l'arrivée, sinon progression
export const arrivee=(g,del=22)=>{let ar=0,ta=0;return{fini(p){if(p.fin)return;p.fin=1;p.rgA=++ar;p.score=3000-g.t;p.txt=g.t.toFixed(1)+' s';p.danse='Cheer';p.hum='joie';p.humT=99;son('juste')},tick(){if(ar){ta+=DT;g.del=max(0,del-ta)}if(ar==g.n||ta>del)g.fini()},hud(u){if(ar&&ar<g.n&&g.del<11&&g.phase=='jeu')u.txt('Plus que '+Math.ceil(g.del)+' s',960,700,46,{b:7,c:'#ffcf2e'})}}};
export const FP=(n,m='')=>s=>s>1000?`${(3000-s).toFixed(1)} s`:floor(s)+(n?'/'+n:'')+m;
// chemin le plus court : vois(n) -> [[direction, suivant]…], cle(n) -> texte
export const trajet=(dep,but,vois,cle,lim=20000)=>{const Q=[dep],P=new Map([[cle(dep),null]]);for(let i=0;i<Q.length&&i<lim;i++){const n=Q[i];if(but(n)){const L=[];let k=cle(n),q;while(q=P.get(k)){L.push(q[1]);k=q[0]}return L.reverse()}for(const[d,m]of vois(n)){const k=cle(m);if(!P.has(k)){P.set(k,[cle(n),d]);Q.push(m)}}}return null};
export const chute=(g,p,y=-6)=>{if(p.pos.y<y){son('tombe',.05);g.fx.eclat(V(p.pos.x,y+1,p.pos.z),[p.c,'#ffffff'],14);return true}return false};
