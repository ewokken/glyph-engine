"""Pack the twenty-four actual WebP captures. No network or renderer required."""
from pathlib import Path
import base64,hashlib,json
root=Path(__file__).resolve().parent
items={f'{i}-{n}':f'ART-005/frames/{i}-{n}.webp' for i in [1,4,6,8,2,3,5,7] for n in [30,65,100]}
prefix='data:image/webp;base64,'
images={k:prefix+base64.b64encode((root.parent/f).read_bytes()).decode() for k,f in items.items()}
raw=(root/'compare.tpl').read_bytes().replace(b'__ARCHIVE_IMAGES__',json.dumps(images).encode())
spec=dict(name='ART-005-Compare.html',sha256=hashlib.sha256(raw).hexdigest(),prefix=prefix,items=items)
(root/'assets.json').write_text(json.dumps(spec,indent=2)+'\n')
(root.parent/spec['name']).write_bytes(raw)
