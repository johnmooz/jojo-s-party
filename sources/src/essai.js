// banc d'essai visuel et simulations sans affichage
import*as Rn from'./rendu.js';import*as F from'./formes.js';import*as D from'./decor.js';import*as P from'./perso.js';import*as U from'./ui.js';import{lire}from'./lire.js';import{MiniJeu,JEUX,brancher}from'./moteur.js';import{CAM}from'./jeux/a.js';import'./jeux/index.js';
brancher((n,e)=>Rn.mmonde(n,e));CAM.c=Rn.cam;
const EQ=(t,n)=>t=='1v3'?[0,1,1,1]:t=='2v2'?[0,0,1,1]:null;
window.X={...Rn,mem(){const m=Rn.R.info.memory;return[m.geometries,m.textures]},info(){const i=Rn.R.info;i.autoReset=false;i.reset();Rn.rendre(this.g.sc);const r=[i.render.calls,i.render.triangles,i.programs.length];i.autoReset=true;return r},F,D,P,U,JEUX,async go(q=1){Rn.Q.v=q;Rn.initRendu(document.querySelector('canvas'));document.body.append(U.cv);U.cv.style.cssText='position:fixed;inset:0;width:100vw;height:100vh';U.taille();await document.fonts.load('40px Lilita');await document.fonts.load('600 40px Fredoka');await P.chargerPersos(lire);await F.chargerObjets(lire)},
 port(){const s=new Rn.T.Scene();D.theme(s,'prairie',{nu:1});U.portraits(s.environment)},
 cree(id,niv=2,seed=5){const d=JEUX.find(j=>j.id==id);const J=['jojo','lila','croko','boulon'].slice(0,d.type=='solo'?1:4).map((p,i)=>({i,nom:p[0].toUpperCase()+p.slice(1),perso:p,type:'ordi',niv:Array.isArray(niv)?niv[i]:niv}));return this.g=new MiniJeu(d,J,EQ(d.type),seed)},
 simule(id,niv,seed){const g=this.cree(id,niv,seed);g.lancer();let n=0;while(g.phase!='bilan'&&n++<60*150)g.tick([]);const r={id,fin:g.phase,t:+g.t.toFixed(1),c:g.classement().map(e=>e.p.i+':'+e.rang+'('+(Math.round(e.s*10)/10)+')').join(' ')};g.fermer();return r},
 avance(s){const g=this.g;for(let i=0;i<s*60;i++){g.tick([]);if(i%4==0)g.sync(4/60)}},
 image(){const g=this.g;g.sync(1/60);g.camera(1/60,g.phase=='pret',this.loc);Rn.rendre(g.sc);U.debut();g.hud()}};
import{Session,nouvelEtat}from'./partie.js';import{PLATEAUX}from'./plateau.js';
const FAIT=n=>[['jojo','Jojo'],['lila','Lila'],['croko','Croko'],['boulon','Boulon']].slice(0,n).map(([perso,nom],i)=>({i,nom,perso,type:'ordi',niv:i%4}));
Object.assign(window.X,{PLATEAUX,nouvelEtat,FAIT,sess(plat,tours=3,n=4,g=7){const J=FAIT(n);return this.S=new Session({mode:'plateau',joueurs:J,graine:g,etat:nouvelEtat(plat,tours,J,true,g)})},
 fast(n){const S=this.S;for(let i=0;i<n&&!S.fini;i++)S.tick([]);return S.t},img(dt=1/60){const S=this.S;for(let i=0;i<40;i++)S.rendu(1/20);const sc=S.rendu(dt);if(sc)Rn.rendre(sc);U.debut();U.pas(dt);S.hud(dt)}});

import*as SonM from'./son.js';window.X.son=SonM;

import{Cine}from'./cine.js';Object.assign(window.X,{cine(id,n=4){const g=this.cree(id,1,7),L=['jojo','lila','croko','boulon'].slice(0,n).map((p,i)=>({i,nom:p[0].toUpperCase()+p.slice(1),perso:p,type:'ordi'}));let J=L;this.K=new Cine(g.def,J,g);this.K.go=1;return this.K.dur.length},
 cineA(s){const K=this.K;let n=Math.round(s*20);while(n--){for(let i=0;i<3;i++){K.tick();K.g.tick([])}if(K.fini)break;K.rendu(1/20)}},cineI(){const K=this.K;Rn.rendre(K.rendu(0.001));U.debut();K.hud()},cineF(){const K=this.K;K.fermer();K.g.fermer()}});