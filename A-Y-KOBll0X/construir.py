from pathlib import Path
import re, json, shutil
root = Path(__file__).resolve().parent
def expand(path):
    return re.sub(r'{{CP:([^}]+)}}', lambda m: expand(m[1]), (root/path).read_text(encoding='utf-8'))
source = expand('construcoes/shell.html')
for app in json.loads((root/'construcoes/apps.json').read_text()):
    folder = root/'construcoes'/app
    markup = expand('construcoes/'+app+'/markup.html')
    markup = re.sub(r'^<details(?![^>]*\bopen\b)', '<details open', markup, count=1)
    support = (folder/'apoio.html').read_text(encoding='utf-8')
    support = re.sub(r'{{CP:([^}]+)}}', lambda m: expand(m[1]), support)
    deps = json.loads((root/'construcoes/motores.json').read_text())[app]
    assets = folder/'assets'
    assets.mkdir(exist_ok=True)
    shutil.copyfile(root/'runtime/css/bundle.css', assets/'base.css')
    files = []
    for path in deps:
        shutil.copyfile(root/path, assets/Path(path).name)
        files.append('assets/'+Path(path).name)
    files += ['app.js']
    files += [p for p in ('snap.js','meteor.js','mxp-local.js','overrides.js') if (folder/p).exists()]
    scripts = '\n'.join(f'<script src="{path}"></script>' for path in files)
    page = f'''<!doctype html>
<html lang="pt-BR"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{app} · KODUX</title>
<link rel="stylesheet" href="assets/base.css">
<link rel="stylesheet" href="style.css"><link rel="stylesheet" href="apoio.css"><link rel="stylesheet" href="overrides.css"><link rel="stylesheet" href="../../navegacao/nav.css"></head>
<body data-construcao="{app}" data-theme="dark"><main class="app">{support}{markup}</main>
{scripts}<script src="../../navegacao/nav.js"></script></body></html>'''
    (folder/'index.html').write_text(page, encoding='utf-8')
(root/'motores'/'integrado.html').write_text(source, encoding='utf-8')
