from pathlib import Path
import json,re
p=Path(__file__).resolve().parent
cfg=json.loads((p/'catalog.json').read_text())
js='window.DISTRIBUTION_CONFIG = '+json.dumps(cfg,ensure_ascii=False,indent=2).replace('<','\\u003c')+';'
(p/'assets/catalog.js').write_text(js)
for name in ('index.html','index-alternativo.html'):
 f=p/name
 s=f.read_text(); s,n=re.subn(r'<script>window\.DISTRIBUTION_CONFIG = .*?;</script>',lambda m:'<script>'+js+'</script>',s,count=1,flags=re.S)
 assert n==1
 f.write_text(s)
