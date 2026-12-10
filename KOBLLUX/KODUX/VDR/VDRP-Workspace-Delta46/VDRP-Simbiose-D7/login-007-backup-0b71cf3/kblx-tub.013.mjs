const card = document.querySelector('#kblx-tab-card');
const apps = document.querySelector('#apps');
const visor = document.querySelector('#kblx-tub-visor');
const capa = document.querySelector('#kblx-tub-capa-ativa');
const legenda = document.querySelector('#kblx-tub-legenda');
const status = document.querySelector('#kblx-tub-status');
const abrir = document.querySelector('#kblx-tub-play');
const voltar = document.querySelector('#kblx-tub-voltar');
const externo = document.querySelector('#kblx-tub-externo');
const sinais = [...card.querySelectorAll('[data-kblx-sinal]')];
const thumb = document.createElement('img');
thumb.className = 'kblx-tub-miniatura';
thumb.alt = '';
thumb.hidden = true;
visor.prepend(thumb);
let sinal = sinais[0];
let quadro;
function parar() {
  quadro?.remove();
  quadro = null;
  capa.hidden = false;
  voltar.hidden = true;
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
  parar();
  miniatura();
  status.textContent = 'Selecione um sinal ou reproduza a prévia.';
}
sinais.forEach((item) => item.addEventListener('click', () => {
  sinal = item;
  sinais.forEach((b) => b.setAttribute('aria-pressed', String(b === sinal)));
  legenda.textContent = item.querySelector('strong').textContent;
  externo.href = 'https://www.youtube.com/watch?v=' + sinal.dataset.kblxSinal;
  sincronizar();
}));
abrir.addEventListener('click', () => {
  const id = sinal.dataset.kblxSinal;
  if (!card.open || apps.hidden || !/^[a-zA-Z0-9_-]{11}$/.test(id)) return;
  parar();
  quadro = document.createElement('iframe');
  quadro.title = 'Dual Tub · ' + legenda.textContent;
  quadro.referrerPolicy = 'strict-origin-when-cross-origin';
  quadro.allow = 'autoplay; encrypted-media; fullscreen; picture-in-picture';
  quadro.allowFullscreen = true;
  quadro.src = 'https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1&playsinline=1&rel=0';
  capa.hidden = true;
  voltar.hidden = false;
  visor.append(quadro);
  voltar.focus();
  status.textContent = 'Se esse vídeo não aceitar incorporação, use o link abaixo.';
});
voltar.addEventListener('click', () => { sincronizar(); abrir.focus(); });
card.addEventListener('toggle', sincronizar);
new MutationObserver(sincronizar).observe(apps, {attributes:true,attributeFilter:['hidden']});
