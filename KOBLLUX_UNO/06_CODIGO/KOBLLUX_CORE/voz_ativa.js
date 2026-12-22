// Síntese e escuta simbólica
function falar(texto) { return `[VOZ ATIVA] ${texto}`; }
function escuta(pergunta) { return `[ESCUTA] pergunta recebida — respondendo com nova pergunta: ${pergunta}?`; }
module.exports = { falar, escuta };
