"""Reassemble original offline galleries from archived assets (Python 3)."""
import base64
import hashlib
import json
from pathlib import Path

root = Path(__file__).resolve().parent
for meta in sorted(root.glob('ART-00?/assets.json')):
    spec = json.loads(meta.read_bytes())
    images = {
        key: spec['prefix'] + base64.b64encode((root / path).read_bytes()).decode('ascii')
        for key, path in spec['items'].items()
    }
    packed = json.dumps(images) if spec['prefix'] else json.dumps(images, separators=(',', ':'))
    template = (meta.parent / 'compare.tpl').read_bytes()
    raw = template.replace(b'__ARCHIVE_IMAGES__', packed.encode('ascii'), 1)
    if hashlib.sha256(raw).hexdigest() != spec['sha256']:
        raise ValueError(f"{meta.parent.name}: SHA-256 mismatch. Restore original frames and builds.")
    target = root / spec['name']
    target.write_bytes(raw)
    print(spec['sha256'], target.name)
