// infodose_dual_app — segurança real: HMAC-SHA256 + rate-limit por janela.
const crypto = require('crypto');
const SEGREDO = process.env.KOBLLUX_SECRET || 'selo-delta7-dev';
const janela = new Map();

function assinar(payload) {
  return crypto.createHmac('sha256', SEGREDO).update(JSON.stringify(payload)).digest('hex');
}
function verificar(payload, assinatura) {
  const esperada = Buffer.from(assinar(payload));
  const recebida = Buffer.from(String(assinatura || ''));
  return esperada.length === recebida.length && crypto.timingSafeEqual(esperada, recebida);
}
function rateLimit(id, max = 21, ms = 60000) {
  const agora = Date.now();
  const hits = (janela.get(id) || []).filter(t => agora - t < ms);
  if (hits.length >= max) return { ok: false, retry_ms: ms - (agora - hits[0]) };
  hits.push(agora); janela.set(id, hits);
  return { ok: true, restantes: max - hits.length };
}
module.exports = { assinar, verificar, rateLimit };
