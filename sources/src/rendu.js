import*as T from'three';
import{EffectComposer}from'three/examples/jsm/postprocessing/EffectComposer.js';
import{RenderPass}from'three/examples/jsm/postprocessing/RenderPass.js';
import{UnrealBloomPass}from'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import{GTAOPass}from'three/examples/jsm/postprocessing/GTAOPass.js';
import{OutputPass}from'three/examples/jsm/postprocessing/OutputPass.js';
import{ShaderPass}from'three/examples/jsm/postprocessing/ShaderPass.js';
export{T};let vrRendre=()=>0;export const brancherVR=f=>vrRendre=f;
export const Q={v:2};// 0 légère, 1 moyenne, 2 haute, 3 ultra
// Certains téléphones Android (stylet, Samsung) annoncent une souris : on se fie d'abord au nom de l'appareil.
export const MOB=typeof matchMedia!='undefined'&&(!/OculusBrowser|Quest/.test(navigator.userAgent)&&/Android|iPhone|iPod/.test(navigator.userAgent)||matchMedia('(pointer:coarse)').matches&&!matchMedia('(any-pointer:fine)').matches);
/** Richesse des décors : 2 = version Windows, 1 = applications Android, casque et bon ordinateur, 0 = téléphone sur navigateur ou réglage léger. */
const QU=/OculusBrowser|Quest/.test(navigator.userAgent),APP=/app=apk/.test(location.search);export const RI=()=>window.__RI??(QU?1:window.pont?Math.min(2,Q.v):APP?Q.v>0?1:0:!MOB&&Q.v>1?1:0);
// vues partagées : remplies par vues.js, dessinées côte à côte
export const VU={l:null,seul:false};const pv=new T.Vector3();export const versEcran=(x,y,z)=>{if(VU.l){for(const v of VU.l){pv.set(x,y,z).project(v.cam);if(pv.z<1&&Math.abs(pv.x)<1.02&&Math.abs(pv.y)<1.02)return[(v.r[0]+(pv.x*.5+.5)*v.r[2])*1920,(v.r[1]+(.5-pv.y*.5)*v.r[3])*1080]}return[-9999,-9999]}pv.set(x,y,z).project(cam);return[(pv.x*.5+.5)*1920,(.5-pv.y*.5)*1080]};
export let R,comp,passe,bloom,gtao;export const cam=new T.PerspectiveCamera(45,16/9,.1,600);
export function initRendu(canvas){R=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});R.toneMapping=T.NeutralToneMapping;R.toneMappingExposure=1.05;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;monter()}
const FIN={uniforms:{tDiffuse:{value:null},v:{value:.16},n:{value:0},px:{value:new T.Vector2()}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'varying vec2 u;uniform sampler2D tDiffuse;uniform float v,n;uniform vec2 px;void main(){vec4 c=texture2D(tDiffuse,u);if(n>0.){vec3 m=(texture2D(tDiffuse,u+vec2(px.x,0.)).rgb+texture2D(tDiffuse,u-vec2(px.x,0.)).rgb+texture2D(tDiffuse,u+vec2(0.,px.y)).rgb+texture2D(tDiffuse,u-vec2(0.,px.y)).rgb)*.25;c.rgb=clamp(c.rgb+clamp((c.rgb-m)*n,-.09,.09),0.,1.);c.rgb=mix(c.rgb,c.rgb*c.rgb*(3.-2.*c.rgb),.14);c.rgb*=mix(vec3(.985,.995,1.03),vec3(1.02,1.005,.975),smoothstep(.15,.85,dot(c.rgb,vec3(.33))));}float l=dot(c.rgb,vec3(.3,.59,.11));c.rgb=mix(vec3(l),c.rgb,1.1);vec2 d=u-.5;c.rgb*=1.-v*smoothstep(.25,.95,dot(d,d)*2.4);gl_FragColor=c;}'};
export function monter(){const w=innerWidth,h=innerHeight,dpr=Math.min(devicePixelRatio||1,(MOB?[1.1,1.4,1.8,2]:[.8,1,1.25,2])[Q.v]);R.setPixelRatio(dpr);R.setSize(w,h,false);comp?.dispose();comp=null;gtao=null;cam.aspect=w/h;cam.updateProjectionMatrix();
 if(Q.v>0){const rt=new T.WebGLRenderTarget(w*dpr,h*dpr,{type:T.HalfFloatType,samples:Q.v>1?4:2});comp=new EffectComposer(R,rt);comp.setPixelRatio(dpr);comp.setSize(w,h);passe=new RenderPass(new T.Scene(),cam);const un=passe.render.bind(passe);passe.render=(r,w,b,...z)=>{if(!VU.l)return un(r,w,b,...z);const W=b.width,Hh=b.height;b.scissorTest=true;for(const v of VU.l){const[x,y,l,h]=v.r,X=Math.round(x*W),Y=Math.round((1-y-h)*Hh),L=Math.round((x+l)*W)-X,A=Math.round((1-y)*Hh)-Y;v.avant();b.viewport.set(X,Y,L,A);b.scissor.set(X,Y,L,A);r.setRenderTarget(b);r.clear();r.render(passe.scene,v.cam)}b.scissorTest=false;b.viewport.set(0,0,W,Hh);b.scissor.set(0,0,W,Hh)};comp.addPass(passe);if(Q.v>2){gtao=new GTAOPass(passe.scene,cam,w,h);gtao.blendIntensity=.7;gtao.updateGtaoMaterial({radius:.5,distanceExponent:1.2,thickness:1,scale:1});comp.addPass(gtao)}
  bloom=new UnrealBloomPass(new T.Vector2(w/2,h/2),.32,.55,.92);comp.addPass(bloom);comp.addPass(new OutputPass());const fi=new ShaderPass(FIN);fi.uniforms.n.value=RI()>1?.55:0;fi.uniforms.px.value.set(1/(w*dpr),1/(h*dpr));comp.addPass(fi)}}
export function rendre(scene){if(window.__SANS)return;if(R.xr.isPresenting)return vrRendre(scene);if(comp&&!R.xr.isPresenting){passe.scene=scene;if(gtao){gtao.scene=scene;gtao.enabled=!VU.l}comp.render()}else if(VU.l){R.setScissorTest(true);R.getSize(ts);for(const v of VU.l){const[x,y,l,h]=v.r;v.avant();R.setViewport(x*ts.x,(1-y-h)*ts.y,l*ts.x,h*ts.y);R.setScissor(x*ts.x,(1-y-h)*ts.y,l*ts.x,h*ts.y);R.render(scene,v.cam)}R.setScissorTest(false);R.setViewport(0,0,ts.x,ts.y)}else R.render(scene,cam)}const ts=new T.Vector2();
/* ---------- bruit et textures ---------- */
const P=new Uint8Array(512);{let s=7;for(let i=0;i<256;i++)P[i]=i;for(let i=255;i>0;i--){s=(s*16807)%2147483647;const j=s%(i+1);[P[i],P[j]]=[P[j],P[i]]}for(let i=0;i<256;i++)P[i+256]=P[i]}
export function bruit(x,y,per=256,py=per){const X=Math.floor(x),Y=Math.floor(y),f=x-X,g=y-Y,u=f*f*(3-2*f),v=g*g*(3-2*g),h=(a,b)=>P[(P[(((a%per)+per)%per)&255]+(((b%py)+py)%py))&255]/255;return(h(X,Y)*(1-u)+h(X+1,Y)*u)*(1-v)+(h(X,Y+1)*(1-u)+h(X+1,Y+1)*u)*v}
export const fbm=(x,y,o=4,per=8)=>{let a=0,s=.5,t=0;for(let i=0;i<o;i++){a+=bruit(x,y,per)*s;t+=s;x*=2;y*=2;per*=2;s*=.5}return a/t};
const mix=(a,b,t)=>a+(b-a)*t,cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,hx=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)],mc=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t));
const joint=(u,v,nx,ny,w,dec=0)=>{const r=Math.floor(v*ny),x=u*nx+(r%2)*dec,fx=x-Math.floor(x),fy=v*ny-r,d=Math.min(fx,1-fx,(Math.min(fy,1-fy))*nx/ny);return{b:cl(d/w),id:((Math.floor(x)%nx+nx)%nx)*31+r*17}};
const alea=n=>{const x=Math.sin(n*127.1)*43758.5;return x-Math.floor(x)};
// chaque recette renvoie [couleur, hauteur, rugosité]
const REC={
 herbe:c=>(u,v)=>{const n=fbm(u*4,v*4,4,4),f=bruit(u*128,v*44,128,44)*.5+bruit(u*70,v*120,70,120)*.5;return[mc(mc(hx(c||'#6cc04a'),hx('#4c9f3c'),cl(n*1.7-.4)),hx('#a6dc68'),cl(f*.9-.45)),n*.2+f*.32,.95]},
 gazon:()=>(u,v)=>{const b=Math.floor(u*4)%2,f=bruit(u*128,v*50,128,50);return[mc(hx(b?'#67bf4c':'#52aa40'),hx('#a4da58'),cl(f*.8-.45)),f*.3,.93]},
 sable:c=>(u,v)=>{const n=fbm(u*5,v*5,4,5),w=Math.sin((v*16+n*2.2)*6.2832)*.5+.5,g=bruit(u*128,v*128,128);return[mc(hx(c||'#f1d596'),hx('#d2a55c'),cl(n*.8+w*.2-.25+g*.12)),w*.35+n*.5+g*.12,.95]},
 neige:()=>(u,v)=>{const n=fbm(u*4,v*4,4,4),g=bruit(u*128,v*128,128);return[mc([252,253,255],hx('#bcd4ee'),cl(1-n*1.6)),n+g*.12,.65-g*.25]},
 glace:()=>(u,v)=>{const n=fbm(u*5,v*5,5,5),c=Math.abs(fbm(u*4,v*4+2,4,4)-.5);return[mc(mc(hx('#8fd4f2'),hx('#dff6ff'),n),[255,255,255],cl(1-c*28)*.8),n*.15-cl(1-c*30)*.3,.12+n*.12]},
 terre:c=>(u,v)=>{const n=fbm(u*6,v*6,5,6),g=bruit(u*70,v*70,70);return[mc(hx(c||'#a06a3c'),hx('#6b4224'),cl(n*1.3-.2)),n*.9+g*.25,.96]},
 dalles:c=>(u,v)=>{const j=joint(u,v,4,4,.07,.5),n=fbm(u*8,v*8,4,8),a=alea(j.id);return[mc(mc(hx('#4a4a52'),mc(hx(c||'#a9adb8'),hx('#7f8492'),a*.7),cl(j.b*1.6)),[255,255,255],n*.12),cl(j.b*1.3)*1.2+n*.35,.78]},
 carreaux:c=>(u,v)=>{const j=joint(u,v,4,4,.035),k=(Math.floor(u*4)+Math.floor(v*4))%2,[a,b]=(c||'#f6f1e6,#e2574c').split(',');return[mc(hx('#8a8078'),hx(k?a:b),cl(j.b*2)),cl(j.b*2),.22]},
 brique:c=>(u,v)=>{const j=joint(u,v,4,8,.08,.5),n=fbm(u*10,v*10,3,10);return[mc(hx('#cfc4b4'),mc(hx(c||'#b9553c'),hx('#7d3324'),alea(j.id)*.6+n*.3),cl(j.b*2)),cl(j.b*2)+n*.2,.85]},
 bois:c=>(u,v)=>{const b=Math.floor(u*6),f=u*6-b,j=cl(Math.min(f,1-f)/.035),d=alea(b*7),s=(bruit(u*48+b*9,v*4,48,4)+bruit(u*96+b*5,v*9,96,9))*.5,k=(v+d)%1,e=cl(Math.min(k,1-k)/.006);return[mc(hx('#3c2212'),mc(hx(c||'#c48a50'),hx('#8a5429'),cl(s*1.2-.2+d*.3)),j*e),j*e+s*.35,.55+s*.2]},
 lave:()=>(u,v)=>{const n=fbm(u*5,v*5,5,5),c=Math.abs(n-.5)*2;return[mc(hx('#ffb02a'),mc(hx('#e23c08'),hx('#2a0d0c'),cl(c*4-.4)),cl(c*6)),c,.6]},
 roche:c=>(u,v)=>{const n=fbm(u*5,v*5,5,5),k=Math.abs(fbm(u*7+2,v*7,4,7)-.5);return[mc(mc(hx(c||'#7b6f6a'),hx('#4a4242'),n),hx('#241d1d'),cl(1-k*16)*.7),n*1.4-cl(1-k*14)*.7,.9]},
 metal:c=>(u,v)=>{const j=joint(u,v,3,3,.03),x=u*3%1,y=v*3%1,r=Math.min(...[[.1,.1],[.9,.1],[.1,.9],[.9,.9]].map(q=>Math.hypot(x-q[0],y-q[1]))),n=bruit(u*8,v*180,8,180);return[mc(hx('#2c3340'),mc(hx(c||'#8d9bb0'),hx('#b8c4d6'),n*.4),cl(j.b*2)),cl(j.b*2)+cl(1-r/.035)*.7,.38+n*.1]},
 lune:()=>(u,v)=>{const n=fbm(u*6,v*6,5,6);let h=n*.6,o=0;for(let i=0;i<14;i++){let dx=Math.abs(u-alea(i)),dy=Math.abs(v-alea(i+40));dx=Math.min(dx,1-dx);dy=Math.min(dy,1-dy);const r=.03+alea(i+9)*.07,d=Math.hypot(dx,dy)/r;if(d<1.3){h+=d<1?-(1-d*d)*.9:(1.3-d)*1.5;o=Math.max(o,1-d)}}return[mc(mc(hx('#b9bccb'),hx('#7d8096'),n),hx('#5a5c74'),cl(o)*.5),h,.95]},
 bonbon:()=>(u,v)=>{const j=joint(u,v,4,4,.05),k=(Math.floor(u*4)+Math.floor(v*4))%3,g=bruit(u*90,v*90,90);return[mc([255,255,255],hx(['#ff9fcb','#9fe3ff','#ffe28a'][k]),cl(j.b*2)),cl(j.b*3)+g*.06,.32]},
 tapis:c=>(u,v)=>{const w=(Math.sin(u*400)+Math.sin(v*400))*.25+.5,b=Math.min(u,v,1-u,1-v),k=b>.05&&b<.08;return[mc(hx(k?'#ffd35a':c||'#b22a3a'),[20,5,10],w*.2),w*.5,.95]},
 uni:c=>(u,v)=>{const n=fbm(u*8,v*8,3,8);return[mc(hx(c||'#ffffff'),[0,0,0],n*.06),n*.1,.5]}};
