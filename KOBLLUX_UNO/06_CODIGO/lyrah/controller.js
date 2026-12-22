// LYRAH — estrelas: conversão real de coordenadas equatoriais→altazimutais.
class Lyrah {
  graus(rad) { return rad * 180 / Math.PI; }
  rad(graus) { return graus * Math.PI / 180; }
  alturaAzimute(raHoras, decGraus, latGraus, lstHoras) {
    // fórmulas esféricas reais de astronomia de posição
    const H = this.rad((lstHoras - raHoras) * 15);
    const dec = this.rad(decGraus), lat = this.rad(latGraus);
    const alt = Math.asin(Math.sin(dec) * Math.sin(lat) + Math.cos(dec) * Math.cos(lat) * Math.cos(H));
    const az = Math.atan2(-Math.cos(dec) * Math.sin(H), Math.sin(dec) * Math.cos(lat) - Math.cos(dec) * Math.sin(lat) * Math.cos(H));
    return { altura: +this.graus(alt).toFixed(2), azimute: +((this.graus(az) + 360) % 360).toFixed(2) };
  }
  constelacoes() {
    return { Lyra: { estrela: 'Vega', ra: 18.615, dec: 38.78 }, Orion: { estrela: 'Betelgeuse', ra: 5.919, dec: 7.407 } };
  }
}
module.exports = Lyrah;
