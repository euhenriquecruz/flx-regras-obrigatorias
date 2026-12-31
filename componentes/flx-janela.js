/* flx-janela.js, versao 2 (31/12/2026): avisos, perguntas e listas DO SITE, nunca as do navegador.
   Fonte: repositorio flx-regras-obrigatorias, componentes/flx-janela.js. Copie sem mudar; conserto se faz na fonte.

   1) No lugar de alert / confirm / prompt:
        await FlxJanela.aviso("Salvo.");
        if (!await FlxJanela.confirmar("Cancelar o pedido?", { perigo: true, ok: "Cancelar o pedido", cancelar: "Voltar" })) return;
        const motivo = await FlxJanela.pedir("Por que cancelar?", { obrigatorio: true });   // null = a pessoa desistiu
      pedir aceita { valor, placeholder, ok, cancelar, obrigatorio, numero, maxlength, linhas, titulo }.
   2) Todo <select> abre a nossa lista (folha de baixo no celular, busca acima de 8 opcoes) e todo <input list> mostra as
      sugestoes na nossa caixa. Nada a fazer na tela: o valor e o "change" continuam iguais. Fora: data-nativo.
   Cores pelas variaveis da pagina: --surface, --surface-2, --bg, --text, --muted, --border, --accent, --red.
   Carregar no <head> de toda tela. */
