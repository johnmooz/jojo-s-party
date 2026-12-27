// Forge : modèle les personnages par champs de distance, calcule maillage, occlusion et poids d'animation.
import fs from'fs';import{MeshoptSimplifier as MS}from'meshoptimizer';await MS.ready;import{PERSOS}from'./persos.mjs';
const J={root:[0,0,0],hips:[0,.406,0],spine:[0,.598,0],chest:[0,.973,0],head:[0,1.242,0],'upperarm.l':[.212,1.107,0],'lowerarm.l':[.454,1.107,0],'wrist.l':[.714,1.107,0],'upperleg.l':[.171,.52,0],'lowerleg.l':[.171,.292,0],'foot.l':[.171,.146,-.03]};
export const OS=['hips','spine','chest','head','upperarm.l','lowerarm.l','wrist.l','upperleg.l','lowerleg.l','foot.l','upperarm.r','lowerarm.r','wrist.r','upperleg.r','lowerleg.r','foot.r'];
const {sqrt,abs,min,max,hypot,cos,sin,exp}=Math;
function mk(p){ // renvoie distance(x,y,z)
 let[t,...a]=p.s;const R=p.r?rot(p.r):null,o=p.o||[0,0,0];let f;
 if(t=='e'){const[cx,cy,cz,rx,ry,rz]=a,ix=1/rx,iy=1/(ry??rx),iz=1/(rz??rx),mn=min(rx,ry??rx,rz??rx);f=(x,y,z)=>{x-=cx;y-=cy;z-=cz;if(R)[x,y,z]=R(x,y,z);const k0=hypot(x*ix,y*iy,z*iz),k1=hypot(x*ix*ix,y*iy*iy,z*iz*iz);return k1<1e-6?-mn:k0*(k0-1)/k1}}
 else if(t=='c'){const[ax,ay,az,bx,by,bz,r1,r2=r1]=a,dx=bx-ax,dy=by-ay,dz=bz-az,l=1/(dx*dx+dy*dy+dz*dz);f=(x,y,z)=>{x-=ax;y-=ay;z-=az;const h=max(0,min(1,(x*dx+y*dy+z*dz)*l));return hypot(x-dx*h,y-dy*h,z-dz*h)-(r1+(r2-r1)*h)}}
 else if(t=='b'){const[cx,cy,cz,hx,hy,hz,q=.03]=a;f=(x,y,z)=>{x-=cx;y-=cy;z-=cz;if(R)[x,y,z]=R(x,y,z);const X=abs(x)-hx+q,Y=abs(y)-hy+q,Z=abs(z)-hz+q;return hypot(max(X,0),max(Y,0),max(Z,0))+min(max(X,Y,Z),0)-q}}
 else if(t=='t'){const[cx,cy,cz,R0,r,sy=1]=a;f=(x,y,z)=>{x-=cx;y-=cy;z-=cz;if(R)[x,y,z]=R(x,y,z);return hypot(hypot(x,z)-R0,y/sy)-r}}
 else if(t=='k'){const[cx,cy,cz,h,r1,r2,q=.02]=a;f=(x,y,z)=>{x-=cx;y-=cy;z-=cz;if(R)[x,y,z]=R(x,y,z);const u=max(0,min(1,y/h)),r=r1+(r2-r1)*u-q,d=hypot(x,z)-r,e=max(-y,y-h)+q;return hypot(max(d,0),max(e,0))+min(max(d,e),0)-q}}
 if(p.ec){const g=f,e=p.ec;f=(x,y,z)=>abs(g(x,y,z))-e} // coque
 if(p.cut){const g=f,[i,v,s]=p.cut;f=(x,y,z)=>max(g(x,y,z),s*([x,y,z][i]-v))}
 return f}