const cT={};export function texture(nom,rep=1,rep2=rep){const k=nom+rep+'x'+rep2;if(cT[k])return cT[k];const b0=cT[nom]??=(()=>{const[t,c]=nom.split(':'),f=REC[t](c),n=512,cv=()=>{const e=document.createElement('canvas');e.width=e.height=n;return e},A=cv(),B=cv(),C=cv(),a=A.getContext('2d'),b=B.getContext('2d'),c3=C.getContext('2d'),ia=a.createImageData(n,n),ib=b.createImageData(n,n),ic=c3.createImageData(n,n),H=new Float32Array(n*n);
  for(let y=0,i=0;y<n;y++)for(let x=0;x<n;x++,i++){const[q,h,r]=f(x/n,y/n);H[i]=h;const s=.86+.14*cl(h);for(let e=0;e<3;e++)ia.data[i*4+e]=q[e]*s;ia.data[i*4+3]=255;ic.data[i*4]=255;ic.data[i*4+1]=r*255;ic.data[i*4+2]=0;ic.data[i*4+3]=255}
  for(let y=0,i=0;y<n;y++)for(let x=0;x<n;x++,i++){const dx=(H[y*n+(x+1)%n]-H[y*n+(x+n-1)%n])*5,dy=(H[((y+1)%n)*n+x]-H[((y+n-1)%n)*n+x])*5,l=Math.hypot(dx,dy,1);ib.data[i*4]=(-dx/l*.5+.5)*255;ib.data[i*4+1]=(dy/l*.5+.5)*255;ib.data[i*4+2]=(1/l*.5+.5)*255;ib.data[i*4+3]=255}
  a.putImageData(ia,0,0);b.putImageData(ib,0,0);c3.putImageData(ic,0,0);return[A,B,C]})();
 const mk=(c,srgb)=>{const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rep,rep2);t.anisotropy=RI()>1?16:8;if(srgb)t.colorSpace=T.SRGBColorSpace;return t};return cT[k]={map:mk(b0[0],1),normalMap:mk(b0[1]),roughnessMap:mk(b0[2])}}
