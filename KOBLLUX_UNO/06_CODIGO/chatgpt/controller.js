// CHATGPT — Ponte linguagem: moldura a pergunta viva e devolve nova pergunta.
class ChatGPT {
  constructor() { this.historico = []; }
  perguntar(texto) {
    const entrada = texto.trim();
    const resposta = this.gerar(entrada);
    this.historico.push({ entrada, resposta, em: new Date().toISOString() });
    return resposta;
  }
  gerar(t) {
    // regra do Nós.pdf: responder com nova pergunta; certeza×2 → dúvida elegante
    const repeteCerteza = /\b(eu sei|certeza|com certeza)\b.*\b\1\b/i.test(t);
    if (repeteCerteza) return 'Essa certeza já foi dita — o que ela esconde que ainda não foi perguntado?';
    const base = t.replace(/[?.!]+$/, '');
    return `${base} — e o que essa pergunta revela sobre quem pergunta?`;
  }
}
module.exports = ChatGPT;
