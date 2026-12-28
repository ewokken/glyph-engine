"""Create local browser QA pages for both ART-008 entry points."""
from pathlib import Path

art = Path(__file__).resolve().parent.parent
script = (art/'ART-008/browser.js').read_text(encoding='utf8')
for source, target in [('M/dev/index.html','qa-008.html'), ('M/index.html','qa-008-source.html')]:
    app = (art/source).read_text(encoding='utf8')
    if source=='M/index.html':
        app = app.replace('<head>', '<head><base href="M/">', 1)
    assert app.count('</body>')==1
    page = app.replace('</body>', '<script>'+script+'</script></body>')
    (art/target).write_text(page, encoding='utf8')
    print(target)
