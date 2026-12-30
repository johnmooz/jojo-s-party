// Petites scènes « comment en est-on arrivé là ? » jouées juste avant chaque mini-jeu. Purement visuel : n'influence jamais la partie.
import{T,cam,mat,verni,or,metal,mmonde}from'./rendu.js';import{Perso,PERSOS}from'./perso.js';import{theme}from'./decor.js';import{Fx}from'./fx.js';import*as F from'./formes.js';import*as U from'./ui.js';import{son}from'./son.js';import{V,DT,lerp,borne}from'./moteur.js';import{HIST}from'./histoires.js';import'./histoires2.js';import'./histoires3.js';import'./histoires4.js';
const PI=Math.PI,{sin,cos,max,min,abs}=Math,dx=u=>u*u*(3-2*u),RAB={x:0,y:0,z:0};
const insec=t=>t.replace(/ ([!?:;\u00bb])/g,'\u00a0$1').replace(/\u00ab /g,'«\u00a0');
function bulle(t){t=insec(t);const e=document.createElement('canvas'),x=e.getContext('2d'),S=60;x.font=S+'px Lilita';const L=[];let k='';for(const m of t.split(' ')){const q=k?k+' '+m:m;if(x.measureText(q).width>560&&k){L.push(k);k=m}else k=q}L.push(k);const w=max(90,...L.map(l=>x.measureText(l).width))+70,h=L.length*68+40;e.width=w+16;e.height=h+50;x.font=S+'px Lilita';x.lineWidth=10;x.lineJoin='round';x.strokeStyle='#2a1650';x.fillStyle='#ffffff';x.beginPath();x.roundRect(8,8,w,h,40);x.stroke();x.beginPath();x.moveTo(w/2-22,h+2);x.lineTo(w/2+8,h+38);x.lineTo(w/2+30,h+2);x.closePath();x.stroke();x.fill();x.beginPath();x.roundRect(8,8,w,h,40);x.fill();x.fillStyle='#2a1650';x.textAlign='center';x.textBaseline='middle';L.forEach((l,i)=>x.fillText(l,w/2+8,8+20+34+i*68));const c=new T.CanvasTexture(e);c.colorSpace=T.SRGBColorSpace;const s=new T.Sprite(new T.SpriteMaterial({map:c,transparent:true,depthTest:false,toneMapped:false,fog:false}));s.center.set(.5,0);s.userData.r=e.width/e.height;s.userData.h=e.height/118*.62;s.renderOrder=20;return s}
class Scene_{
 constructor(P,J,plan){this.th=plan.th;const sc=this.sc=new T.Scene();this.dec=theme(sc,plan.th,{r:9.5,y:0,ombre:13});this.fx=new Fx(sc);this.J=J;this.ns=J.length;this.T=0;const D={plage:'sable',nuages:'neige',volcan:'roche'}[plan.th];if(D){const y=plan.th=='nuages'?.0:0;sc.add(F.cyl(9,9.6,1.6,mmonde(D,4),0,y-.8,0,64));if(plan.th!='volcan')this.dec.g.position.y=-.9}this.A=J.map(j=>this.act(j.perso));this.X=[];this.monte(plan)}
 act(id){const q=new Perso(id);this.sc.add(q.g);return{q,p:V(),cap:0,capV:0,rx:0,rz:0,ry:0,s:1,vis:true,an:'Idle',ao:{},hum:'normal'}}
 monte(plan){this.root?.removeFromParent();this.root=new T.Group();this.sc.add(this.root);this.t=0;this.L=[];this.tard=[];this.B=[];this.sec=0;this.C=[[0,2.7,9.8],[0,1.5,0],[0,2.5,8.8],[0,1.5,0]];for(const a of[...this.A,...this.X.filter(Boolean)]){Object.assign(a,{cap:0,capV:null,rx:0,rz:0,ry:0,s:1,vis:true,an:'Idle',ao:{},hum:'normal',dc:0,pv:0});a.p.set(0,0,0)}for(const a of this.X)if(a)a.vis=false;this.d=plan.d||4.3;this.gr();plan.f(this);this.L.sort((a,b)=>a.t0-b.t0||a.o-b.o);this.maj(0)}
 // qui : numéro, liste, '*' (tous) ou acteur supplémentaire
 qui(i){return i==='*'?this.A:Array.isArray(i)?i.map(k=>this.A[k]).filter(Boolean):typeof i=='object'?[i]:this.A[i]?[this.A[i]]:[]}
 nom(i){return this.J[i%this.ns].nom}
 x(k){return this.X[k]??=(()=>{const L=PERSOS.filter(p=>!this.J.some(j=>j.perso==p.id)),a=this.act(L[(k+1)%L.length].id);a.vis=false;return a})()}
 add(t0,t1,f,fin){this.L.push({t0,t1,f,fin,o:this.L.length});return this}
 ev(t,f){return this.add(t,t,f)}
 pl(i,x,z=0,cap=0,an='Idle',hum='normal'){for(const a of this.qui(i)){a.vis=true;a.p.set(x,0,z);a.cap=cap;a.an=an;a.hum=hum}return this}
 y(i,y){for(const a of this.qui(i))a.p.y=y;return this}
 gr(e=1.8,z=0,cap=0,an='Idle',x=0){const n=this.A.length;this.A.forEach((a,k)=>this.pl(a,x+(k-(n-1)/2)*e,z,cap,an));return this}
 en(t0=0,t1=1.3,de=-10,e=1.8,z=0,x=0){const n=this.A.length;this.A.forEach((a,k)=>{const X=x+(k-(n-1)/2)*e;this.pl(a,X+de,z);this.va(a,t0,t1+k*.05,X,z)});return this}
 va(i,t0,t1,x,z=0,o={}){const L=this.qui(i),n=L.length,e=n>1?o.e??1.5:0;L.forEach((a,k)=>{let q;const X=x+(k-(n-1)/2)*e;this.add(t0,t1,u=>{q??=a.p.clone();a.cap=o.cap??Math.atan2(X-q.x,z-q.z);a.p.x=lerp(q.x,X,u);a.p.z=lerp(q.z,z,u);const v=Math.hypot(X-q.x,z-q.z)/(t1-t0);a.an=o.an||(v>3?'Running_A':'Walking_A');a.ao={v:v>3?borne(v/5.5,.8,1.9):borne(v/1.8,.7,1.6)}},()=>{a.an=o.fin||'Idle';a.ao={};a.cap=o.c2??0})});return this}
 fu(t,x=11,d=1.2){this.A.forEach((a,k)=>{const D=t+k*.08;let q;this.add(D,D+d,u=>{q??=a.p.clone();a.cap=x>0?PI/2:-PI/2;a.p.x=lerp(q.x,q.x+x,u);a.an='Running_A';a.ao={v:1.8}},()=>{a.vis=false})});return this}
 an(i,t,an,d=0,o={}){for(const a of this.qui(i)){this.ev(t,()=>{a.an=an;a.ao={une:d>0&&d<9?1:0,force:1,...o};a.nv=1});if(d>0&&d<9)this.ev(t+d,()=>{a.an='Idle';a.ao={}})}return this}
 hu(i,t,h){for(const a of this.qui(i))this.ev(t,()=>a.hum=h);return this}cap(i,t,c){for(const a of this.qui(i))this.ev(t,()=>a.cap=c);return this}
 dis(i,t){for(const a of this.qui(i))this.ev(t,()=>a.vis=false);return this}voit(i,t){for(const a of this.qui(i)){a.vis=false;this.ev(t,()=>a.vis=true)}return this}
 di(i,t,txt,d=1.9){const a=typeof i=='object'?i:this.A[i%this.ns],s=bulle(txt);s.visible=false;this.root.add(s);this.B.push({s,a,t0:t,t1:t+d,dit:0});return this}
 sa(i,t0,d,x,y,z,h=2,tours=0,o={}){const L=this.qui(i),n=L.length,e=n>1?o.e??1.5:0;L.forEach((a,k)=>{let q;const D=t0+k*(o.s??.07),X=x+(k-(n-1)/2)*e;this.add(D,D+d,u=>{if(!q){q=a.p.clone();if(!o.muet)son('saut')}a.p.set(lerp(q.x,X,u),lerp(q.y,y,u)+4*h*u*(1-u),lerp(q.z,z,u));a.an=o.an||'Jump_Idle';a.ao={};a.rz=tours*2*PI*u;if(tours)a.pv=1},()=>{a.rz=0;a.pv=0;a.an=o.fin||'Idle';if(!o.haut)this.fx.fumee(a.p,5,'#ffffff',.4)})});return this}
 // accessoires
 o(n,h=1,x=0,y=0,z=0,ry=0){const m=F.obj(n,h,x,y,z,ry);this.root.add(m);return m}
 m(m,x=0,y=0,z=0,ry=0){m.position.set(x,y,z);m.rotation.y=ry;const g=F.grp(m);m.position.set(0,0,0);g.position.set(x,y,z);this.root.add(g);return g}
 mv(o,t0,t1,c,ease=dx){let q;return this.add(t0,t1,u=>{q??={x:o.position.x,y:o.position.y,z:o.position.z,rx:o.rotation.x,ry:o.rotation.y,rz:o.rotation.z,s:o.scale.x};const k=ease(u);for(const p in c){const v=lerp(q[p],c[p],k);if(p=='s')o.scale.setScalar(max(.001,v));else if(p[0]=='r')o.rotation[p[1]]=v;else o.position[p]=v}})}
 ar(o,t0,t1,x,y,z,h=2,sp=0){let q;return this.add(t0,t1,u=>{q??=o.position.clone();o.position.set(lerp(q.x,x,u),lerp(q.y,y,u)+4*h*u*(1-u),lerp(q.z,z,u));if(sp)o.rotation.z=sp*2*PI*u})}
 ch(o,t,d=.55,h=9){const y=o.position.y;o.visible=false;return this.add(t,t+d,u=>{o.visible=true;o.position.y=y+h*(1-u*u)},()=>{this.fx.fumee(o.position,12,'#ffffff',.8);son('choc');this.sec=max(this.sec,.7)})}
 ap(o,t){const s=o.scale.x;o.visible=false;return this.add(t,t+.35,u=>{if(!o.visible){o.visible=true;son('pop')}o.scale.setScalar(max(.001,s*(1+.35*sin(u*PI))*min(1,u*1.6)))},()=>o.scale.setScalar(s))}
 no(o,t){return this.ev(t,()=>o.visible=false)}
 su(i,o,x=0,y=0,z=0,t0=0,t1=99,an){const v=V();for(const a of this.qui(i))this.tard.push(()=>{if(this.t<t0||this.t>t1)return;v.set(x,y,z);if(!o.userData.droit)v.applyEuler(o.rotation);v.add(o.position);a.p.copy(v);a.cap=a.capV=(o.userData.droit?0:o.rotation.y)+(a.dc||0);if(an){a.an=an;a.ao={}}});return this}
 bord(o,y=1,e=.9,z=0,an,t0=0,t1=99){const n=this.A.length;this.A.forEach((a,k)=>this.su(a,o,(k-(n-1)/2)*e,y,z,t0,t1,an));return this}
 dans(i,c){for(const a of this.qui(i))a.dc=c;return this}
 li(o,a,x=0,y=0,z=0,t0=0,t1=99){this.tard.push(()=>{if(this.t<t0||this.t>t1)return;const q=this.qui(a)[0];if(q)o.position.set(q.p.x+x,q.p.y+y,q.p.z+z)});return this}
 tr_(o,t0,t1,k=.06){const q=o.position.clone();return this.add(t0,t1,()=>{o.position.x=q.x+(Math.random()-.5)*k*2;o.rotation.z=(Math.random()-.5)*k},()=>{o.position.x=q.x;o.rotation.z=0})}
 to(o,ax='y',v=3,t0=0,t1=99){return this.add(t0,t1,(u,dt)=>o.rotation[ax]+=v*dt)}
 // effets
 so(t,n){return this.ev(t,()=>son(n))}se(t,f=1){return this.ev(t,()=>this.sec=f)}
 bo(t,x=0,y=.5,z=0,r=1.6){return this.ev(t,()=>{this.fx.boum({x,y,z},r);son('boum');this.sec=1})}
 po(t,x=0,y=.6,z=0,c='#ffffff',s=1){return this.ev(t,()=>{this.fx.fumee({x,y,z},22,c,s);son('pop')})}
 ec(t,x=0,y=1,z=0,c='#ffd23a',n=26){return this.ev(t,()=>{this.fx.eclat({x,y,z},c,n);son('magie')})}
 co(t,x=0){return this.ev(t,()=>this.fx.confettis(x,6,0,70,9))}
 // gags de groupe
 pe(t,d=.7,i='*'){for(const a of this.qui(i)){let q;this.add(t,t+.35,u=>{q??=a.p.y;a.p.y=q+1.6*u*(1-u);a.hum='surpris'});this.an(a,t,'Hit_A',d)}return this.so(t,'choc')}
 jo(t,i='*'){return this.an(i,t,'Cheer').hu(i,t,'joie')}
 tr(t,x=0,z=0,r=3.2,i='*'){const d=F.disque(r,new T.MeshBasicMaterial({color:'#0a0614'}),0,.02,0),g=this.m(d,x,.0,z);g.visible=false;this.add(t,t+.25,u=>{g.visible=true;g.scale.setScalar(max(.01,u))});this.so(t,'pop');for(const[k,a]of this.qui(i).entries()){let q;this.hu(a,t,'surpris').an(a,t,'Jump_Idle');this.add(t+.55+k*.06,t+1.35+k*.06,u=>{q??=a.p.clone();a.p.x=lerp(q.x,x+(q.x-x)*.5,u);a.p.z=lerp(q.z,z,u);a.s=1-u*u;a.p.y=q.y+.9*u-1.6*u*u},()=>a.vis=false)}return this.so(t+.6,'tombe')}
 as(t,x=0,y=3,z=-2,i='*'){for(const[k,a]of this.qui(i).entries()){let q;const D=t+k*.18;this.hu(a,t,'surpris');this.add(D,D+.95,u=>{q??=a.p.clone();const w=u*u,A=u*7+k,R=(1-u)*1.1*min(1,u*4);a.p.set(lerp(q.x,x,w)+cos(A)*R,lerp(q.y,y,w)+u*(1-u)*1.5,lerp(q.z,z,w)+sin(A)*R);a.rz=u*9;a.pv=1;a.s=1-w*.96;a.an='Jump_Idle';a.ao={}},()=>{a.vis=false;this.fx.eclat({x,y,z},'#ffffff',10);son('pop')})}return this.so(t,'vent')}
 ej(t,x=0,h=14,i='*'){for(const[k,a]of this.qui(i).entries()){let q;this.hu(a,t,'surpris');this.add(t+k*.05,t+1.1+k*.05,u=>{q??=a.p.clone();a.p.set(q.x+x*u+(k-1.5)*u*1.5,q.y+h*u,q.z-u*3);a.rz=u*(k%2?9:-9);a.pv=1;a.an='Jump_Idle';a.ao={}},()=>a.vis=false)}return this.so(t,'ressort')}
 ca(p,l=[0,1.5,0],p2=p,l2=l){this.C=[p,l,p2,l2];return this}
 maj(dt){this.t+=dt;this.T+=dt;const t=this.t;for(const e of this.L){if(t<e.t0||e.ok)continue;if(e.t1==e.t0){e.ok=1;e.f();continue}const u=min(1,(t-e.t0)/(e.t1-e.t0));e.f(u,dt);if(u>=1){e.ok=1;e.fin?.()}}for(const f of this.tard)f();
  for(const a of[...this.A,...this.X]){if(!a)continue;const g=a.q.g;g.visible=a.vis;if(!a.vis)continue;let d=a.cap-(a.capV??a.cap);d=Math.atan2(sin(d),cos(d));a.capV=(a.capV??a.cap)+d*min(1,dt*12);g.rotation.set(a.rx,a.capV+a.ry,0);g.scale.setScalar(max(.01,a.s));g.position.copy(a.p);if(a.rz){g.rotation.z=a.rz;if(a.pv){g.position.x+=sin(a.rz)*a.s;g.position.y+=(1-cos(a.rz))*a.s}}a.q.humeur(a.hum);a.q.play(a.an,a.nv?a.ao:{...a.ao,force:0});a.nv=0;a.q.tick(dt)}
  for(const b of this.B){const k=t-b.t0,s=b.s;s.visible=k>0&&t<b.t1&&b.a.vis;if(!s.visible)continue;if(!b.dit){b.dit=1;son('bouge')}const e=min(1,k*7),w=s.userData.h*(1+.18*sin(e*PI))*e;s.scale.set(w*s.userData.r,w,1);s.position.set(b.a.p.x,min(b.a.p.y+2.2*b.a.s,4.05-w),b.a.p.z);const lim=max(0,4.9-w*s.userData.r/2);s.position.x=borne(s.position.x,-lim,lim)}
  this.dec.tick(this.T);this.fx.tick(dt);this.sec=max(0,this.sec-dt*2.2)}
 camera(){const[p,l,q,m]=this.C,k=dx(min(1,this.t/this.d)),f=i=>lerp(p[i],q[i],k),g=i=>lerp(l[i],m[i],k);cam.position.set(f(0),f(1),f(2));if(this.sec>0)cam.position.add(V(Math.random()-.5,Math.random()-.5,0).multiplyScalar(this.sec*.4));cam.lookAt(g(0),g(1),g(2));if(cam.fov!=38){cam.fov=38;cam.updateProjectionMatrix()}}
 fermer(){for(const a of[...this.A,...this.X])a?.q.fin();this.sc.traverse(o=>{if(o.isInstancedMesh)o.dispose?.();if(o.geometry?.userData.jet)o.geometry.dispose();if(o.userData.matJet)o.material.dispose();if(o.isSprite){o.material.map?.dispose();o.material.dispose()}if(o.shadow?.map){o.shadow.map.dispose();o.shadow.map=null}});this.fx.g.dispose();this.fx.m.material.dispose()}}
