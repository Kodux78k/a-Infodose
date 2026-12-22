# ATLAS × GENUS — Global Player / Catálogo Mestre ∆7
JESUS = CENTRO = VERBO.

Base Git: db8c0b7ccfb40304cfc225e8b09033b595b2b9c6, home.html (blob f22b4ef9a81c91fef0577a1b3f170d4311c65f6d). Backup byte a byte mantido no commit original e em novo HTML de backup. Nova página separada. O home.html de produção não é alterado.

- 17 entradas originais, 35 novas após deduplicação por identificador; 52 entradas para o Global Player, incluindo YouTube, playlists e as duas referências SoundCloud originais.
- 39 vídeos + 2 Shorts públicos identificados; o cabeçalho do canal informa 42, uma entrada sem ID verificado. O catálogo inclui também as mídias originais do portal que não aparecem nessa listagem, sem inferir autoria.
- 12 Reels públicos de @a.infodose apontam para Instagram; o motor existente suporta YouTube/SoundCloud/local, não Instagram. Não fabricar reprodução nativa. 
- Playlist da bio do Instagram corresponde ao playlistId literal no código.
- Base de dados da variante usa chave separada; leitura inicial pode aproveitar estado original no mesmo origin, sem gravá-lo. A integração não sobrescreve favoritos.
- Node --check: scripts inline válidos. Teste de função em VM: 52 entradas; reexecução não duplica; favoritos preservados; único elemento global-player. Reprodução real e dispositivo Android ainda não homologados.

## Fontes
- https://www.youtube.com/@Dual.InfoDose/videos
- https://www.youtube.com/@Dual.InfoDose/shorts
- https://www.youtube.com/@Dual.InfoDose/playlists
- https://www.instagram.com/a.infodose/reels/
- https://github.com/Kodux78k/a-Infodose/blob/db8c0b7ccfb40304cfc225e8b09033b595b2b9c6/home.html
