/* ZPR v18: mesma dispersão visual hs(), alimentada só pelo HMAC dos campos permitidos. */
export const CHAVE_LOCAL = "kblx.vdrp.orbe.semente.v1";
export const kblxHashVisual = s => {
  let x=0x9e3779b9;
  for(let i=0;i<s.length;i++) x=Math.imul(x^s.charCodeAt(i),2654435761);
  return (x^(x>>>16))>>>0;
};
export function normalizarIdentidade(email,nome){
  return [String(email??"").trim().normalize("NFC").toLowerCase().slice(0,254),String(nome??"").trim().normalize("NFC").slice(0,70)];
}
export function criarMotorOrbe(webcrypto,storage){
  let key;
  function preparar(){
    if(!key) key=(async()=>{
      const raw=webcrypto.getRandomValues(new Uint8Array(32));
      try{
        const ex=storage?.getItem(CHAVE_LOCAL);
        if(/^[0-9a-f]{64}$/.test(ex??""))raw.set(ex.match(/../g).map(x=>parseInt(x,16)));
        else storage?.setItem(CHAVE_LOCAL,Array.from(raw,n=>n.toString(16).padStart(2,"0")).join(""));
      }catch{/* No private storage available: a key stays in memory for this page. */}
      try{return await webcrypto.subtle.importKey("raw",raw,{name:"HMAC",hash:"SHA-256"},false,["sign"]);}
      finally{raw.fill(0);}
    })();
    return key;
  }
  return async function assinaturaVisual(email,nome){
    const [endereco,apelido]=normalizarIdentidade(email,nome);
    if(!endereco&&!apelido)return {giro:0,arco:14,centro:4,periodo:9990};
    const msg=new TextEncoder().encode(JSON.stringify(["KBLX-ZPR-VDRP-1",endereco,apelido]));
    try{
      const mac=new Uint8Array(await webcrypto.subtle.sign("HMAC",await preparar(),msg));
      const hex=Array.from(mac,n=>n.toString(16).padStart(2,"0")).join("");
      const n=kblxHashVisual(hex);
      return {giro:n%360,arco:[3,6,9,7][(n>>>8)%4]+9,centro:3+((n>>>16)%6),periodo:[3960,4320,5280,5940,6390,6720,7410,7770,8520,9630][(n>>>20)%10]};
    }finally{msg.fill(0);}
  };
}
