// OLLAMA — cliente real da API local (http://localhost:11434).
class Ollama {
  constructor(base = 'http://localhost:11434') { this.base = base; }
  async listarModelos() {
    const r = await fetch(`${this.base}/api/tags`);
    if (!r.ok) throw new Error(`Ollama offline (${r.status}) — inicie: ollama serve`);
    const d = await r.json();
    return d.models.map(m => m.name);
  }
  async gerar(modelo, prompt) {
    const r = await fetch(`${this.base}/api/generate`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: modelo, prompt, stream: false })
    });
    if (!r.ok) throw new Error(`geração falhou (${r.status})`);
    const d = await r.json();
    return d.response;
  }
}
module.exports = Ollama;
