
// O Demo Input continua no próprio card e não altera o documento.
function TLMakeDemoInput() {
  const form = document.createElement('form');
  form.className = 'tl-demo-input-card';
  form.dataset.noMonada = '';
  form.dataset.ttsIgnore = '';
  const label = document.createElement('label');
  label.textContent = 'Escreva no card';
  const field = document.createElement('textarea');
  field.rows = 4;
  field.placeholder = 'Escreva ou cole texto ou Markdown…';
  label.append(field);
  const submit = document.createElement('button');
  submit.type = 'submit';
  submit.className = 'btn action';
  submit.textContent = 'Colocar';
  const preview = document.createElement('div');
  preview.className = 'tl-demo-inline-preview';
  preview.hidden = true;
  let timer = 0;

  function render() {
    clearTimeout(timer);
    const input = field.value.trim();
    preview.replaceChildren();
    preview.hidden = !input;
    if (!input) return;
    const lines = input.slice(0, 65536).split(/\r?\n/);
    let list = null, paragraph = null, fence = null;
    function append(tag, text, className) {
      const node = document.createElement(tag);
      if (className) node.className = className;
      if (text !== undefined) node.innerHTML = inlineMD(text);
      preview.append(node);
      return node;
    }
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      const marker = line.match(/^\s*(`{3,}|~{3,}|'{3,})/);
      if (marker) {
        if (!fence) fence = {char:marker[1][0],width:marker[1].length,node:append('pre',undefined,'md-code')};
        else if (marker[1][0] === fence.char && marker[1].length >= fence.width) fence = null;
        else fence.node.textContent += line + '\n';
        paragraph = list = null;
        continue;
      }
      if (fence) { fence.node.textContent += line + '\n'; continue; }
      const parsed = tlReadTable(lines,i);
      if (parsed) {
        const table = parsed.table.matches('table') ? parsed.table : parsed.table.querySelector('table');
        if (table) {
          const copy = table.cloneNode(true);
          copy.querySelectorAll('[contenteditable]').forEach(el=>el.removeAttribute('contenteditable'));
          preview.append(copy);
        }
        i = parsed.end - 1;
        paragraph = list = null;
        continue;
      }
      const item = line.match(/^\s*(?:([-*+])|\d+\.)\s+(.+)$/);
      if (item) {
        const tag = item[1] ? 'ul' : 'ol';
        if (list?.localName !== tag) list = append(tag,undefined,'md-list');
        const li = document.createElement('li');
        li.className = 'md-li';
        li.innerHTML = inlineMD(item[2]);
        list.append(li);
        paragraph = null;
        continue;
      }
      list = null;
      const heading = line.match(/^\s*(#{1,6})\s+(.*)$/);
      const callout = line.match(/^\s*::(info|warn|aside|question|tip|note|success|danger)\s+(.+)$/i);
      const quote = line.match(/^\s*>+\s*(.*)$/);
      if (!line.trim() || heading || callout || quote || /^\s*---+\s*$/.test(line)) {
        paragraph = null;
        if (heading) append('h'+heading[1].length,heading[2]);
        else if (callout) append('div',callout[2],'callout '+callout[1].toLowerCase());
        else if (quote) append('blockquote',quote[1],'bq');
        else if (line.trim()) append('hr');
        continue;
      }
      if (!paragraph) paragraph = append('p');
      if (paragraph.childNodes.length) paragraph.append(' ');
      const template = document.createElement('template');
      template.innerHTML = inlineMD(line.trim());
      paragraph.append(template.content);
    }
  }
  field.addEventListener('input', () => {
    clearTimeout(timer);
    timer = setTimeout(render, 120);
  });
  form.addEventListener('submit', event => { event.preventDefault(); render(); });
  form.append(label, submit, preview);
  return form;
}

const DEMO_MD = "# Gerardo 369\n\n[[Gerardo369]]\n";
const ACTIONS={demo(){ autoBuild(DEMO_MD); },gerar(){const v=(document.getElementById("srcText")?.value||"").trim();autoBuild(v||DEMO_MD)},nested(){const v=(document.getElementById("srcText")?.value||"").trim();if(typeof autoBuildNested==="function")autoBuildNested(v||DEMO_MD);else autoBuild(v||DEMO_MD)},importar(){if(typeof openImporter==="function")openImporter()},md(){if(typeof window.exportMD==="function")window.exportMD()},pdf(){window.print()},reading(){if(typeof toggleReading==="function")toggleReading()},theme(){if(typeof cycleTheme==="function")cycleTheme()},limpar(){const r=document.getElementById("root");if(r)r.innerHTML="";toast&&toast("Limpou")},tts(){window.TLReadBook?.();},"tts-sel"(){document.getElementById("btn-tts-sel")?.click()},"tts-stop"(){document.getElementById("btn-tts-stop")?.click()}};document.addEventListener("click",e=>{const a=e.target.closest("[data-action]");if(!a)return;const act=a.dataset.action;if(act&&ACTIONS[act]){e.preventDefault();ACTIONS[act](a)}});