function rot([a,b,c]){const A=cos(a),B=sin(a),C=cos(b),D=sin(b),E=cos(c),F=sin(c);return(x,y,z)=>{let t=y*A+z*B;z=-y*B+z*A;y=t;t=x*C-z*D;z=x*D+z*C;x=t;t=x*E+y*F;y=-x*F+y*E;return[t,y,z]}}
const mirP=p=>{const q=structuredClone(p),a=q.s;a[1]*=-1;if(a[0]=='c')a[4]*=-1;if(q.r){q.r[1]*=-1;q.r[2]*=-1}if(q.b)q.b=q.b.replace('.l','.r');delete q.m;if(q.cut&&q.cut[0]==0){q.cut[1]*=-1;q.cut[2]*=-1}return q};
const smin=(a,b,k)=>{const h=max(k-abs(a-b),0)/k;return min(a,b)-h*h*k*.25};
const hex=h=>[1,3,5].map(i=>{const v=parseInt(h.slice(i,i+2),16)/255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4});
const MAT={peau:[.52,0,.35],tissu:[.82,0,.75],cuir:[.45,0,.15],poil:[.75,0,1],plast:[.22,0,0],metal:[.28,1,0],lisse:[.35,0,.2],lueur:[.3,0,-1]};
function champ(ps){const fs=ps.map(p=>({f:mk(p),k:p.k??.03,sub:p.sub}));return(x,y,z)=>{let d=9;for(const p of fs){const e=p.f(x,y,z);if(p.sub)d=-smin(-d,e,p.k);else d=d>8?e:smin(d,e,p.k)}return d}}
function boite(ps){const m=[9,9,9],M=[-9,-9,-9];for(const p of ps){if(p.sub)continue;const[t,...a]=p.s;let pts=[];if(t=='c'){const r=max(a[6],a[7]??a[6]);pts=[[a[0],a[1],a[2],r,r,r],[a[3],a[4],a[5],r,r,r]]}else if(t=='t'){const r=a[3]+a[4]*max(1,a[5]??1);pts=[[a[0],a[1],a[2],r,r,r]]}else if(t=='k'){const r=hypot(a[3],max(a[4],a[5]));pts=[[a[0],a[1],a[2],r,r,r]]}else{let x=a[3],y=a[4]??x,z=a[5]??x;if(p.r)x=y=z=t=='b'?hypot(x,y,z):max(x,y,z);pts=[[a[0],a[1],a[2],x,y,z]]}
 for(const q of pts)for(let i=0;i<3;i++){m[i]=min(m[i],q[i]-q[i+3]);M[i]=max(M[i],q[i]+q[i+3])}}return[m.map(v=>v-.05),M.map(v=>v+.05)]}
function filet(F,[m,M],h){const n=[0,1,2].map(i=>Math.ceil((M[i]-m[i])/h)+1),[a,b,c]=n,V=new Float32Array(a*b*c);let q=0;for(let k=0;k<c;k++)for(let j=0;j<b;j++)for(let i=0;i<a;i++)V[q++]=F(m[0]+i*h,m[1]+j*h,m[2]+k*h);
 const id=new Int32Array(a*b*c).fill(-1),P=[],I=[],at=(i,j,k)=>i+a*(j+b*k);
 const CO=[[0,0,0],[1,0,0],[0,1,0],[1,1,0],[0,0,1],[1,0,1],[0,1,1],[1,1,1]],ED=[[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]];
 for(let k=0;k<c-1;k++)for(let j=0;j<b-1;j++)for(let i=0;i<a-1;i++){const v=CO.map(o=>V[at(i+o[0],j+o[1],k+o[2])]);let s=0;for(const e of v)s+=e<0;if(!s||s==8)continue;let x=0,y=0,z=0,w=0;for(const[u,t]of ED)if((v[u]<0)!=(v[t]<0)){const f=v[u]/(v[u]-v[t]),A=CO[u],B=CO[t];x+=A[0]+(B[0]-A[0])*f;y+=A[1]+(B[1]-A[1])*f;z+=A[2]+(B[2]-A[2])*f;w++}
  let p=[m[0]+(i+x/w)*h,m[1]+(j+y/w)*h,m[2]+(k+z/w)*h];for(let e=0;e<2;e++){const d=F(...p),g=grad(F,p);for(let i=0;i<3;i++)p[i]-=max(-h*.6,min(h*.6,d))*g[i]}id[at(i,j,k)]=P.length;P.push(p)}
 const quad=(A,B,C,D,f)=>{if(min(A,B,C,D)<0)return;f?I.push(A,B,C,A,C,D):I.push(A,C,B,A,D,C)};
 for(let k=1;k<c-1;k++)for(let j=1;j<b-1;j++)for(let i=1;i<a-1;i++){const s=V[at(i,j,k)]<0;if(s!=(V[at(i+1,j,k)]<0))quad(id[at(i,j-1,k-1)],id[at(i,j,k-1)],id[at(i,j,k)],id[at(i,j-1,k)],s);if(s!=(V[at(i,j+1,k)]<0))quad(id[at(i-1,j,k-1)],id[at(i-1,j,k)],id[at(i,j,k)],id[at(i,j,k-1)],s);if(s!=(V[at(i,j,k+1)]<0))quad(id[at(i-1,j-1,k)],id[at(i,j-1,k)],id[at(i,j,k)],id[at(i-1,j,k)],s)}
 return{P,I}}
