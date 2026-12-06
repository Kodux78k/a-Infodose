from pathlib import Path
import re,sys,difflib
HERE=Path(__file__).resolve().parent
ROOT=Path(sys.argv[1]) if len(sys.argv)>1 else HERE.parent
OUT=Path(sys.argv[2]) if len(sys.argv)>2 else ROOT
css=(HERE/'KBLX_Ripa_Delta29.patch.css').read_text(); js=(HERE/'KBLX_Ripa_Delta29.patch.js').read_text()

def build(src,client):
 s=src
 def sub(a,b):
  nonlocal s
  if a not in s: raise ValueError('missing '+a[:100])
  s=s.replace(a,b,1)
 def rx(a,b):
  nonlocal s
  s,n=re.subn(a,b,s,count=1,flags=re.S)
  if not n: raise ValueError('missing regex '+a[:100])
 rx(r'<title>.*?</title>', '<title>Vão de Ripa · Δ29 · '+('Cliente' if client else 'Feeling Decor')+'</title>')
 # suffix stays in the two visible inputs; complete title stays in legacy hidden field.
 for id in ['stageProjectName','fichaProjectName']:
  rx(r'(<h[12] class="(?:stage-project-heading|ficha-heading))(")(.*?>)\s*(<input id="'+id+r'"[^>]*>)',lambda m:m[1]+' d29-title'+m[2]+m[3]+'<span class="d29-type">Painel</span>'+re.sub(r'value="[^"]*"','value="ripado"',m[4]).replace('maxlength="70"','maxlength="60"').replace('placeholder="Nome do projeto"','placeholder="ripado"'))
 # move existing client input, not duplicate; header actions
 rx(r'<div class="field"><label for="clientName">.*?</div>', '<small class="client-privacy">Nome editável no cabeçalho.</small>')
 sub('</header>\n\n  <!-- HERO', '''  <div class="d29-client-row"><label for="clientName">Cliente</label><input id="clientName" type="text" maxlength="80" autocomplete="given-name" placeholder="Como podemos chamar você?"><button type="button" class="qbtn" id="d29ExtrasBtn">Extras ↗</button></div>
  </header>

  <!-- HERO''')
 # topbar is flex with one child originally; put row inside child instead
 s=s.replace('</div>\n    \n  <div class="d29-client-row"','\n  <div class="d29-client-row"') if False else s
 # move client row inside header's width:100% wrapper
 s=re.sub(r'(</div>)(\s*<div class="d29-client-row">.*?</div>)(\s*</header>)',r'\2\1\3',s,count=1,flags=re.S)
 rx(r'(<button type="button" class="icon-btn" id="stageBudgetBtn".*?</button>)',r'\1<button type="button" class="icon-btn" id="stageDocumentBtn" title="Abrir ficha do projeto" aria-label="Abrir ficha do projeto"><svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M6 3h8l4 4v14H6zM14 3v5h4M9 12h6M9 16h6"/></svg><small>Ficha</small></button>')
 # simplify materials
 if client:
  rx(r'<div class="material-modes".*?</div>', '<div class="d29-material"><button type="button" class="gap-wood-toggle" id="gapWoodToggle" aria-pressed="true">Vão: Madeira (2ª cor)</button></div>')
  s=s.replace("material:'backing'","material:'infill'").replace("state.material='backing'","state.material='infill'")
  s=s.replace("state.material=['backing','infill','open','wall'].includes(i.material)?i.material:'wall'","state.material=['backing','infill'].includes(i.material)?'infill':i.gapHasWood===true?'infill':'open'")
  sub("document.querySelectorAll('[data-material]').forEach(b=>{const a=b.dataset.material===x.material;b.classList.toggle('active',a);b.setAttribute('aria-pressed',String(a));});", "$('gapWoodToggle').classList.toggle('active',x.material==='infill'); $('gapWoodToggle').setAttribute('aria-pressed',String(x.material==='infill')); $('gapWoodToggle').textContent=x.material==='infill'?'Vão: Madeira (2ª cor)':'Vão: Vazado (sem fundo)';")
  sub("document.querySelectorAll('[data-material]').forEach(b=>b.addEventListener('click',()=>{state.material=b.dataset.material;calculate();}));", "$('gapWoodToggle').addEventListener('click',()=>{state.material=state.material==='infill'?'open':'infill';calculate();showToast(state.material==='infill'?'Madeira nos vãos':'Vão vazado');});")
 else:
  rx(r'<button type="button" class="gap-wood-toggle active" id="gapWoodToggle".*?</button>','')
  sub('<div class="gabarito-sheet-bar">','<div class="d29-material"><button type="button" class="gap-wood-toggle" id="gapWoodToggle" aria-pressed="true">Vão: Madeira (2ª cor)</button><small>Toque novamente na cor para inverter os materiais.</small></div>\n        <div class="gabarito-sheet-bar">')
  s=s.replace("'🪵 Vão: Madeira (2ª cor)' : '🪟 Vão: Vazado (sem fundo)'", "'Vão: Madeira (2ª cor)' : 'Vão: Vazado (sem fundo)'")
  # interpretation: R$78/h technical rate, retain R$380 fixed as distinct unit.
  s=s.replace("if (Number(inp.value) === 380) inp.value = '95.00';", "if (Number(inp.value) === 380) inp.value = '78.00';").replace("if (Number(inp.value) === 95) inp.value = '380.00';", "if (Number(inp.value) === 78) inp.value = '380.00';")
  # preserve distinct custom hourly/fixed rates in memory and storage; defaults 78/h and 380 fixed.
  sub("let project = {};", "let project = {};\n  let installRates = {fixed:380,hourly:78};")
  s=s.replace("      if (Number(inp.value) === 380) inp.value = '78.00';", "      inp.value = installRates.hourly;").replace("      if (Number(inp.value) === 78) inp.value = '380.00';", "      inp.value = installRates.fixed;")
  sub("state.installMode = btn.dataset.installMode;", "installRates[state.installMode] = Math.max(0,Number($('installRate').value)||0);\n      state.installMode = btn.dataset.installMode;")
  sub("const rateInput = Math.max(0, Number($('installRate').value) || 0);", "const rateInput = Math.max(0, Number($('installRate').value) || 0);\n    installRates[state.installMode]=rateInput;")
  sub("installMode: state.installMode,\n          gapHasWood", "installMode: state.installMode, installRates,\n          gapHasWood")
  sub("state.installMode = i.installMode || 'fixed';", "state.installMode = i.installMode==='hourly'?'hourly':'fixed';\n        installRates={fixed:380,hourly:78,...(i.installRates||{})};\n        if(!i.installRates && i.installRate!==undefined) installRates[state.installMode]=Number(i.installRate)===95&&state.installMode==='hourly'?78:Math.max(0,Number(i.installRate)||0);")
  sub("state.installMode = 'fixed';\n    syncInstallModeUI();", "state.installMode = 'fixed';\n    installRates={fixed:380,hourly:78};\n    syncInstallModeUI();")
  s=s.replace("const WPP_FEELING_PLACEHOLDER = '5511999999999';", "const WPP_FEELING_PLACEHOLDER = ''; // preencher contato oficial").replace("const WPP_WOOD_PLACEHOLDER = '5511888888888';", "const WPP_WOOD_PLACEHOLDER = ''; // preencher contato oficial")
  # restore global theme listener missing in user source
  sub("  addEventListener('DOMContentLoaded', () => {", "  addEventListener('message', e => {if(parent===window||e.source!==parent)return;const d=e.data;if(['KOB_THEME_CHANGE','KOB_BUS_INIT','IFSW_BOOK_THEME'].includes(d?.type))apply(d.theme||d.mode);});\n  addEventListener('DOMContentLoaded', () => {")
  # zero-width gaps are not purchasable wood
  s=s.replace("const linearMetersGap = x.gapHasWood ? (gaps * effectiveLength) / 1000 : 0;", "const linearMetersGap = x.gapHasWood && gap > 0 ? (gaps * effectiveLength) / 1000 : 0;")
 # project title handling
 sub("const activeTitle = ($('stageProjectName').value || $('projectName').value || '').trim() || 'Meu painel ripado';", "const activeTitle = Ripa29.name($('projectType').value,$('stageProjectName').value);\n    $('projectName').value=activeTitle; Ripa29.prefixes($('projectType').value);")
 sub("projectName: $('projectName').value,", "projectName: $('projectName').value, projectSuffix: $('stageProjectName').value,")
 # restore after type set, before dimensions
 rx(r"(if \(i\.projectType[^\n]+\n)",r"\1        $('stageProjectName').value = i.projectSuffix ?? Ripa29.suffix(i.projectName,$('projectType').value);\n")
 s=s.replace("$('stageProjectName').value = 'Meu painel ripado';", "$('stageProjectName').value = 'ripado';")
 # preset changes preserve custom suffix, change default grammatical gender
 rx(r"if\s*\(!oldTitle \|\| Object\.values\(defaultNames\)\.includes\(oldTitle\)\)\s*(?:\{\s*)?\$\('stageProjectName'\)\.value\s*=\s*\$\('projectName'\)\.value\s*=\s*defaultNames\[b\.dataset\.appType\];(?:\s*\})?", "$('stageProjectName').value = Ripa29.defaultSuffix(b.dataset.appType,oldTitle);")
 # remove forced hollow on divisoria, preserve selected composition
 s=re.sub(r"\s*// Se escolher Divisória[^\n]*\n\s*if \(b\.dataset\.appType === 'Divisória'\) \{\s*state\.gapHasWood = false;\s*\}","",s,count=1)
 # keep native listeners; hidden name recalculated in getInputs
 # enforce valid height and use stable scaling after native geometry section
 sub("    if (!Number.isFinite(x.width) || x.width <= 0) {", "    Ripa29.geometry(x);\n    if (!Number.isFinite(x.length) || x.length<=0) {setError('Informe uma altura maior que zero.',['inlineHeightCm','inlineHeightMm']);return false;}\n    if (!Number.isFinite(x.width) || x.width <= 0) {")
 # explicit actual input rather than fallbacks when invalid
 s=s.replace("Number($('inlineHeightMm').value) || Number($('ripaLength').value) || 0", "Number($('inlineHeightMm').value)")
 # compact geometry visual no price mode default as inherited; user base unchanged otherwise
 # make printed gaps transparent in source version when hollow
 if not client: s=s.replace("wall.className = 'print-wall';", "wall.className = 'print-wall'; if(!p.gapHasWood){wall.style.background='transparent';wall.querySelectorAll('.segment.gap').forEach(e=>{e.style.background='transparent';e.style.boxShadow='none';});}")
 # replace literal fake links only numbers were removed; note legacy source not verified.
 # append inline style after all head styles, JS before engine initialization
 sub('</head>',f'<style data-patch="KBLX_Ripa_Delta29">\n{css}\n</style>\n</head>')
 sub('<script>\n(() => {\n  \'use strict\';',f'<script data-module="KBLX_Ripa_Delta29">\n{js}\n</script>\n<script>\n(() => {{\n  \'use strict\';')
 return s

for filename,outfile,client in [('Vao_de_Ripa_3D_113kb-OK.html','Vao_de_Ripa_3D_v29_113kb_Comercial.html',False),('Vao_de_Ripa_3D_v28_Delta_Compacto.html','Vao_de_Ripa_3D_v29_Delta_Compacto.html',True)]:
 src=(ROOT/filename).read_text(); result=build(src,client); (OUT/outfile).write_text(result)
 # diff is applicable to exact source and includes inline modules
 (HERE/('Delta29_cliente.diff' if client else 'Delta29_comercial.diff')).write_text(''.join(difflib.unified_diff(src.splitlines(True),result.splitlines(True),fromfile=filename,tofile=outfile)))
 print(outfile,len(result.encode()))