// arrivée dans la vraie arène
const ARR={chute:(u,k)=>[0,15*(1-u*u),0,0],vrille:(u,k)=>[0,14*(1-u),0,(1-u)*(k%2?12:-12)],bond:(u,k)=>[(k%2?1:-1)*9*(1-u),7*4*u*(1-u)*.5,0,(1-u)*(k%2?6.28:-6.28)],ballon:(u,k)=>[sin(u*7+k)*.6*(1-u),11*(1-u),0,0],pouf:(u,k)=>[0,u<.55?99:0,0,0]};
export class Cine{
 constructor(def,J,g){this.def=def;this.J=J;this.g=g;const H=HIST[def.id]||HIST.defaut;this.P=H.slice(0,-1);this.fin=H[H.length-1];this.i=0;this.t=0;this.fini=false;this.v=new Set();this.dur=[...this.P.map(p=>p.d||4.3),2.9]}
 tick(){this.t+=DT;if(this.t>=this.dur[this.i]){this.t=0;this.i++;if(this.i>=this.dur.length)this.fini=true}}
 get arene(){return this.i>=this.P.length}
 texte(){const p=this.arene?this.fin[1]:this.P[this.i].t,f=typeof p=='function'?p:()=>p;return insec(f({nom:i=>this.J[i%this.J.length].nom}))}
 rendu(dt){if(!this.arene){const p=this.P[this.i];if(this.vu!=this.i){this.vu=this.i;if(this.s&&this.s.th==p.th)this.s.monte(p);else{this.s?.fermer();this.s=new Scene_(this,this.J,p)}dt=0}else this.s.maj(dt);this.s.camera();return this.s.sc}
  if(this.s){this.s.fermer();this.s=null}const g=this.g,m=ARR[this.fin[0]];g.sync(dt);g.J.forEach((p,k)=>{const D=.25+k*.16,L=this.fin[0]=='ballon'?1.7:1.05,u=borne((this.t-D)/L,0,1),o=p.perso.g;p.marq.visible=false;p.af??={};if(u<1){const[x,y,z,r]=m(u,k);o.position.x+=x;o.position.y+=y;o.position.z+=z;o.rotation.z+=r;o.visible=y<90&&!p.cache;p.hum='surpris';p.humT=.6;p.perso.play('Jump_Idle',{fondu:.1});if(this.fin[0]=='ballon'){if(!p.af.b){p.af.b=F.ballon(p.c,.55);p.af.b.add(F.cyl(.012,.012,1,'#ffffff',0,-1.2,0,6));g.root.add(p.af.b)}p.af.b.position.set(o.position.x,o.position.y+3.5,o.position.z)}}else if(!p.af.ok){p.af.ok=1;g.fx.fumee(p.pos,12,'#ffffff',.7);son(this.fin[0]=='pouf'?'magie':'atterrit');if(!['ballon','pouf'].includes(this.fin[0]))g.sec=max(g.sec,.6);p.geste=.8;p.gesteA=this.fin[0]=='chute'||this.fin[0]=='vrille'?'Hit_A':'Cheer';p.gesteO={une:1,force:1};p.gesteN=1}
   if(p.af.b&&u>=1)p.af.b.position.y+=dt*4});g.camera(dt,true);return g.sc}
 nettoie(){for(const p of this.g.J)p.af?.b?.removeFromParent()}
 hud(H){const u=U,{C}=u,t=this.t,d=this.dur[this.i],k=this.arene?min(1,t*5):min(1,t*5,(d-t)*6);C.fillStyle='#140828';C.fillRect(-1500,-1000,5000,1090);C.fillRect(-1500,872,5000,1500);u.txt('Comment en est-on arrivé là ?',960,48,44,{c:'#ffcf2e',b:6});u.para(this.texte(),960,930,46,1240,{c:'#fff7e6'});
  if(k<1){const r=max(0,k)*1300;C.save();C.fillStyle='#140828';C.beginPath();C.rect(-1500,-1000,5000,3200);C.arc(960,480,max(1,r),0,7);C.fill('evenodd');C.restore()}}
 fermer(){this.s?.fermer();this.s=null;this.nettoie()}}