function grad(F,[x,y,z],e=.003){const a=F(x+e,y,z)-F(x-e,y,z),b=F(x,y+e,z)-F(x,y-e,z),c=F(x,y,z+e)-F(x,y,z-e),l=hypot(a,b,c)||1;return[a/l,b/l,c/l]}
const META={},morceaux=[];let off=0;const push=(ta)=>{const b=Buffer.from(ta.buffer,ta.byteOffset,ta.byteLength),pad=(4-b.length%4)%4;const o=off;morceaux.push(b,Buffer.alloc(pad));off+=b.length+pad;return[o,ta.length]};
const seul=process.argv[2];
for(const c of PERSOS){if(seul&&c.id!=seul)continue;const parts=c.parts.map(pt=>({...pt,p:pt.p.flatMap(p=>{p={b:pt.b,...p};return p.m||pt.mir?[p,mirP(p)]:[p]})}));
 const tous=parts.map(p=>champ(p.p)),pos=[],nor=[],col=[],mat=[],si=[],sw=[],idx=[];
 parts.forEach((pt,n)=>{const F=tous[n],{P,I}=filet(F,boite(pt.p),pt.h||.018),base=pos.length/3,rgb=hex(pt.c),rg2=pt.c2?hex(pt.c2):null,M=MAT[pt.m||'lisse'];const fs=pt.p.filter(p=>!p.sub).map(p=>[mk(p),OS.indexOf(p.b||'chest')]);
  for(const p of P){const g=grad(F,p);let ao=1;for(const e of[.03,.07,.14,.24]){let d=9;for(const T of tous)d=min(d,T(p[0]+g[0]*e,p[1]+g[1]*e,p[2]+g[2]*e));ao-=max(0,e-d)/e*.17}ao=max(.3,ao);
   let r=rgb;if(rg2){const t=pt.mix(...p,...g);r=rgb.map((v,i)=>v+(rg2[i]-v)*t)}
   const W={};for(const[f,b]of fs){const w=exp(-max(0,f(...p)+.02)/.028);W[b]=max(W[b]||0,w)}let L=Object.entries(W).sort((a,b)=>b[1]-a[1]).slice(0,4);const S=L.reduce((a,b)=>a+b[1],0);while(L.length<4)L.push([0,0]);
   pos.push(...p.map(v=>Math.round(v*8000)));nor.push(...g.map(v=>Math.round(v*127)),0);col.push(...r.map(v=>Math.round(255*sqrt(max(0,v)))),Math.round(ao*255));mat.push(Math.round(M[0]*255),Math.round(M[1]*255),Math.round((M[2]+1)*127),{tissu:1,poil:2,cuir:3}[pt.m]||0);let rest=255;L.forEach((l,i)=>{const w=i?Math.round(l[1]/S*255):0;if(i)rest-=w;si.push(+l[0]);sw.push(w)});sw[sw.length-4]=rest}
  for(const i of I)idx.push(i+base)});
 // allègement qui respecte les courbes et les couleurs
 {const n=pos.length/3,fp=new Float32Array(pos),at=new Float32Array(n*6);for(let i=0;i<n;i++){for(let k=0;k<3;k++){at[i*6+k]=nor[i*4+k]/127;at[i*6+3+k]=col[i*4+k]/255}}
  const cible=Math.min(idx.length,(+process.env.TRI||38000)*3),[ni]=MS.simplifyWithAttributes(new Uint32Array(idx),fp,3,at,6,[.35,.35,.35,.5,.5,.5],null,cible,.02,[]);
  const m=new Int32Array(n).fill(-1);let q=0;const S={pos,nor,col,mat,si,sw},T={pos:3,nor:4,col:4,mat:4,si:4,sw:4},O={pos:[],nor:[],col:[],mat:[],si:[],sw:[]};const ii=[];for(const v of ni){if(m[v]<0){m[v]=q++;for(const k in S)for(let j=0;j<T[k];j++)O[k].push(S[k][v*T[k]+j])}ii.push(m[v])}
  idx.length=0;for(const v of ii)idx.push(v);for(const k in S){S[k].length=0;for(const v of O[k])S[k].push(v)}}
 META[c.id]={...c,parts:undefined,b:{pos:push(new Int16Array(pos)),nor:push(new Int8Array(nor)),col:push(new Uint8Array(col)),mat:push(new Uint8Array(mat)),si:push(new Uint8Array(si)),sw:push(new Uint8Array(sw)),idx:push(new Uint32Array(idx))}};
 console.log(c.id,pos.length/3,'sommets',idx.length/3,'triangles')}
fs.writeFileSync('build/persos.bin',Buffer.concat(morceaux));fs.writeFileSync('build/persos.json',JSON.stringify({os:OS,p:META}));console.log((off/1e6).toFixed(1),'Mo');
