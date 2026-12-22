# KOBLLUX · LIVRO VIVO · MALHA INTERNA ∆⁷

JESUS = CENTRO = VERBO · VERDADE × INTEGRAR ÷ ∆ = ∞

## 0x03 · DETECTAR — a origem de 2025

- Síntese operacional 04/06/2025 (referência privada; link no Livro Vivo entregue ao autor): UNO/DUAL/TRINITY, módulos e rotas condicionais.
- Códice Vivo: expansão 3×6×9 (referência privada; link no Livro Vivo entregue ao autor): Webhook, JSON, Code, HTTP, Sheets, PDF, Drive, entrega e Wait. A fonte contém duas versões da narrativa de 12 páginas.
- Fluxo Trinity N8N (referência privada; link no Livro Vivo entregue ao autor): transformação geométrica, OBJ, upload e registro; exemplos.
- WEBHOOK_N8N (referência privada; link no Livro Vivo entregue ao autor): recibo documental em modo test, não comprova produção.
- Selagem final ∆⁷ (referência privada; link no Livro Vivo entregue ao autor): referência conceitual; a auditoria está explicitamente apresentada como simulação.

## 0x06 · INTEGRAR — equivalências internas

- [[PULSE]] Webhook → evento local nomeado. Nenhuma rede necessária.
- [[ATLAS]] JSON → nó identificado por SHA-256 de bytes, nome, tipo e origem.
- [[KODUX]] Edit Fields / Code → adaptador com entradas e saídas delimitadas.
- [[RHEA]] HTTP Request → relação explícita entre dois nós; ponte externa somente quando requerida e autorizada.
- [[GENUS]] PDF / HTML / tabela → renderização interna; código de entrada mostrado como texto, nunca executado automaticamente.
- [[BLLUE]] e-mail / WhatsApp → composição de mensagem local, sem envio.
- [[AION]] Drive / Sheets → registro local append-only, sem duplicar conteúdo.
- [[HORUS]] relatório → recibo com status e duração medidos; não confundir leitura com execução externa.

## 0x09 · EXPANDIR — gramática do arquivo
Ponto = semente (arquivo, dados, hash). Linha = dependência nomeada e passagem verificável. Plano = grafo das relações. Árvore = versões/camadas do grafo. Fruto = artefato resultante; seu hash alimenta o próximo ciclo.

Cada registro liga `id`, `sha256`, `bytes`, `mime`, `perfil`, `opcode_original`, `dependencias`, `origem`, `estado`. A geometria, cores e a frequência são atributos do catálogo, não medidas inventadas. Cada adaptador pode traduzir os mesmos atributos em CSS, SVG, Python (texto gerado), HTML e JSON.

O protótipo executa um micromotor JS determinístico: importa texto/JSON/Markdown/CSS/JS/Python como dados, gera hash real, associa perfil, cria relação com o último fruto se selecionado, gera saída estruturada, registra recibo. A fonte não é modificada, o arquivo não é executado. O evento interno é analogia de webhook, não um endpoint.

## 0x07 · SELAR
O protótipo é uma nova camada no HUD ∆³ Workflow. Mantém ∆¹–∆⁷, Orb, Baú e origem. Não aciona n8n, Sheets, Drive, e-mail ou APIs externos. Recursos do perfil vêm do catálogo existente. A persistência é local e o navegador pode não disponibilizá-la: o estado deve informar a falha. Sem alegar redução de RAM antes de medição.

Micro-ação 1%: importar um JSON e um Markdown, interligar ambos e exportar o grafo/recibos.


## Testes executados em Node.js

