import sys,asyncio,base64,http.server,threading,functools
from playwright.sync_api import sync_playwright
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
def serveur(port=8123):
    s=http.server.ThreadingHTTPServer(('127.0.0.1',port),functools.partial(H,directory='/home/claude/jp/web'));threading.Thread(target=s.serve_forever,daemon=True).start()
def page(p,url,w=1280,h=720):
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--autoplay-policy=no-user-gesture-required']);pg=b.new_page(viewport={'width':w,'height':h});pg.on('console',lambda m:print('[c]',m.text[:400]) if m.type in('error','warning') and 'GPU stall' not in m.text and 'CONTEXT_LOST' not in m.text and 'useProgram' not in m.text else None);pg.on('pageerror',lambda e:print('[ERR]',str(e)[:900]));pg.goto(url);return b,pg
