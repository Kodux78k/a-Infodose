import { fichas } from "./kblx-fichas.012.mjs";
const mk=(tag,txt,cl)=>{const n=document.createElement(tag);if(txt)n.textContent=txt;if(cl)n.className=cl;return n;};
function botao(text, fn){const b=mk("button",text);b.type="button";b.onclick=fn;return b;}
function campo(rotulo, max=280){
 const l=mk("label",rotulo),i=mk("input");i.type="text";i.maxLength=max;i.autocomplete="off";l.append(i);return {l,i};
}
const trilhoDemo=(box,id)=>{
 const row=mk("div",null,"kblx-prev-trilho");row.tabIndex=0;row.setAttribute("aria-label","Carrossel de demonstração");
 for(const s of ["Semente","Integração","Convergência"])row.append(mk("div",s,"kblx-prev-semente"));
 box.append(row);row.dataset.kblxDemo=id;return row;
};
export function montarPreview(card,box,item){
 if(!Object.hasOwn(fichas,item.id))return;
 const f=fichas[item.id],bar=mk("div",null,"kblx-prev-comandos"),nome=mk("p",null,"kb-sub");
 box.dataset.kblxComponente=item.id;card.append(bar,nome);
 // O fragmento entregue pelo servidor permanece inerte. Só este módulo cria controles ativos.
 if(f.forma==="orbe"){
  const orb=mk("div",null,"kblx-prev-orbe");orb.setAttribute("aria-hidden","true");box.prepend(orb);
  const l=mk("label","Arquétipo "), sel=mk("select"), arqs=["ATLAS","NOVA","VITALIS","PULSE","ARTEMIS","SERENA","KAOS","GENUS","LUMINE","SOLUS","RHEA","AION"];
  for(const a of arqs){const o=mk("option",a);o.value=a;sel.append(o);}
  const atualizar=()=>{orb.dataset.kblxArquetipo=sel.value;nome.textContent="Paleta local · "+sel.value;};
  sel.onchange=atualizar;l.append(sel);bar.append(l,botao("Pulsar",()=>{if(!matchMedia("(prefers-reduced-motion: reduce)").matches)orb.animate([{scale:1},{scale:1.16},{scale:1}],{duration:500});}));atualizar();
 }else if(f.forma==="trilho"){
  const row=trilhoDemo(box,item.id);
  const mover=d=>row.scrollBy({left:d*row.clientWidth*.82,behavior:"instant"});
  bar.append(botao("◀ Anterior",()=>mover(-1)),botao("Próximo ▶",()=>mover(1)));
  nome.textContent="Carrossel local · dados de demonstração";
 }else if(/(?:chat|resposta)/.test(item.id)){
  const {l,i}=campo("Mensagem de teste "),lista=mk("ul",null,"kblx-prev-mensagens");
  lista.setAttribute("aria-live","polite");box.append(lista);
  const enviar=()=>{const texto=i.value.trim();if(!texto)return;if(lista.children.length>=10)lista.firstElementChild.remove();lista.append(mk("li",texto));i.value="";};
  i.addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();enviar();}});
  bar.append(l,botao("Adicionar ao preview",enviar));nome.textContent="Chat local · sem IA, rede ou gravação";
 }else if(item.id==="fusion-decoder"){
  const {l,i}=campo("Texto para inspecionar ",48),saida=mk("output",null,"kblx-prev-saida");box.append(saida);
  bar.append(l,botao("Ver pontos Unicode",()=>{saida.textContent=[...i.value].map(x=>"U+"+x.codePointAt(0).toString(16).toUpperCase().padStart(4,"0")).join(" ");}));
  nome.textContent="Inspeção local · não executa o texto";
 }else if(/(?:modal|mini-visor|desbloqueio)/.test(item.id)){
  const dlg=mk("dialog",null,"kblx-prev-dialogo"),clone=box.cloneNode(true);
  clone.removeAttribute("data-kblx-componente");
  dlg.append(mk("h3",item.titulo),clone,botao("Fechar",()=>dlg.close()));card.append(dlg);
  bar.append(botao("Abrir prévia",()=>dlg.showModal()));nome.textContent="Janela local · os controles do serviço original ficam inativos";
 }else{
  nome.textContent=/(?:cofre|repositorio|perfil|matriz|vault|editor|podcast)/.test(item.id)?"Estrutura navegável · serviço original não acionado no preview":"Preview local · altere a largura para testar a peça";
 }
 const w=mk("label","Largura do preview "),sel=mk("select");
 for(const [v,t] of [["auto","Fluida"],["compacta","Compacta"],["ampla","Ampla"]]){const o=mk("option",t);o.value=v;sel.append(o);}
 sel.onchange=()=>{box.dataset.kblxPreviewLargura=sel.value;};w.append(sel);bar.append(w);
 const d=mk("details",null,"kblx-prev-fonte"),sum=mk("summary","Ver HTML e CSS da peça");
 d.append(sum);d.addEventListener("toggle",()=>{if(d.open&&d.children.length===1){d.append(mk("h4","HTML renderizado"),mk("pre",box.outerHTML),mk("h4","CSS da peça · usa tokens do Orbe"),mk("pre",f.css));}});
 card.append(d);
}