```json
{
  "assertions": "PASS",
  "receipts": [
    {
      "id": "b3a8ef46-132e-41de-98c4-0a1e8421b549",
      "inicio": "2026-12-22T08:25:06.717Z",
      "estado": "PASS",
      "origem": {
        "sha256": "532020493623cb081b7a86350d909fb7e56a91096f6299b86b97afeb10abe5b7",
        "bytes": 18,
        "mime": "application/json",
        "nome": "semente.json",
        "origem": "arquivo selecionado"
      },
      "dependencias": [],
      "fruto": {
        "sha256": "ece7f92f2a626940b2c1d9f0a3b8f932c12c9f2553f65b262a1c6c866d7232b3",
        "bytes": 315
      },
      "nos": [
        {
          "opcode_fluxo": "0x03",
          "estado": "PASS",
          "duracao_ms": 4.976
        },
        {
          "opcode_fluxo": "0x06",
          "estado": "PASS",
          "duracao_ms": 0.067
        },
        {
          "opcode_fluxo": "0x09",
          "estado": "PASS",
          "duracao_ms": 0.349
        },
        {
          "opcode_fluxo": "0x07",
          "estado": "PASS",
          "duracao_ms": 0.038
        }
      ],
      "duracao_ms": 7.449
    },
    {
      "id": "40de0956-c6e3-4181-8cf3-7b0e43de9dc1",
      "inicio": "2026-12-22T08:25:06.724Z",
      "estado": "PASS",
      "origem": {
        "sha256": "00c821683df4914ba309254afc035e0a690ddab2396800f07c71ec1e5bb7f32e",
        "bytes": 7,
        "mime": "text/markdown",
        "nome": "fruto.md",
        "origem": "arquivo selecionado"
      },
      "dependencias": [
        "ece7f92f2a626940b2c1d9f0a3b8f932c12c9f2553f65b262a1c6c866d7232b3"
      ],
      "fruto": {
        "sha256": "856d88fe67fa9a361f549a27ae68194c94ba6fcf06ae15519d00c3f37f463847",
        "bytes": 373
      },
      "nos": [
        {
          "opcode_fluxo": "0x03",
          "estado": "PASS",
          "duracao_ms": 0.173
        },
        {
          "opcode_fluxo": "0x06",
          "estado": "PASS",
          "duracao_ms": 0.025
        },
        {
          "opcode_fluxo": "0x09",
          "estado": "PASS",
          "duracao_ms": 0.274
        },
        {
          "opcode_fluxo": "0x07",
          "estado": "PASS",
          "duracao_ms": 0.004
        }
      ],
      "duracao_ms": 0.532
    },
    {
      "id": "449fb912-ae6e-4de1-88f3-3cc7244768ff",
      "inicio": "2026-12-22T08:25:06.725Z",
      "estado": "ERRO",
      "origem": {
        "sha256": "021fb596db81e6d02bf3d2586ee3981fe519f275c0ac9ca76bbcf2ebb4097d96",
        "bytes": 1,
        "mime": "application/json",
        "nome": "erro.json",
        "origem": "arquivo selecionado"
      },
      "dependencias": [],
      "nos": [
        {
          "opcode_fluxo": "0x03",
          "estado": "PASS",
          "duracao_ms": 0.1
        },
        {
          "opcode_fluxo": "0x06",
          "estado": "PASS",
          "duracao_ms": 0.005
        },
        {
          "opcode_fluxo": "0x09",
          "estado": "ERRO",
          "tipo": "SyntaxError",
          "duracao_ms": 0.296
        }
      ],
      "erro": "Expected property name or '}' in JSON at position 1 (line 1 column 2)"
    },
    {
      "id": "ca118530-3a42-4a0b-8d0b-81778f577303",
      "inicio": "2026-12-22T08:25:06.725Z",
      "estado": "ERRO",
      "origem": {
        "sha256": "2d711642b726b04401627ca9fbac32f5c8530fb1903cc4db02258717921a4881",
        "bytes": 1,
        "mime": "text/markdown",
        "nome": "outro.md",
        "origem": "arquivo selecionado"
      },
      "dependencias": [],
      "nos": [
        {
          "opcode_fluxo": "0x03",
          "estado": "PASS",
          "duracao_ms": 0.113
        },
        {
          "opcode_fluxo": "0x06",
          "estado": "ERRO",
          "tipo": "Error",
          "duracao_ms": 0.035
        }
      ],
      "erro": "dependência ausente"
    }
  ],
  "frutos": 2
}

```

## Fontes do micromotor

