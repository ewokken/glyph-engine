from pathlib import Path
from bundle import bundle, ROOT
page = bundle('index.html').replace('</body>', '<script>\n'+(ROOT/'tools/browser-bench.js').read_text()+'\n</script></body>')
(ROOT/'dev/benchmark.html').write_text(page)
