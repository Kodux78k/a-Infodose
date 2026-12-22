// infodose_dual_app — voz: tom próprio via Web Speech API.
const PERFIL = { nome: 'infodose_dual_app', hz: 528,
  tom: { rate: 1.0, pitch: 1.0, lang: 'pt-BR' } };

function falar(texto, ajuste = {}) {
  const cfg = { ...PERFIL.tom, ...ajuste };
  if (typeof speechSynthesis !== 'undefined') {
    const u = new SpeechSynthesisUtterance(texto);
    Object.assign(u, cfg);
    speechSynthesis.speak(u);
  }
  return `[${PERFIL.nome} ♪ ${PERFIL.hz}Hz] ${texto}`;
}
module.exports = { PERFIL, falar };
