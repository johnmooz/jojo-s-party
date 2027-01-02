// Qualité d'image : étalonnage et bloom par univers, lumière volumétrique, reflets du sol, regroupement des décors (instancing).
import*as T from'three';
import{mergeGeometries}from'three/examples/jsm/utils/BufferGeometryUtils.js';
import{Pass,FullScreenQuad}from'three/examples/jsm/postprocessing/Pass.js';
const{max,min,abs,round}=Math,v3=(...a)=>new T.Vector3(...a);
/* ---------- étalonnage : ombres, milieux, lumières, contraste, saturation ; bloom : force, rayon, seuil ; brume lumineuse : densité, teinte ---------- */
const E=(o,g,l,c,s,bl,vo,vi=.16,fl=0)=>({fl,o:v3(...o),g:v3(...g),l:v3(...l),c,s,bl,vo,vi});
export const ETAL={
 plage:E([-.004,.004,.016],[1.01,1,.985],[1.03,1.005,.96],.16,1.1,[.3,.6,1.5],[.16,'#fff0cf']),
 prairie:E([-.002,.006,.006],[1,1.01,.97],[1.035,1.01,.95],.16,1.08,[.3,.6,1.5],[.2,'#fff0c0']),
 chateau:E([.004,0,.018],[1.015,1,.985],[1.05,1,.93],.17,1.06,[.34,.65,1.4],[.2,'#ffd8a0'],.2),
 hante:E([.006,-.006,.028],[1.08,1.09,1.15],[1,.98,1.05],.14,1.08,[.42,.6,1.05],[.38,'#9a8cf0'],.3),
 glacier:E([-.004,.004,.022],[.985,1,1.03],[1,1.005,1.02],.14,1.06,[.26,.6,1.7],[.16,'#dcecff']),
 volcan:E([.014,-.002,.002],[1.03,.985,.95],[1.05,.99,.92],.2,1.1,[.4,.6,1.15],[.42,'#ff9a5a'],.28),
 espace:E([.002,0,.022],[.98,.99,1.05],[1.01,1,1.04],.19,1.1,[.3,.5,1.25],[.2,'#a8b8ff'],.26),
 bonbon:E([.008,-.002,.01],[1.01,.995,1.01],[1.02,1,1],.12,1.1,[.3,.65,1.5],[.16,'#ffe4f4'],.12),
 ville:E([-.004,.004,.014],[1,1,1],[1.035,1.005,.965],.17,1.05,[.3,.6,1.45],[.13,'#ffeccc'],.16,.75),
 desert:E([.01,.002,-.002],[1.02,1,.95],[1.05,1.005,.91],.18,1.06,[.34,.65,1.45],[.2,'#ffd898'],.2),
 marin:E([-.012,.004,.02],[.93,1.01,1.05],[.98,1.02,1.02],.16,1.1,[.38,.6,1.2],[.34,'#8ae6ff'],.28),
 stade:E([-.002,.004,.01],[1,1.005,.985],[1.03,1.01,.97],.17,1.07,[.3,.6,1.45],[.2,'#fff4d8']),
 donjon:E([.008,0,.012],[1.03,.99,.96],[1.06,1,.9],.19,1.07,[.38,.55,1.15],[.2,'#ffc48a'],.3,.8),
 cuisine:E([.006,.002,0],[1.01,1,.98],[1.03,1.005,.95],.14,1.06,[.28,.6,1.5],[.14,'#fff0d0'],.16),
 foire:E([.008,-.004,.022],[1.02,.985,1.02],[1.06,.995,.94],.18,1.12,[.4,.6,1.15],[.22,'#ffb890'],.24,1),
 nuages:E([-.004,.002,.014],[1,1,1.01],[1.03,1.01,.97],.13,1.06,[.28,.65,1.6],[.18,'#fff2d8'],.12)};
