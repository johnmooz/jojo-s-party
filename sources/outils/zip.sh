set -e
cd /home/claude/jp; node outils/paquet.mjs; cd /tmp/pq; rm -f /tmp/jp.zip
python3 -I -c "
import zipfile,os
z=zipfile.ZipFile('/tmp/jp.zip','w',zipfile.ZIP_DEFLATED,compresslevel=9)
for r,_,fs in os.walk('Jojos Party'):
    for f in sorted(fs): z.write(os.path.join(r,f))
z.close()"
