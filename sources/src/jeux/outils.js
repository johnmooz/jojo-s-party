// Aides communes aux mini-jeux de la troisième série
import{T,mat,verni,or,metal,mmonde}from'../rendu.js';import*as F from'../formes.js';import{V,borne,lerp,DT}from'../moteur.js';import{son}from'../son.js';import{ecranDe}from'./a.js';import{dir4,fleche}from'./b.js';import{CEQ}from'../ui.js';
const{boite,cyl}=F,PI=Math.PI,{max,min,floor,abs}=Math;
export const FC=s=>s>1000?`${(3000-s).toFixed(1)} s`:floor(s)+' m';
export const rangee=(g,e=4,z=1.5,cap=PI)=>g.J.forEach((p,i)=>{p.x0=(i-(g.n-1)/2)*e;p.pos.set(p.x0,0,z);p.cap=cap});
export const dire=(p,t,c='#fff',d=1.1)=>{p.jg=t;p.jc=c;p.jt=p.jd=d};
export const bulles=(g,u,y=2.7)=>{for(const p of g.J)if(p.jt>0){p.jt-=1/60;const[a,b]=ecranDe(g,p.pos,y*p.ech);u.txt(p.jg,a,b-(p.jd-p.jt)*45,54,{b:9,c:p.jc})}};
export const manche=(u,k,n)=>u.txt(`Manche ${max(1,min(n,k))}/${n}`,960,165,40,{b:7});
export const couleursEq=g=>{for(const p of g.J)p.marq.material.color.set(CEQ[p.eq])};
export const damier=(g,x,d,z=0)=>{for(let i=0;i<floor(d/.5)*2;i++)g.add(boite(.5,.02,.5,(i+(i>>1))%2?'#1a1430':'#ffffff',x+(i%2)*.5,.03,z-d/2+.25+(i>>1)*.5,.005))};
// course vue de côté : chacun son couloir, on avance vers la droite
export function piste(g,L,o={}){const e=o.e||1.9,d=g.n*e+1;if(!o.nu){g.rect(L+18,d,o.tex||'terre',1,{x:L/2-1,ech:5});for(let i=1;i<g.n;i++)g.add(boite(L+16,.02,.09,'#ffffff',L/2-1,.02,(i-g.n/2)*e,.005))}damier(g,L,d-.4);for(const s of[-1,1])g.add(cyl(.16,.16,5,verni('#ff4a5e'),L+.4,2.5,s*(d/2-.1)));g.add(boite(.3,1.1,d+.3,verni('#ff4a5e'),L+.4,5,0));o.bord?.(d);
 g.J.forEach((p,i)=>{p.d=0;p.z0=(i-(g.n-1)/2)*e;p.pos.set(0,0,p.z0);p.cap=PI/2});let ar=0,ta=0,cx=4;
 return{fin(){for(const p of g.J){if(p.fin)continue;p.score=p.d;if(p.d>=L){p.fin=1;ar++;p.score=3000-g.t;p.txt=g.t.toFixed(1)+' s';p.danse='Cheer';son('juste')}}if(ar)ta+=DT;if(ar==g.n||ta>8)g.fini()},
  cam(h=7.5,z=13.5,y=1){const D=g.J.map(p=>min(L,p.d)),m=max(...D),q=min(...D),c=min(L-1,max(m-6,(m+q)/2)+3);cx=g.phase=='jeu'||g.phase=='fin'?lerp(cx,c,.08):4;g.cam(cx,h,z,cx,y,0,44);g.suivre=V(cx,0,0)}}}
// questions à trois réponses : gauche, haut, droite
export function quiz(g,N,o){let k=0,ph=0,t=.6,q=null,rg=0;const lire=I=>{const d=dir4(I);return d==3?0:d==0?1:d==1?2:-1},ok=o.ok||[0,1,2];for(const p of g.J){p.rep=-1;p.anim=null}
 const Q={get ph(){return ph},get t(){return t},get q(){return q},get k(){return k},
 tick(){t-=DT;if(ph==0){if(t<=0){if(k>=N)return g.fini();q=o.poser(k++);ph=1;t=q.d;rg=0;for(const p of g.J){p.rep=-1;p.rt=null;p.lib=0}}}else if(ph==1){o.montre?.(q,t);if(t<=0){ph=2;t=q.T||5;son('cloche');o.ouvre?.(q)}}
  else if(ph==2){for(const p of g.J){const r=lire(p.inp);if(r<0)p.lib=1;if(p.rep<0&&p.lib&&ok.includes(r)){p.rep=r;p.or=rg++;son('valide',.05)}}if(t<=0||g.J.every(p=>p.rep>=0)){ph=3;t=2;o.corrige?.(q);let j=0;const L=g.J.filter(p=>p.rep==q.r).sort((a,b)=>a.or-b.or);for(const p of g.J){const i=L.indexOf(p);if(i>=0){const v=3+max(0,2-i);p.score+=v;dire(p,'+'+v,'#8aff8a',1.6);g.une(p,'Cheer',1.2);p.hum='joie';p.humT=1.4;j=1}else{dire(p,p.rep<0?'Trop tard':'Raté','#ff8a9a',1.6);g.une(p,'Hit_A',.7);p.hum='triste';p.humT=1.4}}son(j?'juste':'erreur')}}
  else if(t<=0){ph=0;t=.35;o.range?.(q)}},
 hud(u,C,pos){manche(u,k,N);if(ph==2){u.txt(Math.ceil(t),960,225,54,{b:8,c:'#ffcf2e'});for(const p of g.J)if(p.rep>=0){const[a,b]=ecranDe(g,p.pos,2.7);u.txt('Choisi',a,b,40,{b:7,c:'#ffcf2e'})}}if(ph>=2&&pos)for(const r of ok)fleche(C,pos[r][0],pos[r][1],[3,0,1][r],1.15,ph==3&&q.r==r?'#5aff7a':'#ffcf2e');if(ph==3)for(const p of g.J)if(p.rep>=0){const[a,b]=ecranDe(g,p.pos,3.6);fleche(C,a,b,[3,0,1][p.rep],.8,p.rep==q.r?'#5aff7a':'#ff6a7a')}bulles(g,u)},
 ia(p,I){if(ph!=2||p.rep>=0)return;p.rt??=g.niv(p,2.2,1.5,1,.6)*g.h.entre(.7,1.5);p.rt-=DT;if(p.rt<0){const r=g.chance(p,...(o.ch||[.5,.7,.86,.96]))?q.r:g.h.pick(ok);I.x=r==0?-1:r==2?1:0;I.y=r==1?-1:0}}};return Q}
export const barre=(u,g,p,v,c,o={})=>{const[a,b]=ecranDe(g,p.pos,o.y||2.6),w=o.w||170,{C}=u;u.pan(a-w/2,b-15,w,30,{c:'#3a2468',r:15,e:5,ombre:3});if(o.zone){C.fillStyle='rgba(120,255,140,.75)';C.fillRect(a-w/2+w*o.zone[0],b-10,w*(o.zone[1]-o.zone[0]),20)}C.fillStyle=c;u.rr(a-w/2+5,b-10,max(10,(w-10)*min(1,max(0,v))),20,10);if(!o.curseur)C.fill();else{C.fillRect(a-w/2+w*v-5,b-20,10,40)}};
