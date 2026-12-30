# Publie une version sans réécrire la page à la main : remplace le jeu, le zip Windows, les sources et les nombres dans index.html
import hashlib,os,re,shutil,json,subprocess,sys
V,ANC,NB,NBA=sys.argv[1:5];J='/home/claude/jp/';D='/home/claude/jojo-s-party/'
z=open('/tmp/jp.zip','rb').read();S=45*1024*1024;P=[]
for f in os.listdir(D):
    if f.startswith('Jojos_Party_Windows.zip'): os.remove(D+f)
for i in range(0,len(z),S):
    n=f'Jojos_Party_Windows.zip.{i//S+1:03d}';b=z[i:i+S];open(D+n,'wb').write(b);P.append([n,len(b),hashlib.sha256(b).hexdigest()])
shutil.rmtree(D+'jeu');shutil.copytree(J+'web',D+'jeu',ignore=lambda d,L:[x for x in L if 'essai' in x])
shutil.copy('/tmp/apk/Jojos_Party_Quest.apk',D)
subprocess.run(['bash',J+'android/construire-apk.sh',D+'jeu'],env={**os.environ,'CLE':'/home/claude/cle-jojo.jks'},check=True);shutil.copy('/tmp/apk-tel/Jojos_Party_Android.apk',D)
a=json.load(open(D+'ios/app.json'));a['version']=V;open(D+'ios/app.json','w').write(json.dumps(a,ensure_ascii=False,indent=1)+'\n');subprocess.run(['python3',D+'ios/construire-ipa.py'],check=True)
for f in os.listdir(J+'page'): shutil.copy(J+'page/'+f,D+f)
s=D+'sources/'
for x in ['src','outils','exe','apk','pwa','android']:
    shutil.rmtree(s+x,ignore_errors=True);shutil.copytree(J+x,s+x,ignore=shutil.ignore_patterns('__pycache__','*.jks'))
for x in ['build.sh','package.json','exe-lisez-moi.txt']: shutil.copy(J+x,s)
mo=lambda f:round(os.path.getsize(D+f)/1e6);h=open(D+'index.html').read()
h=re.sub(r"const NOM='Jojos_Party_Windows.zip',P=\[\[.*?\]\],TOTAL=",lambda m:"const NOM='Jojos_Party_Windows.zip',P="+json.dumps(P)+",TOTAL=",h,flags=re.S)
h=h.replace(f'{NBA} mini-jeux',f'{NB} mini-jeux').replace(f'Il y en a {NBA},',f'Il y en a {NB},').replace(f'Version {ANC}.',f'Version {V}.').replace(f'jeu/?v={ANC}',f'jeu/?v={V}')
h=re.sub(r'Télécharger \(\d+ Mo\)',f'Télécharger ({round(len(z)/1e6)} Mo)',h)
for f in ['Jojos_Party_Android.apk','Jojos_Party_iPhone.ipa','Jojos_Party_Quest.apk']: h=re.sub(r'(href="'+f+r'" download>Télécharger l’(?:APK|IPA) \()\d+',lambda m:m[1]+str(mo(f)),h)
open(D+'index.html','w').write(h);print(P,[ (f,mo(f)) for f in os.listdir(D) if 'Jojos' in f])
