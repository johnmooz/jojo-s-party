// Commandes tactiles : manche flottant à gauche, A et B à droite, pause, et appui direct sur les choix.
import*as U from'./ui.js';import{etatE}from'./entree.js';import{son}from'./son.js';
export const tac={actif:false,x:0,y:0,a:false,b:false,m:0,q:[]};const P=new Map();let aT=0,bT=0,st=null,mode=false,S=null,qT=0;const now=()=>performance.now();
let enc=null;const marge=c=>{if(!enc){enc=document.createElement('div');enc.style.cssText='position:fixed;visibility:hidden;pointer-events:none;padding-left:env(safe-area-inset-left);padding-right:env(safe-area-inset-right)';document.body.append(enc)}return parseFloat(getComputedStyle(enc)[c])||0};
const bords=()=>{const w=innerWidth,[a]=U.versLogique(marge('paddingLeft')/w,0),[b]=U.versLogique(1-marge('paddingRight')/w,1);return[a,b]};
// Écran d'explication : vrais boutons Jouer et Retour, au doigt comme à la souris.
const BJ=[1330,440,480,112],BR=[110,452,340,100],dans=(r,x,y)=>x>r[0]&&x<r[0]+r[2]&&y>r[1]&&y<r[1]+r[3];
const jouable=()=>S?.pret&&(etatE.auto||S.pret.H.some(j=>j.app=='tac'&&!j.dist))&&S.pret.H.some(j=>!j.dist&&!S.pret.ok.has(j.i)&&(etatE.auto||j.app=='tac'));
export function touche(x,y){if(!mode||!S?.pret)return false;if(dans(BR,x,y)){tac.r=1;return true}if(jouable()&&(dans(BJ,x,y)||x>1290&&y>570)){aT=now()+90;return true}return false}
const bou=(r,t,c)=>{U.pan(...r,{c,r:34,ombre:7,b:'#fff'});U.txt(t,r[0]+r[2]/2,r[1]+r[3]/2+3,54,{b:8})};
const Z=()=>{const[g,d]=bords();return{a:[d-150,850,112],b:[d-345,955,86],m:[g+80,S?.pl&&!S.mj?575:330,52]}};
export const regler=(m,s)=>{if(mode&&!m){P.clear();st=null;tac.q.length=0;tac.x=tac.y=0}mode=m;S=s};
const local=j=>j&&j.type!='ordi'&&!j.dist;
export function bas(e,x,y){// renvoie vrai si le toucher sert au jeu
 if(!mode)return false;if(S?.pret){P.set(e.pointerId,'x');return true}const z=Z();for(const k of['m','a','b'])if(Math.hypot(x-z[k][0],y-z[k][1])<z[k][2]*1.25){P.set(e.pointerId,k);if(k=='a')aT=now()+90;if(k=='b')bT=now()+90;if(k=='m')tac.m=1;return true}
 const m=S?.menu;if(m&&m.R&&local(S.st.J[m.k])){const i=m.R.findIndex(r=>x>r[0]&&x<r[0]+r[2]&&y>r[1]&&y<r[1]+r[3]);if(i>=0){if(!m.ops[i].off&&!tac.q.length){let s=m.s,n=0;while(s!=i&&n++<20){do s=(s+1)%m.ops.length;while(m.ops[s].off);tac.q.push({y:1},{})}tac.q.push({a:1},{});qT=now()}P.set(e.pointerId,'x');return true}}
 if(!S?.mj||S.pret||S.bilan){const r=S?.bilan?.suite&&S.bilan.R2;if(r&&y>r[1]&&y<r[1]+r[3]&&x>r[0]&&x<r[0]+r[2]){const v=x>r[0]+r[2]/2?1:0;if(v!=(S.bilan.sel||0))tac.q.push({x:1},{});tac.q.push({a:1},{});qT=now();P.set(e.pointerId,'x');return true}
  if(S?.bilan&&!r||S?.palmares||S?.inviteDe&&x>U.W*.45){aT=now()+90;P.set(e.pointerId,'x');return true}}
 if(x<U.W*.5){st={id:e.pointerId,x,y,cx:x,cy:y};P.set(e.pointerId,'s')}else P.set(e.pointerId,'x');return true}
export function bouge(e,x,y){if(st?.id==e.pointerId){st.cx=x;st.cy=y;const d=Math.hypot(x-st.x,y-st.y);if(d>120){st.x=x-(x-st.x)/d*120;st.y=y-(y-st.y)/d*120}}}
export function haut(e){P.delete(e.pointerId);if(st?.id==e.pointerId)st=null}
export function lire(){const o={x:0,y:0,a:false,b:false,m:false};if(!mode)return o;const t=now();while(tac.q.length&&t-qT>95){tac.q.shift();qT=t}if(tac.q.length){const q=tac.q[0];return{x:q.x||0,y:q.y||0,a:!!q.a,b:false,m:false}}const V=[...P.values()];o.a=V.includes('a')||t<aT;o.b=V.includes('b')||t<bT;if(st){let x=(st.cx-st.x)/95,y=(st.cy-st.y)/95;const l=Math.hypot(x,y);if(l>.2){if(l>1){x/=l;y/=l}o.x=x;o.y=y}}return o}
export function dessin(){if(!mode)return;if(S?.pret){if(jouable())bou(BJ,'Jouer','#3fbf6f');bou(BR,S.cfg?.mode=='libre'?'Retour':'Pause','#8a5cf6');return}if(etatE.dern!='tactile')return;const{C}=U,z=Z(),V=[...P.values()],[g]=bords();C.save();const rond=(x,y,r,c,t,p)=>{C.globalAlpha=p?.95:.6;C.beginPath();C.arc(x,y,r*(p?.93:1),0,7);C.fillStyle=c;C.fill();C.lineWidth=7;C.strokeStyle='#fff';C.stroke();U.txt(t,x,y+3,r*.95,{b:7})};rond(...z.a,'#3fbf6f','A',V.includes('a'));rond(...z.b,'#ff5f6d','B',V.includes('b'));rond(...z.m,'#6a3fc8','II',V.includes('m'));const x=st?st.x:g+230,y=st?st.y:800;C.globalAlpha=st?.6:.35;C.beginPath();C.arc(x,y,125,0,7);C.fillStyle='rgba(42,22,80,.55)';C.fill();C.lineWidth=7;C.strokeStyle='#fff';C.stroke();C.globalAlpha=st?.95:.6;C.beginPath();C.arc(st?st.cx:x,st?st.cy:y,56,0,7);C.fillStyle='#ffcf2e';C.fill();C.stroke();C.restore()}
