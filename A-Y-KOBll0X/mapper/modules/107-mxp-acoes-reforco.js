
(function(){
  "use strict";
  if(window.__MXP_ACOES_REFORCO__) return;
  window.__MXP_ACOES_REFORCO__ = true;

  var toast = function(m){ try{ if(window.KBLX_TOAST) window.KBLX_TOAST(m); else console.log("[toast]", m); }catch(e){}; };
  var $ = function(s, r){ return (r||document).querySelector(s); };
  var $$ = function(s, r){ return Array.prototype.slice.call((r||document).querySelectorAll(s)); };

  /* ---- CSS: pulse (destaque de botoes) + blink (feedback de campo editavel) ---- */
  try{
    var st = document.createElement("style");
    st.textContent =
      "@keyframes mxpPulse{0%{box-shadow:0 0 0 0 rgba(0,242,255,.7)}70%{box-shadow:0 0 0 12px rgba(0,242,255,0)}100%{box-shadow:0 0 0 0 rgba(0,242,255,0)}}" +
      ".btn.action.pulse,.pulse{animation:mxpPulse 1s ease-out 2;}" +
      "@keyframes mxBlink{0%,100%{opacity:1}50%{opacity:.25}}" +
      ".blink{animation:mxBlink .2s linear 4;outline:2px solid rgba(0,242,255,.8)!important;}";
    document.head.appendChild(st);
  }catch(e){}

  window.ACTIONS = window.ACTIONS || {};
  function setAction(name, fn){
    try{ window.ACTIONS[name] = fn; }catch(e){}
    try{ if(typeof ACTIONS !== "undefined") ACTIONS[name] = fn; }catch(e){}
  }
  function fireArch(arch){
    try{
      if(window.KOBSonoro && typeof window.KOBSonoro.transition === "function") window.KOBSonoro.transition(arch);
      else window.dispatchEvent(new CustomEvent("kob:arch", { detail:{ arch:arch, origin:"acoes-reforco" } }));
    }catch(e){}
  }
  function fireSfx(desc){
    try{
      if(window.KOBSonoro && typeof window.KOBSonoro.sfx === "function") window.KOBSonoro.sfx(desc);
      else window.dispatchEvent(new CustomEvent("kob:sfx", { detail:{ desc:desc } }));
    }catch(e){}
  }
  function trilhaOn(){
    window.__trilha_on = true;
    try{ window.dispatchEvent(new CustomEvent("kob:track:state", { detail:{ on:true, origin:"acoes-reforco" } })); }catch(e){}
  }
  function trilhaOff(){
    window.__trilha_on = false;
    try{ window.dispatchEvent(new CustomEvent("kob:track:state", { detail:{ on:false, origin:"acoes-reforco" } })); }catch(e){}
  }
  function playTrilhaReal(){
    try{ if(typeof window.startSonoroPlayback === "function"){ window.startSonoroPlayback(); trilhaOn(); return; } }catch(e){}
    var b = document.querySelector('[data-action="play-sonoro"]');
    if(b){ b.click(); trilhaOn(); return; }
    try{ window.dispatchEvent(new CustomEvent("kob:track:request", { detail:{ when:"now", origin:"acoes-reforco" } })); trilhaOn(); }catch(e){}
  }
  function pauseTrilhaReal(){
    try{ if(typeof window.stopSonoroPlayback === "function"){ window.stopSonoroPlayback(); trilhaOff(); return; } }catch(e){}
    try{ window.dispatchEvent(new CustomEvent("kob:track:pause", { detail:{ origin:"acoes-reforco" } })); }catch(e){}
    trilhaOff();
  }

  /* ---- (a) acoes com implementacao real ---- */
  setAction("chk_som", function(){
    fireSfx("bolha cristalina ascendente");
    var t = (typeof Tone !== "undefined") ? "sim" : "nao";
    var s = !!(window.KOBSonoro) ? "sim" : "nao";
    var m = !!(window.KOBMPC) ? "sim" : "nao";
    toast("\uD83D\uDD0A Som: Tone=" + t + " · Soneto=" + s + " · MPC=" + m);
  });

  setAction("chk_arquetipos", function(){
    var total = 0;
    try{ total = (window.KOBTextEvents && window.KOBTextEvents.archNames) ? window.KOBTextEvents.archNames().length : 17; }catch(e){}
    var vis = "";
    try{
      var parts = [];
      var rd = $("#readerApp"); if(rd) parts.push(rd.innerText || "");
      var sw = document.querySelector(".session-window:not([style*='display: none'])"); if(sw) parts.push(sw.innerText || "");
      parts.push(document.body.innerText || "");
      vis = parts.join(" ");
    }catch(e){}
    var det = 0;
    try{
      if(window.KOBTextEvents && typeof window.KOBTextEvents.archRe === "function"){
        var re = window.KOBTextEvents.archRe();
        var mm = vis.match(re);
        det = mm ? mm.length : 0;
      }
    }catch(e){}
    fireArch("KOBLLUX");
    toast("\uD83C\uDFAD " + total + " arquétipos registrados · " + det + " detectados no texto visível");
  });

  setAction("chk_sfx", function(){
    fireSfx("portal transicao");
    toast("\u2728 SFX OK — portal tocando");
  });

  setAction("chk_botoes", function(){
    var btns = $$("button.btn.action");
    btns.forEach(function(b){
      b.classList.add("pulse");
      setTimeout(function(){ b.classList.remove("pulse"); }, 1100);
    });
    toast("\uD83D\uDD18 " + btns.length + " botões ativos — destacados");
  });

  setAction("chk_voz", function(){
    var on = !!(window.__tts_on);
    var sp = ("speechSynthesis" in window) && speechSynthesis.speaking;
    toast("\uD83D\uDC44 Voz: " + (on ? "ligada" : "desligada") + " · falando=" + (sp ? "sim" : "nao"));
    if(!on && window.ACTIONS && typeof window.ACTIONS.tts === "function"){
      try{ window.ACTIONS.tts(); }catch(e){}
    }
  });

  function acaoReiniciar(){
    try{ window.scrollTo({ top:0, behavior:"smooth" }); }catch(e){}
    try{ if("speechSynthesis" in window) speechSynthesis.cancel(); }catch(e){}
    fireSfx("portal transicao");
    toast("\u21BB Recomeçou do topo");
  }
  setAction("reiniciar", acaoReiniciar);
  setAction("reinciar", acaoReiniciar); /* variante com erro de digitação */

  setAction("proxima_cena", function(){
    var hs = $$("#root h1, #root h2, #root h3, #root h4, .sec h2, body h1, body h2, body h3");
    var next = null;
    for(var i=0; i<hs.length; i++){
      var r = hs[i].getBoundingClientRect();
      if(r.top > 100){ next = hs[i]; break; }
    }
    if(next){
      next.scrollIntoView({ behavior:"smooth", block:"start" });
      toast("\u279C " + ((next.textContent||"").trim().slice(0,40) || "próxima cena"));
    } else if(window.ACTIONS && typeof window.ACTIONS.ttsNext === "function"){
      try{ window.ACTIONS.ttsNext(); }catch(e){}
    } else {
      toast("Fim do livro \uD83C\uDFC1");
    }
  });

  setAction("play_trilha", function(){
    playTrilhaReal();
    toast("\u25B6 Trilha ligada");
  });
  setAction("pause_trilha", function(){
    pauseTrilhaReal();
    toast("\u23F8 Trilha pausada");
  });

  var masterDb = -12;
  function applyDb(db){
    masterDb = Math.max(-30, Math.min(6, db));
    try{
      if(typeof Tone !== "undefined" && Tone && Tone.Master){
        Tone.Master.volume.rampTo(masterDb, 0.1);
      } else {
        $$("audio, video").forEach(function(av){ try{ av.volume = Math.max(0, Math.min(1, (masterDb+30)/36)); }catch(e){} });
      }
    }catch(e){}
  }
  setAction("mais_volume", function(){
    applyDb(masterDb + 2);
    toast("\uD83D\uDD0A Volume: " + masterDb + " dB");
  });
  setAction("menos_volume", function(){
    applyDb(masterDb - 2);
    toast("\uD83D\uDD09 Volume: " + masterDb + " dB");
  });

  /* ---- (b) placeholders: feedback visual REAL (blink + foco + toast) ---- */
  var PLACEHOLDERS = ["doc_nome","tag_ecossistema","tag_modo","tag_uso","cena_titulo",
    "ident_arquetipos","ident_fluxo","estilo_microacao","estilo_","tema","ARCH1","ARCH2","ARCH3","ARCH4",
    "narrador","falainicial","sentir","caos","exp2","pedido","fechofala","resultado",
    "sec_titulo","sec_resumo","sec_ponto2","sec_ponto3","sec_contexto","sec_acao",
    "ritual_nome","ritual_contexto","ritual_passo1","ritual_passo2","ritual_mantra",
    "chk_dor","chk_virada","chk_callouts","chk_titulos","chk_identidade","ex_nota"];
  PLACEHOLDERS.forEach(function(name){
    setAction(name, function(el){
      var host = el || (window.event && window.event.target) || null;
      if(host && host.closest) host = host.closest("[data-action], button, [contenteditable], input, textarea") || host;
      if(host){
        host.classList.add("blink");
        setTimeout(function(){ host.classList.remove("blink"); }, 850);
        var tag = (host.tagName || "").toLowerCase();
        if(host.isContentEditable || tag === "input" || tag === "textarea"){
          try{ host.focus(); if(host.select) host.select(); }catch(e){}
        }
      }
      var label = (host && (host.textContent || host.value) ? (host.textContent || host.value) : name).trim().slice(0,40);
      toast("\u270F Edite: " + label);
    });
  });

  /* ---- (c) delegation em CAPTURA: impede click-to-speak de parágrafo nos botões ---- */
  document.addEventListener("click", function(e){
    var btn = e.target.closest && e.target.closest("button.btn.action, [data-action], [data-sfx]");
    if(!btn) return;
    e.stopPropagation();
    e.preventDefault();
    var sfx = btn.getAttribute && btn.getAttribute("data-sfx");
    if(sfx){ fireSfx(sfx); return; }
    var act = btn.getAttribute && btn.getAttribute("data-action");
    if(!act) return;
    if(window.ACTIONS && typeof window.ACTIONS[act] === "function"){
      try{ window.ACTIONS[act](btn); }catch(err){}
    }
  }, true); /* useCapture=true: roda antes do bubbling do click-to-speak */

  console.log("[MXP] Ações Reforço pronto — botões com função real, placeholders com blink/foco, captura anti-TTS");
})();
