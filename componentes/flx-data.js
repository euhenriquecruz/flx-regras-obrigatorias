/* flx-data.js, versao 2 (31/12/2026): data, hora, data com hora e mes SEM NADA do navegador.
   Fonte: repositorio flx-regras-obrigatorias, componentes/flx-data.js. Copie sem mudar; conserto se faz na fonte.

   A tela continua escrevendo o input type="date" (ou time, datetime-local, month). Este arquivo, sozinho:
   - poe no lugar UM campo de texto fluido: a pessoa digita so os numeros e as barras entram sozinhas (dd/mm/aaaa);
     tocar no campo seleciona tudo (digitar troca tudo, apagar apaga tudo); o Backspace apaga direto, passando
     pelas barras, sem parar em dia, mes e ano;
   - poe o icone que abre o NOSSO calendario (folha de baixo no celular).
   O input original fica escondido no lugar e continua sendo a fonte da verdade: id, name, min, max, .value em
   aaaa-mm-dd e os eventos "input" e "change". O codigo da tela nao muda.

   Fora: data-nativo. So o calendario, sem o texto (a tela ja tem o texto dela): data-so-calendario, ou dentro de .data-cal.
   A tela ja tem o texto e o botao dela, e so falta o calendario: data-calendario-da-tela no input; o botao da tela
   chama input.showPicker(), que passa a abrir o nosso (se este arquivo nao carregar, abre o do navegador).
   Projeto que proibe estilo escrito pelo JavaScript (CSP style-src 'self'): ponha o flx-data.css na pagina; com ele,
   este arquivo nao cria o <style>.
   Cor de destaque: a variavel --flx-destaque (ou --accent) da pagina. ES5, sem dependencia, nada guardado no aparelho. */
