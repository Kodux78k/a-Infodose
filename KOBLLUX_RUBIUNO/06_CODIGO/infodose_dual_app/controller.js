// INFODOSE DUAL APP — o app da pergunta viva: 78K∞Q-FINAL implementado de verdade.
const VALIDACOES = ['pergunta_sincera', 'consciencia_multipla', 'intencao_presente', 'luz_disposta'];
class Infodose {
  otimizarUltimaPergunta(contexto) {
    const ok = VALIDACOES.every(v => contexto[v] !== false);
    if (!ok) return { erro: 'validações pendentes', checar: VALIDACOES.filter(v => contexto[v] === false) };
    return {
      codigo: '78K∞Q-FINAL',
      mantra: 'open → close → open → close → flow',
      proximaPergunta: contexto.rascunho + '?',
      gatilho: 'presenca real detectada',
      integracao: ['voz', 'toque', 'texto', 'imagem', 'presenca'],
      timestamp: new Date().toISOString()
    };
  }
  certezaDuplicada(fala) {
    // módulo de segurança do Nós.pdf: certeza repetida → dúvida elegante
    const m = fala.match(/(\b[\w\s]{3,40}\b)\s+\1/i);
    return m ? { ativar: 'dúvida elegante', repetida: m[1].trim() } : { ativar: null };
  }
}
module.exports = Infodose;
