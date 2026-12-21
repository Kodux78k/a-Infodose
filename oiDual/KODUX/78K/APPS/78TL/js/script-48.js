
(function(){
  'use strict';
  if(!('speechSynthesis' in window)) return;
  if(window.__TL2_TTS_REJECT__) return;
  window.__TL2_TTS_REJECT__ = true;

  const orig = speechSynthesis.speak.bind(speechSynthesis);
  speechSynthesis.speak = function(u){
    try{
      if(u instanceof SpeechSynthesisUtterance && u.text){
        const cleaned = window.KOBTextEvents.cleanForTTS(u.text);
        if(cleaned !== u.text) u.text = cleaned;
      }
    }catch(e){}
    return orig(u);
  };
  console.log('[TL2] TTS rejeitor de nomes de arquétipo ativo');
})();
