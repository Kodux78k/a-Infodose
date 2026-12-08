from pathlib import Path
import json

root = Path(__file__).resolve().parent
config = json.loads((root / 'catalog.json').read_text(encoding='utf-8'))
js = 'window.DISTRIBUTION_CONFIG = ' + json.dumps(config, ensure_ascii=False, indent=2).replace('<', '\\u003c') + ';\n'
(root / 'assets/catalog.js').write_text(js, encoding='utf-8')
