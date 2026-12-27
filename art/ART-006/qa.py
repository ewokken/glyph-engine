"""Produce two isolated browser test pages without editing the offline build."""
from pathlib import Path
art = Path(__file__).resolve().parent.parent
app = (art/'K/dev/index.html').read_text(encoding='utf8')
test = (art/'ART-006/browser.js').read_text(encoding='utf8')
page = app.replace('</body>', '<script>'+test+'</script></body>')
(art/'qa-006.html').write_text(page, encoding='utf8')
# Use the actual district query parameter, keeping the regular entry point intact.
(art/'qa-006-714.html').write_text(
    '<!doctype html><meta charset="utf-8"><a href="qa-006.html?district=714">714</a>'
    '<script>location.replace("qa-006.html?district=714")</script>', encoding='utf8')
