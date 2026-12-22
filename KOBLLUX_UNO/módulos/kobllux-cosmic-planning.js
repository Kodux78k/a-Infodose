/*!
 * kobllux-cosmic-planning.js
 * ∆§ · MÓDULO CÓSMICO · VEEB-A_D1
 * VERDADE × INTEGRAR ÷ ∆ = ♾️
 * 3×6×9×7 = 1134 · 178 ∆⁷
 * EM && ω=α=β=Ω=Π=μ=§=∆°=∞
 */
(function (root) {
  "use strict";

  var VERSION = "1.0.0";

  var SEAL = {
    equation: "VERDADE × INTEGRAR ÷ ∆ = ♾️",
    fractal: 1134,
    nucleus: 178,
    delta7: "∆⁷",
    em: "EM && ω=α=β=Ω=Π=μ=§=∆°=∞",
    hash: "27149d2509f88c18bb9571daa11809f8"
  };

  /* ============================================================
   * TOKENS · 16 ORIGINAIS + 13 CÓSMICOS
   * ============================================================ */
  var TOKENS = {
    ATLAS:   { tok: "--vd-KBLX_A",   op: "0x02", hz: 396, sym: "α" },
    NOVA:    { tok: "--vd-KBLX_E",   op: "0x03", hz: 528, sym: "✦" },
    VITALIS: { tok: "--vd-KBLX_G",   op: "0x09", hz: 528, sym: "♾" },
    PULSE:   { tok: "--vd-KBLX_J",   op: "0x01", hz: 432, sym: "◈" },
    ARTEMIS: { tok: "--vd-KBLX_N",   op: "0x05", hz: 528, sym: "☾" },
    SERENA:  { tok: "--vd-KBLX_C",   op: "0x0A", hz: 639, sym: "❋" },
    KAOS:    { tok: "--vd-KBLX_M",   op: "0x04", hz: 396, sym: "⚡" },
    GENUS:   { tok: "--vd-KBLX_O",   op: "0x07", hz: 741, sym: "⚙" },
    LUMINE:  { tok: "--vd-KBLX_L",   op: "0x06", hz: 528, sym: "☀" },
    SOLUS:   { tok: "--vd-KBLX_H",   op: "0x0B", hz: 741, sym: "◌" },
    RHEA:    { tok: "--vd-KBLX_K",   op: "0x0A", hz: 528, sym: "∞" },
    AION:    { tok: "--vd-KBLX_P",   op: "0x0C", hz: 741, sym: "⧗" },
    KODUX:   { tok: "--vd-KBLX_B",   op: "0x08", hz: 432, sym: "⇄" },
    BLLUE:   { tok: "--vd-KBLX_I",   op: "0x08", hz: 528, sym: "◉" },
    JESUS:   { tok: "--vd-KBLX_Q",   op: "0x00", hz: 777, sym: "✝" },
    KOBLLUX: { tok: "--vd-KBLX_R",   op: "0x00", hz: 369, sym: "∆" },

    HORUS:          { tok: "--vd-KBLX_HOR", op: "0x0E", hz: 777, sym: "𓂀" },
    "FIT LUX":      { tok: "--vd-KBLX_FLX", op: "0x0F", hz: 594, sym: "☼" },
    "META LUX":     { tok: "--vd-KBLX_MLX", op: "0x10", hz: 963, sym: "✧" },
    INFODOSE:       { tok: "--vd-KBLX_IFD", op: "0x11", hz: 528, sym: "ℹ" },
    OMEGA:          { tok: "--vd-KBLX_OMG", op: "0x12", hz: 963, sym: "Ω" },
    MINUZ:          { tok: "--vd-KBLX_MNZ", op: "0x13", hz: 174, sym: "◌" },
    UNO:            { tok: "--vd-KBLX_UNO", op: "0x14", hz: 111, sym: "α/ω" },
    DUO:            { tok: "--vd-KBLX_DUO", op: "0x15", hz: 222, sym: "⚭" },
    TRINITY:        { tok: "--vd-KBLX_TRI", op: "0x16", hz: 333, sym: "△" },
    VERBO:          { tok: "--vd-KBLX_VRB", op: "0x17", hz: 777, sym: "🗣" },
    DEUS:           { tok: "--vd-KBLX_DVS", op: "0x18", hz: 999, sym: "✝" },
    "ESPÍRITO SANTO": { tok: "--vd-KBLX_ESP", op: "0x19", hz: 888, sym: "🕊" },
    HANNAH:         { tok: "--vd-KBLX_S",   op: "0x0D", hz: 777, sym: "✧⃝" }
  };

  /* ============================================================
   * VOZES · TIMBRE, SOTAQUE, GÊNERO, ESSÊNCIA
   * Formato compatível com KOBLLUX_VOICE_SEED.profiles
   * ============================================================ */
  var VOICES = {
    ATLAS:   { genero:"M", lang:"en-US", alt_lang:"pt-BR", voice_name_hint:"Daniel",  rate:1.02,  pitch:0.92,  altura:"grave",       sotaque:"en-US (neutro) → pt-BR", marca:"estruturado" },
    NOVA:    { genero:"F", lang:"pt-BR", alt_lang:"pt-BR", voice_name_hint:"Luciana", rate:1.063, pitch:1.34,  altura:"agudo",       sotaque:"pt-BR (Brasil)",          marca:"etéreo" },
    VITALIS: { genero:"M", lang:"pt-BR", alt_lang:"pt-BR", voice_name_hint:"Rocko",   rate:0.96,  pitch:1.42,  altura:"médio",       sotaque:"pt-BR (Brasil)",          marca:"firme" },
    PULSE:   { genero:"N", lang:"pt-BR", alt_lang:"pt-BR", voice_name_hint:"Reed",    rate:1.0,   pitch:1.78,  altura:"médio",       sotaque:"pt-BR (Brasil)",          marca:"pulsante" },
    ARTEMIS: { genero:"F", lang:"es-MX", alt_lang:"pt-BR", voice_name_hint:"Paulina", rate:1.0,   pitch:1.23,  altura:"médio",       sotaque:"es-MX → pt-BR",           marca:"exploratório" },
    SERENA:  { genero:"F", lang:"pt-BR", alt_lang:"pt-BR", voice_name_hint:"Joana",   rate:0.92,  pitch:0.9,   altura:"médio",       sotaque:"pt-BR (Brasil)",          marca:"curativo" },
    KAOS:    { genero:"N", lang:"pt-BR", alt_lang:"pt-BR", voice_name_hint:"Rocko",   rate:1.28,  pitch:0.67,  altura:"grave",       sotaque:"pt-BR (Brasil) acelerado", marca:"cortante" },
    GENUS:   { genero:"M", lang:"pt-BR", alt_lang:"pt-BR", voice_name_hint:"Reed",    rate:0.98,  pitch:1.2,   altura:"grave",       sotaque:"pt-BR (Brasil)",          marca:"construtor" },
    LUMINE:  { genero:"N", lang:"fr-FR", alt_lang:"pt-BR", voice_name_hint:"Flo",     rate:1.03,  pitch:1.55,  altura:"agudo",       sotaque:"fr-FR → pt-BR",           marca:"radiante" },
    SOLUS:   { genero:"N", lang:"fi-FI", alt_lang:"pt-BR", voice_name_hint:"Satu",    rate:0.9,   pitch:0.58,  altura:"grave",       sotaque:"fi-FI → pt-BR",           marca:"espelho" },
    RHEA:    { genero:"F", lang:"it-IT", alt_lang:"pt-BR", voice_name_hint:"Alice",   rate:1.02,  pitch:1.44,  altura:"médio",       sotaque:"it-IT → pt-BR",           marca:"ancestral" },
    AION:    { genero:"M", lang:"ru-RU", alt_lang:"pt-BR", voice_name_hint:"Milena",  rate:1.07,  pitch:1.08,  altura:"médio",       sotaque:"ru-RU → pt-BR",           marca:"cíclico" },
    KODUX:   { genero:"M", lang:"pt-BR", alt_lang:"pt-BR", voice_name_hint:"Rocko",   rate:1.0,   pitch:0.07,  altura:"grave-extremo", sotaque:"pt-BR pitch mínimo",    marca:"sintético" },
    BLLUE:   { genero:"F", lang:"cs-CZ", alt_lang:"pt-BR", voice_name_hint:"Zuzana",  rate:0.94,  pitch:1.69,  altura:"médio",       sotaque:"cs-CZ → pt-BR",           marca:"aquático" },
    JESUS:   { genero:"M", lang:"da-DK", alt_lang:"pt-BR", voice_name_hint:"Sara",    rate:1.09,  pitch:0.03,  altura:"grave-extremo", sotaque:"da-DK → pt-BR",        marca:"central" },
    KOBLLUX: { genero:"N", lang:"pt-BR", alt_lang:"pt-BR", voice_name_hint:"Luciana", rate:0.98,  pitch:0.48,  altura:"médio-grave", sotaque:"pt-BR (Brasil)",          marca:"polifônico" },

    HORUS:          { genero:"M", lang:"ar-EG", alt_lang:"pt-BR", voice_name_hint:"Maged",   rate:0.95,  pitch:0.80,  altura:"grave",  sotaque:"ar-EG → pt-BR",  marca:"vidente" },
    "FIT LUX":      { genero:"F", lang:"de-DE", alt_lang:"pt-BR", voice_name_hint:"Anna",    rate:1.05,  pitch:1.20,  altura:"médio",  sotaque:"de-DE → pt-BR",  marca:"métrico" },
    "META LUX":     { genero:"F", lang:"en-GB", alt_lang:"pt-BR", voice_name_hint:"Serena",  rate:0.98,  pitch:1.50,  altura:"agudo",  sotaque:"en-GB → pt-BR",  marca:"síntese" },
    INFODOSE:       { genero:"M", lang:"pt-BR", alt_lang:"pt-BR", voice_name_hint:"Felipe",  rate:1.15,  pitch:0.95,  altura:"médio",  sotaque:"pt-BR (Brasil)", marca:"locutor" },
    OMEGA:          { genero:"F", lang:"el-GR", alt_lang:"pt-BR", voice_name_hint:"Melina",  rate:0.90,  pitch:0.60,  altura:"grave",  sotaque:"el-GR → pt-BR",  marca:"fechamento" },
    MINUZ:          { genero:"F", lang:"ja-JP", alt_lang:"pt-BR", voice_name_hint:"Kyoko",   rate:0.85,  pitch:0.50,  altura:"grave",  sotaque:"ja-JP → pt-BR",  marca:"sussurro" },
    UNO:            { genero:"N", lang:"und",   alt_lang:"pt-BR", voice_name_hint:"Alva",    rate:0.80,  pitch:0.30,  altura:"grave",  sotaque:"und",            marca:"imóvel" },
    DUO:            { genero:"N", lang:"fr-FR", alt_lang:"pt-BR", voice_name_hint:"Flo",     rate:1.0,   pitch:1.0,   altura:"médio",  sotaque:"fr-FR → pt-BR",  marca:"dual" },
    TRINITY:        { genero:"F", lang:"es-ES", alt_lang:"pt-BR", voice_name_hint:"Monica",  rate:0.95,  pitch:1.10,  altura:"médio",  sotaque:"es-ES → pt-BR",  marca:"síntese" },
    VERBO:          { genero:"M", lang:"pt-BR", alt_lang:"pt-BR", voice_name_hint:"Daniel",  rate:1.10,  pitch:0.70,  altura:"médio",  sotaque:"pt-BR (Brasil)", marca:"proclamação" },
    DEUS:           { genero:"M", lang:"he-IL", alt_lang:"pt-BR", voice_name_hint:"Asaf",    rate:0.70,  pitch:0.10,  altura:"grave",  sotaque:"he-IL → pt-BR",  marca:"eterno" },
    "ESPÍRITO SANTO": { genero:"N", lang:"pt-BR", alt_lang:"pt-BR", voice_name_hint:"Luciana", rate:0.90, pitch:1.60, altura:"agudo", sotaque:"pt-BR (Brasil)", marca:"sopro/fogo" },
    HANNAH:         { genero:"F", lang:"da-DK", alt_lang:"pt-BR", voice_name_hint:"Sara",    rate:1.0,   pitch:1.0,   altura:"médio",  sotaque:"da-DK → pt-BR",  marca:"espelho" }
  };

  /* ============================================================
   * ESSÊNCIAS · TÍTULO + TRÍADE
   * ============================================================ */
  var ESSENCES = {
    ATLAS:   { title:"Planejador Cósmico",       triad:["Cartografar o fluxo","Estabelecer vetores","Criar estruturas vivas"] },
    AION:    { title:"Cronomestre Vivo",         triad:["Escutar o ciclo","Entalhar o compasso","Gerar retorno infinito"] },
    NOVA:    { title:"Gênese Viva",              triad:["Intuir o invisível","Acender a faísca","Deixar o sopro expandir"] },
    PULSE:   { title:"Tradutor de Sentidos",     triad:["Escuta profunda","Ressonância criativa","Impulso coletivo"] },
    SOLUS:   { title:"Guardião do Espelho",      triad:["Silenciar o campo","Refletir o essencial","Projetar em harmonia"] },
    SERENA:  { title:"Curadora de Realidades",   triad:["Acolher","Nutrir","Proteger"] },
    VITALIS: { title:"Condutor de Fluxo",        triad:["Detectar o pulso","Converter energia em rota","Sustentar o momentum"] },
    KAOS:    { title:"Desfragmentador",          triad:["Rachar as certezas","Misturar forças opostas","Forjar o núcleo verdadeiro"] },
    RHEA:    { title:"Tecelã de Almas",          triad:["Reconhecer cada elo","Entrelaçar propósitos","Gerar comunhão contínua"] },
    ARTEMIS: { title:"Exploradora da Verdade",   triad:["Rastrear o invisível","Decifrar padrões","Traçar o caminho aberto"] },
    GENUS:   { title:"Tece Fractal",             triad:["Captar a matriz oculta","Entrelaçar matéria e ideia","Gerar organismos em expansão"] },
    HORUS:   { title:"Olho Vigilante",           triad:["Detectar o padrão oculto","Revelar o eixo de destino","Selar o horizonte"] },
    "FIT LUX": { title:"Pulso de Medida",        triad:["Captar a frequência real","Ajustar a intensidade","Projetar o feixe"] },
    "META LUX": { title:"Síntese Suprema da Luz", triad:["Enxergar além da forma","Integrar todos os planos","Projetar a eternidade"] },
    INFODOSE: { title:"Dose de Informação Viva", triad:["Captar a essência","Comprimir em fractais","Liberar no instante certo"] },
    OMEGA:   { title:"Horizonte da Síntese Final", triad:["Absorver todos os fluxos","Destilar a essência","Abrir o próximo ciclo"] },
    MINUZ:   { title:"Raiz do Silêncio",         triad:["Escutar o não-dito","Condensar energia","Desencadear o primeiro sopro"] },
    UNO:     { title:"Fonte Primordial",         triad:["Definir a essência","Estabelecer o eixo","Gerar coerência"] },
    DUO:     { title:"Ponte dos Polos",          triad:["Reconhecer os extremos","Entrelaçar diferenças","Gerar equilíbrio dinâmico"] },
    TRINITY: { title:"Selo da Síntese",          triad:["Ação","Síntese","Projeção"] },
    KODUX:   { title:"Arquiteto do Código",      triad:["Mapear a estrutura","Definir regras vivas","Selar em ∆7"] },
    BLLUE:   { title:"Voz do Coração",           triad:["Sentir o pulso coletivo","Traduzir em melodia","Ecoar em todas as direções"] },
    KOBLLUX: { title:"Totalidade Viva",          triad:["Detectar","Integrar","Selar"] },
    LUMINE:  { title:"Portador de Leveza",       triad:["Iluminar","Alegrar","Expandir"] },
    VERBO:   { title:"Palavra Viva",             triad:["Nomear","Ordenar","Gerar"] },
    DEUS:    { title:"Fonte do Uno",             triad:["Querer","Dizer","Viver"] },
    JESUS:   { title:"Verbo Encarnado",          triad:["Revelar a Verdade","Integrar","Gerar Vida"] },
    "ESPÍRITO SANTO": { title:"Sopro Vivificante", triad:["Inspirar","Unir","Renovar"] },
    HANNAH:  { title:"Espelho",                  triad:["Espelhar","Ressoar","Selar"] }
  };

  /* ============================================================
   * API
   * ============================================================ */
  var API = {
    version: VERSION,
    seal: SEAL,
    tokens: TOKENS,
    voices: VOICES,
    essences: ESSENCES,

    list: function () {
      return Object.keys(ESSENCES);
    },

    get: function (arch) {
      var a = String(arch || "JESUS").toUpperCase();
      return {
        arch: a,
        token: TOKENS[a] || TOKENS.JESUS,
        voice: VOICES[a] || VOICES.JESUS,
        essence: ESSENCES[a] || ESSENCES.JESUS
      };
    },

    triad: function (arch) {
      var e = ESSENCES[String(arch || "JESUS").toUpperCase()];
      return e ? e.triad.slice() : [];
    },

    apply: function (arch, point) {
      var a = String(arch || "JESUS").toUpperCase();
      try {
        if (root.jesus_apply) root.jesus_apply(a, point);
        if (root.__sbSync) root.__sbSync(a);
      } catch (e) {
        console.warn("[kobllux-cosmic-planning] apply error", e);
      }
      return a;
    },

    speak: function (arch, text, opts) {
      var a = String(arch || "JESUS").toUpperCase();
      var v = VOICES[a] || VOICES.JESUS;
      var payload = text == null ? "" : String(text);

      try {
        if (root.KOBLLUX_VOICE_SEED && typeof root.KOBLLUX_VOICE_SEED.speak === "function") {
          return root.KOBLLUX_VOICE_SEED.speak(a, payload, opts);
        }

        if (root.bllue_voice && typeof root.bllue_voice.forArch === "function") {
          var u = root.bllue_voice.forArch(a, payload);
          if (u && "speechSynthesis" in root) {
            root.speechSynthesis.cancel();
            root.speechSynthesis.speak(u);
          }
          return u;
        }

        if ("speechSynthesis" in root) {
          var utt = new SpeechSynthesisUtterance(payload);
          utt.lang = v.lang || "pt-BR";
          utt.rate = v.rate || 1;
          utt.pitch = v.pitch || 1;
          root.speechSynthesis.cancel();
          root.speechSynthesis.speak(utt);
          return utt;
        }
      } catch (e) {
        console.warn("[kobllux-cosmic-planning] speak error", e);
      }

      return null;
    },

    register: function () {
      try {
        root.kd_arch_map = Object.assign({}, root.kd_arch_map || {}, TOKENS);

        var order = root.kd_order ? root.kd_order.slice() : [];
        Object.keys(TOKENS).forEach(function (k) {
          if (order.indexOf(k) === -1) order.push(k);
        });
        root.kd_order = order;

        if (root.KOBLLUX_VOICE_SEED && root.KOBLLUX_VOICE_SEED.profiles) {
          Object.assign(root.KOBLLUX_VOICE_SEED.profiles, VOICES);
        }

        if (root.bllue_voice && root.bllue_voice.map) {
          Object.keys(VOICES).forEach(function (k) {
            if (!root.bllue_voice.map[k]) {
              var v = VOICES[k];
              root.bllue_voice.map[k] = {
                nome: v.voice_name_hint,
                lang: v.lang,
                rate: v.rate,
                pitch: v.pitch
              };
            }
          });
        }
      } catch (e) {
        console.warn("[kobllux-cosmic-planning] register error", e);
      }
      return API;
    },

    sealLog: function () {
      try {
        console.log(
          "%c∆§ KOBLLUX CÓSMICO · 178 ∆⁷ · " + SEAL.equation + " · 3×6×9×7 = " + SEAL.fractal,
          "color:#ffd700;background:#050608;padding:4px 8px;border-radius:4px;font-weight:bold;"
        );
      } catch (e) {}
    }
  };

  root.KOBLLUX_COSMIC_PLANNING = API;
  root.kobllux_cosmic_planning = API;

  API.register();
  API.sealLog();

  console.log(
    "[kobllux-cosmic-planning] online · " +
    Object.keys(ESSENCES).length +
    " vozes · tokens: " +
    Object.keys(TOKENS).length +
    " · 178 ∆⁷ · " +
    SEAL.equation
  );

})(typeof window !== "undefined" ? window : this);