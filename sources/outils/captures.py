import sys;sys.path.insert(0,'/home/claude/jp/outils')
from ph import *
from PIL import Image
OUT='/home/claude/jp/page/';import os;os.makedirs(OUT,exist_ok=True)
with sync_playwright() as p:
    b,pg=page(p,'about:blank',1600,900)
    s=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory='/home/claude/jp/web'));threading.Thread(target=s.serve_forever,daemon=True).start()
    pg.add_init_script("window.__TEST=1;window.__Q=3;window.__RI=2");pg.goto(f'http://127.0.0.1:{s.server_address[1]}/index.html');pg.wait_for_function("()=>window.jojo",timeout=90000)
    pg.evaluate("()=>{window.T0=1000;window.im=(n,r)=>{for(let i=0;i<n;i++){__SANS=!(r&&i==n-1);jojo.image(T0+=33)}}}")
    def g(n): 
        pg.screenshot(path='/tmp/t.png',timeout=120000);Image.open('/tmp/t.png').convert('RGB').resize((1280,720),3).save(OUT+n+'.webp',quality=84)
    pg.evaluate("()=>im(110,1)");g('menu')
    pg.evaluate("()=>{jojo.etat().aller('joueurs');im(80,1)}");g('joueurs')
    pg.goto(f'http://127.0.0.1:{s.server_address[1]}/essai.html');pg.evaluate("()=>X.go(3)");pg.evaluate("()=>X.port()")
    pg.evaluate("()=>{X.sess('bonbon',10,4,3);X.fast(60*9);let k=0;while(!X.S.nbDe&&k++<9000)X.S.tick([]);X.S.titre=null;X.img()}");g('plateau')
    pg.evaluate("()=>{X.S.fermer();X.sess('ile',10,4,3);X.fast(60*9);let k=0;while(!(X.S.menu?.titre||'').includes('boutique')&&k++<90000)X.S.tick([]);X.S.volet=0;X.img()}");g('boutique')
    pg.evaluate("()=>{X.S.fermer();X.sess('ile',1,4,21);let k=0;while(!X.S.palmares&&k++<400000)X.S.tick([]);X.fast(60);X.img()}");g('podium')
    pg.evaluate("()=>X.S.fermer()")
    for d,t in [('peinture',14),('dalles',6),('karts',5),('foot',7),('caisses',9),('luge',5),('serpents',9),('peche',8),('grimpe',5),('pilons',4),('disco',9),('brancard',5)]:
        pg.evaluate("([d,t])=>{X.cree(d,3,7);X.g.lancer();X.avance(3+t);X.image()}",[d,t]);g('jeu-'+d);pg.evaluate("()=>X.g.fermer()")
    b.close()
