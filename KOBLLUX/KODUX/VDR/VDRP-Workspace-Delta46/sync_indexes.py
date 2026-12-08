from pathlib import Path

root = Path(__file__).resolve().parent
html = (root / 'index-modular.html').read_text(encoding='utf-8')
css = (root / 'assets/portal.css').read_text(encoding='utf-8')
html = html.replace('<link rel="stylesheet" href="assets/portal.css">', '<style>\n' + css + '\n</style>')
for asset in ('catalog.js', 'portal.js'):
    js = (root / 'assets' / asset).read_text(encoding='utf-8')
    html = html.replace(f'<script src="assets/{asset}"></script>', '<script>\n' + js + '\n</script>')
for name in ('index.html', 'index-alternativo.html'):
    (root / name).write_text(html, encoding='utf-8')
full = html.replace('<html lang="pt-BR" data-theme="day">', '<html lang="pt-BR" data-theme="day" data-access="full">', 1)
full = full.replace('<title>Vão de Ripa · Feeling Decor</title>', '<title>Vão de Ripa · Δ46 FULL (demonstração)</title>', 1)
(root / 'index-full.html').write_text(full, encoding='utf-8')
print('Índices sincronizados, incluindo Full.')
