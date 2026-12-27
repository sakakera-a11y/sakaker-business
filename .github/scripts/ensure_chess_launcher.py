"""Keep entertainment navigation independent when the homepage is regenerated."""
from pathlib import Path
import re
import sys

page=Path(sys.argv[1] if len(sys.argv)>1 else 'index.html')
text=page.read_text(encoding='utf-8')
if '<html' not in text.lower() or '</html>' not in text.lower():
    raise SystemExit('Refusing to patch incomplete index.html')
asset=Path('.github/assets/chess-launcher.html').read_text(encoding='utf-8')
scripts='\n'.join(re.findall(r'<script\b[^>]*\bsrc="/assets/business-(?:game-host|entertainment)\.js\?v=1"[^>]*></script>',asset))
if scripts.count('<script')!=2:
    raise SystemExit('Entertainment controller bootstrap missing')
# Replace a legacy inline chess/station launcher; don't leave duplicate handlers.
text=re.sub(r'<script\b[^>]*\bid=["\']sakaker-chess-launcher-js["\'][^>]*>[\s\S]*?</script\s*>','',text,flags=re.I)
text=re.sub(r'<script\b[^>]*\bsrc=["\']/assets/business-game-host\.js(?:\?[^"\']*)?["\'][^>]*></script\s*>','',text,flags=re.I)
if 'id="sakaker-chess-launcher-style"' not in text:
    style=re.search(r'<style\b[^>]*\bid="sakaker-chess-launcher-style"[^>]*>[\s\S]*?</style>',asset)
    if style: text=re.sub(r'</body\s*>',lambda m:style.group(0)+'\n'+m.group(0),text,count=1,flags=re.I)
text=re.sub(r'</body\s*>',lambda m:scripts+'\n'+m.group(0),text,count=1,flags=re.I)
page.write_text(text,encoding='utf-8')
