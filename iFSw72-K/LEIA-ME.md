# iFSw Δ72 · Kard B · Badge e Áudio

- **Monólito:** `monolito/iFSw72-KardB-Badge-Audio.html`.
- **Modular:** `Ifsw72kardB.html` com a pasta `kard-b` no mesmo diretório. Use localhost ou hospedagem de teste.
- **Backup:** `backup/iFSw72-KardB-Soneto-Full.html`. É a base imediatamente anterior. O servidor privado do Soneto Full não muda e não está neste ZIP.

O badge do arquétipo ativo voltou ao header. A cápsula Infodose ficou; o texto DUAL não voltou. O estilo da Symbol Bar e o Play padrão não mudaram. Pixel não foi alterado.

Os estados TTS e SFX agora vão e voltam entre o topo e os documentos importados com controles compatíveis. Também são sincronizados na mesma origem; apps de outra origem precisam cooperar com o protocolo KOB, e as origens reconhecidas não mudaram. O mudo corta o canal SFX do iFSw, inclusive o rastro de reverb, sem mutar o Soneto. Áudio particular de um app externo precisa obedecer ao próprio controle.

No Cockpit Solar, o timbre muda na trilha ativa sem reiniciar o transporte nem a voz. Escala continua na próxima trilha; BPM e reverb continuam ao vivo. O automático troca Ambient por Soft Key em preparação lenta, texto grande ou atrasos recorrentes; se o instrumento escolhido não abrir, tenta Soft Key. Parar pelo botão do Cockpit para só a trilha.

## Como os documentos abrem
- Importar direto na aba: `iframe.src` aponta para um Blob com sandbox e scripts permitidos, sem herdar a origem do iFSw. Um `<script src="https://…">` pode rodar; rotas relativas precisam de base válida, e módulos/fetch continuam sujeitos às regras de origem, CSP e CORS do navegador e do servidor. Não foi removido o isolamento.
- A prévia antes de abrir: `srcdoc` inerte, sem scripts ou rede. Links abertos diretamente usam `src` com a URL do app, não Blob.
- O card usa título, tipo/formato e a referência do arquivo quando há; o vault guarda nome, conteúdo e data. O HTML original pode conter as próprias tags `meta`, mas o iFSw não transforma automaticamente `keywords` em tags pesquisáveis nesse build.

Verificado no Chromium (375 px): HTML e modular, documento Blob com script HTTPS, estado dos dots em ambas direções, app de mesma origem, timbre ao vivo e trilha parando sem cancelar a fala simulada. Safari real ainda não verificado.
