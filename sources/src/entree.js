// Entrées : claviers partagés, manettes, casque. Chaque appareil donne {x,y,a,b,x2(objet),m(menu)}.
export const touches=new Set(),frappes=[];let dern='c1';
addEventListener('keydown',e=>{if(['Tab','F11','F5'].includes(e.code)&&e.code!='F11')e.preventDefault();if(e.code.startsWith('Arrow')||e.code=='Space')e.preventDefault();if(!e.repeat)touches.add(e.code);frappes.push(e);souris.actif=false;etatE.manette=0;etatE.dern='clavier'});
addEventListener('keyup',e=>touches.delete(e.code));addEventListener('blur',()=>touches.clear());
export const souris={x:0,y:0,clic:0,actif:false,molette:0};
const K={c1:{h:'KeyW',b:'KeyS',g:'KeyA',d:'KeyD',a:'Space',e:'KeyE'},c2:{h:'ArrowUp',b:'ArrowDown',g:'ArrowLeft',d:'ArrowRight',a:'Enter',e:'ShiftRight'},c3:{h:'KeyI',b:'KeyK',g:'KeyJ',d:'KeyL',a:'KeyO',e:'KeyU'}};K.c2.a2='NumpadEnter';K.c2.e2='Numpad0';K.c1.e2='ShiftLeft';
export const tactileLu={f:null};export const APP={auto:'Toutes',tac:'Tactile',c1:'Clavier ZQSD',c2:'Clavier flèches',c3:'Clavier IJKL',m0:'Manette 1',m1:'Manette 2',m2:'Manette 3',m3:'Manette 4'};
export const LEG={c1:{a:'Espace',b:'E',d:'ZQSD'},c2:{a:'Entrée',b:'Maj droite',d:'Flèches'},c3:{a:'O',b:'U',d:'IJKL'},m:{a:'A',b:'B',d:'Stick'}};
export const etatE={saisie:0,manette:0,dern:matchMedia('(pointer:coarse)').matches?'tactile':'clavier',auto:0};export const leg=d=>xr.actif||d=='tac'||(etatE.auto&&etatE.dern!='clavier')?LEG.m:LEG[d]||LEG.m;
export const fini={t:0};export const demFini=()=>{fini.t=performance.now()+120};
export const xr={x:0,y:0,a:0,b:0,m:0,actif:false};
export function lire1(d){if(d=='auto'){const r={x:0,y:0,a:false,b:false,m:false};let l=0;for(const k of['c1','c2','tac',...Array.from({length:manettes()},(_,i)=>'m'+i)]){const o=lire1(k),n=Math.hypot(o.x,o.y);if(n>l){l=n;r.x=o.x;r.y=o.y}r.a||=o.a;r.b||=o.b;r.m||=o.m;r.c||=o.c;if(k[0]=='m'&&(o.a||o.b||n))etatE.dern='manette'}return r}if(d=='tac')return tactileLu.f?.()||{x:0,y:0,a:false,b:false,m:false};const o={x:0,y:0,a:false,b:false,m:false};if(d=='xr'){const t=tactileLu.f?.()||{};return{x:t.x||xr.x,y:t.y||xr.y,a:!!xr.a||!!t.a,b:!!xr.b||!!t.b,m:!!xr.m}}if(d[0]=='c'){const k=K[d],t=touches;o.x=(t.has(k.d)?1:0)-(t.has(k.g)?1:0);o.y=(t.has(k.b)?1:0)-(t.has(k.h)?1:0);o.a=t.has(k.a)||(k.a2&&t.has(k.a2));o.b=t.has(k.e)||(k.e2&&t.has(k.e2));if(d=='c1'){o.m=t.has('Escape');o.c=t.has('KeyF')||t.has('Tab')}}
 else{const p=[...(navigator.getGamepads?.()||[])].filter(Boolean)[+d[1]];if(p){const z=v=>Math.abs(v)<.22?0:v,B=i=>!!p.buttons[i]?.pressed;o.x=z(p.axes[0]||0)||(B(15)?1:0)-(B(14)?1:0);o.y=z(p.axes[1]||0)||(B(13)?1:0)-(B(12)?1:0);o.a=B(0)||B(3);o.b=B(1)||B(2);o.m=B(9);o.c=B(8)||B(4)}}
 const l=Math.hypot(o.x,o.y);if(l>1){o.x/=l;o.y/=l}return o}
export const manettes=()=>[...(navigator.getGamepads?.()||[])].filter(Boolean).length;
// commandes de menu, tous appareils confondus
const rep={};export const menu={h:0,b:0,g:0,d:0,a:0,r:0,m:0};let pre={};
export function lireMenu(dt){const e={h:0,b:0,g:0,d:0,a:0,r:0,m:0};for(const d of['c1','c2',...(xr.actif?['xr']:[]),...Array.from({length:manettes()},(_,i)=>'m'+i)]){const o=lire1(d);if(o.y<-.5)e.h=1;if(o.y>.5)e.b=1;if(o.x<-.5)e.g=1;if(o.x>.5)e.d=1;if(o.a)e.a=1;if(o.b&&d[0]!='c')e.r=1;if(d[0]!='c'&&(o.a||o.x||o.y)){etatE.manette=1;if(d!='xr')etatE.dern='manette'}if(o.m){d=='c1'?e.r=1:0;e.m=1}if((o.x||o.y||o.a))souris.actif=false}if(touches.has('Backspace'))e.r=1;
 for(const k in e){if(!e[k]){rep[k]=0;menu[k]=0}else{const f=!pre[k];rep[k]=(rep[k]||0)+dt;menu[k]=f||('hbgd'.includes(k)&&rep[k]>.38&&(rep[k]-=.1)>0)?1:0}}pre=e;return menu}
export const absorber=()=>{for(const k in menu)menu[k]=0;souris.clic=0;frappes.length=0};
