// Vozes do Conselho — 12 arquétipos com dados reais de fala e síntese opcional (Web Speech API)
const ARQUETIPOS = [
  { codigo: "1-1-1", nome: "Atlas",    hz: 768,  papel: "o mapa",        tom: "grave, pausado" },
  { codigo: "2-1-1", nome: "Nova",     hz: 432,  papel: "a semente",     tom: "jovem, curioso" },
  { codigo: "3-1-1", nome: "Vitalis",  hz: 528,  papel: "o pulso",       tom: "ritmado, firme" },
  { codigo: "4-1-1", nome: "Rhea",     hz: 0,    papel: "o fluxo",       tom: "fluido, sereno" },
  { codigo: "5-1-1", nome: "Aion",     hz: 639,  papel: "o tempo",       tom: "lento, profundo" },
  { codigo: "6-1-1", nome: "Genus",    hz: 852,  papel: "a forma",       tom: "construtivo" },
  { codigo: "7-1-1", nome: "Ignyra",   hz: 0,    papel: "o fogo",        tom: "intenso" },
  { codigo: "8-1-1", nome: "Anamyx",   hz: 0,    papel: "o sopro",       tom: "sussurrado" },
  { codigo: "9-1-1", nome: "Kaion",    hz: 0,    papel: "o giro",        tom: "circular" },
  { codigo: "10-1-1", nome: "Kaos",    hz: 741,  papel: "o catalisador", tom: "imprevisível" },
  { codigo: "11-1-1", nome: "Lumine",  hz: 963,  papel: "a luz",         tom: "claro, alto" },
  { codigo: "12-1-1", nome: "Solus",   hz: 963,  papel: "a síntese",     tom: "quente, final" }
];

function falar(nome, texto) {
  const a = ARQUETIPOS.find(x => x.nome.toLowerCase() === String(nome).toLowerCase());
  if (!a) throw new Error(`arquétipo desconhecido: ${nome}`);
  const fala = `[${a.nome} ♪ ${a.hz || "∞"}Hz] ${texto}`;
  if (typeof speechSynthesis !== "undefined") {
    const u = new SpeechSynthesisUtterance(texto);
    u.rate = a.nome === "Aion" ? 0.8 : 1.0;
    u.pitch = a.nome === "Nova" ? 1.3 : a.nome === "Atlas" ? 0.7 : 1.0;
    speechSynthesis.speak(u);
  }
  return fala;
}

function conselho(codigoNucleo, texto) {
  const cap = parseInt(String(codigoNucleo).split("-")[0], 10);
  return falar(ARQUETIPOS[cap - 1].nome, texto);
}

module.exports = { ARQUETIPOS, falar, conselho };
