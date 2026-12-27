# bande-annonce : enchaîne des extraits réels, joués par les ordinateurs
import sys,base64,subprocess;sys.path.insert(0,'/home/claude/jp/outils')
from ph import *
FPS=24
SC=[('t','Jojo’s Party','74 mini-jeux, 6 plateaux, 10 personnages'),('p','ile',300,2.6),('m','grosboulet',2,2.2),('m','peinture',12,2.2),('m','luge',6,2.4),('p2','manoir',0,2.2),('m','serpents',6,2.2),('m','disco',14,2.2),('m','foot',5,2.3),('p2','bonbon',0,2),('m','caisses',14,2.2),('m','jetpack',4,2.2),('m','volley',4,2.2),('m','peche',7,2.2),('p2','station',0,2),('m','fantome',5,2.2),('m','karts',5,2.4),('m','brancard',5,2.2),('e','','',5)]
ff=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','image2pipe','-c:v','mjpeg','-r',str(FPS),'-i','-','-c:v','libx264','-pix_fmt','yuv420p','-crf','21','-preset','medium','-movflags','+faststart','/tmp/film.mp4'],stdin=subprocess.PIPE)
with sync_playwright() as p:
    b,pg=page(p,'about:blank',1280,720)
    s=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory='/home/claude/jp/web'));threading.Thread(target=s.serve_forever,daemon=True).start()
    pg.goto(f'http://127.0.0.1:{s.server_address[1]}/essai.html');pg.evaluate("()=>X.go(1)");pg.evaluate("()=>X.port()")
    pg.evaluate("""()=>{const o=document.createElement('canvas');o.width=1280;o.height=720;const c=o.getContext('2d');window.cap=()=>{c.drawImage(document.querySelector('canvas'),0,0,1280,720);c.drawImage(X.U.cv,0,0,1280,720);return o.toDataURL('image/jpeg',.9).split(',')[1]}}""")
    def out(u): ff.stdin.write(base64.b64decode(u))
    for q in SC:
        if q[0]=='m':
            pg.evaluate("([d,t])=>{X.cree(d,3,11);X.g.lancer();X.avance(3.2+t)}",[q[1],q[2]])
            for i in range(int(q[3]*FPS)): out(pg.evaluate("()=>{const g=X.g;for(let i=0;i<2.5;i++)g.tick([]);g.sync(1/24);g.camera(1/24);X.rendre(g.sc);X.U.debut();g.hud();X.U.txt(g.def.nom,960,1000,64,{b:11,c:'#ffcf2e'});return cap()}"))
            pg.evaluate("()=>X.g.fermer()")
        else:
            if q[0]=='t': pg.evaluate("()=>{X.sess('ile',10,4,5);X.fast(60)}");n=2.8
            if q[0]=='p': pg.evaluate("t=>{X.fast(60*8);let k=0;while(!X.S.nbDe&&k++<6000)X.S.tick([]);for(let i=0;i<60;i++)X.S.rendu(1/20)}",q[2]);n=q[3]
            if q[0]=='p2': pg.evaluate("d=>{X.S?.fermer();X.sess(d,10,4,3);X.fast(70);for(let i=0;i<30;i++)X.S.rendu(1/20)}",q[1]);n=q[3]
            if q[0]=='e': pg.evaluate("()=>{X.S?.fermer();X.sess('ile',1,4,21);let k=0;while(!X.S.palmares&&k++<400000)X.S.tick([]);X.S.palmares=null;for(let i=0;i<40;i++)X.S.rendu(1/20)}");n=q[3]
            for i in range(int(n*FPS)):
                out(pg.evaluate("""([k,t,s,i,n])=>{const S=X.S;if(k!='e')for(let i=0;i<2.5;i++)S.tick([]);const sc=S.rendu(1/24);X.rendre(sc);X.U.debut();X.U.pas(1/24);if(k=='p')S.hud(1/24);else if(k=='p2')X.U.txt(S.pl.d.nom,960,880,130,{b:18,c:'#ffcf2e'});else{const y=k=='t'?430:200;X.U.txt('Jojo’s Party',960,y,210,{b:26,c:'#ffcf2e',ombre:16});X.U.txt(k=='t'?s:'À toi de jouer !',960,y+170,64,{b:11})}return cap()}""",[q[0],q[1],q[2] if len(q)>2 else '',i,n]))
    b.close()
ff.stdin.close();ff.wait()
