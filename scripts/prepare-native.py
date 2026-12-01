"""Prepare an isolated CI checkout for local native packaging. Does not publish."""
from pathlib import Path
import json,os,urllib.request
site=os.environ.get('SITE','').rstrip('/')
if not site.startswith('https://') or 'id-preview--' in site: raise SystemExit('SITE must be the published HTTPS game URL')
# Download ALL project-owned media pointers, not only audio and player art.
# Se envía un User-Agent de navegador (el de urllib suele recibir 403 en hosts con protección anti-bots),
# se reintenta y se informa de la URL exacta que falla.
import time,urllib.error
UA={'User-Agent':'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36','Accept':'*/*'}
def fetch(full,dest):
 last=None
 for i in range(3):
  try:
   with urllib.request.urlopen(urllib.request.Request(full,headers=UA),timeout=60) as r: dest.write_bytes(r.read())
   return None
  except Exception as e:
   last=e; time.sleep(1.5*(i+1))
 return last
ok=0; failed=[]
for pointer in sorted(Path('src/assets').rglob('*.asset.json')):
 data=json.loads(pointer.read_text()); url=data['url']; local=Path('public/native-assets')/data['asset_id']/data['original_filename'];local.parent.mkdir(parents=True,exist_ok=True)
 full=url if url.startswith('https://') else site+url
 err=fetch(full,local)
 if err is None:
  data['url']='/'+str(local.relative_to('public'));pointer.write_text(json.dumps(data,indent=2)); ok+=1
 else: failed.append((full,err))
print(f'Recursos descargados: {ok}; con error: {len(failed)}')
for full,err in failed[:10]: print('  FALLÓ',full,'->',err)
if ok==0: raise SystemExit('No se pudo descargar NINGÚN recurso desde '+site+'. Comprueba que esa URL es la del juego publicado (abierta al público) y que contiene los recursos de este proyecto.')
if failed: print('AVISO: el paquete se compilará, pero a esos recursos les faltará la copia local.')
# Use uploaded art for native application icons; export only in CI.
try:
 from PIL import Image
 icon=Image.open('public/native-assets/'+json.loads(Path('src/assets/palimpsest/book-world.png.asset.json').read_text())['asset_id']+'/book-world.png').convert('RGBA')
 for size,name in [(32,'32x32.png'),(128,'128x128.png'),(256,'128x128@2x.png')]:
  p=Path('src-tauri/icons')/name;p.parent.mkdir(parents=True,exist_ok=True);icon.resize((size,size)).save(p)
 icon.resize((256,256)).save('src-tauri/icons/icon.ico')
except Exception as e: print('AVISO: no se generaron los iconos nativos:',e)
p=Path('vite.config.ts');s=p.read_text();s=s.replace('tanstackStart: {','tanstackStart: {\n    spa: { enabled: true, prerender: { outputPath: "/index.html" } },',1);p.write_text(s)
# Native offline play is packaged; network functionality remains a cutover check.
Path('capacitor.config.json').write_text(json.dumps({'appId':'com.arsanima.ilinconnu','appName':'Ars Anima','webDir':'www','server':{'androidScheme':'https'}}))
print('Prepared local media and SPA build; online native auth still requires device verification')
