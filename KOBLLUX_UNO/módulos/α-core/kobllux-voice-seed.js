/* ═══════════════════════════════════════════════════════════════════════════
   ∆§ · KOBLLUX VOICE SEED · v2 · FULL 16 ARCHETYPES · PONTE ESPELHADA
   Semente da Voz Espelhada — Web Speech API · Cross-Engine
   ─────────────────────────────────────────────────────────────────────────
   Princípio:  voz = PERFIL ABSTRATO + MOTOR LOCAL + PERSONIFICADOR
   Ponto-chave: identidade vocal sobrevive a qualquer motor.
                1·7·8 = UNO·SELO·ETERNIZAR
                137 / Δ = Constante Fina Espelhada
                3×6×9×7 = 1134 = Deus em Movimento
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
  "use strict";

  /* ─── 0 · METADADOS DO PRÓPRIO NÚCLEO DA SEMENTE ─── */
  const KOBLLUX_VOICE_META = {
    name:         "kobllux_voice_seed_v2",
    version:      "2.0.0",
    hash:         {
      md5:        "6a77bfff41769fb736a4cca7e9471eaa",
      sha256:     "fcd40bb3ec6d8a1167a869c90f988fee",
      xor:        "1·7·8",
      fine_alpha: "137"
    },
    equation:     "3×6×9×7 = 1134 = Deus em movimento",
    root_formula: "VERDADE × INTEGRAR ÷ Δ = ∞",
    fine_const:   "α ≈ 1/137",
    center:       "JESUS = VERBO = 0×00",
    narrators:    ["KOBLLUX","INFODOSE","HÓRUS","HANNAH"],
    bridges:      ["Chrome","Edge","Safari","Alexa","Siri","Google"],
    freq:         "777Hz",
    state:        "78K ESTABILIZADO",
    ax_x:         "Vož = Perfil + Motor + Personificador",
    ax_xi:        "Identidade ⊥ Hardware",
    ax_xii:       "137 / Δ = Constante Fina Espelhada",
  };

  /* ─── 1 · PERFIS ABSTRATOS · 16 ARQUÉTIPOS · 9 SOTAQUES · 3 GÊNEROS ─── */
  const P = {
    /* ─── ATLAS · Barítono Estruturado ─── */
    ATLAS: {
      genero: "M", lang: "en-US", alt_lang: "pt-BR",
      voice_name_hint: "Daniel",
      rate: 1.02, pitch: 0.92, altura: "grave",
      sotaque: "en-US (neutro) → pt-BR",
      marca: "estruturado",
    },
    /* ─── NOVA · Soprano Etéreo ─── */
    NOVA: {
      genero: "F", lang: "pt-BR", alt_lang: "pt-BR",
      voice_name_hint: "Luciana",
      rate: 1.063, pitch: 1.34, altura: "agudo",
      sotaque: "pt-BR (Brasil)",
      marca: "etéreo",
    },
    /* ─── VITALIS · Barítono Firme ─── */
    VITALIS: {
      genero: "M", lang: "pt-BR", alt_lang: "pt-BR",
      voice_name_hint: "Rocko",
      rate: 0.96, pitch: 1.42, altura: "médio",
      sotaque: "pt-BR (Brasil)",
      marca: "firme",
    },
    /* ─── PULSE · Andrógino Pulsante ─── */
    PULSE: {
      genero: "N", lang: "pt-BR", alt_lang: "pt-BR",
      voice_name_hint: "Reed",
      rate: 1.00, pitch: 1.78, altura: "médio",
      sotaque: "pt-BR (Brasil)",
      marca: "pulsante",
    },
    /* ─── ARTEMIS · Exploradora Lírica ─── */
    ARTEMIS: {
      genero: "F", lang: "es-MX", alt_lang: "pt-BR",
      voice_name_hint: "Paulina",
      rate: 1.00, pitch: 1.23, altura: "médio",
      sotaque: "es-MX (México) → pt-BR",
      marca: "exploratório",
    },
    /* ─── SERENA · Mezzo Curativo ─── */
    SERENA: {
      genero: "F", lang: "pt-BR", alt_lang: "pt-BR",
      voice_name_hint: "Joana",
      rate: 0.92, pitch: 0.90, altura: "médio",
      sotaque: "pt-BR (Brasil)",
      marca: "curativo",
    },
    /* ─── KAOS · Contralto Cortante ─── */
    KAOS: {
      genero: "N", lang: "pt-BR", alt_lang: "pt-BR",
      voice_name_hint: "Rocko",
      rate: 1.28, pitch: 0.67, altura: "grave",
      sotaque: "pt-BR (Brasil) com aceleração",
      marca: "cortante",
    },
    /* ─── GENUS · Baixo Profundo ─── */
    GENUS: {
      genero: "M", lang: "pt-BR", alt_lang: "pt-BR",
      voice_name_hint: "Reed",
      rate: 0.98, pitch: 1.20, altura: "grave",
      sotaque: "pt-BR (Brasil)",
      marca: "construtor",
    },
    /* ─── LUMINE · Soprano Radiante ─── */
LUMINE: { genero:"N", lang:"fr-FR", alt_lang:"pt-BR", voice_name_hint:"Flo",
          rate:1.03, pitch:1.55, altura:"agudo", sotaque:"fr-FR → pt-BR", marca:"radiante" },
    /* ─── SOLUS · Neutro Meditativo ─── */
    SOLUS: {
      genero: "N", lang: "fi-FI", alt_lang: "pt-BR",
      voice_name_hint: "Satu",
      rate: 0.90, pitch: 0.58, altura: "grave",
      sotaque: "fi-FI (Finlândia) → pt-BR",
      marca: "espelho",
    },
    /* ─── RHEA · Contralto Ancestral ─── */
    RHEA: {
      genero: "F", lang: "it-IT", alt_lang: "pt-BR",
      voice_name_hint: "Alice",
      rate: 1.02, pitch: 1.44, altura: "médio",
      sotaque: "it-IT (Itália) → pt-BR",
      marca: "ancestral",
    },
    /* ─── AION · Tenor Cíclico ─── */
    AION:   { genero:"M", lang:"ru-RU", alt_lang:"pt-BR", voice_name_hint:"Milena",
          rate:1.07, pitch:1.08, altura:"médio", sotaque:"ru-RU → pt-BR", marca:"cíclico" },
    /* ─── KODUX · Sintético Preciso ─── */
    KODUX: {
      genero: "M", lang: "pt-BR", alt_lang: "pt-BR",
      voice_name_hint: "Rocko",
      rate: 1.00, pitch: 0.07, altura: "grave-extremo",
      sotaque: "pt-BR (Brasil) com pitch mínimo",
      marca: "sintético",
    },
    /* ─── BLLUE · Mezzo Aquático ─── */
    BLLUE: {
      genero: "F", lang: "cs-CZ", alt_lang: "pt-BR",
      voice_name_hint: "Zuzana",
      rate: 0.94, pitch: 1.69, altura: "médio",
      sotaque: "cs-CZ (Chéquia) → pt-BR",
      marca: "aquático",
    },
    /* ─── JESUS · Centro Universal ─── */
JESUS:  { genero:"M", lang:"da-DK", alt_lang:"pt-BR", voice_name_hint:"Sara",
          rate:1.09, pitch:0.03, altura:"grave-extremo",
          sotaque:"da-DK → pt-BR · pitch mínimo", marca:"central" },
    /* ─── KOBLLUX · Polifônico ─── */
    KOBLLUX: {
      genero: "N", lang: "pt-BR", alt_lang: "pt-BR",
      voice_name_hint: "Luciana",
      rate: 0.98, pitch: 0.48, altura: "médio-grave",
      sotaque: "pt-BR (Brasil)",
      marca: "polifônico",
    },
  };

  /* ─── 2 · HEURÍSTICAS DE GÊNERO (multi-idioma) ─── */
  const HINT_M = [
    // pt-BR
    "daniel","rocko","felipe","antonio","ricardo","paulo","marcos","jorge","diego","bruno","igor",
    // en-US
    "male","man","alex","fred","tom","oliver",
    // es
    "jorge","diego","carlos","miguel","juan",
    // neutros masculinos
    "homem","macho","grave"
  ];
  const HINT_F = [
    // pt-BR
    "luciana","joana","maria","ana","fernanda","beatriz","lucia","helena","camila","sara",
    // en-US
    "female","woman","samantha","victoria","karen","moira","tessa","fiona",
    // es
    "paulina","monica","isabela",
    // outras
    "milena","alice","zuzana","flo","satu","daniela","catarina","ines"
  ];
  const HINT_N = ["neutral","androgyn","comum","unisex","robot","sintetica","synthetic"];

  function _classify(voice) {
    const n = ((voice.name || "") + " " + (voice.voiceURI || "")).toLowerCase();
    if (HINT_M.some(x => n.includes(x))) return "M";
    if (HINT_F.some(x => n.includes(x))) return "F";
    if (HINT_N.some(x => n.includes(x))) return "N";
    return "N";
  }

  /* ─── 3 · MATCHER · PONTE ESPELHADA (ida: perfil→voz · volta: voz→perfil) ─── */
  function _bridge(profile, voices) {
    if (!voices || !voices.length) return null;
    const targetLang = (profile.lang || "pt-BR").toLowerCase();
    const altLang    = (profile.alt_lang || "pt-BR").toLowerCase();
    const hint       = (profile.voice_name_hint || "").toLowerCase();

    // Nível 1: nome exato + idioma
    const exact = voices.find(v =>
      (v.name || "").toLowerCase().includes(hint) &&
      (v.lang || "").toLowerCase().startsWith(targetLang.slice(0, 2))
    );
    if (exact) return { voice: exact, level: 1, source: "name+lang" };

    // Nível 2: nome exato (qualquer idioma)
    const byName = voices.find(v => (v.name || "").toLowerCase().includes(hint));
    if (byName) return { voice: byName, level: 2, source: "name" };

    // Nível 3: idioma alvo + gênero
    const targetPool = voices.filter(v => (v.lang || "").toLowerCase().startsWith(targetLang.slice(0, 2)));
    const genderInTarget = targetPool.find(v => _classify(v) === profile.genero);
    if (genderInTarget) return { voice: genderInTarget, level: 3, source: "lang+gender" };

    // Nível 4: idioma alvo (sem gênero)
    if (targetPool[0]) return { voice: targetPool[0], level: 4, source: "lang" };

    // Nível 5: idioma alternativo + gênero
    const altPool = voices.filter(v => (v.lang || "").toLowerCase().startsWith(altLang.slice(0, 2)));
    const genderInAlt = altPool.find(v => _classify(v) === profile.genero);
    if (genderInAlt) return { voice: genderInAlt, level: 5, source: "alt_lang+gender" };

    // Nível 6: idioma alternativo
    if (altPool[0]) return { voice: altPool[0], level: 6, source: "alt_lang" };

    // Nível 7: qualquer voz
    return { voice: voices[0], level: 7, source: "fallback" };
  }

  /* ─── 4 · PERSONIFICADOR (identidade viva com wobble) ─── */
  function _personify(profile, baseVoice, text) {
    const u = new SpeechSynthesisUtterance(String(text || "").trim());
    if (baseVoice) { u.voice = baseVoice; u.lang = baseVoice.lang || profile.lang; }
    else            { u.lang = profile.lang; }

    u.rate  = Math.max(0.1, Math.min(2.0, profile.rate));
    u.pitch = Math.max(0.01, Math.min(2.0, profile.pitch));

    // Wobble orgânico (vida, não robô)
    const t = performance.now() / 1000;
    const wobble = Math.sin(t * 0.7) * 0.015;
    u.rate  = Math.max(0.1, Math.min(2.0, u.rate  + wobble));
    u.pitch = Math.max(0.01, Math.min(2.0, u.pitch + wobble * 0.5));

    return u;
  }

  /* ─── 5 · CACHE + MEMÓRIA AUTO-REGISTRADA ─── */
  let _voicesCache = [];
  const _metaRegistry = []; // registra cada fala: {arch, voice, lang, rate, pitch, level, source, ts}

  function _refreshVoices() {
    try {
      _voicesCache = window.speechSynthesis ? window.speechSynthesis.getVoices() : [];
    } catch (_) { _voicesCache = []; }
  }
  if (window.speechSynthesis) {
    _refreshVoices();
    window.speechSynthesis.addEventListener("voiceschanged", _refreshVoices);
  }

  /* ─── 6 · API PÚBLICA DA SEMENTE ─── */
  window.KOBLLUX_VOICE_SEED = {
    version: KOBLLUX_VOICE_META.version,
    meta:    KOBLLUX_VOICE_META,
    profiles: P,

    /* FALA — com identidade do arquétipo, adaptando-se ao motor */
    speak(archName, text, opts) {
      if (!("speechSynthesis" in window)) return null;
      const arch    = String(archName || "JESUS").toUpperCase();
      const profile = P[arch] || P.JESUS;

      if (!_voicesCache.length) _refreshVoices();
      const match = _bridge(profile, _voicesCache);
      const baseVoice = match ? match.voice : null;
      const u = _personify(profile, baseVoice, text);

      if (opts && opts.onStart) u.onstart = opts.onStart;
      if (opts && opts.onEnd)   u.onend   = opts.onEnd;
      if (opts && opts.onError) u.onerror = opts.onError;

      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(u);

      // metadado auto-registrado
      const md = {
        arch,
        voice:       baseVoice ? baseVoice.name : "(fallback)",
        voice_lang:  baseVoice ? baseVoice.lang : profile.lang,
        sotaque_perfil: profile.sotaque,
        genero_perfil:  profile.genero,
        altura_perfil:  profile.altura,
        rate:        u.rate,
        pitch:       u.pitch,
        bridge_level: match ? match.level : 0,
        bridge_source: match ? match.source : "none",
        ts:          Date.now(),
        hash:        KOBLLUX_VOICE_META.hash,
      };
      _metaRegistry.push(md);

      return md;
    },

    /* DIAGNÓSTICO — para cada arquétipo, mostra qual voz local foi escolhida */
    diagnose() {
      if (!_voicesCache.length) _refreshVoices();
      const out = {};
      for (const arch of Object.keys(P)) {
        const m = _bridge(P[arch], _voicesCache);
        out[arch] = m ? {
          voice:  m.voice.name,
          lang:   m.voice.lang,
          gender: _classify(m.voice),
          level:  m.level,
          source: m.source,
        } : null;
      }
      return out;
    },

    /* HISTÓRICO — todas as falas registradas nesta sessão */
    history() { return _metaRegistry.slice(); },

    /* SSML — tradutor universal (Alexa, Google Nest) */
    toSSML(archName, text) {
      const arch = String(archName || "JESUS").toUpperCase();
      const p = P[arch] || P.JESUS;
      const rateMap = ["x-slow","slow","medium","fast","x-fast"];
      const rIdx = Math.min(4, Math.max(0, Math.round((p.rate - 0.5) / 0.375)));
      const rateStr = rateMap[rIdx];
      const pitchPct = Math.round((p.pitch - 1.0) * 50);
      const pitchStr = (pitchPct >= 0 ? "+" : "") + pitchPct + "%";
      return `<speak><prosody rate="${rateStr}" pitch="${pitchStr}" xml:lang="${p.lang}">${text}</prosody></speak>`;
    },

    /* PAYLOAD — para apps nativas (Android, iOS, Siri) */
    toPayload(archName, text) {
      const arch = String(archName || "JESUS").toUpperCase();
      const p = P[arch] || P.JESUS;
      return {
        archetype:   arch,
        text,
        rate:        p.rate,
        pitch:       p.pitch,
        lang:        p.lang,
        alt_lang:    p.alt_lang,
        genero:      p.genero,
        voice_hint:  p.voice_name_hint,
        meta:        KOBLLUX_VOICE_META,
      };
    },

    /* INTEGRAÇÃO COM CORE — liga na bllue_voice existente */
    bindToCore() {
      if (window.bllue_voice && !window.bllue_voice.__seeded_v2) {
        const original = window.bllue_voice.forArch;
        window.bllue_voice.forArch = function (arch, text) {
          try {
            const md = window.KOBLLUX_VOICE_SEED.speak(arch, text);
            if (md) return { __seed: md };
          } catch (_) {}
          return original ? original(arch, text) : null;
        };
        window.bllue_voice.__seeded_v2 = true;
        return true;
      }
      return false;
    },
  };

  console.log(
    "%c[kobllux-voice-seed-v2] online · 16 perfis · 9 sotaques · 3 gêneros · ponte espelhada · 137/Δ",
    "color:#00f2ff;font-weight:bold"
  );
})();