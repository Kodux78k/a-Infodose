"use strict";
(() => {
  const get = id => document.getElementById(id);
  const {projectUrl, publishableKey} = window.VDRP_CONFIG || {};
  const say = message => { get("status").textContent = message; };
  let origin;
  try {
    const u = new URL(projectUrl);
    if (!/^https:\/\/[a-z0-9]+\.supabase\.co$/.test(u.origin) || u.href !== u.origin + "/"
      || !/^sb_publishable_[A-Za-z0-9_-]+$/.test(publishableKey)) throw Error();
    origin = u.origin;
  } catch {
    say("Prévia não conectada. Configure a URL e a chave publicável do laboratório VDRP.");
    return;
  }
  if (location.protocol !== "https:" && !["localhost", "127.0.0.1"].includes(location.hostname)) {
    say("Abra esta prévia por HTTPS. Não digite senhas em uma cópia sem hospedagem segura.");
    return;
  }
  async function request(path, {method = "GET", token, body} = {}) {
    return fetch(origin + path, {
      method, redirect:"error", cache:"no-store", credentials:"omit",
      referrerPolicy:"no-referrer", signal:AbortSignal.timeout(12000),
      headers:{apikey:publishableKey,...(token ? {Authorization:"Bearer " + token} : {}),...(body ? {"Content-Type":"application/json"} : {})},
      ...(body ? {body:JSON.stringify(body)} : {})
    });
  }
  let token, readerVersion = 0;
  function closeBook() {
    readerVersion++;
    get("reader").hidden = true;
    get("book-title").textContent = "";
    get("book-text").textContent = "";
    get("shelf").hidden = false;
  }
  get("close-book").addEventListener("click", () => {closeBook(); get("library-title").focus();});
  function clearBooks() {
    closeBook();
    get("shelf").replaceChildren();
    get("retry-books").hidden = true;
    get("retry-books").disabled = false;
  }
  async function openBook(id, title) {
    if (!token) return;
    const current = token, version = ++readerVersion;
    say("Abrindo o livro…");
    try {
      const query = new URLSearchParams({select:"conteudo",id:"eq." + id,limit:"1"});
      const response = await request("/rest/v1/vdrp_livros?" + query,{token:current});
      const rows = response.ok ? await response.json() : null;
      if (current !== token || version !== readerVersion) return;
      if (!Array.isArray(rows) || rows.length !== 1 || typeof rows[0]?.conteudo !== "string") {
        say("Não foi possível abrir o livro. Confira sua sessão e a liberação do título."); return;
      }
      get("book-title").textContent = title;
      get("book-text").textContent = rows[0].conteudo;
      get("shelf").hidden = true;
      get("reader").hidden = false;
      get("book-title").focus();
      say("");
    } catch {
      if (current === token && version === readerVersion) say("Não foi possível abrir o livro. Tente novamente.");
    }
  }
  async function loadBooks() {
    if (!token || get("retry-books").disabled) return;
    const current = token;
    clearBooks();
    get("retry-books").disabled = true;
    say("Carregando seus livros…");
    try {
      const response = await request("/rest/v1/vdrp_livros?select=id,titulo,descricao&order=titulo.asc",{token:current});
      if (!response.ok) throw Error();
      const rows = await response.json();
      if (current !== token) return;
      if (!Array.isArray(rows) || rows.some(row => typeof row.id !== "string" || typeof row.titulo !== "string" || typeof row.descricao !== "string")) throw Error();
      for (const row of rows) {
        const card = document.createElement("article"), title = document.createElement("h3");
        const description = document.createElement("p"), button = document.createElement("button");
        card.className = "livro";
        title.textContent = row.titulo;
        description.textContent = row.descricao;
        button.type = "button";
        button.textContent = "Abrir livro";
        button.setAttribute("aria-label","Abrir " + row.titulo);
        button.addEventListener("click",() => {void openBook(row.id,row.titulo);});
        card.append(title,description,button);
        get("shelf").append(card);
      }
      say(rows.length ? "" : "Nenhum livro foi liberado para esta conta.");
    } catch {
      if (current === token) { get("retry-books").hidden = false; say("Não foi possível carregar seus livros."); }
    } finally {
      if (current === token) get("retry-books").disabled = false;
    }
  }
  get("retry-books").addEventListener("click", () => {void loadBooks();});
  const expire = async accessToken => {
    const res = await request("/auth/v1/logout?scope=local", {method:"POST",token:accessToken});
    return res.ok;
  };
  get("fields").disabled = false;
  say("Crie as contas de teste no Supabase. Não há cadastro aberto nesta tela.");
  get("login").addEventListener("submit", async event => {
    event.preventDefault();
    get("fields").disabled = true;
    say("Verificando o acesso…");
    let pendingToken;
    try {
      const auth = await request("/auth/v1/token?grant_type=password", {
        method:"POST",body:{email:get("email").value.trim(),password:get("password").value}
      });
      if (!auth.ok) { say(auth.status === 400 || auth.status === 401 || auth.status === 422 ? "Não foi possível entrar. Confira a conta e a senha." : "Serviço de login indisponível no momento."); return; }
      const data = await auth.json();
      if (typeof data.access_token !== "string" || !data.access_token) throw Error();
      pendingToken = data.access_token;
      const response = await request("/rest/v1/vdrp_profiles?select=nome_exibicao&limit=2", {token:pendingToken});
      if (!response.ok) { say("Login aceito, mas o perfil não pôde ser consultado. Confira a migração."); return; }
      const rows = await response.json();
      if (!Array.isArray(rows) || rows.length !== 1 || typeof rows[0]?.nome_exibicao !== "string") {
        say("Acesso bloqueado: a consulta não devolveu exatamente um perfil."); return;
      }
      token = pendingToken; pendingToken = undefined;
      get("profile").textContent = rows[0].nome_exibicao;
      get("login").hidden = true;
      get("workspace").hidden = false;
      get("intro").hidden = true;
      get("library-title").focus();
      void loadBooks();
    } catch { say("Serviço indisponível. Tente novamente."); }
    finally {
      get("password").value = "";
      get("fields").disabled = false;
      if (pendingToken) expire(pendingToken).catch(() => {});
    }
  });
  get("logout").addEventListener("click", async () => {
    clearBooks();
    get("intro").hidden = false;
    get("profile").textContent = "";
    get("workspace").hidden = true;
    get("login").hidden = false;
    get("fields").disabled = true;
    const oldToken = token; token = undefined;
    say("Encerrando a sessão…");
    try { say(oldToken && await expire(oldToken) ? "Você saiu." : "Sessão removida desta aba. O servidor não confirmou a saída."); }
    catch { say("Sessão removida desta aba. O servidor não confirmou a saída."); }
    finally { get("fields").disabled = false; }
  });
})();