export const look=sc=>sc.userData.look||ETAL.prairie;
export const FIN={uniforms:{tDiffuse:{value:null},v:{value:.16},n:{value:0},px:{value:new T.Vector2()},o:{value:v3()},g:{value:v3(1,1,1)},l:{value:v3(1,1,1)},c:{value:.15},s:{value:1.08},t:{value:0}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`varying vec2 u;uniform sampler2D tDiffuse;uniform float v,n,c,s,t;uniform vec2 px;uniform vec3 o,g,l;
void main(){vec4 k=texture2D(tDiffuse,u);vec3 q=k.rgb;
 if(n>0.){vec3 m=(texture2D(tDiffuse,u+vec2(px.x,0.)).rgb+texture2D(tDiffuse,u-vec2(px.x,0.)).rgb+texture2D(tDiffuse,u+vec2(0.,px.y)).rgb+texture2D(tDiffuse,u-vec2(0.,px.y)).rgb)*.25;q=clamp(q+clamp((q-m)*n,-.09,.09),0.,1.);}
 q=mix(q,q*q*(3.-2.*q),c);
 float y=dot(q,vec3(.3,.59,.11));
 q+=o*(1.-smoothstep(0.,.55,y));q*=mix(vec3(1.),l,smoothstep(.35,1.,y));q=pow(clamp(q,0.,1.),1./g);
 y=dot(q,vec3(.3,.59,.11));float sa=max(q.r,max(q.g,q.b))-min(q.r,min(q.g,q.b));q=mix(vec3(y),q,1.+(s-1.)*(1.5-sa));
 vec2 d=u-.5;q*=1.-v*smoothstep(.25,.95,dot(d,d)*2.4);
 q+=(fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5)/255.;gl_FragColor=vec4(q,k.a);}`};
export function etalonner(sc,fi,bloom){const L=look(sc),u=fi.uniforms;u.o.value=L.o;u.g.value=L.g;u.l.value=L.l;u.c.value=L.c;u.s.value=L.s;u.v.value=L.vi;if(bloom){bloom.strength=L.bl[0];bloom.radius=L.bl[1];bloom.threshold=L.bl[2]}}

/* ---------- lumière volumétrique : on avance dans l'air et on regarde, pas à pas, si le soleil passe ---------- */
export class Volume extends Pass{
 constructor(cam,w,h,pas){super();this.cam=cam;this.rt=new T.WebGLRenderTarget(w,h,{type:T.HalfFloatType,depthBuffer:false});this.sc=null;this.q=new FullScreenQuad();
  this.m=new T.ShaderMaterial({depthTest:false,depthWrite:false,defines:{PAS:pas},uniforms:{zT:{value:null},oT:{value:null},iP:{value:new T.Matrix4()},iV:{value:new T.Matrix4()},M:{value:new T.Matrix4()},cP:{value:v3()},dS:{value:v3()},c:{value:new T.Color()},k:{value:0},y0:{value:0},t:{value:0},zc:{value:0}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`#include <packing>
varying vec2 u;uniform sampler2D zT,oT;uniform mat4 iP,iV,M;uniform vec3 cP,dS,c;uniform float k,y0,t,zc;
float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float no(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
void main(){float z=texture2D(zT,u).x;vec4 p=iP*vec4(vec3(u,z)*2.-1.,1.);p/=p.w;vec3 w=(iV*p).xyz,d=w-cP;float L=length(d);d/=L;L=min(L,90.);
 vec3 a=(M*vec4(cP,1.)).xyz,b=(M*vec4(cP+d*L,1.)).xyz-a;vec3 q=sign(b)*max(abs(b),1e-5),t1=-a/q,t2=(1.-a)/q,lo=min(t1,t2),hi=max(t1,t2);float s0=max(0.,max(lo.x,max(lo.y,lo.z))),s1=min(1.,min(hi.x,min(hi.y,hi.z)));
 if(s1<=s0){gl_FragColor=vec4(0.);return;}
 float j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))),S=0.,ds=(s1-s0)/float(PAS);
 for(int i=0;i<PAS;i++){float s=s0+(float(i)+j)*ds;vec3 e=a+b*s;vec3 P=cP+d*L*s;float vis=step(e.z-.0016,unpackRGBAToDepth(texture2D(oT,e.xy)));vec2 f=smoothstep(0.,.18,e.xy)*smoothstep(1.,.82,e.xy);float ra=smoothstep(.56,.74,no(e.xy*vec2(7.,7.)+vec2(t*.05,t*.03))*.7+no(e.xy*17.-t*.04)*.3);S+=vis*f.x*f.y*exp(-max(0.,P.y-y0)*.07)*(.05+3.4*ra)*smoothstep(7.,-7.,P.z-zc);}
 float g=.55,mu=dot(d,dS),ph=(1.-g*g)/pow(1.+g*g-2.*g*mu,1.5);
 gl_FragColor=vec4(c*k*S*ds*L*.075*(.55+.45*ph),1.);}`});
  this.f=new T.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{A:{value:null},B:{value:this.rt.texture},p:{value:new T.Vector2(1/w,1/h)}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`varying vec2 u;uniform sampler2D A,B;uniform vec2 p;void main(){vec3 s=texture2D(B,u).rgb*.2;s+=(texture2D(B,u+p*vec2(1.5,.5)).rgb+texture2D(B,u+p*vec2(-.5,1.5)).rgb+texture2D(B,u+p*vec2(-1.5,-.5)).rgb+texture2D(B,u+p*vec2(.5,-1.5)).rgb)*.13;s+=(texture2D(B,u+p*vec2(2.5,2.5)).rgb+texture2D(B,u+p*vec2(-2.5,2.5)).rgb+texture2D(B,u+p*vec2(-2.5,-2.5)).rgb+texture2D(B,u+p*vec2(2.5,-2.5)).rgb)*.07;vec4 a=texture2D(A,u);a.rgb+=s;if(any(isnan(a))||any(isinf(a)))a=vec4(0.,0.,0.,1.);gl_FragColor=vec4(min(a.rgb,vec3(60.)),1.);}`})}
 utile(sc){const L=sc.userData.soleil;return!!(L&&L.shadow.map&&look(sc).vo[0]>0)}
 render(R,W,Rd){const sc=this.sc,L=sc.userData.soleil,V=look(sc).vo,u=this.m.uniforms,c=this.cam;u.zT.value=Rd.depthTexture;u.oT.value=L.shadow.map.texture;u.iP.value=c.projectionMatrixInverse;u.iV.value=c.matrixWorld;u.M.value=L.shadow.matrix;u.cP.value.setFromMatrixPosition(c.matrixWorld);u.dS.value.copy(L.position).sub(L.target.position).normalize();u.c.value.set(V[1]);u.k.value=V[0];u.y0.value=sc.userData.y0||0;u.zc.value=L.target.position.z;u.t.value=performance.now()/1000%1000;
  this.q.material=this.m;R.setRenderTarget(this.rt);this.q.render(R);this.f.uniforms.A.value=Rd.texture;this.q.material=this.f;R.setRenderTarget(this.renderToScreen?null:W);this.q.render(R)}
 setSize(){}
 dispose(){this.rt.dispose();this.m.dispose();this.f.dispose();this.q.dispose()}}

/* ---------- reflets : la scène est redessinée depuis l'autre côté du sol brillant ---------- */
const noir=new T.DataTexture(new Uint8Array([0,0,0,255]),1,1);noir.needsUpdate=true;
export const MI={miT:{value:noir},miM:{value:new T.Matrix4()},miK:{value:0},miY:{value:0},miF:{value:0}};
// à placer dans une matière : vW position dans le monde, vN normale du monde
export const MIRG='uniform sampler2D miT;uniform mat4 miM;uniform float miK,miY,miF;\n';
export const mirC=(w,n,r,f0)=>`if(miK>0.&&abs(${w}.y-miY)<.06){vec4 rq=miM*vec4(${w},1.);vec2 ru=rq.xy/rq.w+${n}.xz*.05;vec3 rc=min(textureLod(miT,ru,clamp(${r},0.,1.)*5.).rgb,vec3(4.));float rf=${f0}+(1.-${f0})*pow(1.-clamp(normalize(cameraPosition-${w}).y,0.,1.),3.);outgoingLight=outgoingLight*(1.-rf*.8*miK)+rc*rf*miK;}`;
/** Flaques sur les pavés : le sol mouillé s'assombrit et reflète la scène. */
export const flaC=w=>`if(miK>0.&&miF>0.&&vH>.5&&abs(${w}.y-miY)<.06){float fm=smoothstep(.545,.57,gn2(${w}.xz*.33)*.68+gn2(${w}.xz*1.1+7.)*.32);fm*=smoothstep(.25,.75,1.-texture2D(normalMap,mU).a*.45);fm*=miF;vec4 rq=miM*vec4(${w},1.);vec3 rc=min(textureLod(miT,rq.xy/rq.w+(gn2(${w}.xz*3.+miF)-.5)*.004,.4).rgb,vec3(4.));float rf=(.3+.7*pow(1.-clamp(normalize(cameraPosition-${w}).y,0.,1.),3.))*fm;outgoingLight=outgoingLight*(1.-.38*fm)*(1.-rf*.6)+rc*rf;}`;
export const FLAG='float gh2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float gn2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(gh2(i),gh2(i+vec2(1,0)),f.x),mix(gh2(i+vec2(0,1)),gh2(i+vec2(1,1)),f.x),f.y);}\n';
const plA=new T.Plane(),n0=v3(0,1,0),vp=v3(),cw=v3(),la=v3(),tg=v3(),rm=new T.Matrix4(),pl4=new T.Vector4(),q4=new T.Vector4(),vc=new T.PerspectiveCamera();let rtM=null;
export function tailleMiroir(w,h){rtM?.dispose();rtM=w?new T.WebGLRenderTarget(round(w),round(h),{type:T.HalfFloatType,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,samples:0}):null;MI.miK.value=0;MI.miT.value=noir}
function plan(sc){if(sc.userData.miroir!==undefined)return sc.userData.miroir;sc.updateMatrixWorld();let b=null,s=0;sc.traverse(o=>{if(!o.isMesh||o.isInstancedMesh)return;const br=o.material.userData?.brillant;if(!br||br==3&&!look(sc).fl)return;o.geometry.boundingBox||o.geometry.computeBoundingBox();const B=o.geometry.boundingBox,ar=(B.max.x-B.min.x)*(B.max.z-B.min.z),a=(ar>1e4?40:ar)*(br==2?.0001:br==3?.3:1);if(a>s&&B.max.y-B.min.y<.5){s=a;b={o,y:B.max.y}}});return sc.userData.miroir=b}
export function miroir(R,sc,cam){const b=rtM&&plan(sc);if(!b||!b.o.parent){MI.miK.value=0;return false}b.o.updateWorldMatrix(true,false);vp.set(0,b.y,0).applyMatrix4(b.o.matrixWorld);const y=vp.y;MI.miY.value=y;MI.miF.value=look(sc).fl;cam.updateMatrixWorld();cw.setFromMatrixPosition(cam.matrixWorld);if(cw.y<=y+.2){MI.miK.value=0;return false}
 vc.position.set(cw.x,2*y-cw.y,cw.z);rm.extractRotation(cam.matrixWorld);la.set(0,0,-1).applyMatrix4(rm).add(cw);tg.set(la.x,2*y-la.y,la.z);vc.up.set(0,1,0).applyMatrix4(rm).reflect(n0);vc.lookAt(tg);vc.near=cam.near;vc.far=cam.far;vc.updateMatrixWorld();vc.projectionMatrix.copy(cam.projectionMatrix);
 MI.miM.value.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(vc.projectionMatrix).multiply(vc.matrixWorldInverse);
 plA.setFromNormalAndCoplanarPoint(n0,vp).applyMatrix4(vc.matrixWorldInverse);pl4.set(plA.normal.x,plA.normal.y,plA.normal.z,plA.constant);const P=vc.projectionMatrix,e=P.elements;q4.set((Math.sign(pl4.x)+e[8])/e[0],(Math.sign(pl4.y)+e[9])/e[5],-1,(1+e[10])/e[14]);pl4.multiplyScalar(2/pl4.dot(q4));e[2]=pl4.x;e[6]=pl4.y;e[10]=pl4.z+1-.003;e[14]=pl4.w;vc.projectionMatrixInverse.copy(P).invert();
 MI.miK.value=0;MI.miT.value=noir;const a=R.getRenderTarget();const L=[];sc.traverse(o=>{if(o.userData.sansReflet&&o.visible){o.visible=false;L.push(o)}});R.setRenderTarget(rtM);R.clear();R.render(sc,vc);for(const o of L)o.visible=true;R.setRenderTarget(a);MI.miT.value=rtM.texture;MI.miK.value=1;return true}

/* ---------- instancing : les pièces identiques et immobiles d'un décor partent en un seul appel de dessin ---------- */
const mA=new T.Matrix4();
/** g : groupe du décor ; an : ses animations, lancées à deux instants pour repérer ce qui bouge. */
export function instancier(g,an=[]){const D=[];g.updateMatrixWorld(true);g.traverse(o=>{if(o.isMesh&&!o.isInstancedMesh&&!o.isSkinnedMesh&&!Array.isArray(o.material)&&!o.userData.matJet&&!o.userData.eau&&!o.children.length&&o.visible&&!o.geometry.userData.jet&&!o.material.transparent)D.push([o,null])});if(D.length<6)return 0;
 const bouge=new Set();for(const t of[.01,1.37,4.9]){for(const f of an)f(t);g.updateMatrixWorld(true);for(const d of D){const e=d[0].matrixWorld.elements;if(!d[1])d[1]=e.slice();else if(e.some((x,i)=>abs(x-d[1][i])>1e-5))bouge.add(d[0])}}
 const inv=mA.copy(g.matrixWorld).invert().clone(),K=new Map();for(const[o]of D){if(bouge.has(o)||o.matrixWorld.determinant()<=0)continue;const e=o.matrixWorld.elements,k=[o.geometry.uuid,o.material.uuid,o.castShadow,o.receiveShadow,o.renderOrder,round(e[12]/45),round(e[14]/45)].join();(K.get(k)||K.set(k,[]).get(k)).push(o)}
 let n=0;for(const L of K.values()){if(L.length<3)continue;const a=L[0],I=new T.InstancedMesh(a.geometry,a.material,L.length);L.forEach((o,i)=>{I.setMatrixAt(i,mA.multiplyMatrices(inv,o.matrixWorld));o.removeFromParent()});I.castShadow=a.castShadow;I.receiveShadow=a.receiveShadow;I.renderOrder=a.renderOrder;I.computeBoundingSphere();g.add(I);n+=L.length-1}
 // pièces uniques de même matière : fondues en un seul objet
 const F=new Map();for(const[o]of D){if(bouge.has(o)||!o.parent||o.matrixWorld.determinant()<=0)continue;const e=o.matrixWorld.elements,a=o.geometry,k=[o.material.uuid,Object.keys(a.attributes).sort().map(n=>n+a.attributes[n].itemSize+a.attributes[n].array.constructor.name+a.attributes[n].normalized).join('/'),!!a.index,o.castShadow,o.receiveShadow,o.renderOrder,round(e[12]/45),round(e[14]/45)].join();(F.get(k)||F.set(k,[]).get(k)).push(o)}
 for(const L of F.values()){if(L.length<2||L.some(o=>o.geometry.attributes.position.isInterleavedBufferAttribute||o.geometry.attributes.position.array.constructor!=Float32Array||Object.keys(o.geometry.morphAttributes).length))continue;const q=mergeGeometries(L.map(o=>o.geometry.clone().applyMatrix4(mA.multiplyMatrices(inv,o.matrixWorld))));if(!q)continue;q.userData.jet=1;const a=L[0],M=new T.Mesh(q,a.material);M.castShadow=a.castShadow;M.receiveShadow=a.receiveShadow;M.renderOrder=a.renderOrder;for(const o of L)o.removeFromParent();g.add(M);n+=L.length-1}
 const vide=o=>{for(const c of[...o.children])vide(c);if(o!=g&&o.type=='Group'&&!o.children.length&&!bouge.has(o))o.removeFromParent()};vide(g);return n}
/* ---------- matière : grain fin pour les objets lisses (bois peint, plastique) ---------- */
const GR=`float gh(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}float gn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(gh(i),gh(i+vec3(1,0,0)),f.x),mix(gh(i+vec3(0,1,0)),gh(i+vec3(1,1,0)),f.x),f.y),mix(mix(gh(i+vec3(0,0,1)),gh(i+vec3(1,0,1)),f.x),mix(gh(i+vec3(0,1,1)),gh(i+vec3(1,1,1)),f.x),f.y),f.z);}
`;
export function grain(m){m.onBeforeCompile=s=>{s.vertexShader='varying vec3 vGr;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n{vec3 e=vec3(length(modelMatrix[0].xyz),length(modelMatrix[1].xyz),length(modelMatrix[2].xyz));\n#ifdef USE_INSTANCING\ne*=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));\n#endif\nvGr=position*e;}');
  s.fragmentShader='varying vec3 vGr;\n'+GR+s.fragmentShader.replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nfloat gA=gn(vGr*5.),gB=gn(vGr*34.),gL=smoothstep(.05,.012,length(fwidth(vGr)));roughnessFactor=clamp(roughnessFactor*(.78+.34*gA+.2*(gB-.5)*gL),.03,1.);diffuseColor.rgb*=.95+.1*gn(vGr*1.7+3.);')
  .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n{vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition),r1=cross(dy,normal),r2=cross(normal,dx);float d=dot(dx,r1)*faceDirection;vec3 gg=sign(d)*(dFdx(gB)*r1+dFdy(gB)*r2)*.004*gL;if(abs(d)>1e-14)normal=normalize(abs(d)*normal-gg);}')};m.customProgramCacheKey=()=>'grain';return m}
