import { montarPreview } from "./kblx-preview.012.mjs";
const $=id=>document.getElementById(id);
const tags=new Set("DIV SECTION ARTICLE MAIN ASIDE HEADER FOOTER P SMALL SPAN STRONG B I EM H1 H2 H3 H4 H5 H6 OL UL LI DL DT DD PRE CODE LABEL INPUT TEXTAREA SELECT OPTION BUTTON SUMMARY DETAILS NAV OUTPUT LEGEND FIELDSET BR HR SUB SUP SVG G PATH CIRCLE ELLIPSE RECT LINE POLYLINE POLYGON".split(" "));
const svg=new Set("SVG G PATH CIRCLE ELLIPSE RECT LINE POLYLINE POLYGON".split(" "));
const geom=new Set("viewBox d cx cy r rx ry x y x1 y1 x2 y2 points stroke-width stroke-dasharray stroke-linecap".split(" "));
function safeFragment(code){
 const template=document.createElement("template");template.innerHTML=code;
 function copy(el){
  if(el.nodeType===Node.TEXT_NODE)return document.createTextNode(el.data);
  if(el.nodeType!==Node.ELEMENT_NODE)return null;
  const k=el.tagName.toUpperCase();if(!tags.has(k))return null;
  const n=svg.has(k)?document.createElementNS("http://www.w3.org/2000/svg",el.localName):document.createElement(el.localName);
  const cls=(el.getAttribute("class")??"").split(/\s+/).filter(c=>/^(kb|kblx)-[A-Za-z0-9_-]+$/.test(c));
  if(cls.length)n.setAttribute("class",cls.join(" "));
  if(svg.has(k))for(const a of el.attributes){if(geom.has(a.name)&&/^[\w .,\-+]+$/.test(a.value))n.setAttribute(a.name,a.value);else if(["fill","stroke"].includes(a.name)&&["none","currentColor"].includes(a.value))n.setAttribute(a.name,a.value);}
  if(["INPUT","TEXTAREA","SELECT","BUTTON"].includes(k))n.disabled=true;
  for(const child of el.childNodes){const c=copy(child);if(c)n.append(c);}
  return n;
 }
 const fragment=document.createDocumentFragment();
 for(const el of template.content.childNodes){const n=copy(el);if(n)fragment.append(n);}
 return fragment;
}
export function ligarCodeblocks(card,cliente){
 const grid=$("kblx-codeblocks-grade"),status=$("kblx-codeblocks-status"),retry=$("kblx-codeblocks-retry"),filtros=$("kblx-codeblocks-controles"),busca=$("kblx-codeblocks-busca"),origem=$("kblx-codeblocks-origem");
 let uid=null,epoch=0,items=[],loading=false,carregado=false;
 const norm=s=>s.toLowerCase().normalize("NFD").replace(/\p{Diacritic}/gu,"");
 function render(){
  if(!uid||!carregado||!card.open)return;
  const show=items.filter(i=>(!origem.value||i.origem===origem.value)&&norm(i.titulo).includes(norm(busca.value.trim())));
  grid.replaceChildren();
  for(const i of show){
   const a=document.createElement("article"),h=document.createElement("h3"),p=document.createElement("p"),box=document.createElement("div");
   a.className="kblx-codeblocks-card";h.textContent=i.titulo;p.className="kb-sub";p.textContent=i.origem.toUpperCase();box.className="kblx-codeblocks-fragmento";
   box.append(safeFragment(i.html));a.append(p,h,box);montarPreview(a,box,i);grid.append(a);
  }
  status.textContent=show.length+" de "+items.length+" componentes";
 }
 async function carregar(){
  if(!uid||!card.open||loading||carregado)return;
  const gen=epoch;loading=true;status.textContent="Validando o selo Δ7…";retry.hidden=true;
  try{
   const {data,error}=await cliente().functions.invoke("dual-y-codeblocks-d7",{body:{}});
   if(gen!==epoch||!uid)return;
   if(error||data?.selo?.delta!=="Δ7"||typeof data.payload!=="string")throw Error("indisponivel");
   const bytes=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(data.payload));
   if(gen!==epoch||!uid)return;
   const hash=[...new Uint8Array(bytes)].map(n=>n.toString(16).padStart(2,"0")).join("");
   if(hash!==data.selo.sha256)throw Error("hash");
   const p=JSON.parse(data.payload);
   if(!Array.isArray(p.componentes)||p.componentes.length>100||!p.componentes.every(x=>typeof x.id==="string"&&typeof x.titulo==="string"&&typeof x.html==="string"&&["forge","fusion","matriz"].includes(x.origem)))throw Error("dados");
   items=p.componentes;carregado=true;filtros.hidden=false;
   const arqs=[...new Set(p.origem.camadas_css.map(x=>x.arquetipo).filter(Boolean))].join(" · ");
   $("kblx-codeblocks-selo").textContent="Δ7 · SHA-256 "+hash+" · ORBE ZPR v18 · "+arqs;
   render();
  }catch(e){if(gen===epoch){status.textContent=e.message==="hash"?"O conteúdo não corresponde ao selo Δ7.":"Vitrine protegida indisponível. Tente novamente.";retry.hidden=false;}}
  finally{if(gen===epoch)loading=false;}
 }
 card.addEventListener("toggle",()=>{if(card.open){if(carregado)render();else carregar();}});retry.onclick=carregar;busca.oninput=render;origem.onchange=render;
 return {sessao(nova){if(nova===uid)return;uid=nova;epoch++;loading=false;carregado=false;items=[];grid.replaceChildren();filtros.hidden=true;retry.hidden=true;busca.value="";origem.value="";status.textContent="Abra o card para carregar a vitrine protegida.";if(uid&&card.open)carregar();}};
}
