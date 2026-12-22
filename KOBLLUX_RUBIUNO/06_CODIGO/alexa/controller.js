// ALEXA — Voz ambiente: Web Speech API real quando disponível; log sempre.
class Alexa {
  falar(texto, { rate = 1, pitch = 1, lang = 'pt-BR' } = {}) {
    if (typeof speechSynthesis !== 'undefined') {
      const u = new SpeechSynthesisUtterance(texto);
      Object.assign(u, { rate, pitch, lang });
      speechSynthesis.speak(u);
    }
    return { falado: texto, voz: 'ambiente', em: new Date().toISOString() };
  }
  ouvir() {
    if (typeof webkitSpeechRecognition !== 'undefined' || typeof SpeechRecognition !== 'undefined') {
      const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
      const r = new SR(); r.lang = 'pt-BR'; r.start();
      return new Promise(res => { r.onresult = e => res(e.results[0][0].transcript); });
    }
    return Promise.resolve(null); // ambiente sem microfone: silêncio escutado
  }
}
module.exports = Alexa;