(function () {
  "use strict";
  if (window.FlxJanela) return;
  var d = document;
  /* dedo: a ultima acao foi toque. No iPhone, dar foco a um <select> abre a lista DO APARELHO por cima da nossa, e dar foco
     a um campo sobe o teclado: com o dedo, nada recebe foco sozinho. */
  var dedo = !!(window.matchMedia && matchMedia("(pointer: coarse)").matches);
  d.addEventListener("pointerdown", function (e) { dedo = e.pointerType ? e.pointerType !== "mouse" : dedo; }, true);
  d.addEventListener("keydown", function (e) { if (e.key === "Tab") dedo = false; }, true);
  function largar() { var a = d.activeElement; if (a && a !== d.body && a.blur) a.blur(); }

  var CSS = [
    ".fxj{border:1px solid var(--border,rgba(255,255,255,.08));border-radius:20px;padding:0;background:var(--surface,#0d1120);color:var(--text,#e8ecf7);",
    "width:min(460px,92vw);max-height:86vh;box-shadow:0 24px 60px rgba(0,0,0,.45);font:inherit;overflow:hidden}",
    ".fxj::backdrop{background:rgba(3,6,20,.6);backdrop-filter:blur(3px)}",
    ".fxj .fxj-c{padding:20px 20px 16px;display:flex;flex-direction:column;gap:12px;max-height:86vh;box-sizing:border-box}",
    ".fxj h2{margin:0;font:800 18px/1.25 var(--titulo,inherit)}",
    ".fxj .fxj-m{margin:0;white-space:pre-line;color:var(--text,#e8ecf7);font-size:15px;line-height:1.45;overflow:auto}",
    ".fxj .fxj-in{width:100%;box-sizing:border-box;padding:12px 14px;border-radius:12px;border:1px solid var(--border,rgba(255,255,255,.12));",
    "background:var(--bg,#05070f);color:var(--text,#e8ecf7);font:inherit;font-size:16px;resize:vertical}",
    ".fxj .fxj-in:focus{outline:2px solid var(--accent,#7da2ff);outline-offset:1px}",
    ".fxj .fxj-er{color:var(--red,#ff5d62);font-size:13px;margin:-6px 0 0}",
    ".fxj .fxj-b{display:flex;gap:10px;justify-content:flex-end;flex-wrap:wrap}",
    ".fxj .fxj-b button{border-radius:999px;padding:11px 20px;font:inherit;font-weight:700;font-size:15px;cursor:pointer;",
    "border:1px solid var(--border,rgba(255,255,255,.12));background:var(--surface-2,#141a2e);color:var(--text,#e8ecf7)}",
    ".fxj .fxj-b .fxj-ok{background:linear-gradient(135deg,var(--accent-forte,#2b5be8),var(--accent-forte2,#1d3fb8));border-color:transparent;color:#fff}",
    ".fxj .fxj-b .fxj-ok.fxj-perigo{background:var(--red,#ff5d62);color:#fff}",
    "@media (max-width:560px){.fxj .fxj-b button{flex:1 1 40%}}",
    ".fxj button,.fxs button{touch-action:manipulation}.fxj h2:focus{outline:none}",      /* dois toques seguidos nao dao zoom */
    /* a lista */
    ".fxj.fxl{width:min(440px,94vw)}",
    ".fxl .fxj-c{padding:16px 14px 12px;gap:10px}",
    ".fxl h2{font-size:16px;padding:0 6px}",
    ".fxl .fxl-op{overflow:auto;overscroll-behavior:contain;display:flex;flex-direction:column;gap:2px;margin:0 -4px;padding:0 4px}",
    ".fxl .fxl-op button{display:flex;align-items:center;gap:10px;text-align:left;width:100%;border:0;background:none;color:var(--text,#e8ecf7);",
    "padding:12px 12px;border-radius:12px;font:inherit;font-size:15px;cursor:pointer;min-height:44px}",
    ".fxl .fxl-op button:hover,.fxl .fxl-op button:focus-visible{background:var(--surface-2,#141a2e);outline:none}",
    ".fxl .fxl-op button[aria-selected=true]{background:var(--accent-soft,rgba(125,162,255,.14));color:var(--accent,#7da2ff);font-weight:700}",
    ".fxl .fxl-op button:disabled{opacity:.45;cursor:default}",
    ".fxl .fxl-op .fxl-ck{flex:none;width:18px;text-align:center}",
    ".fxl .fxl-op .fxl-g{font-size:11.5px;font-weight:800;text-transform:uppercase;letter-spacing:.04em;color:var(--muted,#8e97b0);padding:10px 12px 4px}",
    ".fxl .fxl-vz{color:var(--muted,#8e97b0);padding:14px 12px;font-size:14px}",
    "@media (max-width:640px){.fxj.fxl{margin:auto 0 0;width:100vw;max-width:100vw;border-radius:20px 20px 0 0;max-height:80vh;max-height:80dvh;border-bottom:0}",
    ".fxl .fxj-c{max-height:80vh;max-height:80dvh;padding-bottom:max(12px,env(safe-area-inset-bottom))}}",
    /* sugestoes do campo (no lugar do datalist) */
    ".fxs{position:fixed;z-index:2147483000;background:var(--surface,#0d1120);color:var(--text,#e8ecf7);border:1px solid var(--border,rgba(255,255,255,.12));",
    "border-radius:14px;box-shadow:0 16px 40px rgba(0,0,0,.4);overflow:auto;overscroll-behavior:contain;padding:4px}",
    ".fxs button{display:block;width:100%;text-align:left;border:0;background:none;color:inherit;font:inherit;font-size:14.5px;padding:10px 12px;border-radius:10px;cursor:pointer}",
    ".fxs button small{display:block;color:var(--muted,#8e97b0);font-size:12px}",
    ".fxs button:hover,.fxs button.fxs-at{background:var(--surface-2,#141a2e)}"
  ].join("");

  function estilo() {
    if (d.getElementById("fxj-css")) return;
    var s = d.createElement("style"); s.id = "fxj-css"; s.textContent = CSS;
    (d.head || d.documentElement).appendChild(s);
  }
  function el(tag, cls, txt) { var e = d.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function sem(s) { return String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase(); }
  // busca por pedacos: "sao pau" acha "Sao Paulo"
  function casa(t, q) {
    if (!q || t.indexOf(q) >= 0) return true;
    var pal = t.split(/[^a-z0-9]+/).filter(Boolean);
    return q.split(/[^a-z0-9]+/).filter(Boolean).every(function (k) { return pal.some(function (w) { return w.indexOf(k) === 0; }); });
  }

  // uma janela por vez: a proxima espera a anterior fechar
  var fila = Promise.resolve();
  function emFila(fn) { var p = fila.then(fn, fn); fila = p.then(function () {}, function () {}); return p; }

  function montar(o) {
    estilo();
    var dl = el("dialog", "fxj"), c = el("div", "fxj-c");
    dl.setAttribute("aria-modal", "true");
    if (o.titulo) c.appendChild(el("h2", null, o.titulo));
    if (o.msg != null && o.msg !== "") c.appendChild(el("p", "fxj-m", String(o.msg)));
    dl.appendChild(c); d.body.appendChild(dl);
    return { dl: dl, c: c };
  }
  function botoes(c, lista) {
    var b = el("div", "fxj-b");
    lista.forEach(function (x) { if (x) b.appendChild(x); });
    c.appendChild(b); return b;
  }
  function abrirModal(dl) {
    try { dl.showModal(); } catch (e) { dl.setAttribute("open", ""); }
  }

  function aviso(msg, o) {
    o = o || {};
    return emFila(function () {
      return new Promise(function (ok) {
        var j = montar({ titulo: o.titulo, msg: msg });
        var bOk = el("button", "fxj-ok", o.ok || "OK"); bOk.type = "button";
        botoes(j.c, [bOk]);
        function fim() { j.dl.close(); j.dl.remove(); ok(); }
        bOk.onclick = fim;
        j.dl.addEventListener("cancel", function (e) { e.preventDefault(); fim(); });
        abrirModal(j.dl); bOk.focus();
      });
    });
  }

  function confirmar(msg, o) {
    o = o || {};
    return emFila(function () {
      return new Promise(function (ok) {
        var j = montar({ titulo: o.titulo, msg: msg });
        var bN = el("button", "fxj-nao", o.cancelar || "Não"); bN.type = "button";
        var bS = el("button", "fxj-ok" + (o.perigo ? " fxj-perigo" : ""), o.ok || "Sim"); bS.type = "button";
        botoes(j.c, [bN, bS]);
        function fim(v) { j.dl.close(); j.dl.remove(); ok(v); }
        bN.onclick = function () { fim(false); }; bS.onclick = function () { fim(true); };
        j.dl.addEventListener("cancel", function (e) { e.preventDefault(); fim(false); });
        abrirModal(j.dl); (o.perigo ? bN : bS).focus();
      });
    });
  }

  function pedir(msg, o) {
    o = o || {};
    return emFila(function () {
      return new Promise(function (ok) {
        var j = montar({ titulo: o.titulo, msg: msg });
        var multi = (o.linhas || 0) > 1;
        var inp = el(multi ? "textarea" : "input", "fxj-in");
        if (multi) inp.rows = o.linhas; else { inp.type = "text"; inp.autocomplete = "off"; }
        if (o.numero) { inp.inputMode = o.numero === "decimal" ? "decimal" : "numeric"; }
        if (o.maxlength) inp.maxLength = o.maxlength;
        if (o.placeholder) inp.placeholder = o.placeholder;
        inp.value = o.valor == null ? "" : String(o.valor);
        j.c.appendChild(inp);
        var er = el("p", "fxj-er"); er.hidden = true; j.c.appendChild(er);
        var bN = el("button", "fxj-nao", o.cancelar || "Cancelar"); bN.type = "button";
        var bS = el("button", "fxj-ok" + (o.perigo ? " fxj-perigo" : ""), o.ok || "OK"); bS.type = "button";
        botoes(j.c, [bN, bS]);
        function fim(v) { j.dl.close(); j.dl.remove(); ok(v); }
        function confirma() {
          var v = inp.value;
          if (o.numero === true || o.numero === "inteiro") v = v.replace(/\D/g, "");
          if (o.obrigatorio && !String(v).trim()) { er.textContent = o.obrigatorio === true ? "Preencha para continuar." : o.obrigatorio; er.hidden = false; inp.focus(); return; }
          fim(v);
        }
        bN.onclick = function () { fim(null); }; bS.onclick = confirma;
        inp.addEventListener("keydown", function (e) { if (e.key === "Enter" && !multi) { e.preventDefault(); confirma(); } });
        inp.addEventListener("input", function () { er.hidden = true; });
        j.dl.addEventListener("cancel", function (e) { e.preventDefault(); fim(null); });
        abrirModal(j.dl); inp.focus(); try { inp.select(); } catch (e) {}
      });
    });
  }

  window.FlxJanela = { aviso: aviso, confirmar: confirmar, pedir: pedir };
  // rede de seguranca: um alert esquecido nao abre a caixa do navegador
  window.alert = function (m) { aviso(m); };

  /* ------------------------------------------------------------------ a lista (no lugar do <select>) */
  function rotuloDe(s) {
    var t = s.getAttribute("aria-label") || s.title || "";
    if (!t && s.id) { var l = d.querySelector('label[for="' + s.id + '"]'); if (l) t = l.textContent; }
    if (!t) { var lb = s.closest("label"); if (lb) { var cp = lb.cloneNode(true); cp.querySelectorAll("select,option,input,button").forEach(function (x) { x.remove(); }); t = cp.textContent; } }
    return String(t || "Escolha").replace(/\s+/g, " ").trim() || "Escolha";
  }
  var aberta = null;
  function abrirLista(s) {
    if (aberta || s.disabled) return;
    estilo();
    var multi = s.multiple, ops = [].slice.call(s.options);
    var dl = el("dialog", "fxj fxl"), c = el("div", "fxj-c");
    var tit = el("h2", null, rotuloDe(s)); c.appendChild(tit);
    if (dedo) { largar(); tit.tabIndex = -1; tit.setAttribute("autofocus", ""); }      /* senao a busca pega o foco e sobe o teclado */
    var busca = null;
    if (ops.length > 8) {
      busca = el("input", "fxj-in"); busca.type = "search"; busca.placeholder = "Buscar"; busca.autocomplete = "off";
      c.appendChild(busca);
    }
    var lista = el("div", "fxl-op"); lista.setAttribute("role", "listbox"); c.appendChild(lista);
    var marcados = {};
    ops.forEach(function (op, i) { if (op.selected) marcados[i] = true; });
    var itens = [];
    var grupoAtual = null;
    ops.forEach(function (op, i) {
      if (op.hidden) return;
      var g = op.parentElement && op.parentElement.tagName === "OPTGROUP" ? op.parentElement : null;
      if (g && g !== grupoAtual) { grupoAtual = g; var gh = el("div", "fxl-g", g.label); lista.appendChild(gh); itens.push({ g: gh, grp: g }); }
      var b = el("button"); b.type = "button"; b.setAttribute("role", "option");
      var ck = el("span", "fxl-ck"); b.appendChild(ck); b.appendChild(el("span", null, op.textContent.replace(/\s+/g, " ").trim() || " "));
      if (op.disabled || (g && g.disabled)) b.disabled = true;
      function pinta() { var on = !!marcados[i]; b.setAttribute("aria-selected", on ? "true" : "false"); ck.textContent = on ? "✓" : ""; }
      pinta();
      b.onclick = function () {
        if (multi) { marcados[i] = !marcados[i]; pinta(); return; }
        fim(i);
      };
      lista.appendChild(b); itens.push({ b: b, i: i, t: sem(op.textContent), grp: g });
    });
    var vz = el("div", "fxl-vz", "Nada encontrado."); vz.hidden = true; lista.appendChild(vz);
    if (multi) {
      var bOk = el("button", "fxj-ok", "Pronto"); bOk.type = "button";
      botoes(c, [bOk]); bOk.onclick = function () { fim(-1); };
    }
    dl.appendChild(c); d.body.appendChild(dl);
    aberta = dl;
    function fim(i) {
      var mudou = false;
      if (multi && i === -1) {
        ops.forEach(function (op, k) { var v = !!marcados[k]; if (op.selected !== v) { op.selected = v; mudou = true; } });
      } else if (i != null && i >= 0 && s.selectedIndex !== i) { s.selectedIndex = i; mudou = true; }
      dl.close(); dl.remove(); aberta = null;
      if (dedo) largar(); else try { s.focus({ preventScroll: true }); } catch (e) {}
      if (mudou) {
        s.dispatchEvent(new Event("input", { bubbles: true }));
        s.dispatchEvent(new Event("change", { bubbles: true }));
      }
    }
    dl.addEventListener("cancel", function (e) { e.preventDefault(); fim(multi ? -1 : null); });
    dl.addEventListener("click", function (e) { if (e.target === dl) fim(multi ? -1 : null); });   // toque fora fecha
    if (busca) {
      busca.addEventListener("input", function () {
        var q = sem(busca.value).trim(), algum = false, gVis = {};
        itens.forEach(function (x) { if (x.b) { var v = casa(x.t, q); x.b.hidden = !v; if (v) { algum = true; if (x.grp) gVis[x.grp.label] = 1; } } });
        itens.forEach(function (x) { if (x.g) x.g.hidden = !!q && !gVis[x.grp.label]; });
        vz.hidden = algum;
      });
      busca.addEventListener("keydown", function (e) {
        if (e.key === "Enter") { e.preventDefault(); var p = itens.filter(function (x) { return x.b && !x.b.hidden && !x.b.disabled; })[0]; if (p) p.b.click(); }
        if (e.key === "ArrowDown") { e.preventDefault(); var p2 = itens.filter(function (x) { return x.b && !x.b.hidden; })[0]; if (p2) p2.b.focus(); }
      });
    }
    lista.addEventListener("keydown", function (e) {
      if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
      e.preventDefault();
      var vis = itens.filter(function (x) { return x.b && !x.b.hidden && !x.b.disabled; }).map(function (x) { return x.b; });
      var k = vis.indexOf(d.activeElement) + (e.key === "ArrowDown" ? 1 : -1);
      if (k < 0 && busca) { busca.focus(); return; }
      if (vis[Math.max(0, Math.min(vis.length - 1, k))]) vis[Math.max(0, Math.min(vis.length - 1, k))].focus();
    });
    try { dl.showModal(); } catch (e) { dl.setAttribute("open", ""); }
    var sel = itens.filter(function (x) { return x.b && marcados[x.i]; })[0];
    if (sel) sel.b.scrollIntoView({ block: "center" });
    if (dedo) { try { tit.focus({ preventScroll: true }); } catch (e) {} } else if (busca) busca.focus();
    else if (sel) sel.b.focus({ preventScroll: true });
  }
  function doSelect(t) {
    var s = t && t.closest ? t.closest("select") : null;
    return s && !s.hasAttribute("data-nativo") && !s.disabled ? s : null;
  }
  // computador: o clique abre a nossa lista (o preventDefault no mousedown nao deixa a do navegador abrir)
  d.addEventListener("mousedown", function (e) {
    var s = doSelect(e.target); if (!s || e.button !== 0) return;
    if (e.sourceCapabilities && e.sourceCapabilities.firesTouchEvents) return;   // vem do toque: tratado no touchend
    e.preventDefault(); abrirLista(s);
  }, true);
  // celular: o toque (sem arrastar) abre a nossa lista; preventDefault no touchend impede a roda/lista do aparelho
  var toque = null;
  d.addEventListener("touchstart", function (e) {
    var s = doSelect(e.target); var t = e.touches[0];
    toque = s && t ? { s: s, x: t.clientX, y: t.clientY } : null;
  }, { capture: true, passive: true });
  d.addEventListener("touchmove", function (e) {
    if (!toque) return; var t = e.touches[0];
    if (Math.abs(t.clientX - toque.x) > 8 || Math.abs(t.clientY - toque.y) > 8) toque = null;
  }, { capture: true, passive: true });
  d.addEventListener("touchend", function (e) {
    if (!toque) return; var s = toque.s; toque = null;
    if (e.cancelable) e.preventDefault();
    abrirLista(s);
  }, { capture: true, passive: false });
  // tocar no nome do campo (o <label>) chega ao select como clique e abriria a lista do aparelho
  d.addEventListener("click", function (e) {
    var l = e.target && e.target.closest ? e.target.closest("label") : null, s = l && l.control;
    if (!s || s.tagName !== "SELECT" || s.contains(e.target) || !doSelect(s) || (e.target.closest("a,button,input,textarea"))) return;
    e.preventDefault(); if (dedo) abrirLista(s); else s.focus();
  }, true);
  // outro codigo, ou a seta do teclado do iPhone, pos o foco no select: larga antes de a lista do aparelho abrir
  d.addEventListener("focusin", function (e) { if (dedo && doSelect(e.target) === e.target) e.target.blur(); }, true);
  // teclado: Enter, espaco ou Alt+seta abrem a lista (as setas sozinhas continuam trocando a opcao)
  d.addEventListener("keydown", function (e) {
    var s = doSelect(e.target); if (!s || s !== e.target) return;
    if (e.key === "Enter" || e.key === " " || e.key === "F4" || (e.altKey && (e.key === "ArrowDown" || e.key === "ArrowUp"))) { e.preventDefault(); abrirLista(s); }
  }, true);

  /* ------------------------------------------------------------------ as sugestoes (no lugar do <datalist>) */
  var caixa = null, campo = null, atual = -1;
  function fecharSug() { if (caixa) { caixa.remove(); caixa = null; } atual = -1; }
  function opcoesDe(inp) {
    var id = inp.getAttribute("data-flx-lista"), dlst = id && d.getElementById(id);
    return dlst ? [].slice.call(dlst.querySelectorAll("option")) : [];
  }
  function mostrarSug(inp) {
    var q = sem(inp.value).trim(), ops = opcoesDe(inp);
    var achou = ops.filter(function (o) { var v = o.value || o.textContent; return !q || sem(v + " " + (o.label || o.textContent)).indexOf(q) >= 0; }).slice(0, 60);
    if (achou.length === 1 && (achou[0].value || "") === inp.value) achou = [];
    if (!achou.length) { fecharSug(); return; }
    estilo();
    if (!caixa) { caixa = el("div", "fxs"); caixa.setAttribute("role", "listbox"); d.body.appendChild(caixa); }
    caixa.textContent = ""; atual = -1;
    achou.forEach(function (o) {
      var b = el("button"); b.type = "button"; b.tabIndex = -1;
      var v = o.value || o.textContent, extra = (o.label && o.label !== v) ? o.label : (o.textContent && o.textContent !== v ? o.textContent : "");
      b.appendChild(d.createTextNode(v)); if (extra) b.appendChild(el("small", null, extra));
      b.addEventListener("mousedown", function (e) { e.preventDefault(); });
      b.addEventListener("click", function () { escolher(inp, v); });
      caixa.appendChild(b);
    });
    var r = inp.getBoundingClientRect(), H = window.innerHeight, baixo = H - r.bottom - 8, cima = r.top - 8;
    caixa.style.left = Math.max(6, Math.min(r.left, window.innerWidth - Math.max(r.width, 220) - 6)) + "px";
    caixa.style.width = Math.max(r.width, 220) + "px";
    if (baixo >= 180 || baixo >= cima) { caixa.style.top = (r.bottom + 4) + "px"; caixa.style.bottom = ""; caixa.style.maxHeight = Math.max(120, baixo) + "px"; }
    else { caixa.style.top = ""; caixa.style.bottom = (H - r.top + 4) + "px"; caixa.style.maxHeight = Math.max(120, cima) + "px"; }
  }
  function escolher(inp, v) {
    inp.value = v; fecharSug();
    inp.dispatchEvent(new Event("input", { bubbles: true }));
    inp.dispatchEvent(new Event("change", { bubbles: true }));
    fecharSug();
  }
  function prepara(inp) {
    if (inp && inp.tagName === "INPUT" && inp.hasAttribute("list")) {
      inp.setAttribute("data-flx-lista", inp.getAttribute("list")); inp.removeAttribute("list");
    }
    return inp && inp.hasAttribute && inp.hasAttribute("data-flx-lista") ? inp : null;
  }
  function prepararTodos(raiz) { [].slice.call((raiz || d).querySelectorAll("input[list]")).forEach(prepara); }
  d.addEventListener("focusin", function (e) { var i = prepara(e.target); if (i) { campo = i; mostrarSug(i); } }, true);
  d.addEventListener("input", function (e) { var i = e.target; if (i === campo && i.hasAttribute("data-flx-lista")) mostrarSug(i); }, true);
  d.addEventListener("focusout", function (e) { if (e.target === campo) setTimeout(function () { if (d.activeElement !== campo) { fecharSug(); campo = null; } }, 150); }, true);
  d.addEventListener("keydown", function (e) {
    if (!caixa || e.target !== campo) return;
    var bs = [].slice.call(caixa.children);
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault(); atual = (atual + (e.key === "ArrowDown" ? 1 : -1) + bs.length) % bs.length;
      bs.forEach(function (b, k) { b.classList.toggle("fxs-at", k === atual); }); bs[atual].scrollIntoView({ block: "nearest" });
    } else if (e.key === "Enter" && atual >= 0) { e.preventDefault(); bs[atual].click(); }
    else if (e.key === "Escape") { fecharSug(); }
  }, true);
  window.addEventListener("scroll", function (e) { if (caixa && !caixa.contains(e.target)) fecharSug(); }, true);
  window.addEventListener("resize", fecharSug);
  // o atributo list sai antes do primeiro toque (o aparelho nao chega a mostrar a lista dele)
  if (d.readyState === "loading") d.addEventListener("DOMContentLoaded", function () { prepararTodos(); }); else prepararTodos();
  if (window.MutationObserver) {
    new MutationObserver(function (ms) {
      ms.forEach(function (m) {
        if (m.type === "attributes") { prepara(m.target); return; }
        m.addedNodes.forEach(function (n) { if (n.nodeType === 1) { if (n.matches && n.matches("input[list]")) prepara(n); else if (n.querySelectorAll) prepararTodos(n); } });
      });
    }).observe(d.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ["list"] });
  }
})();
