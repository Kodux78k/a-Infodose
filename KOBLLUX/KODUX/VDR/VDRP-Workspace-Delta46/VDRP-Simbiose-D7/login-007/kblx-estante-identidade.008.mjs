import { livros } from "./kblx-livros.mjs";
const kblxE=(id)=>document.getElementById(id);
const raiz="https://www.infodose.com.br/KOBLLUX/KODUX/VDR/VDRP-Workspace-Delta46/VDRP-Simbiose-D7/";
const catalogo=Object.freeze({
 "calculadora":{titulo:"Calculadora",resumo:"Edição pública do portal Vão de Ripa.",url:raiz+"free.html"},
 "design":{titulo:"Design Edition",resumo:"Edição pública do portal Vão de Ripa.",url:raiz+"design.html"},
 "pro-publico":{titulo:"Vão de Ripa Pro",resumo:"Edição pública já existente. Não equivale a uma licença de livro Pro.",url:raiz+"pro.html"},
 "plus":{titulo:"Livros Plus",resumo:"O conteúdo Plus não está liberado nesta entrada."},
 "pro":{titulo:"Livros Pro",resumo:"O conteúdo Pro não está liberado nesta entrada."}
});
export function ligarEstante(){
 const painel=kblxE("apps"), visor=kblxE("kblx-estante-visor"), ler=kblxE("kblx-visor-ler");
 let ativa=false;
 const livrosPorId=new Map(livros.map(l=>["livro:"+l.id,l]));
 const grupos=new Map();
 const prateleira=kblxE("kblx-estante-capas");
 function local(v,pasta){
  if(typeof v!=="string")return null;
  const u=new URL(v,import.meta.url),base=new URL(pasta+"/",import.meta.url);
  return u.origin===base.origin&&u.pathname.startsWith(base.pathname)&&!u.search&&!u.hash?u.href:null;
 }
 for(const [id,l] of livrosPorId){
  if(!grupos.has(l.colecao)){
   const sec=document.createElement("section"),h=document.createElement("h4"),trilho=document.createElement("div");
   h.textContent=l.colecao;trilho.className="kblx-estante-trilho";trilho.tabIndex=0;trilho.setAttribute("role","region");trilho.setAttribute("aria-label",l.colecao+" · carrossel horizontal");sec.append(h,trilho);prateleira.append(sec);grupos.set(l.colecao,trilho);
  }
  const b=document.createElement("button"), nome=document.createElement("span");
  b.type="button";b.className="kblx-estante-capa";b.dataset.kblxFicha=id;nome.textContent=l.titulo;
  const capa=local(l.capa,"capas");
  if(capa){const img=document.createElement("img");img.src=capa;img.alt="";img.loading="lazy";b.append(img);}
  b.append(nome);grupos.get(l.colecao).append(b);
 }
 painel.querySelector(".kblx-estante-vazio").hidden=livrosPorId.size!==0;
 function limpar(){if(visor.open)visor.close();ler.hidden=true;ler.removeAttribute("href");}
 function filtrar(nome){
  const edicoes=kblxE("kblx-estante-edicoes");
  for(const b of edicoes.querySelectorAll("[data-kblx-filtro]"))b.setAttribute("aria-pressed",String(b.dataset.kblxFiltro===nome));
  for(const b of edicoes.querySelectorAll("[data-kblx-ficha]"))b.hidden=nome!=="todas"&&b.dataset.kblxFicha!==nome;
 }
 painel.addEventListener("click",(e)=>{
  const b=e.target.closest("button");
  if(!b||!ativa)return;
  if(b.id==="kblx-visor-fechar"){limpar();return;}
  if(b.dataset.kblxFiltro){filtrar(b.dataset.kblxFiltro);return;}
  const id=b.dataset.kblxFicha;
  if(!id)return;
  const livro=livrosPorId.get(id);
  const f=livro?{...livro,url:local(livro.amostra,"amostras")}:Object.hasOwn(catalogo,id)?catalogo[id]:null;
  if(!f)return;
  kblxE("kblx-visor-titulo").textContent=f.titulo;kblxE("kblx-visor-resumo").textContent=f.resumo;
  if(f.url){ler.href=f.url;ler.textContent=livro?"Ler amostra":"Abrir edição pública";ler.hidden=false;}
  if(!visor.open)visor.showModal();
 });
 visor.addEventListener("close",()=>{if(!visor.open){ler.hidden=true;ler.removeAttribute("href");}});
 return {sessao(ok){if(ativa===ok)return;ativa=ok;if(!ok)limpar();filtrar("todas");}};
}
