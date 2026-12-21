(() => {
  "use strict";
  if (window.TLResumeD7) return;
  const KEY = "infodose::v3::tl_resume_d7";
  const VIEW = KEY + "::view";
  const MODE = KEY + "::mode";
  const LAYOUTS = KEY + "::layouts";
  const DB = "TLResumeD7";
  let active = null,
    generation = 0,
    depth = 0,
    restoring = false,
    viewTimer = 0,
    alerted = false,
    dbPromise = null,
    pendingViewStamp = 0;
  const readKey = (key) => {
    try {
      return JSON.parse(localStorage.getItem(key) || "null");
    } catch (_) {
      return null;
    }
  };
  const writeKey = (key, value) => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (_) {
      return false;
    }
  };
  const root = () => document.getElementById("root");
  const sections = () =>
    Array.from(root()?.querySelectorAll("details.acc") || []);
  const showingDoc = () =>
    !!root() && !root().querySelector(".welcome") && root().children.length > 0;
  const isRecord = (r) =>
    r && Number.isFinite(r.stamp) && (typeof r.content === "string" || r.ref);
  const stacks = () => {
    try {
      return typeof libLoad === "function"
        ? libLoad()
        : readKey("tl_library_v1") || [];
    } catch (_) {
      return [];
    }
  };
  const pills = () => {
    const value = readKey("di_doc_pills_v1");
    return Array.isArray(value) ? value : [];
  };
  function resolve(ref) {
    if (!ref) return null;
    const doc = (ref.kind === "pill" ? pills() : stacks()).find(
      (d) => d.id === ref.id,
    );
    if (!doc) return null;
    const content = ref.kind === "pill" ? doc.content : doc.md;
    return typeof content === "string"
      ? { content: content, title: doc.name || doc.title || "" }
      : null;
  }
  function findRef(content) {
    const id = window.__current_doc_id;
    if (!id) return null;
    for (const kind of ["stack", "pill"]) {
      const ref = { kind: kind, id: id },
        doc = resolve(ref);
      if (doc && doc.content === content) return ref;
    }
    return null;
  }
  function openDB() {
    if (dbPromise) return dbPromise;
    dbPromise = new Promise((resolve, reject) => {
      if (!window.indexedDB) {
        reject(new Error("IndexedDB indisponível"));
        return;
      }
      const req = indexedDB.open(DB, 1);
      req.onupgradeneeded = () => {
        if (!req.result.objectStoreNames.contains("state"))
          req.result.createObjectStore("state");
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
      req.onblocked = () => reject(new Error("IndexedDB bloqueado"));
    });
    return dbPromise;
  }
  async function dbWrite(record) {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction("state", "readwrite");
      tx.objectStore("state").put(record, "last");
      tx.oncomplete = resolve;
      tx.onabort = tx.onerror = () => reject(tx.error);
    });
  }
  async function dbRead() {
    const db = await openDB();
    return new Promise((resolve, reject) => {
      const req = db
        .transaction("state", "readonly")
        .objectStore("state")
        .get("last");
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }
  function saveRecord(record) {
    if (
      (record.ref || record.content.length <= 131072) &&
      writeKey(KEY, record)
    )
      return;
    dbWrite(record)
      .then(() => {
        if (active?.stamp === record.stamp)
          writeKey(KEY, { stamp: record.stamp, db: true });
      })
      .catch(() => {
        if (!alerted) {
          alerted = true;
          window.toast?.(
            "Não foi possível guardar o último documento neste dispositivo.",
          );
        }
      });
  }
  async function loadRecord() {
    const local = readKey(KEY);
    const stored = await Promise.race([
      dbRead().catch(() => null),
      new Promise((resolve) => setTimeout(() => resolve(null), 1200)),
    ]);
    const candidates = [local, stored]
      .filter(isRecord)
      .sort((a, b) => b.stamp - a.stamp);
    if (candidates.length) return candidates[0];
    let id;
    try {
      id = localStorage.getItem("tl_last_doc_id");
    } catch (_) {}
    const ref = id ? { kind: "stack", id: id } : null;
    return resolve(ref) ? { stamp: Date.now(), mode: "flat", ref: ref } : null;
  }
  function digest(text) {
    let n = 2166136261;
    for (let i = 0; i < text.length; i++) {
      n ^= text.charCodeAt(i);
      n = Math.imul(n, 16777619);
    }
    return (n >>> 0).toString(36);
  }
  function viewKey(record) {
    if (!record) return "";
    return (
      record.mode +
      ":" +
      (record.ref
        ? record.ref.kind + ":" + record.ref.id
        : digest(record.content || ""))
    );
  }
  function preferredBuilder() {
    const mode = restoring ? active?.mode : readKey(MODE) || active?.mode;
    return mode === "nested" && typeof window.autoBuildNested === "function"
      ? window.autoBuildNested
      : window.autoBuild;
  }
  function targets() {
    return Array.from(
      root()?.querySelectorAll(
        "details.acc,.tl-organic-card,.lv-fluid-frame-card",
      ) || [],
    );
  }
  function info(card) {
    const section = card.matches("details.acc"),
      frame = card.matches(".lv-fluid-frame-card");
    const body = section
      ? card.querySelector(":scope > .sec")
      : frame
        ? card.querySelector("iframe")
        : card.querySelector(":scope > .tl-organic-body");
    const label = section
      ? card.querySelector(":scope > summary h2")?.textContent
      : frame
        ? body?.getAttribute("src")
        : body?.textContent;
    const kind = section ? "section" : frame ? "iframe" : "organic";
    return {
      section: section,
      frame: frame,
      body: body,
      kind: kind,
      sig: digest(kind + ":" + (label || "")),
    };
  }
  function layoutSnapshot() {
    const control = window.LVIframeResizeD7?.windowButton;
    return targets()
      .flatMap((card, i) => {
        const k = info(card),
          w = k.frame ? card.dataset.lvWidth : card.dataset.tlWidth;
        const h = k.frame ? k.body?.dataset.lvHeight : card.dataset.tlHeight;
        const edge = k.frame ? card.dataset.lvEdge : card.dataset.tlEdge;
        const cycle = k.section ? null : control?.getCycle(card);
        const scroll = !k.frame ? k.body?.scrollTop || 0 : 0;
        if (
          w === undefined &&
          h === undefined &&
          !scroll &&
          (!cycle || cycle.phase === "ready")
        )
          return [];
        return [
          {
            i: i,
            sig: k.sig,
            w: w,
            h: h,
            edge: edge,
            cycle: cycle,
            scroll: scroll,
            fullscreen: k.frame && card.hasAttribute("data-lv-fullscreen"),
          },
        ];
      })
      .slice(0, 300);
  }
  function applyLayout(view) {
    const control = window.LVIframeResizeD7?.windowButton;
    if (!Array.isArray(view?.windows)) return;
    const all = targets(),
      maxH = Math.max(400, innerHeight * 2),
      maxW = Math.max(1, document.documentElement.clientWidth);
    let fullscreen;
    const numeric = (v) =>
      v !== undefined && v !== null && Number.isFinite(Number(v));
    for (const record of view.windows) {
      const card = all[record.i];
      if (!card) continue;
      const k = info(card);
      if (k.sig !== record.sig) continue;
      if (k.frame && record.fullscreen) fullscreen = k.body;
      if (numeric(record.w)) {
        const key = k.frame ? "lvWidth" : "tlWidth",
          edge = k.frame ? "lvEdge" : "tlEdge";
        card.dataset[key] = String(
          Math.max(1, Math.min(maxW, Number(record.w))),
        );
        card.dataset[edge] = record.edge === "true" ? "true" : "false";
      }
      if (numeric(record.h) && k.body) {
        const h = Math.max(0, Math.min(maxH, Number(record.h)));
        const owner = k.frame ? k.body : card;
        owner.dataset[k.frame ? "lvHeight" : "tlHeight"] = String(h);
        owner.style.setProperty(
          k.frame ? "--lv-iframe-height" : "--tl-organic-height",
          h + "px",
        );
        card.toggleAttribute("data-tl-compact-height", h <= 56);
      }
      if (!k.section) {
        const grip = card.querySelector(
          k.frame
            ? ":scope > .lv-iframe-resize-handle"
            : ":scope > .tl-organic-grip",
        );
        control?.restoreCycle(card, grip, record.cycle);
      }
    }
    window.TLMonadaD7?.relayout?.();
    if (fullscreen) window.LVIframeResizeD7?.restoreFullscreen?.(fullscreen);
    for (const record of view.windows) {
      const card = all[record.i];
      if (!card || !record.scroll) continue;
      const k = info(card);
      if (k.sig === record.sig && !k.frame && k.body)
        k.body.scrollTop = record.scroll;
    }
  }
  function previousView(record) {
    const byKey = readKey(LAYOUTS) || {};
    return byKey[viewKey(record)] || null;
  }
  function applyOpen(view) {
    if (Array.isArray(view?.open)) {
      const open = new Set(view.open);
      sections().forEach((d, i) => (d.open = open.has(i)));
    }
  }
  function saveView() {
    if (
      !active ||
      restoring ||
      !showingDoc() ||
      pendingViewStamp === active.stamp
    )
      return;
    const view = {
      stamp: active.stamp,
      open: sections()
        .map((d, i) => (d.open ? i : -1))
        .filter((i) => i >= 0),
      scroll: window.scrollY || 0,
      windows: layoutSnapshot(),
    };
    writeKey(VIEW, view);
    const key = viewKey(active),
      map = readKey(LAYOUTS) || {};
    delete map[key];
    map[key] = view;
    for (const old of Object.keys(map).slice(0, -6)) delete map[old];
    writeKey(LAYOUTS, map);
  }
  function scheduleView() {
    clearTimeout(viewTimer);
    viewTimer = setTimeout(saveView, 160);
  }
  function capture(content, mode) {
    if (!content.trim() || !showingDoc()) return;
    const ref = findRef(content);
    active = {
      stamp: Math.max(Date.now(), (active?.stamp || 0) + 1),
      mode: mode,
      title: window.__current_title || "",
      ...(ref ? { ref: ref } : { content: content }),
    };
    writeKey(MODE, mode);
    saveRecord(active);
    clearTimeout(viewTimer);
    const current = active.stamp,
      prior = previousView(active);
    pendingViewStamp = current;
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        if (active?.stamp !== current) return;
        if (prior) {
          applyOpen(prior);
          applyLayout(prior);
          if (Number.isFinite(prior.scroll)) window.scrollTo(0, prior.scroll);
        }
        pendingViewStamp = 0;
        saveView();
      }),
    );
  }
  function hook(name, mode) {
    const original = window[name];
    if (typeof original !== "function") return;
    window[name] = function (content) {
      const outer = depth === 0;
      if (outer && !restoring) {
        saveView();
        generation++;
      }
      depth++;
      try {
        const result = original.apply(this, arguments);
        if (outer && !restoring && typeof content === "string")
          capture(content, mode);
        return result;
      } finally {
        depth--;
      }
    };
  }
  hook("autoBuild", "flat");
  hook("autoBuildNested", "nested");
  function addResumeButton() {
    const welcome = root()?.querySelector(".welcome");
    if (!welcome || !active || welcome.querySelector("[data-tl-resume]"))
      return;
    if (active.ref && !resolve(active.ref)) return;
    const row = welcome.querySelector(".row");
    if (!row) return;
    const button = document.createElement("button");
    button.type = "button";
    button.className = "btn";
    button.setAttribute("data-tl-resume", "");
    button.textContent = "Retomar último";
    button.addEventListener("click", () => restore(active));
    row.appendChild(button);
  }
  async function restore(record) {
    if (!isRecord(record)) return false;
    const value = record.ref
      ? resolve(record.ref)
      : { content: record.content, title: record.title };
    if (!value || !value.content.trim()) return false;
    const last = readKey(VIEW);
    const oldView = last?.stamp === record.stamp ? last : previousView(record);
    active = record;
    pendingViewStamp = 0;
    restoring = true;
    try {
      window.__current_doc_id = record.ref?.id || null;
      window.__current_title = value.title || record.title || "";
      const editor = document.getElementById("srcText");
      if (editor) editor.value = value.content;
      const pill =
        record.ref?.kind === "pill"
          ? Array.from(
              document.querySelectorAll("#kobDocPillsTrack [data-del]"),
            )
              .find((el) => el.dataset.del === record.ref.id)
              ?.closest(".kob-doc-pill")
          : null;
      if (pill) pill.click();
      else {
        const builder =
          record.mode === "nested" ? window.autoBuildNested : window.autoBuild;
        if (typeof builder !== "function") return false;
        builder(value.content);
      }
      if (Array.isArray(oldView?.open)) applyOpen(oldView);
      else if (sections()[0]) sections()[0].open = true;
      await new Promise((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(resolve)),
      );
      applyLayout(oldView);
      if (Number.isFinite(oldView?.scroll)) window.scrollTo(0, oldView.scroll);
      writeKey(MODE, record.mode);
      return true;
    } catch (error) {
      console.warn("[TLResumeD7]", error);
      return false;
    } finally {
      restoring = false;
    }
  }
  async function init() {
    const startingGeneration = generation;
    const record = await loadRecord();
    if (generation !== startingGeneration) return;
    if (record) {
      active = record;
      if (!(await restore(record))) addResumeButton();
    }
  }
  function boot() {
    const el = root();
    if (el) {
      new MutationObserver(addResumeButton).observe(el, {
        childList: true,
        subtree: true,
      });
      new MutationObserver(scheduleView).observe(el, {
        attributes: true,
        subtree: true,
        attributeFilter: [
          "data-tl-width",
          "data-tl-height",
          "data-lv-width",
          "data-lv-height",
          "data-tl-window-state",
        ],
      });
      el.addEventListener("scroll", scheduleView, true);
    }
    document.addEventListener(
      "toggle",
      (event) => {
        if (event.target.closest?.("#root details.acc")) scheduleView();
      },
      true,
    );
    window.addEventListener("scroll", scheduleView, { passive: true });
    window.addEventListener("pagehide", saveView);
    init().catch((error) => console.warn("[TLResumeD7]", error));
  }

  function saveEdited(content) {
    if (!active || restoring || typeof content !== 'string' || !showingDoc()) return;
    const old = active.ref ? resolve(active.ref)?.content : active.content;
    if (content === old) return;
    active = {...active, content, ref:null, stamp:Math.max(Date.now(), active.stamp+1)};
    pendingViewStamp = 0;
    saveRecord(active);
    saveView();
  }
  window.TLResumeD7 = {
    saveEdited,
    restore: restore,
    getCurrent: () => active,
    saveView: saveView,
    preferredBuilder: preferredBuilder,
  };
  if (document.readyState === "loading")
    document.addEventListener("DOMContentLoaded", boot, { once: true });
  else boot();
})();
