/* Presentation labels only — preserves existing engine stages. */
(function(g){'use strict';if(g.KOBStage369)return;
const info=Object.freeze([
 Object.freeze({number:3,key:'intro',label:'Recompensa Inicial'}),
 Object.freeze({number:6,key:'middle',label:'Exploração e Curiosidade'}),
 Object.freeze({number:9,key:'ending',label:'Antecipação Vibracional'})
]);
function stage(value){const k=String(value??'').toLowerCase();if(['3','intro','recompensa inicial'].includes(k))return info[0];if(['6','middle','exploração e curiosidade','exploracao e curiosidade'].includes(k))return info[1];if(['9','end','ending','antecipação vibracional','antecipacao vibracional'].includes(k))return info[2];return null}
g.KOBStage369=Object.freeze({info,stage,label(value){const x=stage(value);return x?x.number+' · '+x.label:String(value??'')}});
})(window);
