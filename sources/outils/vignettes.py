import sys;sys.path.insert(0,'/home/claude/jp/outils')
from ph import *
from PIL import Image
with sync_playwright() as p:
    b,pg=page(p,'about:blank',960,540)
    s=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory='/home/claude/jp/web'));threading.Thread(target=s.serve_forever,daemon=True).start()
    pg.goto(f'http://127.0.0.1:{s.server_address[1]}/essai.html');pg.evaluate("()=>X.go()");pg.evaluate("()=>X.port()")
    seul=sys.argv[1:]
    for d in ([] if seul else ['ile','manoir','glacier','volcan','station','bonbon']):
        pg.evaluate("d=>{X.sess(d,8,4,3);X.fast(100);X.S.hud=()=>{};X.img();}",d);pg.screenshot(path='/tmp/t.png');Image.open('/tmp/t.png').convert('RGB').resize((640,360),3).save(f'/home/claude/jp/build/plat_{d}.webp',quality=82)
    for d in pg.evaluate("()=>X.JEUX.map(j=>j.id)"):
        if seul and d not in seul: continue
        try:
            t={'dalles':5,'banquise':3.5,'grosboulet':3,'murs':3.6,'chars':3,'luge':7,'autos':3,'marteau':3,'gonflette':5,'jackpot':3,'plongee':4,'pilons':4,'pince':3,'pontpiege':4.6,'serpents':8,'bowling':3.9,'labyrinthe':4,'portes':6}.get(d,8)
            pg.evaluate("""([d,t])=>{X.cree(d,3);X.g.lancer();X.avance(t+3);X.g.hud=()=>{};X.image();}""",[d,t]);pg.screenshot(path='/tmp/t.png');Image.open('/tmp/t.png').convert('RGB').resize((480,270),3).save(f'/home/claude/jp/build/mini_{d}.webp',quality=80);pg.evaluate("()=>X.g.fermer()")
        except Exception as e: print(d,str(e)[:300])
    b.close()
