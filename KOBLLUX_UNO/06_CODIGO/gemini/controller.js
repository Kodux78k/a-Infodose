// GEMINI — Espelho: segunda leitura da mesma entrada (dupla verificação).
class Gemini {
  ler(texto) { return { via: 'gemini', entrada: texto, eco: this.eco(texto) }; }
  eco(t) { return t.split('').reverse().join(''); }  // o espelho literal: ler de trás pra frente
  dupla(chatgptResposta) { return { conferencia: chatgptResposta, visto: true }; }
}
module.exports = Gemini;
