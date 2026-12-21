
(() => {
  const library = document.getElementById('d7-folhas-do-runtime').content;
  const modules = JSON.parse(document.getElementById('d7-modulos-do-runtime').textContent);
  function readModule(name) {
    const chunks = modules[name];
    let offset = 0;
    return chunks.map(({inicio, fonte}) => {
      if (inicio !== offset) throw new Error('Trecho fora de ordem em ' + name);
      offset += fonte.length;
      return fonte;
    }).join('');
  }
  for (let i = 0; i < 13; i++) {
    const source = library.querySelector('[data-runtime-index="' + i + '"]');
    const style = source ? source.cloneNode(true) : document.createElement('style');
    if (!source) {
      style.dataset.runtimeModule = 'css';
      style.dataset.runtimeIndex = i;
      style.textContent = readModule('css-' + i);
    }
    document.head.appendChild(style);
  }
  for (let i = 0; i < 3; i++) {
    const script = document.createElement('script');
    script.dataset.runtimeModule = 'js';
    script.dataset.runtimeIndex = i;
    script.textContent = readModule('js-' + i);
    document.body.appendChild(script);
  }
})();
