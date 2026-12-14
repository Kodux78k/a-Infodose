"""Remonta um HTML autônomo e atualiza os carregadores dos payloads editados."""
from pathlib import Path
from hashlib import sha256
import json
import argparse

p=argparse.ArgumentParser()
p.add_argument('--original-intacto',action='store_true',
    help='Exige que a remontagem seja idêntica ao original registrado.')
p.add_argument('--atualizar-payloads',action='store_true',
    help='Atualiza os três carregadores quando você editar algum payload.')
args=p.parse_args()

root=Path(__file__).resolve().parent.parent
manifest=json.loads((root/'kard-b/manifesto.json').read_bytes())
html=(root/'Ifsw72kardB.html').read_bytes().decode()
for block in manifest['ordem']:
    raw=(root/block['arquivo']).read_bytes().decode()
    if html.count(block['html_modular'])!=1:
        raise SystemExit('Marcador não encontrado ou duplicado: '+block['arquivo'])
    html=html.replace(block['html_modular'],
        block['html_original_abertura']+raw+block['html_original_fechamento'],1)
    if args.atualizar_payloads and block.get('carregador'):
        if block['arquivo'].endswith('.json'): json.loads(raw)
        js=lambda v:json.dumps(v,ensure_ascii=True).replace('<',r'\u003c')
        (root/block['carregador']).write_text(
            '/* Payload original. Preenche a tag inerte sem executá-la. */\n'
            'document.getElementById('+js(block['id'])+').textContent = '+js(raw)+';\n',
            encoding='utf-8')
data=html.encode()
digest=sha256(data).hexdigest()
is_original=digest==manifest['sha256_original']
if args.original_intacto and not is_original:
    raise SystemExit('A remontagem contém mudanças. SHA-256: '+digest)
path=root/'iFSw72-KardB-reunido.html'
path.write_bytes(data)
print('Remontagem idêntica ao original.' if is_original else 'Remontagem dos módulos editados.')
print('SHA-256:',digest)