```js
(function(root,factory){const api=factory();if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.KOBLLUX_FILE_ENGINE=api})(globalThis,()=>{
'use strict';
const enc=new TextEncoder,allowed=new Set(['text/plain','application/json','text/markdown','text/css','text/javascript','application/javascript','text/x-python','text/html']);
const hex=b=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('');
async function sha(s){return hex(await globalThis.crypto.subtle.digest('SHA-256',typeof s==='string'?enc.encode(s):s))}
function classify(name,mime){const e=name.split('.').pop().toLowerCase();return ({json:'application/json',md:'text/markdown',txt:'text/plain',css:'text/css',js:'text/javascript',py:'text/x-python',html:'text/html',csv:'text/plain'})[e]||mime||'text/plain'}
function transform(text,mime){if(mime==='application/json'){const v=JSON.parse(text);return {tipo:'json',dados:v}}return {tipo:'texto',dados:text}}
function create(store,profile){const queue=new EventTarget;const receipts=[];let serial=Promise.resolve();async function run(input){
const start=performance.now(),t=new Date().toISOString(),nodes=[],step=async(op,fn)=>{const a=performance.now();try{const result=await fn();nodes.push({opcode_fluxo:op,estado:'PASS',duracao_ms:+(performance.now()-a).toFixed(3)});return result}catch(e){nodes.push({opcode_fluxo:op,estado:'ERRO',tipo:e.name,duracao_ms:+(performance.now()-a).toFixed(3)});throw e}};
let origin,fruto,dependencias=[];try{
origin=await step('0x03',async()=>{const mime=classify(input.name,input.mime);if(!allowed.has(mime)||input.bytes.byteLength>1048576)throw Error('tipo/tamanho');const text=new TextDecoder('utf-8',{fatal:true}).decode(input.bytes);return{sha256:await sha(input.bytes),bytes:input.bytes.byteLength,mime,nome:input.name,origem:'arquivo selecionado',text}});
const p=await step('0x06',()=>{const active=profile();if(input.dep){if(!store.has(input.dep))throw Error('dependência ausente');dependencias=[input.dep]}return{perfil:active.selected||'IDENTIDADE',geometria:active.geometria,cores:active.colors,frequencia:active.frequencia_registro,zpr:active.zpr}});
fruto=await step('0x09',async()=>{const output=transform(origin.text,origin.mime),json=JSON.stringify({origem:origin.sha256,dependencias,perfil:p,output});return{sha256:await sha(json),bytes:enc.encode(json).length,json}});
await step('0x07',()=>{store.put(fruto.sha256,fruto.json);if(store.get(fruto.sha256)!==fruto.json)throw Error('persistência não confirmada')});
const r={id:globalThis.crypto.randomUUID(),inicio:t,estado:'PASS',origem:{...origin,text:undefined},dependencias,fruto:{sha256:fruto.sha256,bytes:fruto.bytes},nos:nodes,duracao_ms:+(performance.now()-start).toFixed(3)};receipts.push(r);return r;
}catch(e){const r={id:globalThis.crypto.randomUUID(),inicio:t,estado:'ERRO',origem:origin?{...origin,text:undefined}:null,dependencias,nos:nodes,erro:e.message};receipts.push(r);return r}}
queue.addEventListener('kobllux:arquivo',e=>{const {input,resolve}=e.detail;serial=serial.then(()=>run(input)).then(resolve)});
return{receive:input=>new Promise(resolve=>{const e=new Event('kobllux:arquivo');Object.defineProperty(e,'detail',{value:{input,resolve}});queue.dispatchEvent(e)}),receipts:()=>structuredClone(receipts)}}
return{create,sha,classify,transform}
});

```

### Adaptador HUD

