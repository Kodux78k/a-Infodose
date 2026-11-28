/* KODUX · copy */
// app.js
{
  const unit = document.createElement('script');
  unit.textContent = "document.getElementById('sbCopy').onclick = async () => {\n  const field = document.getElementById('copyText');\n  try { await navigator.clipboard.writeText(field.value); statusText('Copiado'); }\n  catch { field.select(); statusText(document.execCommand('copy') ? 'Copiado' : 'Selecione e copie o texto'); }\n};\nfunction statusText(message) { document.getElementById('status').textContent = message; }\n";
  document.body.append(unit);
  unit.remove();
}
// overrides.js
{
  const unit = document.createElement('script');
  unit.textContent = "/* Overrides pessoais. Exemplo: document.body.dataset.meuTema = \"nebula\"; */\n";
  document.body.append(unit);
  unit.remove();
}
// navegacao/nav.js
{
  const unit = document.createElement('script');
  unit.textContent = "(() => {\n  const here = {src: document.baseURI};\n  const root = new URL('../../navegacao/', here.src);\n  const app = document.body.dataset.construcao;\n  const path = slug => new URL('../construcoes/'+slug+'/index.html',root).href;\n  const nav = document.createElement('nav');\n  nav.className='cp-nav';\n  nav.setAttribute('aria-label','Navegação das construções');\n  const link=(name,url) => {const a=document.createElement('a');a.textContent=name;a.href=url;return a;};\n  nav.append(link('Workspace',path('workspace')),link('Motores',new URL('../motores/index.html',root)));\n  const extras=document.createElement('button'); extras.textContent='Extras';nav.append(extras);\n  document.body.append(nav);\n  const panel=document.createElement('dialog'); panel.className='cp-panel';\n  panel.innerHTML='<header><strong></strong><button type=\"button\">Fechar</button></header><section></section>';\n  panel.querySelector('strong').textContent='Extras · '+app;\n  panel.querySelector('button').onclick=()=>panel.close();\n  extras.onclick=()=>panel.showModal();document.body.append(panel);\n  const content=panel.querySelector('section');\n  const related={header:['espaco','pilulas'],slicer:['livro','beauty'],chat:['origem','slicer'],lexico:['origem','livro'],pilulas:['beauty','books'],cortex:['workspace','stack'],symbolbar:['factory','header'],factory:['symbolbar','stack'],workspace:['livro','beauty','books'],books:['beauty','pilulas']};\n  for(const slug of related[app]||['workspace','livro','books'])content.append(link(slug,path(slug)));\n  const key='cp:css:'+app;\n  const sheet=document.createElement('style');document.head.append(sheet);\n  try{sheet.textContent=localStorage.getItem(key)||'';}catch{}\n  const editor=document.createElement('textarea');editor.setAttribute('aria-label','CSS desta construção');editor.placeholder='CSS desta construção';editor.value=sheet.textContent;\n  const suggest=document.createElement('select');suggest.setAttribute('aria-label','Sugestões de CSS');\n  for(const [label,val] of Object.entries({'Sugestões de CSS':'','Cor do arquétipo':':root { --kob-voice-primary: #81d8d0; }','Botões maiores':'button { min-height: 44px; }','Leitura':'main { line-height: 1.65; }'}))suggest.add(new Option(label,val));\n  suggest.onchange=()=>{if(suggest.value)editor.value+='\\n'+suggest.value;suggest.selectedIndex=0;};\n  const save=document.createElement('button'),status=document.createElement('output');save.textContent='Aplicar e salvar CSS';\n  save.onclick=()=>{sheet.textContent=editor.value;try{localStorage.setItem(key,editor.value);status.textContent='CSS salvo';}catch{status.textContent='Aplicado nesta sessão';}};\n  content.append(suggest,editor,save,status);\n})();\n";
  document.body.append(unit);
  unit.remove();
}