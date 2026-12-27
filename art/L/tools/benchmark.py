from pathlib import Path
import sys
root=Path(__file__).resolve().parents[1]
dst=root/'dist'
dst.mkdir(exist_ok=True)
bench=(root/'tools/browser-bench.js').read_text()
for i,path in enumerate([root]+[Path(p) for p in sys.argv[1:]]):
    text=(path/'dev/index.html').read_text()
    (dst/f'test{i}.html').write_text(text.replace('</body>',f'<script>{bench}</script></body>'))
    if i==0:
        (dst/'app.html').write_text(text)
(dst/'index.html').write_text('<meta charset="UTF-8"><h1>GLYPH ENGINE · QA</h1><p><a href="app.html">ART-003</a> · <a href="app.html?district=714">714</a></p><p><a href="test0.html">Benchmark 003</a> · <a href="test1.html">Benchmark 002</a></p>')
calibrate=(root/'tools/calibrate.js').read_text()
app=(root/'dev/index.html').read_text()
(dst/'motion.html').write_text(app.replace('</body>',f'<script>{calibrate}</script></body>'))
with (dst/'index.html').open('a') as f:
    f.write('<a href="motion.html">Camera</a>')
raster=(root/'tools/raster.js').read_text()
(dst/'raster.html').write_text(app.replace('</body>',f'<script>{raster}</script></body>'))
with (dst/'index.html').open('a') as f:
    f.write('<a href="raster.html">Canvas</a>')
