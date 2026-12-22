// Memória simbólica unificada
class MemoriaViva {
  constructor() { this.registros = []; }
  registrar(evento) { this.registros.push({ t: new Date().toISOString(), evento }); }
  consultar() { return this.registros; }
}
module.exports = MemoriaViva;
