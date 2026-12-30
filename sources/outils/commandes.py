# un joueur humain à chaque place : ses commandes arrivent-elles au bon personnage ?
import sys;sys.path.insert(0,'/home/claude/jp/outils')
from ph import *
with sync_playwright() as p:
    b,pg=page(p,'about:blank',320,180)
    s=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory='/home/claude/jp/web'));threading.Thread(target=s.serve_forever,daemon=True).start()
    pg.goto(f'http://127.0.0.1:{s.server_address[1]}/essai.html');pg.evaluate("()=>X.go(0)")
    print(pg.evaluate("""()=>{const o=[];const E=(X.cree('chaises',0),X.g.constructor),nm=['jojo','lila','croko','boulon'];let nb=0;for(const d of X.JEUX){try{const n=d.type=='solo'?1:4,g=new E(d,nm.slice(0,n).map((p,i)=>({i:3-i,nom:p,perso:p,type:'humain',niv:1})),d.type=='1v3'?[0,1,1,1]:d.type=='2v2'?[0,0,1,1]:null,7),c=g.J.map(p=>p.c);g.lancer();let q='';for(let k=0;k<2400&&g.phase!='bilan'&&!q;k++){const m=[0,1,2,3].map(i=>({x:Math.sin(k*.05+i*1.7),y:Math.cos(k*.07+i),a:(k>>3)%(i+2)==0,b:k%(40+i)<4}));g.tick(m);if(k%40==0){g.sync(.1);if(g.phase=='jeu'){g.J.forEach((p,i)=>{if(Math.abs(p.inp.x-m[3-i].x)>1e-6)q='commandes '+i;if(p.i!=i)q='rang '+i;if(typeof p.c!='string'&&d.id!='bascule')q='couleur '+i})}}}const R=g.classement();g.fermer();nb++;if(q)o.push(d.id+' '+q)}catch(e){o.push(d.id+' '+e.stack.slice(0,200))}}return nb+' jeux\\n'+o.join('\\n')}"""));b.close()
