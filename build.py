"""Create a no-install, single-file browser fallback from the tested local sources."""
from pathlib import Path
import re
import base64

root=Path(__file__).resolve().parent
html=(root/'index.html').read_text()
css=(root/'style.css').read_text()+'\n'+(root/'heritage.css').read_text()
knit=base64.b64encode((root/'assets/cable-knit.svg').read_bytes()).decode()
css=css.replace('./assets/cable-knit.svg','data:image/svg+xml;base64,'+knit)
sources=[root/'vendor/stockpyl-eoq.mjs',root/'engine.mjs',root/'app.mjs']
js='\n'.join(re.sub(r'^import .*?;\s*$', '', p.read_text(), flags=re.M).replace('export function ', 'function ').replace('export const ', 'const ') for p in sources)
html=html.replace('<link rel="stylesheet" href="./style.css">','<style>'+css+'</style>')
html=html.replace('<link rel="stylesheet" href="./heritage.css">','')
html=html.replace('<script type="module" src="./app.mjs"></script>','<script type="module">'+js+'</script>')
html=html.replace('href="./vendor/STOCKPYL_LICENSE.txt"','href="https://github.com/LarrySnyder/stockpyl/blob/main/LICENSE"')
# Embed the mascot so the portable HTML stays completely self-contained.
for asset in re.findall(r'src="(\./assets/[^\"]+)"', html):
    p=root/asset[2:]
    mime='image/png' if p.suffix=='.png' else 'image/svg+xml'
    html=html.replace('src="'+asset+'"','src="data:'+mime+';base64,'+base64.b64encode(p.read_bytes()).decode()+'"')
out=root/'Atelier_Inventory_Studio.html'
out.write_text(html)
print(f'Built {out.name} ({out.stat().st_size:,} bytes)')
