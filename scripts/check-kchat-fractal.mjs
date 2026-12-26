import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const file = new URL('../componentes-principais/kard-b-kchat-fractal-local-r2-d7.html', import.meta.url);
const html = readFileSync(file, 'utf8');

function jsonScript(id) {
  const scripts = [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)];
  const match = scripts.find(([, attrs]) => new RegExp(`\\bid=["']${id}["']`).test(attrs));
  assert.ok(match, `Script ${id} ausente`);
  return JSON.parse(match[2]);
}

const profiles = jsonScript('orb-perfis').perfis;
const map = jsonScript('fractal-profile-map');
assert.equal(profiles.length, 51, 'O catálogo deve conter 51 perfis');
assert.equal(map.length, 51, 'O mapa fractal deve cobrir 51 perfis');
const names = profiles.map(profile => profile.nome);
assert.equal(new Set(names).size, 51, 'Nomes de perfil repetidos');
assert.deepEqual(new Set(map.map(row => row.nome)), new Set(names), 'Mapa e catálogo divergentes');

for (const marker of [
  'D7LocalMemory.create',
  'KOBLLUX_FRACTAL=Object.freeze',
  'KOBLLUX_ORB_WORKFLOW',
  'KOBLLUX_NEBULA_LIBRARIAN.speak',
  'KBLX_BLUEVOICE_SPEC',
  'AKaTeX',
  'kobllux:fractal:receipt:d7:',
  'remote_calls:0',
  "app.addMessage('ai',result.markdown)",
]) assert.ok(html.includes(marker), `Contrato ausente: ${marker}`);

assert.ok(html.includes("/^\\/ia(?:\\s|$)/i"), 'Consulta remota explícita /ia ausente');
console.log('KChat Fractal D7: 51 perfis, memória, Orb, voz e recibos conferidos.');