(function () {
  "use strict";
  if (window.FlxData || !window.HTMLInputElement) return;
  var d = document, P = HTMLInputElement.prototype;
  var VALOR = Object.getOwnPropertyDescriptor(P, "value"), VDATA = Object.getOwnPropertyDescriptor(P, "valueAsDate");
  if (!VALOR || !VALOR.set) return;
  var SEL = 'input[type="date"],input[type="time"],input[type="datetime-local"],input[type="month"]';
  var TIPOS = {
    "date": { g: [2, 2, 4], s: ["", "/", "/"], dica: "dd/mm/aaaa", larg: "8.6em", nome: "data", falta: "Data incompleta: digite dia, mês e ano (dd/mm/aaaa).", erro: "Essa data não existe. Confira o dia e o mês." },
    "datetime-local": { g: [2, 2, 4, 2, 2], s: ["", "/", "/", " ", ":"], dica: "dd/mm/aaaa hh:mm", larg: "11.6em", nome: "data e hora", falta: "Falta completar: dia, mês, ano e hora (dd/mm/aaaa hh:mm).", erro: "Essa data ou hora não existe. Confira." },
    "time": { g: [2, 2], s: ["", ":"], dica: "hh:mm", larg: "5.6em", nome: "hora", falta: "Hora incompleta: digite hora e minuto (hh:mm).", erro: "Essa hora não existe. Vai de 00:00 a 23:59." },
    "month": { g: [2, 4], s: ["", "/"], dica: "mm/aaaa", larg: "7em", nome: "mês", falta: "Mês incompleto: digite mês e ano (mm/aaaa).", erro: "Esse mês não existe." }
  };
  var MESES = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];
  var SEMANA = ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"];
  var CAL = ["M6 5h12a3 3 0 0 1 3 3v10a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V8a3 3 0 0 1 3-3z", "M3 10h18M8 3v4M16 3v4"], REL = ["M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18z", "M12 7v5l3 2"];
  function icone(tracos) {      /* desenhado peca por peca: ha projeto que proibe escrever HTML por texto */
    var NS = "http:" + "//www.w3.org/2000/svg", s = d.createElementNS(NS, "svg"), at = { viewBox: "0 0 24 24", width: 18, height: 18, fill: "none", stroke: "currentColor", "stroke-width": 2, "stroke-linecap": "round", "aria-hidden": "true" };
    Object.keys(at).forEach(function (k) { s.setAttribute(k, at[k]); });
    tracos.forEach(function (t) { var p = d.createElementNS(NS, "path"); p.setAttribute("d", t); s.appendChild(p); });
    return s;
  }
  var CSS =
    ".flxd-orig{display:none!important}" +
    ".flxd{position:relative;display:inline-flex;align-items:center;max-width:100%;min-width:0;box-sizing:border-box;vertical-align:middle}" +
    ".flxd[hidden]{display:none!important}" +
    ".flxd-txt,.flxd-bt,.flxd-cx,.flxd-cx button{touch-action:manipulation}" +
    ".flxd>.flxd-txt{width:100%;min-width:0;margin:0;box-sizing:border-box;padding-right:38px!important}" +
    ".flxd>.flxd-bt{position:absolute;right:2px;top:50%;transform:translateY(-50%);width:34px;height:34px;min-width:0;min-height:0;margin:0;padding:0;border:0;border-radius:9px;background:none;color:inherit;opacity:.75;display:grid;place-items:center;cursor:pointer;box-shadow:none}" +
    ".flxd>.flxd-bt:hover,.flxd>.flxd-bt:focus-visible{opacity:1;background:rgba(128,128,128,.18)}" +
    ".flxd>.flxd-bt[disabled]{opacity:.35;cursor:default}" +
    ".flxd.flxd-ruim>.flxd-txt{outline:2px solid #e5484d!important;outline-offset:-1px}" +
    ".flxd-erro{position:absolute;left:0;top:calc(100% + 4px);z-index:60;width:max-content;max-width:min(280px,80vw);padding:6px 10px;border-radius:8px;background:#b42328;color:#fff;font:600 12.5px/1.35 inherit;font-family:inherit;white-space:normal;pointer-events:none}" +
    ".flxd-cx{position:fixed;z-index:2147483200;box-sizing:border-box;width:308px;max-width:calc(100vw - 16px);max-height:calc(100vh - 16px);max-height:calc(100dvh - 16px);overflow:auto;padding:12px;border-radius:16px;border:1px solid rgba(128,128,128,.35);box-shadow:0 18px 48px rgba(0,0,0,.4);font-size:15px;line-height:1.2;text-align:center;-webkit-user-select:none;user-select:none}" +
    ".flxd-cx button{min-width:0;min-height:0;margin:0;padding:0;border:0;border-radius:10px;background:none;box-shadow:none;color:inherit;font:inherit;cursor:pointer;height:40px}" +
    ".flxd-cx button:hover,.flxd-cx button:focus-visible{background:rgba(128,128,128,.2);outline:none}" +
    ".flxd-cx button[disabled]{opacity:.3;cursor:default;background:none}" +
    ".flxd-topo{display:flex;align-items:center;gap:6px;margin-bottom:6px}.flxd-topo button{width:40px;flex:none;font-size:20px}" +
    ".flxd-cx .flxd-topo .flxd-mes{flex:1;width:auto;font-size:15px;font-weight:700}" +
    ".flxd-g{display:grid;grid-template-columns:repeat(7,1fr);gap:2px}.flxd-g span{padding:4px 0;font-size:11.5px;font-weight:700;opacity:.6}" +
    ".flxd-g3{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}" +
    ".flxd-cx .flxd-fora{opacity:.45}" +
    ".flxd-cx .flxd-hoje{box-shadow:inset 0 0 0 2px var(--flxd-cor)}" +
    ".flxd-cx button:focus-visible{box-shadow:inset 0 0 0 2px currentColor}.flxd-cx button.flxd-sel,.flxd-cx button.flxd-sel:hover,.flxd-cx button.flxd-sel:focus-visible{background:var(--flxd-cor);color:var(--flxd-cor-txt);font-weight:700}" +
    ".flxd-pe{display:flex;justify-content:space-between;gap:6px;margin-top:8px}.flxd-cx .flxd-pe button{padding:0 14px;font-weight:700}" +
    ".flxd-hm{display:grid;grid-template-columns:1fr 1fr;gap:8px}.flxd-hm>div{max-height:232px;overflow-y:auto;overscroll-behavior:contain}.flxd-hm b{display:block;padding:4px 0;font-size:12px;opacity:.65}.flxd-hm button{display:block;width:100%}" +
    "@media(max-width:640px){.flxd-cx{left:0!important;right:0!important;top:auto!important;bottom:0!important;width:100%;max-width:none;border-radius:18px 18px 0 0;padding:14px 14px calc(14px + env(safe-area-inset-bottom));box-shadow:0 0 0 100vmax rgba(0,0,0,.5)}.flxd-cx button{height:46px}}" +
    "@media print{.flxd-bt,.flxd-cx,.flxd-erro{display:none!important}}";

  function p2(n) { return (n < 10 ? "0" : "") + n; }
  function so(s) { return String(s == null ? "" : s).replace(/\D/g, ""); }
  function total(t) { var n = 0; for (var i = 0; i < t.g.length; i++) n += t.g[i]; return n; }
  function mascara(t, v) {
    var n = so(v).slice(0, total(t)), s = "", i = 0;
    for (var k = 0; k < t.g.length && i < n.length; k++) { s += t.s[k] + n.substr(i, t.g[k]); i += t.g[k]; }
    return s;
  }
  function isoDe(dt) { return dt.getFullYear() + "-" + p2(dt.getMonth() + 1) + "-" + p2(dt.getDate()); }
  function dataDe(iso) { var m = /^(\d{4})-(\d{2})(?:-(\d{2}))?/.exec(iso || ""); return m ? new Date(+m[1], +m[2] - 1, +(m[3] || 1)) : null; }
  function agora() { var a = new Date(); return p2(a.getHours()) + ":" + p2(a.getMinutes()); }
  function existe(a, m, dia) { var x = new Date(a, m - 1, dia); return a >= 1900 && a <= 2100 && x.getMonth() === m - 1 && x.getDate() === dia; }
  function paraTexto(tipo, v) {
    var m = /^(\d{4})-(\d{2})(?:-(\d{2}))?(?:[T ](\d{2}:\d{2}))?/.exec(v || "");
    if (tipo === "time") return String(v || "").slice(0, 5);
    if (!m) return "";
    if (tipo === "month") return m[2] + "/" + m[1];
    return m[3] + "/" + m[2] + "/" + m[1] + (tipo === "datetime-local" ? " " + (m[4] || "00:00") : "");
  }
  /* o que esta escrito -> { v, erro, falta } ; v "" = vazio, incompleto ou errado */
  function lerTexto(el, texto) {
    var tipo = el.type, t = TIPOS[tipo], n = so(texto), v = "";
    if (!n) return { v: "", erro: "" };
    if (n.length < total(t)) return { v: "", erro: t.falta, falta: true };
    if (tipo === "time") v = +n.slice(0, 2) < 24 && +n.slice(2) < 60 ? n.slice(0, 2) + ":" + n.slice(2) : "";
    else if (tipo === "month") v = existe(+n.slice(2), +n.slice(0, 2), 1) ? n.slice(2) + "-" + n.slice(0, 2) : "";
    else if (existe(+n.slice(4, 8), +n.slice(2, 4), +n.slice(0, 2))) {
      v = n.slice(4, 8) + "-" + n.slice(2, 4) + "-" + n.slice(0, 2);
      if (tipo === "datetime-local") v = +n.slice(8, 10) < 24 && +n.slice(10) < 60 ? v + "T" + n.slice(8, 10) + ":" + n.slice(10) : "";
    }
    if (!v) return { v: "", erro: t.erro };
    var mi = el.getAttribute("min"), ma = el.getAttribute("max");
    if (mi && v < mi.slice(0, v.length)) return { v: "", erro: "Precisa ser a partir de " + paraTexto(tipo, mi) + "." };
    if (ma && v > ma.slice(0, v.length)) return { v: "", erro: "Precisa ser até " + paraTexto(tipo, ma) + "." };
    return { v: v, erro: "" };
  }

  /* ---------------------------------------------------------------- cores */
  function rgb(c) { var m = /rgba?\(([^)]+)\)/.exec(c || ""); if (!m) return null; var v = m[1].split(/[ ,\/]+/).filter(Boolean).map(parseFloat); if (v.length < 4) v[3] = 1; return v; }
  function luz(c) { var f = c.slice(0, 3).map(function (x) { x /= 255; return x <= .03928 ? x / 12.92 : Math.pow((x + .055) / 1.055, 2.4); }); return .2126 * f[0] + .7152 * f[1] + .0722 * f[2]; }
  function contraste(a, b) { var x = luz(a), y = luz(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); }
  function fundoDe(e) { for (; e && e.nodeType === 1; e = e.parentElement) { var c = rgb(getComputedStyle(e).backgroundColor); if (c && c[3] > .95) return c; } return [255, 255, 255, 1]; }
  function pintar(cx, perto) {
    var f = fundoDe(perto), claro = [255, 255, 255], escuro = [24, 27, 34], t = rgb(getComputedStyle(perto).color);
    var cs = getComputedStyle(d.body), prova = d.createElement("span");
    if (!t || contraste(f, t) < 4.5) t = luz(f) > .4 ? escuro : claro;
    prova.style.color = "#2563eb";
    prova.style.color = (cs.getPropertyValue("--flx-destaque") || cs.getPropertyValue("--accent") || "").trim() || "#2563eb";
    d.body.appendChild(prova);
    var cor = rgb(getComputedStyle(prova).color) || [37, 99, 235]; d.body.removeChild(prova);
    cx.style.background = "rgb(" + f.slice(0, 3).join(",") + ")"; cx.style.color = "rgb(" + t.slice(0, 3).join(",") + ")";
    cx.style.fontFamily = getComputedStyle(perto).fontFamily;
    cx.style.setProperty("--flxd-cor", "rgb(" + cor.slice(0, 3).join(",") + ")");
    cx.style.setProperty("--flxd-cor-txt", contraste(cor, claro) >= contraste(cor, escuro) ? "#fff" : "#181b22");
  }

  /* ---------------------------------------------------------------- o calendario */
  var aberto = null;
  function fechar(voltar) {
    if (!aberto) return;
    var a = aberto; aberto = null;
    if (a.cx.parentNode) a.cx.parentNode.removeChild(a.cx);
    if (a.r.bt) a.r.bt.setAttribute("aria-expanded", "false");
    if (voltar && a.r.bt) try { a.r.bt.focus({ preventScroll: true }); } catch (e) { /* ok */ }
  }
  function posicionar() {
    if (!aberto) return;
    var r = aberto.perto.getBoundingClientRect(), cx = aberto.cx, w = cx.offsetWidth, h = cx.offsetHeight, H = window.innerHeight;
    cx.style.left = Math.max(8, Math.min(r.left, d.documentElement.clientWidth - w - 8)) + "px";
    cx.style.top = Math.max(8, r.bottom + 6 + h <= H - 8 ? r.bottom + 6 : (r.top - h - 6 >= 8 ? r.top - h - 6 : H - h - 8)) + "px";
  }
  function bot(txt, rotulo, ao, cls) {
    var b = d.createElement("button"); b.type = "button"; b.textContent = txt;
    if (rotulo) b.setAttribute("aria-label", rotulo); if (cls) b.className = cls;
    b.addEventListener("click", function (ev) { ev.preventDefault(); ev.stopPropagation(); ao(b); });
    return b;
  }
  function div(cls) { var x = d.createElement("div"); x.className = cls; return x; }
  function abrir(r) {
    var el = r.el;
    if (el.disabled || el.readOnly) return;
    if (aberto && aberto.r === r) return;
    fechar();
    var tipo = el.type, cx = div("flxd-cx"), perto = r.cx || el.parentElement;
    cx.setAttribute("role", "dialog"); cx.setAttribute("aria-label", tipo === "time" ? "Escolher a hora" : tipo === "month" ? "Escolher o mês" : "Calendário");
    var v = VALOR.get.call(el), base = dataDe(tipo === "time" ? "" : v) || new Date();
    var mi = (el.getAttribute("min") || ""), ma = (el.getAttribute("max") || "");
    if (tipo !== "time" && !v) { if (ma && isoDe(base) > ma) base = dataDe(ma) || base; if (mi && isoDe(base) < mi) base = dataDe(mi) || base; }
    var mes = new Date(base.getFullYear(), base.getMonth(), 1), visao = tipo === "month" ? "meses" : tipo === "time" ? "hora" : "dias", foco = isoDe(base);
    function dentro(x) { return !(mi && x < mi.slice(0, x.length)) && !(ma && x > ma.slice(0, x.length)); }
    function por(x) { fechar(true); gravar(r, x, true); porNoCampo(r, true); }
    function limpar(no) { while (no.firstChild) no.removeChild(no.firstChild); }
    function pe(hoje) {
      var f = div("flxd-pe");
      if (!el.required) f.appendChild(bot("Limpar", "", function () { por(""); }));
      if (hoje) f.appendChild(hoje);
      f.appendChild(bot("Fechar", "", function () { fechar(true); }));
      return f;
    }
    function dias() {
      limpar(cx);
      var topo = div("flxd-topo"), g = div("flxd-g"), i, b;
      topo.appendChild(bot("‹", "Mês anterior", function () { mes.setMonth(mes.getMonth() - 1); dias(); }));
      topo.appendChild(bot(MESES[mes.getMonth()] + " de " + mes.getFullYear(), "Escolher o mês e o ano: " + MESES[mes.getMonth()] + " de " + mes.getFullYear(), function () { visao = "meses"; meses(); }, "flxd-mes"));
      topo.appendChild(bot("›", "Próximo mês", function () { mes.setMonth(mes.getMonth() + 1); dias(); }));
      SEMANA.forEach(function (s) { var x = d.createElement("span"); x.textContent = s.charAt(0).toUpperCase(); x.setAttribute("aria-label", s); g.appendChild(x); });
      var hoje = isoDe(new Date()), sel = VALOR.get.call(el).slice(0, 10);
      for (i = 0; i < 42; i++) (function (n) {
        var x = new Date(mes.getFullYear(), mes.getMonth(), 1 - mes.getDay() + n), iso = isoDe(x);
        b = bot(String(x.getDate()), SEMANA[x.getDay()] + ", " + x.getDate() + " de " + MESES[x.getMonth()] + " de " + x.getFullYear(), function () { dia(iso); },
          (x.getMonth() !== mes.getMonth() ? "flxd-fora " : "") + (iso === hoje ? "flxd-hoje " : "") + (iso === sel ? "flxd-sel" : ""));
        b.disabled = !dentro(iso); b.setAttribute("data-dia", iso); b.tabIndex = iso === foco ? 0 : -1;
        if (iso === sel) b.setAttribute("aria-pressed", "true");
        g.appendChild(b);
      })(i);
      cx.appendChild(topo); cx.appendChild(g);
      var h = bot("Hoje", "", function () { dia(hoje); }); h.disabled = !dentro(hoje);
      cx.appendChild(pe(h)); posicionar();
    }
    function dia(iso) {
      if (tipo === "date") return por(iso);
      var x = iso + "T" + (VALOR.get.call(el).slice(11, 16) || agora());   /* data com hora: fica a hora que ja estava, ou a de agora */
      if (ma && x > ma.slice(0, 16)) x = ma.slice(0, 16);
      if (mi && x < mi.slice(0, 16)) x = mi.slice(0, 16);
      por(x);
    }
    function meses() {
      limpar(cx);
      var topo = div("flxd-topo"), g = div("flxd-g3"), a = mes.getFullYear(), sel = VALOR.get.call(el).slice(0, 7), rot = d.createElement("strong");
      rot.className = "flxd-mes"; rot.style.flex = "1"; rot.textContent = String(a);
      topo.appendChild(bot("‹", "Ano anterior", function () { mes = new Date(a - 1, mes.getMonth(), 1); meses(); })); topo.appendChild(rot);
      topo.appendChild(bot("›", "Próximo ano", function () { mes = new Date(a + 1, mes.getMonth(), 1); meses(); }));
      MESES.forEach(function (nome, k) {
        var iso = a + "-" + p2(k + 1), b = bot(nome.slice(0, 3), nome + " de " + a, function () {
          if (tipo === "month") return por(iso);
          mes = new Date(a, k, 1); visao = "dias"; dias();
        }, iso === sel ? "flxd-sel" : "");
        b.disabled = !dentro(iso); g.appendChild(b);
      });
      cx.appendChild(topo); cx.appendChild(g); cx.appendChild(pe()); posicionar();
    }
    function horas() {
      limpar(cx);
      var at = VALOR.get.call(el) || "", hh = at.slice(0, 2), mm = at.slice(3, 5), g = div("flxd-hm"), ch = div(""), cm = div("");
      function col(c, titulo, ate, passo, atual, ao) {
        var t = d.createElement("b"); t.textContent = titulo; c.appendChild(t);
        for (var i = 0; i < ate; i += passo) (function (n) {
          var b = bot(p2(n), titulo + " " + p2(n), function () {
            Array.prototype.forEach.call(c.querySelectorAll(".flxd-sel"), function (x) { x.className = ""; });
            b.className = "flxd-sel"; ao(p2(n));
          }, p2(n) === atual ? "flxd-sel" : ""); c.appendChild(b);
        })(i);
      }
      col(ch, "Hora", 24, 1, hh, function (x) { hh = x; });
      col(cm, "Minuto", 60, 5, mm, function (x) { mm = x; por((hh || "00") + ":" + mm); });
      g.appendChild(ch); g.appendChild(cm); cx.appendChild(g); cx.appendChild(pe(bot("Agora", "", function () { por(agora()); }))); posicionar();
      Array.prototype.forEach.call([ch, cm], function (c) { var s = c.querySelector(".flxd-sel"); if (s) c.scrollTop = s.offsetTop - c.offsetTop - 80; });
    }
    cx.addEventListener("keydown", function (ev) {
      if (ev.key === "Escape") { ev.preventDefault(); ev.stopPropagation(); fechar(true); return; }
      var passo = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[ev.key], at = d.activeElement && d.activeElement.getAttribute("data-dia");
      if (!passo || visao !== "dias" || !at) return;
      ev.preventDefault();
      var x = dataDe(at); x.setDate(x.getDate() + passo); foco = isoDe(x);
      if (x.getMonth() !== mes.getMonth() || x.getFullYear() !== mes.getFullYear()) mes = new Date(x.getFullYear(), x.getMonth(), 1);
      dias(); var b = cx.querySelector('[data-dia="' + foco + '"]'); if (b) b.focus();
    });
    aberto = { cx: cx, r: r, perto: perto };
    var dono = perto.closest ? perto.closest("dialog") : null;
    pintar(cx, perto); (dono || d.body).appendChild(cx);
    if (r.bt) r.bt.setAttribute("aria-expanded", "true");
    if (visao === "dias") dias(); else if (visao === "meses") meses(); else horas();
    var ini = cx.querySelector('[data-dia="' + foco + '"]:not([disabled])') || cx.querySelector(".flxd-sel") || cx.querySelector("button:not([disabled])");
    if (ini) try { ini.focus({ preventScroll: true }); } catch (e) { /* ok */ }
  }

  /* ---------------------------------------------------------------- o valor e os eventos */
  function avisar(r, nome) { r.proprio = true; try { r.el.dispatchEvent(new Event(nome, { bubbles: true })); } finally { r.proprio = false; } }
  /* ja = false: no meio da digitacao; o "change" espera a data ficar completa ou a pessoa sair do campo */
  function gravar(r, v, ja) {
    if (VALOR.get.call(r.el) !== v) {
      VALOR.set.call(r.el, v); r.pendente = true; avisar(r, "input");
    }
    if (ja && r.pendente) { r.pendente = false; avisar(r, "change"); }
  }
  function marcar(r, erro) {
    if (!r.txt) return;
    r.cx.classList.toggle("flxd-ruim", !!erro);
    if (r.erro) { r.erro.parentNode && r.erro.parentNode.removeChild(r.erro); r.erro = null; }
    if (!erro) { r.txt.removeAttribute("aria-invalid"); return; }
    r.txt.setAttribute("aria-invalid", "true");
    r.erro = d.createElement("span"); r.erro.className = "flxd-erro"; r.erro.setAttribute("role", "alert"); r.erro.textContent = erro;
    r.cx.appendChild(r.erro);
  }
  function porNoCampo(r, forcar) {
    if (!r.txt) return;
    var v = VALOR.get.call(r.el);
    if (!forcar && d.activeElement === r.txt && lerTexto(r.el, r.txt.value).v === v) return;
    r.txt.value = paraTexto(r.el.type, v); marcar(r, "");
  }

  /* ---------------------------------------------------------------- o campo de texto */
  var COPIA = ["color", "backgroundColor", "borderTopColor", "borderRightColor", "borderBottomColor", "borderLeftColor", "borderTopWidth", "borderRightWidth",
    "borderBottomWidth", "borderLeftWidth", "borderTopStyle", "borderRightStyle", "borderBottomStyle", "borderLeftStyle", "borderTopLeftRadius", "borderTopRightRadius",
    "borderBottomLeftRadius", "borderBottomRightRadius", "fontSize", "fontWeight", "fontFamily", "lineHeight", "paddingTop", "paddingBottom", "paddingLeft", "minHeight", "boxShadow"];
  function vestir(r) {     /* o texto fica com o mesmo visual que a tela deu ao campo de data */
    var el = r.el, cx = r.cx, txt = r.txt, pai = cx.parentElement;
    if (!pai) return;
    cx.style.display = "none"; el.classList.remove("flxd-orig");
    var cs = getComputedStyle(el), ps = getComputedStyle(pai), meu = el.getBoundingClientRect().width, i;
    var util = pai.clientWidth - (parseFloat(ps.paddingLeft) || 0) - (parseFloat(ps.paddingRight) || 0);
    var linha = /flex/.test(ps.display) && !/column/.test(ps.flexDirection), bloco = cs.display === "block" || cs.display === "flex";
    for (i = 0; i < COPIA.length; i++) txt.style[COPIA[i]] = cs[COPIA[i]];
    ["marginTop", "marginRight", "marginBottom", "marginLeft", "flexGrow", "flexShrink", "flexBasis", "alignSelf", "justifySelf", "order", "gridColumnStart", "gridColumnEnd"].forEach(function (k) { cx.style[k] = cs[k]; });
    cx.style.fontSize = cs.fontSize; r.bt.style.color = cs.color;
    cx.style.minWidth = "min(100%, calc(" + TIPOS[el.type].larg + " + 30px))";
    var alt = cs.boxSizing === "border-box" ? el.getBoundingClientRect().height : 0;
    txt.style.height = alt ? alt + "px" : "";
    cx.style.width = el.style.width || (!linha && (bloco || (meu && util > 0 && meu >= util - 4)) ? "100%" : meu ? Math.ceil(meu) + "px" : "");
    r.medido = meu > 0;
    el.classList.add("flxd-orig"); cx.style.display = "";
    espelhar(r);
  }
  function espelhar(r) {
    var el = r.el, some = el.hidden || el.style.display === "none" || el.style.visibility === "hidden" || /(^|\s)(oculto|escondido|hidden|d-none)(\s|$)/.test(el.className);
    if (r.cx.hidden !== some) r.cx.hidden = some;
    r.txt.disabled = el.disabled; r.txt.readOnly = el.readOnly; r.bt.disabled = el.disabled || el.readOnly;
    if (el.required) { r.txt.setAttribute("aria-required", "true"); }
  }
  function rotulo(el) {
    var t = el.getAttribute("aria-label") || el.title || "", l;
    if (!t && el.id) { l = d.querySelector('label[for="' + el.id.replace(/["\\]/g, "\\$&") + '"]'); if (l) t = l.textContent; }
    if (!t && el.closest) { l = el.closest("label"); if (l) t = l.textContent; }
    return String(t).replace(/\s+/g, " ").trim().slice(0, 80);
  }
  function cursor(txt, digitos) {
    var v = txt.value, pos = 0, n = 0;
    while (pos < v.length && n < digitos) { if (/\d/.test(v.charAt(pos))) n++; pos++; }
    try { txt.setSelectionRange(pos, pos); } catch (e) { /* ok */ }
  }
  function digitou(r) {
    var txt = r.txt, t = TIPOS[r.el.type], antes = so(txt.value.slice(0, txt.selectionStart == null ? txt.value.length : txt.selectionStart)).length, novo = mascara(t, txt.value);
    if (novo !== txt.value) { txt.value = novo; if (d.activeElement === txt) cursor(txt, antes); }
    var x = lerTexto(r.el, novo);
    gravar(r, x.v, !!x.v || !novo);
    marcar(r, x.falta ? "" : x.erro);
  }
  function campo(r) {
    var el = r.el, t = TIPOS[el.type], cx = d.createElement("span"), txt = d.createElement("input"), bt = d.createElement("button"), nome = rotulo(el), clicou = false;
    cx.className = "flxd";
    txt.type = "text"; txt.className = "flxd-txt"; txt.placeholder = t.dica; txt.setAttribute("inputmode", "numeric"); txt.setAttribute("autocomplete", "off"); txt.setAttribute("enterkeyhint", "done");
    txt.setAttribute("aria-label", (nome ? nome + ": " : "") + t.nome + " (" + t.dica + ")");
    bt.type = "button"; bt.className = "flxd-bt"; bt.appendChild(icone(el.type === "time" ? REL : CAL));
    bt.setAttribute("aria-label", el.type === "time" ? "Escolher a hora" : "Abrir o calendário"); bt.setAttribute("aria-haspopup", "dialog"); bt.setAttribute("aria-expanded", "false");
    r.cx = cx; r.txt = txt; r.bt = bt;
    cx.appendChild(txt); cx.appendChild(bt); el.parentNode.insertBefore(cx, el.nextSibling);   /* o original fica onde estava: o CSS da tela continua valendo nele, e querySelector("input") ainda acha ele */
    vestir(r);
    el.focus = function () { txt.focus(); };
    el.select = function () { txt.select(); };
    el.addEventListener("click", function (ev) { if (!r.proprio) { ev.preventDefault(); txt.focus(); } });   /* o clique que vem do rotulo */
    txt.addEventListener("pointerdown", function () { clicou = d.activeElement !== txt; });
    txt.addEventListener("focus", function () { try { txt.select(); } catch (e) { /* ok */ } });
    txt.addEventListener("click", function () { if (clicou) { clicou = false; try { txt.select(); } catch (e) { /* ok */ } } });
    txt.addEventListener("keydown", function (ev) {
      if (ev.isComposing || ev.ctrlKey || ev.metaKey) return;
      var a = txt.selectionStart, b = txt.selectionEnd, v = txt.value;
      if (ev.key === "Enter") { sair(); return; }
      if (ev.altKey) { if (ev.key === "ArrowDown") { ev.preventDefault(); abrir(r); } return; }
      /* apagar passa por cima da barra, sem parar nela */
      if (ev.key === "Backspace" && a === b) { while (a > 0 && !/\d/.test(v.charAt(a - 1))) a--; if (a !== b) txt.setSelectionRange(a, a); return; }
      if (ev.key === "Delete" && a === b) { while (a < v.length && !/\d/.test(v.charAt(a))) a++; if (a !== b) txt.setSelectionRange(a, a); return; }
      if (!ev.key || ev.key.length !== 1 || /\d/.test(ev.key)) return;
      ev.preventDefault();
      if (/[\/\-.: ]/.test(ev.key) && a === v.length) {      /* "5/" vira 05/ */
        var n = so(v), i = 0, k = 0; while (k < t.g.length && i + t.g[k] <= n.length) { i += t.g[k]; k++; }
        if (k < t.g.length && t.g[k] === 2 && n.length - i === 1) { txt.value = mascara(t, n.slice(0, i) + "0" + n.slice(i)); digitou(r); }
      }
    });
    txt.addEventListener("beforeinput", function (ev) {      /* campo cheio e o cursor no meio: o numero novo troca o que esta ali */
      var a = txt.selectionStart, v = txt.value;
      if (ev.inputType !== "insertText" || !/^\d$/.test(ev.data || "") || a !== txt.selectionEnd || so(v).length < total(t)) return;
      while (a < v.length && !/\d/.test(v.charAt(a))) a++;
      if (a < v.length) txt.setSelectionRange(a, a + 1);
    });
    txt.addEventListener("input", function (ev) { ev.stopPropagation(); digitou(r); });
    txt.addEventListener("change", function (ev) { ev.stopPropagation(); });
    txt.addEventListener("paste", function (ev) {            /* colar 2026-12-31 vira 31/12/2026 */
      var c = ""; try { c = (ev.clipboardData || window.clipboardData).getData("text").trim(); } catch (e) { return; }
      if (!/^\d{4}-\d{2}/.test(c) || el.type === "time") return;
      ev.preventDefault(); txt.value = paraTexto(el.type, c); digitou(r);
    });
    function sair() {
      if (/^\d\d\/\d\d\/\d\d$/.test(txt.value) && el.type === "date") txt.value = txt.value.slice(0, 6) + "20" + txt.value.slice(6);   /* 31/12/26 */
      var x = lerTexto(el, txt.value); gravar(r, x.v, true); marcar(r, x.erro);
    }
    txt.addEventListener("blur", sair);
    bt.addEventListener("click", function (ev) { ev.preventDefault(); ev.stopPropagation(); if (aberto && aberto.r === r) fechar(true); else abrir(r); });
    porNoCampo(r, true);
  }

  var feitos = [];
  function ligar(el) {
    if (el.__flxd || !TIPOS[el.type] || el.hasAttribute("data-nativo") || !el.parentNode) return;
    var r = el.__flxd = { el: el };
    if (el.hasAttribute("data-calendario-da-tela")) {      /* o valor, os eventos e o texto continuam com a tela */
      el.showPicker = function () { r.bt = el.parentElement && el.parentElement.querySelector("button"); abrir(r); };
      feitos.push(r); return;
    }
    var soCal = el.hasAttribute("data-so-calendario") || (el.closest && el.closest(".data-cal"));
    Object.defineProperty(el, "value", { configurable: true, enumerable: true, get: function () { return VALOR.get.call(el); },
      set: function (v) { VALOR.set.call(el, v); r.pendente = false; porNoCampo(r, d.activeElement !== r.txt); } });
    if (VDATA) Object.defineProperty(el, "valueAsDate", { configurable: true, enumerable: true, get: function () { return VDATA.get.call(el); },
      set: function (v) { VDATA.set.call(el, v); porNoCampo(r, true); } });
    el.showPicker = function () { abrir(r); };
    el.setAttribute("tabindex", "-1");
    if (soCal) {
      el.classList.add("flxd-orig");
      el.parentElement.addEventListener("click", function (ev) { ev.preventDefault(); abrir(r); });
    } else campo(r);
    /* alguem de fora mudou o campo (outro codigo, o preenchimento do teste): o texto acompanha */
    function fora() { if (!r.proprio) { r.pendente = false; porNoCampo(r, true); } }
    el.addEventListener("input", fora); el.addEventListener("change", fora);
    if (r.txt && window.MutationObserver) new MutationObserver(function () { espelhar(r); porNoCampo(r); })
      .observe(el, { attributes: true, attributeFilter: ["disabled", "readonly", "hidden", "style", "class", "required", "value"] });
    feitos.push(r);
  }
  /* a tela cria o campo e ja poe o foco nele, antes de este arquivo trocar: o iPhone abria o calendario DELE */
  var FOCO = HTMLElement.prototype.focus;
  P.focus = function (o) {
    if (!this.__flxd && this.isConnected && TIPOS[this.type]) { ligar(this); if (this.__flxd) return this.focus(o); }
    return FOCO.call(this, o);
  };
  function varrer(raiz) {
    raiz = raiz || d;
    if (raiz.matches && raiz.matches(SEL)) ligar(raiz);
    if (raiz.querySelectorAll) Array.prototype.forEach.call(raiz.querySelectorAll(SEL), ligar);
  }
  function cuidar(tudo) {
    for (var i = feitos.length - 1; i >= 0; i--) {
      var r = feitos[i];
      if (!r.el.isConnected) { if (r.cx && r.cx.isConnected) r.cx.parentNode.removeChild(r.cx); if (aberto && aberto.r === r) fechar(); feitos.splice(i, 1); r.el.__flxd = null; continue; }
      if (r.cx && r.el.nextSibling !== r.cx) r.el.parentNode.insertBefore(r.cx, r.el.nextSibling);      /* a tela mudou o campo de lugar */
      if (r.txt && (tudo === true || (!r.medido && r.cx.offsetWidth))) vestir(r);      /* nasceu escondido: mede quando aparece */
    }
  }
  function ligarTudo() {
    if (!d.querySelector('link[href*="flx-data.css"]')) { var s = d.createElement("style"); s.id = "flx-data-css"; s.textContent = CSS; d.head.appendChild(s); }
    varrer();
    if (window.MutationObserver) new MutationObserver(function (l) {
      l.forEach(function (m) { Array.prototype.forEach.call(m.addedNodes, function (n) { if (n.nodeType === 1 && n.isConnected) varrer(n); }); });
    }).observe(d.documentElement, { childList: true, subtree: true });
    setInterval(cuidar, 500);
    var espera; window.addEventListener("resize", function () { posicionar(); clearTimeout(espera); espera = setTimeout(function () { cuidar(true); }, 200); });
    d.addEventListener("scroll", function (ev) { if (aberto && !aberto.cx.contains(ev.target)) posicionar(); }, true);
    d.addEventListener("reset", function () { setTimeout(function () { feitos.forEach(function (r) { porNoCampo(r, true); }); }, 0); }, true);
    /* tocar fora fecha, e esse toque nao aciona o que esta embaixo */
    d.addEventListener("pointerdown", function (ev) {
      if (!aberto || aberto.cx.contains(ev.target) || aberto.perto.contains(ev.target)) return;
      fechar();
      if (window.innerWidth > 640) return;
      ev.preventDefault();
      function engole(e) { e.preventDefault(); e.stopPropagation(); d.removeEventListener("click", engole, true); }
      d.addEventListener("click", engole, true); setTimeout(function () { d.removeEventListener("click", engole, true); }, 500);
    }, true);
  }
  window.FlxData = { versao: 2, ligar: varrer, recolorir: function () { cuidar(true); }, ler: lerTexto, mascara: function (tipo, v) { return mascara(TIPOS[tipo], v); } };
  if (d.readyState === "loading") d.addEventListener("DOMContentLoaded", ligarTudo); else ligarTudo();
})();
