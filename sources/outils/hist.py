# usage : hist.py image_prefixe debut fin [joueurs] ; planche des petites scènes
import sys,time;sys.path.insert(0,'/home/claude/jp/outils')
from ph import *
from PIL import Image,ImageDraw
import io
pre,a,z=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]);n=int(sys.argv[4]) if len(sys.argv)>4 else 4
TT=[1.3,1.3,1.6,1.5,1.4,1.5+.9][:6]
with sync_playwright() as p:
    b,pg=page(p,'about:blank',480,270)
    s=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory='/home/claude/jp/web'));threading.Thread(target=s.serve_forever,daemon=True).start()
    pg.goto(f'http://127.0.0.1:{s.server_address[1]}/essai.html');pg.evaluate("()=>X.go(0)");pg.evaluate("()=>X.port()")
    ids=pg.evaluate("()=>X.JEUX.map(j=>j.id)")[a:z];C=6;W=Image.new('RGB',(320*C,196*len(ids)));d=ImageDraw.Draw(W);t0=time.time()
    for r,i in enumerate(ids):
        try:
            pg.evaluate("([i,n])=>X.cine(i,n)",[i,n])
            for c,t in enumerate([.9,1.2,1.4,1.9,1.4,1.6+2]):
                pg.evaluate("t=>{X.cineA(t);X.cineI()}",t);im=Image.open(io.BytesIO(pg.screenshot(type='jpeg',quality=80)));W.paste(im.resize((320,180)),(c*320,r*196))
            pg.evaluate("()=>X.cineF()")
        except Exception as e: print(i,'ERR',str(e)[:300])
        d.text((4,r*196+181),i,fill='#fff')
    print(len(ids),round(time.time()-t0,1),'s');W.save(pre+'.jpg',quality=85);b.close()
