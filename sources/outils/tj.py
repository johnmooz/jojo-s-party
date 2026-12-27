# usage: tj.py fichier_image ids... ; simule puis photographie
import sys;sys.path.insert(0,'/home/claude/jp/outils')
from ph import *
from PIL import Image
import json,time
out=sys.argv[1];ids=sys.argv[2:];serveur(8100+int(time.time())%800);
import ph
with sync_playwright() as p:
    b,pg=page(p,'about:blank',960,540)
    port=8100
    import http.server
    s=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory='/home/claude/jp/web'));threading.Thread(target=s.serve_forever,daemon=True).start()
    pg.goto(f'http://127.0.0.1:{s.server_address[1]}/essai.html');pg.evaluate("()=>X.go()");pg.evaluate("()=>X.port()")
    if ids and ids[0].startswith('@'): ids=pg.evaluate("p=>X.JEUX.map(j=>j.id).slice(...p)",[int(x) for x in ids[0][1:].split(',')])
    n=len(ids);c=3;W=Image.new('RGB',(640*c,360*((n+c-1)//c)))
    for i,d in enumerate(ids):
        for niv in ([1,1,1,1],[0,1,2,3]):
            r=pg.evaluate("""([d,n])=>{const t=performance.now();try{const r=X.simule(d,n,Math.floor(Math.random()*1e6));r.ms=Math.round(performance.now()-t);return r}catch(e){return{id:d,err:e.stack.slice(0,500)}}}""",[d,niv]);print(json.dumps(r,ensure_ascii=False))
        if out!='-':
            try:
                pg.evaluate("""d=>{X.cree(d,2);X.avance(.1);X.g.lancer();X.avance(10+(X.g.def.pt||0));X.image();X.image()}""",d);pg.screenshot(path='/tmp/t.png');W.paste(Image.open('/tmp/t.png').convert('RGB').resize((640,360)),((i%c)*640,(i//c)*360));pg.evaluate("()=>X.g.fermer()")
            except Exception as e: print('IMG',d,str(e)[:600])
    if out!='-': W.save(out,quality=88)
    b.close()
