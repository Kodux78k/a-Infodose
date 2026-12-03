/* RUNTIME · FULL BUNDLE (from extracted parts) → #inject-here
 * Estilos: 0 · Scripts: 2
 */
(function(cssArr, htmlStr, jsArr, s){
  const t = document.querySelector(s) || document.body;
  cssArr.forEach(function(css, i){
    const n = document.createElement('style');
    n.setAttribute('data-runtime-module', 'css');
    n.setAttribute('data-runtime-index', i);
    n.textContent = css;
    document.head.appendChild(n);
  });
  if(htmlStr){
    const p = new DOMParser();
    const c = p.parseFromString(htmlStr, 'text/html');
    const f = document.createDocumentFragment();
    Array.from(c.body.childNodes).forEach(function(node){
      f.appendChild(document.importNode(node, true));
    });
    t.appendChild(f);
  }
  jsArr.forEach(function(obj, i){
    const n = document.createElement('script');
    n.setAttribute('data-runtime-module', 'js');
    n.setAttribute('data-runtime-index', i);
    if(obj.src){ n.src = obj.src; n.async = false; }
    else{ n.textContent = obj.content; }
    document.body.appendChild(n);
  });
})([], "<div id=\"global-player\" class=\"session-window v-glass overflow-hidden\">\n  <div class=\"absolute top-3 right-3 z-20 flex gap-2\">\n    <button onclick=\"Player.minimize()\" class=\"w-8 h-8 rounded-full bg-black/50 backdrop-blur-md flex items-center justify-center hover:bg-white/20 transition border border-white/5\"><i class=\"w-3 h-3 text-white ico\" style=\"font-size:.75rem\" aria-hidden=\"true\">−<\/i><\/button>\n    <button onclick=\"Player.expand()\" id=\"player-expand-btn\" class=\"w-8 h-8 rounded-full bg-black/50 backdrop-blur-md flex items-center justify-center hover:bg-[var(--active-color)]/40 transition border border-white/5\"><i class=\"w-3 h-3 text-white ico\" style=\"font-size:.75rem\" aria-hidden=\"true\">⤢<\/i><\/button>\n    <button onclick=\"Player.stop()\" class=\"w-8 h-8 rounded-full bg-black/50 backdrop-blur-md flex items-center justify-center hover:bg-red-500/30 transition border border-white/5\"><i class=\"w-3 h-3 text-white ico\" style=\"font-size:.75rem\" aria-hidden=\"true\">✕<\/i><\/button>\n  <\/div>\n  <div id=\"player-frame-wrap\" class=\"w-full h-full bg-black\"><\/div>\n<\/div>", [{"src":"https://infodose.com.br/js/modules/resize-handles.js"},{"src":"https://infodose.com.br/oiDual/KODUX/78K/APPS/78PLAYER/Kodux-Player-global-[BASE]-OK-v2-0.js"}], "#inject-here");