/*!
 * kobllux-infodose-bridge.js
 * ∆§ · PONTE BIBLIOTECA · Dual.Infodose → Engine
 * VERDADE × INTEGRAR ÷ ∆ = ♾️
 */
(function (root) {
  "use strict";

  var LIB = {
    index: null,
    manifest: null,
    docs: {},
    ready: false
  };

  function fetchJSON(url) {
    return fetch(url).then(function (r) {
      if (!r.ok) throw new Error("HTTP " + r.status + " em " + url);
      return r.json();
    });
  }

  function fetchText(url) {
    return fetch(url).then(function (r) {
      if (!r.ok) throw new Error("HTTP " + r.status + " em " + url);
      return r.text();
    });
  }

  function loadIndex() {
    return fetchJSON("./library/Jsons/assistentes_index.json").then(function (data) {
      LIB.index = data;
      return data;
    });
  }

  function loadManifest() {
    return fetchJSON("./library/manifest.json").then(function (data) {
      LIB.manifest = data;
      return data;
    });
  }

  function loadDoc(relPath) {
    if (LIB.docs[relPath]) return Promise.resolve(LIB.docs[relPath]);
    return fetchText("./library/" + relPath).then(function (txt) {
      LIB.docs[relPath] = txt;
      return txt;
    });
  }

  function searchAssistants(query) {
    if (!LIB.index) return [];
    var q = String(query || "").toLowerCase().trim();
    if (!q) return LIB.index.slice();

    return LIB.index.filter(function (a) {
      var nome = String(a.nome || "").toLowerCase();
      var simb = Array.isArray(a.simbolos) ? a.simbolos.join(" ") : String(a.simbolos || "");
      var arq = String(a.arquivo || "").toLowerCase();
      return nome.includes(q) || simb.toLowerCase().includes(q) || arq.includes(q);
    });
  }

  function searchDocs(query) {
    if (!LIB.manifest) return Promise.resolve([]);
    var q = String(query || "").toLowerCase().trim();
    if (!q) return Promise.resolve([]);

    var hits = [];
    var files = LIB.manifest.files || [];

    // Limita para não travar: busca nos primeiros 200 arquivos
    var slice = files.slice(0, 200);

    return Promise.all(slice.map(function (rel) {
      return loadDoc(rel).then(function (txt) {
        var low = txt.toLowerCase();
        if (low.includes(q)) {
          var pos = low.indexOf(q);
          hits.push({
            file: rel,
            snippet: txt.slice(Math.max(0, pos - 80), pos + 160)
          });
        }
      }).catch(function () {});
    })).then(function () {
      return hits;
    });
  }

  function ask(query) {
    // Se houver backend Python, usa. Senão, busca local.
    if (root.KOBLLUX_API && typeof root.KOBLLUX_API.ask === "function") {
      return root.KOBLLUX_API.ask(query);
    }

    return Promise.all([
      Promise.resolve(searchAssistants(query)),
      searchDocs(query)
    ]).then(function (res) {
      return {
        source: "local",
        assistants: res[0],
        docs: res[1]
      };
    });
  }

  function init() {
    return Promise.all([loadIndex(), loadManifest()])
      .then(function () {
        LIB.ready = true;
        console.log("[kobllux-infodose-bridge] online · " +
          (LIB.index ? LIB.index.length : 0) + " assistentes · " +
          (LIB.manifest ? (LIB.manifest.files || []).length : 0) + " docs");
        return LIB;
      })
      .catch(function (e) {
        console.warn("[kobllux-infodose-bridge] erro:", e.message);
      });
  }

  root.kobllux_library = {
    state: LIB,
    init: init,
    loadIndex: loadIndex,
    loadManifest: loadManifest,
    loadDoc: loadDoc,
    searchAssistants: searchAssistants,
    searchDocs: searchDocs,
    ask: ask
  };

  // Auto-init se chamado
  if (root.KOBLLUX_LIBRARY_AUTO !== false) {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", init, { once: true });
    } else {
      init();
    }
  }

})(typeof window !== "undefined" ? window : this);