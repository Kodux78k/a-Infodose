// Executor do MODO TRINITY (3-6-9)
class FluxoTrinitario {
  executar(ciclo = [3, 6, 9]) {
    const fases = { 3: 'Ativar (Bllue · semente)', 6: 'Orquestrar (Kodux · estrutura)', 9: 'Integrar (Kobllux · O UNO)' };
    return ciclo.map(n => `**${n}D:** ${fases[n]}`).join('\n');
  }
  loop() { return '∞ — cada ciclo amplia o anterior'; }
}
module.exports = FluxoTrinitario;
