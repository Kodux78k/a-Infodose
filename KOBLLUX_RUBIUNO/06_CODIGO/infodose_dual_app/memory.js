// infodose_dual_app — memória vivo: log JSONL com busca real.
const fs = require('fs');
const path = require('path');
const ARQ = path.join(__dirname, 'dados_infodose_dual_app.jsonl');

function registrar(evento) {
  const linha = JSON.stringify({ ...evento, em: new Date().toISOString() }) + '\n';
  fs.appendFileSync(ARQ, linha);
  return linha.trim();
}
function buscar(predicado = () => true, limite = 50) {
  if (!fs.existsSync(ARQ)) return [];
  return fs.readFileSync(ARQ, 'utf8').split('\n').filter(Boolean)
    .map(l => JSON.parse(l)).filter(predicado).slice(-limite);
}
function ultimos(n = 7) { return buscar(() => true, n); }
module.exports = { registrar, buscar, ultimos, ARQ };
