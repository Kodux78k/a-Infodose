const card = document.querySelector('#kblx-tab-card');
const apps = document.querySelector('#apps');
const visor = document.querySelector('#kblx-tub-visor');
const capa = document.querySelector('#kblx-tub-capa-ativa');
const legenda = document.querySelector('#kblx-tub-legenda');
const status = document.querySelector('#kblx-tub-status');
const abrir = document.querySelector('#kblx-tub-play');
const player = document.querySelector('#kblx-tub-player');
const frame = document.querySelector('#kblx-tub-player-frame');
const modo = document.querySelector('#kblx-tub-modo');
const pararBtn = document.querySelector('#kblx-tub-parar');
const tocando = document.querySelector('#kblx-tub-tocando');
const externo = document.querySelector('#kblx-tub-externo');
const sinais = [...card.querySelectorAll('[data-kblx-sinal]')];
const thumb = document.createElement('img');
thumb.className = 'kblx-tub-miniatura';
thumb.alt = '';
thumb.hidden = true;
visor.prepend(thumb);
let sinal = sinais[0];
let cardi = false;
function montarCapas() {
  if (cardi || !card.open || apps.hidden) return;
  cardi = true;
  for (const item of sinais) {
    const img = item.querySelector('img');
    const id = item.dataset.kblxSinal;
    if (!img || !/^[a-zA-Z0-9_-]{11}$/.test(id)) continue;
    img.loading = 'eager';
    img.addEventListener('load', () => { img.hidden = false; }, {once:true});
    img.src = 'https://i.ytimg.com/vi/' + id + '/hqdefault.jpg';
  }
}
let quadro;
let videoAtual;
let recolhido = false;
let raf;
// Transdução Forge: minimizar muda a moldura; parar é a única ação
// que remove o iframe, além de logout e troca explícita de vídeo.
function posicionar() {
  if (!quadro) return;
  const r = visor.getBoundingClientRect();
  const noCard = card.open && !apps.hidden && !recolhido &&
    r.width > 0 && r.top >= 0 && r.top + r.height <= document.documentElement.clientHeight;
  player.dataset.kblxModo = noCard ? 'card' : 'dock';
  modo.textContent = noCard ? 'Recolher' : 'Expandir';
  modo.setAttribute('aria-label', noCard ? 'Recolher player sem parar' : 'Expandir player no visor');
  quadro.tabIndex = noCard ? 0 : -1;
  if (noCard) {
    player.style.setProperty('--kblx-visor-x', r.left + 'px');
    player.style.setProperty('--kblx-visor-y', r.top + 'px');
    player.style.setProperty('--kblx-visor-w', r.width + 'px');
    player.style.setProperty('--kblx-visor-h', r.height + 'px');
  }
}
function ajustar() {
  if (!quadro) return;
  cancelAnimationFrame(raf);
  raf = requestAnimationFrame(posicionar);
}
function parar() {
  quadro?.remove();
  quadro = null;
  videoAtual = null;
  recolhido = false;
  player.hidden = true;
  status.textContent = 'Selecione um sinal ou reproduza a prévia.';
}
function miniatura() {
  thumb.hidden = true;
  capa.removeAttribute('data-kblx-imagem');
  thumb.removeAttribute('src');
  if (card.open && !apps.hidden) {
    thumb.src = new URL('/vi/' + sinal.dataset.kblxSinal + '/hqdefault.jpg', 'https://i.ytimg.com/');
  }
}
thumb.addEventListener('load', () => {
  if (!card.open || apps.hidden) return;
  thumb.hidden = false;
  capa.setAttribute('data-kblx-imagem', '');
});
function sincronizar() {
  if (apps.hidden) parar();
  montarCapas();
  miniatura();
  ajustar();
}
sinais.forEach((item) => item.addEventListener('click', () => {
  sinal = item;
  sinais.forEach((b) => b.setAttribute('aria-pressed', String(b === sinal)));
  legenda.textContent = item.querySelector('strong').textContent;
  externo.href = 'https://www.youtube.com/watch?v=' + sinal.dataset.kblxSinal;
  sincronizar();
  abrir.click();
}));
abrir.addEventListener('click', () => {
  const id = sinal.dataset.kblxSinal;
  if (!card.open || apps.hidden || !/^[a-zA-Z0-9_-]{11}$/.test(id)) return;
  recolhido = false;
  visor.scrollIntoView({block:'center',behavior:'instant'});
  if (quadro && videoAtual === id) { posicionar(); return; }
  parar();
  quadro = document.createElement('iframe');
  videoAtual = id;
  sinal.querySelector('.kblx-tub-capa-selo').hidden = false;
  quadro.title = 'Dual Tub · ' + legenda.textContent;
  quadro.referrerPolicy = 'strict-origin-when-cross-origin';
  quadro.allow = 'autoplay; encrypted-media; fullscreen; picture-in-picture';
  quadro.allowFullscreen = true;
  quadro.src = 'https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1&playsinline=1&rel=0';
  frame.replaceChildren(quadro);
  tocando.textContent = 'Dual Tub · ' + legenda.textContent;
  player.hidden = false;
  posicionar();
  modo.focus({preventScroll:true});
  status.textContent = 'Se esse vídeo não aceitar incorporação, use o link abaixo.';
});
modo.addEventListener('click', () => {
  if (!quadro) return;
  recolhido = player.dataset.kblxModo === 'card';
  if (!recolhido && !apps.hidden) {
    card.open = true;
    visor.scrollIntoView({block:'center',behavior:'instant'});
  }
  posicionar();
});
pararBtn.addEventListener('click', () => {
  parar();
  (card.open ? abrir : card.querySelector('summary')).focus({preventScroll:true});
});
window.addEventListener('scroll', ajustar, {passive:true});
window.addEventListener('resize', ajustar, {passive:true});
new ResizeObserver(ajustar).observe(visor);
card.addEventListener('toggle', sincronizar);
new MutationObserver(sincronizar).observe(apps, {attributes:true,attributeFilter:['hidden']});
