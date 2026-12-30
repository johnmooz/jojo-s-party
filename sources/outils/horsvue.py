# mini-jeux où un joueur encore en course sort de l'écran (0 : 0-1-2-3, 1 : J1 immobile et 3 experts, 2 : J1 débutant et 3 experts)
import sys;sys.path.insert(0,'/home/claude/jp/outils')
from ph import *
import json
with sync_playwright() as p:
    b,pg=page(p,'about:blank',960,540)
    s=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory='/home/claude/jp/web'));threading.Thread(target=s.serve_forever,daemon=True).start()
    pg.goto(f'http://127.0.0.1:{s.server_address[1]}/essai.html');pg.evaluate("()=>X.go(0)")
    r=pg.evaluate("""(ids)=>{const o=[];const E=(X.cree('chaises',0),X.g.constructor),nm=['jojo','lila','croko','boulon'],cam=X.cam;
    for(const d of X.JEUX){if(d.type=='solo'||ids.length&&!ids.includes(d.id))continue;const R=[];for(let sc=0;sc<3;sc++){try{const N=sc?(sc==1?[9,3,3,3]:[0,3,3,3]):[0,1,2,3];const g=new E(d,nm.map((p,i)=>({i,nom:p,perso:p,type:N[i]==9?'humain':'ordi',niv:N[i]%9})),d.type=='1v3'?[0,1,1,1]:d.type=='2v2'?[0,0,1,1]:null,7);g.lancer();let k=0,n=0,h=0,mx=0,run=0;while(g.phase!='bilan'&&k++<6000){g.tick([]);if(k%6==0){g.sync(.1);if(g.phase=='jeu'&&g.t>1){g.camera(0,false);cam.updateMatrixWorld();let q=0;for(const p of g.J)if(p.vivant&&!p.cache&&!p.fin&&!p.arr){const v=p.pos.clone();v.y+=.7*p.ech;v.project(cam);if(Math.abs(v.x)>1.0||Math.abs(v.y)>1.02||v.z>1)q=1}n++;if(q){h++;run+=.1;mx=Math.max(mx,run)}else run=0}}}g.fermer();R.push([Math.round(h/n*100),+mx.toFixed(1)])}catch(e){R.push(e.message.slice(0,60))}}if(R.some(r=>r[0]>2||typeof r=='string'))o.push([d.id,d.nom,d.type,JSON.stringify(R)].join(' | '))}return o.join('\\n')}""",sys.argv[1:])
    print(r);b.close()