/* ---------- matières ---------- */
const cM={};export function mat(c,o={}){const k=JSON.stringify([c,o]);return cM[k]??=(()=>{const{verre,lueur,...r}=o;const p={color:c,roughness:.42,metalness:0,...r};if(verre)Object.assign(p,{transparent:true,opacity:verre===true?.35:verre,roughness:.05,depthWrite:false});if(lueur){p.emissive=c;p.emissiveIntensity=lueur===true?1:lueur}return p.clearcoat?new T.MeshPhysicalMaterial(p):new T.MeshStandardMaterial(p)})()}
export const verni=(c,o={})=>mat(c,{roughness:.28,clearcoat:.8,clearcoatRoughness:.15,...o}),metal=(c='#c9d2dc',r=.25)=>mat(c,{metalness:1,roughness:r}),or=()=>mat('#ffc22e',{metalness:.85,roughness:.22,emissive:'#7a4300',emissiveIntensity:.35});
export function mtex(nom,rep=1,o={}){const{rep2=rep,...r}=o;const k='t'+nom+rep+JSON.stringify(o);return cM[k]??=new T.MeshStandardMaterial({...texture(nom,rep,rep2),...(nom=='lave'?{emissive:'#ffffff',emissiveMap:texture(nom,rep,rep2).map,emissiveIntensity:.75}:{}),...r})}
// texture posée d'après la position dans le monde
export function mmonde(nom,ech=4,o={}){const k='w'+nom+ech+JSON.stringify(o);return cM[k]??=(()=>{const m=new T.MeshStandardMaterial({...texture(nom),...(nom=='lave'?{emissive:'#ffffff',emissiveMap:texture(nom).map,emissiveIntensity:.9}:{}),...o});m.onBeforeCompile=s=>{if(RI()&&/^(herbe|sable|terre|neige|roche|lune|lave|glace)/.test(nom))s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
 {float gv=${RI()>1?'dot(texture2D(map,vMapUv*.093+.37).rgb,vec3(.33))':'dot(texture2D(map,vMapUv*.063+.37).rgb,vec3(.33))'},gw=${RI()>1?'dot(texture2D(map,vMapUv*.021+.11).rgb,vec3(.33))':'gv'},gm=dot(textureLod(map,vec2(.5),9.).rgb,vec3(.33));diffuseColor.rgb*=clamp(1.+(gv-gm)*1.5/max(gm,.12)*.55+(gw-gm)/max(gm,.12)*.5,.72,1.25);}`);s.vertexShader=s.vertexShader.replace('#include <uv_vertex>',`#include <uv_vertex>
 {vec4 wp=vec4(position,1.);
 #ifdef USE_INSTANCING
 wp=instanceMatrix*wp;
 #endif
 wp=modelMatrix*wp;vec3 wn=abs(normalize(mat3(modelMatrix)*normal));vec2 w=wn.y>.6?wp.xz*vec2(1.,-1.):(wn.x>wn.z?wp.zy:wp.xy);w/=float(${ech.toFixed(2)});vMapUv=w;vNormalMapUv=w;vRoughnessMapUv=w;
 #ifdef USE_EMISSIVEMAP
 vEmissiveMapUv=w;
 #endif
 }`)};m.customProgramCacheKey=()=>'monde'+ech+(m.map&&RI()?'r':'');return m})()}
export const vider=o=>{o.traverse(e=>{if(e.isInstancedMesh)e.dispose();if(e.geometry&&e.geometry.userData.jet)e.geometry.dispose()});o.removeFromParent()};