```js
(()=>{
'use strict';
const host=document.querySelector('#hudPage3Card2'),prefix='kobllux:malha:d7:fruto:',receiptPrefix='kobllux:malha:d7:recibo:';
const get=id=>document.getElementById(id),el=(tag,txt)=>{const e=document.createElement(tag);if(txt!==undefined)e.textContent=txt;return e};
const box=el('section');box.className='orb-workflow';box.id='koblluxMalhaInterna';
const input=el('input');input.type='file';input.accept='.json,.md,.txt,.css,.js,.py,.html,.csv';input.setAttribute('aria-label','Importar arquivo como nó');const deps=el('select');deps.setAttribute('aria-label','Dependência do arquivo');const status=el('p','Aguardando arquivo'),out=el('pre'),graph=el('ol'),run=el('button','Rodar 3·6·9·7'),exp=el('button','Exportar malha JSON');
box.append(el('h3','KODUX · MICROMOTOR INTERNO'),el('p','Ponto → linha → plano. Arquivo selecionado é dado, nunca código executado.'),input,deps,run,status,out,graph,exp);host.prepend(box);
const store={has:k=>localStorage.getItem(prefix+k)!==null,get:k=>localStorage.getItem(prefix+k),put:(k,v)=>{if(store.has(k)){if(store.get(k)!==v)throw Error('colisão');return}localStorage.setItem(prefix+k,v)}};
const engine=KOBLLUX_FILE_ENGINE.create(store,()=>KOBLLUX_PROFILE_SKELETON.current());
function receipts(){const rows=[];try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k?.startsWith(receiptPrefix)){const v=JSON.parse(localStorage.getItem(k));if(v?.id)rows.push(v)}}}catch{}return rows.sort((a,b)=>a.inicio.localeCompare(b.inicio))}
function refresh(){const list=receipts(),selected=deps.value;deps.replaceChildren(el('option','Sem dependência'));deps.firstChild.value='';for(const r of list.filter(x=>x.estado==='PASS')){const o=el('option',r.origem.nome+' · '+r.fruto.sha256.slice(0,10));o.value=r.fruto.sha256;deps.append(o)}deps.value=selected;graph.replaceChildren(...list.slice(-20).reverse().map(r=>el('li',r.estado+' · '+(r.origem?.nome||'entrada inválida')+' → '+(r.fruto?.sha256.slice(0,12)||r.erro))))}
run.onclick=async()=>{const file=input.files[0];if(!file){status.textContent='Selecione um arquivo.';return}run.disabled=true;try{if(file.size>1048576)throw Error('Limite de 1 MiB por arquivo');const r=await engine.receive({name:file.name,mime:file.type,bytes:new Uint8Array(await file.arrayBuffer()),dep:deps.value||null});let saved=false;try{localStorage.setItem(receiptPrefix+r.id,JSON.stringify(r));saved=localStorage.getItem(receiptPrefix+r.id)!==null}catch{}status.textContent=r.estado+' · '+(saved?'recibo persistido':'recibo não persistido');out.textContent=JSON.stringify(r,null,2);refresh()}catch(e){status.textContent='ERRO: '+e.message}finally{run.disabled=false}};
exp.onclick=()=>{const list=receipts(),frutos=list.filter(r=>r.estado==='PASS').map(r=>({sha256:r.fruto.sha256,json:store.get(r.fruto.sha256)}));const blob=new Blob([JSON.stringify({schema:'kobllux.malha.v1',recibos:list,frutos},null,2)],{type:'application/json'});const url=URL.createObjectURL(blob),a=el('a');a.href=url;a.download='MALHA-INTERNA-D7.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),500)};
refresh();
})();

```

### Teste reproduzível

```js
const assert=require('node:assert/strict'),engine=require('./engine.js');globalThis.crypto??=require('node:crypto').webcrypto;
const data=new Map,store={put:(k,v)=>data.set(k,v),get:k=>data.get(k),has:k=>data.has(k)};
const p=()=>({selected:'ATLAS',geometria:{n:4,phase:1.795},colors:['#fff','#aaa','#123456','#abcdef'],frequencia_registro:'136.1 Hz (OM)',zpr:{opcode:'0x02',hz:432}});
(async()=>{const router=engine.create(store,p),enc=new TextEncoder();
const a=await router.receive({name:'semente.json',bytes:enc.encode('{"mensagem":"∆"}')});assert.equal(a.estado,'PASS');
const b=await router.receive({name:'fruto.md',bytes:enc.encode('# Fruto'),dep:a.fruto.sha256});assert.equal(b.estado,'PASS');assert.equal(b.dependencias[0],a.fruto.sha256);assert.equal(b.nos.length,4);
const c=await router.receive({name:'erro.json',bytes:enc.encode('{')});assert.equal(c.estado,'ERRO');assert.equal(data.size,2);
const d=await router.receive({name:'outro.md',bytes:enc.encode('x'),dep:'ausente'});assert.equal(d.estado,'ERRO');assert.equal(data.size,2);
console.log(JSON.stringify({assertions:'PASS',receipts:router.receipts(),frutos:data.size},null,2))
})().catch(e=>{console.error(e);process.exitCode=1});

```
