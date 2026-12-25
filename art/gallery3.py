from pathlib import Path
import base64,json
data=json.load(open('notes3.json'))
urls=json.load(open('refs3.json'))
pictures={x.stem[2:]:'data:image/webp;base64,'+base64.b64encode(x.read_bytes()).decode() for x in Path('shots').glob('F-*.webp')}
assert len(pictures)==54
html=Path('gallery3.tpl').read_text()
for src,name in [(data,'NOTES'),(urls,'URLS'),(pictures,'PHOTOS')]:
 html=html.replace('@@'+name+'@@',json.dumps(src,ensure_ascii=False))
Path('ART-003-Compare.html').write_text(html)
