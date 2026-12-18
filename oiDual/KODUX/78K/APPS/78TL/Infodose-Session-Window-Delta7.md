# Infodose · Session Window Δ7

Este documento contém um iframe ativo dentro da própria narrativa. Experimente abrir, minimizar e redimensionar a janela sem sair do texto.

<style>
/* Scoped CSS: no global selectors or :root override. */
[data-session-window].md-fsw {
  --fsw-height: 340px;
  --fsw-surface: #f9fbff;
  --fsw-text: #192a39;
  --fsw-rim: #cddce5;
  --fsw-accent: #81d8d0;
  color-scheme: light dark;
  box-sizing: border-box;
  width: 100%;
  max-width: 100%;
  min-width: 0;
  margin: 1em 0;
  border: 1px solid #8396aa;
  border-color: var(--fsw-rim);
  border-radius: 16px;
  background: #f9fbff;
  background: var(--fsw-surface);
  color: #192a39;
  color: var(--fsw-text);
  overflow: hidden;
  container-type: inline-size;
}
@media (prefers-color-scheme: dark) {
  [data-session-window].md-fsw {
    --fsw-surface: #111a28; --fsw-text: #e9f1f8; --fsw-rim: #42516a;
  }
}
.md-fsw .md-fsw-header {
  display: flex; align-items: center; flex-wrap: wrap; gap: 6px;
  padding: 7px 8px; min-height: 42px;
  border-bottom: 1px solid var(--fsw-rim);
}
.md-fsw .md-fsw-title {
  flex: 1 1 80px; min-width: 0;
  display: flex; align-items: center; gap: 7px;
  border: 0; padding: 5px; background: transparent; text-align: left;
  font: 600 13px/1.2 system-ui; color: inherit; cursor: pointer;
}
.md-fsw .md-fsw-dot {
  width: 9px; height: 9px; border-radius: 50%; flex: none;
  background: var(--fsw-accent); box-shadow: 0 0 8px #81d8d0;
}
.md-fsw .md-fsw-controls {
  display: flex; flex: 0 1 auto; align-items: center; gap: 4px;
}
.md-fsw .md-fsw-controls button, .md-fsw .md-fsw-controls a {
  display: inline-grid; place-items: center; box-sizing: border-box;
  width: 34px; height: 34px; flex: none; padding: 0; margin: 0;
  border: 1px solid var(--fsw-rim); border-radius: 10px;
  background: transparent; color: inherit;
  font: 600 17px/1 system-ui; text-decoration: none; cursor: pointer;
  -webkit-tap-highlight-color: transparent;
}
.md-fsw .md-fsw-controls button[aria-pressed="true"] {
  border-color: var(--fsw-accent); background: #81d8d033;
}
.md-fsw .md-fsw-view {
  height: var(--fsw-height); min-height: 0; overflow: hidden;
}
.md-fsw .md-fsw-view iframe {
  display: block; width: 100%; height: 100%;
  border: 0; margin: 0; padding: 0; background: transparent;
}
.md-fsw[data-fsw-state="peeked"] .md-fsw-view { height: 110px; }
.md-fsw[data-fsw-state="minimized"] .md-fsw-view { height: 0; visibility: hidden; }
.md-fsw[data-fsw-state="maximized"] .md-fsw-view {
  height: 76vh; height: 76dvh;
}
.md-fsw[data-fsw-state="fullscreen"] {
  position: fixed; inset: 0; width: 100%; max-width: none;
  z-index: 2147483000; margin: 0; border-radius: 0;
  display: flex; flex-direction: column;
  padding: env(safe-area-inset-top, 0px) env(safe-area-inset-right, 0px)
           env(safe-area-inset-bottom, 0px) env(safe-area-inset-left, 0px);
}
.md-fsw[data-fsw-state="fullscreen"] .md-fsw-view { flex: 1; height: auto; }
.md-fsw[data-fsw-state="fullscreen"] .md-fsw-resize { display: none; }
.md-fsw .md-fsw-resize {
  width: 100%; height: 31px; display: grid; place-items: center;
  box-sizing: border-box; padding: 0; border: 0; background: transparent;
  border-top: 1px solid var(--fsw-rim);
  cursor: ns-resize; touch-action: none; user-select: none;
  -webkit-user-select: none; -webkit-tap-highlight-color: transparent;
}
.md-fsw .md-fsw-resize span {
  width: 16px; height: 16px; border-radius: 50%;
  border: 1px solid var(--fsw-rim); background: #81d8d055;
}
.md-fsw[data-fsw-dragging="true"] iframe { pointer-events: none; }
@container (max-width: 285px) {
  .md-fsw .md-fsw-controls button, .md-fsw .md-fsw-controls a {
    width: 29px; height: 31px;
  }
}
</style>
<section class="md-fsw" data-session-window data-fsw-state="picked" onclick="const b=event.target.closest(&#x27;button[data-action]&#x27;); if(!b || !this.contains(b)) return;
const s=this.dataset.fswState, a=b.dataset.action;
if(a===&#x27;title&#x27;) this.dataset.fswState=s===&#x27;picked&#x27;?&#x27;peeked&#x27;:&#x27;picked&#x27;;
else if(a===&#x27;minimized&#x27; || a===&#x27;peeked&#x27; || a===&#x27;maximized&#x27; || a===&#x27;fullscreen&#x27;) this.dataset.fswState=s===a?&#x27;picked&#x27;:a;
this.querySelectorAll(&#x27;button[data-action]&#x27;).forEach(x=&gt;{if(x.dataset.action!==&#x27;title&#x27;)x.setAttribute(&#x27;aria-pressed&#x27;, String(x.dataset.action===this.dataset.fswState));});">
  <header class="md-fsw-header">
    <button type="button" class="md-fsw-title" data-action="title" title="Alternar peek e janela" aria-label="Infodose — alternar peek e janela"><span class="md-fsw-dot" aria-hidden="true"></span><span>Infodose</span></button>
    <nav class="md-fsw-controls" aria-label="Controles de Session Window">
      <button type="button" data-action="minimized" aria-label="Minimizar / restaurar" title="Minimizar / restaurar" aria-pressed="false">−</button>
      <button type="button" data-action="peeked" aria-label="Peek / restaurar" title="Peek / restaurar" aria-pressed="false">◒</button>
      <button type="button" data-action="maximized" aria-label="Maximizar / restaurar" title="Maximizar / restaurar" aria-pressed="false">□</button>
      <button type="button" data-action="fullscreen" aria-label="Fullscreen / sair" title="Fullscreen / sair" aria-pressed="false">⛶</button>
      <a href="https://infodose.com.br/home" target="_blank" rel="noopener noreferrer" aria-label="Abrir em nova aba" title="Abrir em nova aba">↗</a>
    </nav>
  </header>
  <div class="md-fsw-view">
    <iframe src="https://infodose.com.br/home" title="Infodose" loading="eager" allowfullscreen></iframe>
  </div>
  <div class="md-fsw-resize" role="slider" tabindex="0" aria-label="Altura da Session Window" aria-orientation="vertical" aria-valuemin="0" aria-valuemax="1200" aria-valuenow="340" onpointerdown="if(event.button!==0 &amp;&amp; event.pointerType===&#x27;mouse&#x27;) return;
const w=this.closest(&#x27;[data-session-window]&#x27;), v=w.querySelector(&#x27;.md-fsw-view&#x27;);
this._fswDrag={id:event.pointerId,y:event.clientY,h:v.getBoundingClientRect().height,moved:false};
this.setAttribute(&#x27;aria-valuemax&#x27;,String(Math.max(200,window.innerHeight-100)));
this.setPointerCapture(event.pointerId);
w.dataset.fswDragging=&#x27;true&#x27;; event.preventDefault();" onpointermove="const d=this._fswDrag;if(!d || d.id!==event.pointerId)return;
const w=this.closest(&#x27;[data-session-window]&#x27;);
if(Math.abs(event.clientY-d.y)&lt;3 &amp;&amp; !d.moved)return;d.moved=true;
const h=Math.max(0,Math.min(Math.max(200,window.innerHeight-100),d.h+event.clientY-d.y));
w.dataset.fswState=&#x27;picked&#x27;;w.style.setProperty(&#x27;--fsw-height&#x27;,h+&#x27;px&#x27;);
w.querySelectorAll(&#x27;button[aria-pressed]&#x27;).forEach(b=&gt;b.setAttribute(&#x27;aria-pressed&#x27;,&#x27;false&#x27;));
this.setAttribute(&#x27;aria-valuenow&#x27;, String(Math.round(h)));" onpointerup="if(!this._fswDrag || this._fswDrag.id!==event.pointerId)return;
const d=this._fswDrag,w=this.closest(&#x27;[data-session-window]&#x27;);
this._fswDrag=null; delete w.dataset.fswDragging;
if(this.hasPointerCapture(event.pointerId))this.releasePointerCapture(event.pointerId);
if(event.type===&#x27;pointerup&#x27; &amp;&amp; !d.moved){
  const now=Date.now();
  if(this._fswTap &amp;&amp; now-this._fswTap&lt;450){
    w.dataset.fswState=w.dataset.fswState===&#x27;maximized&#x27;?&#x27;picked&#x27;:&#x27;maximized&#x27;;
    w.querySelectorAll(&#x27;button[aria-pressed]&#x27;).forEach(b=&gt;b.setAttribute(&#x27;aria-pressed&#x27;,String(b.dataset.action===w.dataset.fswState)));
    this._fswTap=0;
  }else this._fswTap=now;
}else this._fswTap=0;" onpointercancel="if(!this._fswDrag || this._fswDrag.id!==event.pointerId)return;
const d=this._fswDrag,w=this.closest(&#x27;[data-session-window]&#x27;);
this._fswDrag=null; delete w.dataset.fswDragging;
if(this.hasPointerCapture(event.pointerId))this.releasePointerCapture(event.pointerId);
if(event.type===&#x27;pointerup&#x27; &amp;&amp; !d.moved){
  const now=Date.now();
  if(this._fswTap &amp;&amp; now-this._fswTap&lt;450){
    w.dataset.fswState=w.dataset.fswState===&#x27;maximized&#x27;?&#x27;picked&#x27;:&#x27;maximized&#x27;;
    w.querySelectorAll(&#x27;button[aria-pressed]&#x27;).forEach(b=&gt;b.setAttribute(&#x27;aria-pressed&#x27;,String(b.dataset.action===w.dataset.fswState)));
    this._fswTap=0;
  }else this._fswTap=now;
}else this._fswTap=0;" onlostpointercapture="if(!this._fswDrag || this._fswDrag.id!==event.pointerId)return;
const d=this._fswDrag,w=this.closest(&#x27;[data-session-window]&#x27;);
this._fswDrag=null; delete w.dataset.fswDragging;
if(this.hasPointerCapture(event.pointerId))this.releasePointerCapture(event.pointerId);
if(event.type===&#x27;pointerup&#x27; &amp;&amp; !d.moved){
  const now=Date.now();
  if(this._fswTap &amp;&amp; now-this._fswTap&lt;450){
    w.dataset.fswState=w.dataset.fswState===&#x27;maximized&#x27;?&#x27;picked&#x27;:&#x27;maximized&#x27;;
    w.querySelectorAll(&#x27;button[aria-pressed]&#x27;).forEach(b=&gt;b.setAttribute(&#x27;aria-pressed&#x27;,String(b.dataset.action===w.dataset.fswState)));
    this._fswTap=0;
  }else this._fswTap=now;
}else this._fswTap=0;" onkeydown="if(![&#x27;ArrowUp&#x27;,&#x27;ArrowDown&#x27;,&#x27;Home&#x27;,&#x27;End&#x27;].includes(event.key))return;event.preventDefault();
const w=this.closest(&#x27;[data-session-window]&#x27;),v=w.querySelector(&#x27;.md-fsw-view&#x27;);
const max=Math.max(200,window.innerHeight-100);
const h=event.key===&#x27;Home&#x27;?0:event.key===&#x27;End&#x27;?max:Math.max(0,Math.min(max,v.getBoundingClientRect().height+(event.key===&#x27;ArrowUp&#x27;?-24:24)));
w.dataset.fswState=&#x27;picked&#x27;;w.style.setProperty(&#x27;--fsw-height&#x27;,h+&#x27;px&#x27;);
this.setAttribute(&#x27;aria-valuenow&#x27;, String(Math.round(h)));
w.querySelectorAll(&#x27;button[aria-pressed]&#x27;).forEach(b=&gt;b.setAttribute(&#x27;aria-pressed&#x27;,&#x27;false&#x27;));"><span aria-hidden="true"></span></div>
</section>

**Teste de continuidade:** o texto continua aqui, abaixo da janela. Arraste a bolinha para cima até esconder o iframe; arraste para baixo para revelar. Toque duas vezes na bolinha para alternar o estado maximizado.

Se a página não carregar no iframe, [abra o Infodose diretamente](https://infodose.com.br/home).
