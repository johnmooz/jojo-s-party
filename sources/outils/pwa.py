# Fabrique l'application installable : icônes, manifeste, page d'installation et copie hors connexion.
import os,json,hashlib,re,io
from PIL import Image
import qrcode,qrcode.image.svg
W='/home/claude/jp/web/';S='/home/claude/jp/pwa/'
ic=Image.open('/home/claude/jp/build/icone.png').convert('RGBA')
def fond(t,k,c=(42,22,80,255)):
    i=Image.new('RGBA',(t,t),c);n=round(t*k);j=ic.resize((n,n),Image.LANCZOS);i.alpha_composite(j,((t-n)//2,(t-n)//2));return i
ic.resize((192,192),Image.LANCZOS).save(W+'icone-192.png');ic.save(W+'icone-512.png');O=ic.getpixel((ic.width//2,12))
def plein(t,k):
    n=round(t*k);j=ic.resize((n,n),Image.LANCZOS);i=Image.new('RGBA',(n,n),O[:3]+(255,));i.alpha_composite(j)
    if k>=1: d=(n-t)//2;return i.crop((d,d,d+t,d+t))
    f=Image.new('RGBA',(t,t),O[:3]+(255,));f.paste(i,((t-n)//2,(t-n)//2));return f
plein(512,1.17).convert('RGB').save(W+'icone-masque.png');plein(180,1.17).convert('RGB').save(W+'icone-iphone.png')
json.dump({"id":"./","name":"Jojo’s Party","short_name":"Jojo’s Party","description":"Jeu de fête en 3D : 6 plateaux et 124 mini-jeux, de 1 à 4 joueurs.","lang":"fr","start_url":"./index.html","scope":"./","display":"fullscreen","display_override":["fullscreen","standalone"],"orientation":"landscape","background_color":"#2a1650","theme_color":"#2a1650","categories":["games"],
"icons":[{"src":"icone-192.png","sizes":"192x192","type":"image/png"},{"src":"icone-512.png","sizes":"512x512","type":"image/png"},{"src":"icone-masque.png","sizes":"512x512","type":"image/png","purpose":"maskable"}]},open(W+'manifest.webmanifest','w'),ensure_ascii=False)
q=qrcode.QRCode(border=2);q.add_data('https://johnmooz.github.io/jojo-s-party/jeu/installer.html');q.make(fit=True);M=q.get_matrix();n=len(M)
qr=f'<svg viewBox="0 0 {n} {n}" role="img" aria-label="QR code vers cette page" shape-rendering="crispEdges"><rect width="{n}" height="{n}" fill="#fff"/><path fill="#1a0c38" d="'+''.join(f'M{x} {y}h1v1h-1z' for y,l in enumerate(M) for x,v in enumerate(l) if v)+'"/></svg>'
open(W+'installer.html','w').write(open(S+'installer.html').read().replace('<!--QR-->',qr))
L={}
for r,_,fs in os.walk(W):
    for f in sorted(fs):
        p=os.path.relpath(os.path.join(r,f),W)
        if 'essai' in p or p=='sw.js': continue
        L[p]=hashlib.sha256(open(W+p,'rb').read()).hexdigest()[:12]
s=open(S+'sw.js').read();open(W+'sw.js','w').write(re.sub(r'/\*LISTE\*/.*?/\*FIN\*/',lambda m:json.dumps(L,separators=(',',':')),s))
print('hors connexion :',len(L),'fichiers,',round(sum(os.path.getsize(W+p) for p in L)/1e6,1),'Mo')
