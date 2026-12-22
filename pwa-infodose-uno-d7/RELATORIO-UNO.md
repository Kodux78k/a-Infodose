# ∆7 · Symbolbar UNO · Espelho
- Fonte original KOBLLUX_UNØ.7z: 6.853.648 bytes, MD5 77679c4a236526a874e8c9d7865260dc, SHA-256 fa49fb598a4fd93baaaa40fb91661d76efe5078c99f8bc02ec16fcbf63591c87. Extração: 1.230 arquivos, 41.480.085 bytes.
- Portal base: db31d25c1868747b759006803bf57e78b8f56bab.
- 4 botões originais + 12 destinos reais UNO, em 4 grupos de 4. Iframe único; bridge postMessage com verificação de origem/janela, sem transferência de credenciais.
- Aba Criar: preserva importador de mídias; espelha diretamente Apps (importação), Stack (janelas), Imagem (código/preview) e Brain (Databook). Sem Stack paralela. Apps original aceita HTML/HTM/TXT/JSON; Markdown não é explicitamente aceito como arquivo nessa versão, deve ser agregado ao importador original em outra etapa de teste.
- Original intacto. O arquivo .7z contém históricos e bancos de estado, e 4 arquivos têm literais com formato de chave Google (2 duplicatas). Publicação integral não realizada; não disponibilizar chaves nem históricos privados no repositório público.
- PASS estático: IDs do portal, 4 botões originais, 12 destinos UNO com seus IDs. Node VM: 12 ferramentas, iframe único, rota Stack, rejeição de origem externa, volta ao portal, memória. Navegação e gesto em Chrome/Android aguardam teste.
- Implantação: os arquivos portal são substituições apenas para a nova pasta pwa-infodose-uno-d7 (copiada da PWA, incluindo recursos originais). O bridge deve ser incluído na cópia do Hub UNO em KOBLLUX_UNO/09_HUB_UNO e referenciado no fim do HTML da cópia.
- Schedule/âncoras: 14 opcodes efetivamente observados (0x00–0x0D) em CORE_OPCODES da fonte UNO, separados dos 13 declarados no manifesto Fusion. As 12 vistas têm relação proposta com as funções do registro UNO; nenhum opcode histórico foi substituído no HTML original. A seleção de vista não executa agenda, API, IA ou voz de forma agendada.

- Acervo original depositado em VERDADE-INTEGRAR- (commit dcbf50e); distribuição pública separada com ferramentas, não históricos.
- A aba Databook indica acervo privado; seu manifest público está vazio.

- Catálogo federado: 14 árvores integralmente listadas. 4.703 registros de texto inventariados, 438 candidatos de história por caminho (352 públicos, 86 privados). 241 blobs públicos distintos. Não houve leitura integral de cada história. Links públicos disponibilizados por fonte; privados mantidos na lista privada.
- Apps espelha importador original estendido para Markdown e código como texto escapado; a mesma Stack abre o conteúdo.

- Tags: 51 perfis como vocabulário; 2.113/4.703 registros com nome explícito no caminho, 150/352 nos candidatos públicos. O restante é não classificado.
