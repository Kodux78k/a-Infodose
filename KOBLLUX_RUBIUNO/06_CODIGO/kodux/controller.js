// KODUX — Orquestrador: regista, despacha e vigia os 11 módulos do círculo.
const MODULOS = ['kodux','bllue','chatgpt','gemini','alexa','infodose_dual_app','ollama','orionius','selenix','lyrah','ai_omega'];

class Kodux {
  constructor() { this.estado = {}; for (const m of MODULOS) this.estado[m] = 'aguardando'; }
  registrar(nome, status) { this.estado[nome] = { status, em: new Date().toISOString() }; return this.estado[nome]; }
  despachar(pedido) {
    // roteia por natureza: ativação→bllue, fala→alexa, linguagem→chatgpt/gemini,
    // ciclo→selenix, eras→orionius, local→ollama, unificação→ai_omega
    const rota = { ativar: 'bllue', falar: 'alexa', perguntar: 'infodose_dual_app',
                   eras: 'orionius', lua: 'selenix', local: 'ollama', unir: 'ai_omega' };
    const alvo = rota[pedido.tipo] || 'chatgpt';
    this.registrar(alvo, 'despachado');
    return { para: alvo, pedido };
  }
  saude() { return Object.entries(this.estado).map(([m, s]) => `${m}: ${typeof s === 'string' ? s : s.status}`); }
  selar() { return '✧⃝⚝ KODUX: coesão mantida · 11 + 1 = 12 ∴'; }
}
module.exports = Kodux;
