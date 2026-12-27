# équilibre : eq.py n ids... -> victoires du camp 0 et répartition par niveau
import sys;sys.path.insert(0,'/home/claude/jp/outils')
from ph import *
import json,http.server
N=int(sys.argv[1]);ids=sys.argv[2:]
with sync_playwright() as p:
    b,pg=page(p,'about:blank',320,180)
    s=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory='/home/claude/jp/web'));threading.Thread(target=s.serve_forever,daemon=True).start()
    pg.goto(f'http://127.0.0.1:{s.server_address[1]}/essai.html');pg.evaluate("()=>X.go(0)")
    if ids[0].startswith('@'): ids=pg.evaluate("t=>X.JEUX.filter(j=>j.type==t).map(j=>j.id)",ids[0][1:])
    print(pg.evaluate("""([ids,N])=>{const o=[];for(const id of ids){const ty=X.JEUX.find(j=>j.id==id).type;const L=[id];if(ty=='tous'){const v=[0,0,0,0];let t=0;for(let i=0;i<N;i++){const perm=[0,1,2,3].map(k=>(k+i)%4);const g=X.cree(id,perm,i*77+1);g.lancer();let n=0;while(g.phase!='bilan'&&n++<9000)g.tick([]);t+=g.t;for(const e of g.classement())if(e.rang==1)v[e.p.niv]++;g.fermer()}L.push('victoires par niveau',v.join('/'),'durée',(t/N).toFixed(0))}else if(ty=='solo'){for(let q=0;q<4;q++){let s=0,t=0;for(let i=0;i<N;i++){const g=X.cree(id,q,i*77+1);g.lancer();let n=0;while(g.phase!='bilan'&&n++<9000)g.tick([]);s+=g.J[0].score;t+=g.t;g.fermer()}L.push('n'+q+': '+(s/N).toFixed(1)+' en '+(t/N).toFixed(0)+'s')}}else for(let q=0;q<4;q++){let w=0,t=0;for(let i=0;i<N;i++){const g=X.cree(id,q,i*77+1);g.lancer();let n=0;while(g.phase!='bilan'&&n++<9000)g.tick([]);if(g.classement().find(e=>e.p.eq==0).rang==1)w++;t+=g.t;g.fermer()}L.push('n'+q+': '+Math.round(w/N*100)+'% '+(t/N).toFixed(0)+'s')}o.push(L.join('  '))}return o.join('\\n')}""",[ids,N]))
    b.close()
