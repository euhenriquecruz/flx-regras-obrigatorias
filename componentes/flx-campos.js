/* flx-campos.js, versao 1 (31/12/2026): mascara e conferencia dos campos, sempre iguais em todo projeto da FLX.
   Fonte: repositorio flx-regras-obrigatorias, componentes/flx-campos.js. Copie sem mudar; conserto se faz na fonte.

     <input data-campo="dinheiro">   R$ 1.234,56  entra pela direita, como no app do banco
     <input data-campo="pct">        12,50%       idem, ate 100 (data-max="999" muda)
     <input data-campo="decimal" data-casas="3">  1,250   peso, quantidade quebrada
     <input data-campo="inteiro">    so numeros (codigo de barras, parcelas, n. da nota; data-tam limita quantos)
     <input data-campo="cpf|cnpj|documento|cep|telefone|email">     documento = CPF ou CNPJ

   Data, hora e mes: <input type="date|time|month"> com o flx-data.js.
   CNPJ aceita LETRA nas 12 primeiras posicoes: a Receita emite assim desde 31/07/2026.
   O erro aparece embaixo do campo ao sair dele e segura o envio do formulario. O servidor confere TUDO de novo.
   FlxCampos.numero(el) -> 1234.56 ou null | FlxCampos.por(el, 1234.56) | FlxCampos.limpo(el) -> so o que vale. ES5, sem dependencia. */
(function (g) {
  "use strict";
  var C = g.FlxCampos = g.FlxCampos || {};
  if (C.versao) return;
  C.versao = 1;
  function so(s) { return String(s == null ? "" : s).replace(/\D/g, ""); }
  function alfa(s) { return String(s == null ? "" : s).toUpperCase().replace(/[^0-9A-Z]/g, ""); }
  function partes(v, tam, sep) { var s = "", i = 0; for (var k = 0; k < tam.length && i < v.length; k++) { s += sep[k] + v.substr(i, tam[k]); i += tam[k]; } return s; }

  C.cpfValido = function (v) {
    var c = so(v), i, s, r;
    if (c.length !== 11 || /^(\d)\1{10}$/.test(c)) return false;
    for (var n = 9; n < 11; n++) { for (s = 0, i = 0; i < n; i++) s += +c[i] * (n + 1 - i); r = s * 10 % 11 % 10; if (r !== +c[n]) return false; }
    return true;
  };
  /* serve para o antigo (so numeros) e para o novo (com letras): cada caractere vale o codigo ASCII menos 48 */
  C.cnpjValido = function (v) {
    var c = alfa(v), i, s, p;
    if (!/^[0-9A-Z]{12}\d{2}$/.test(c) || /^(.)\1{13}$/.test(c)) return false;
    for (var n = 12; n < 14; n++) {
      for (s = 0, p = n - 7, i = 0; i < n; i++) { s += (c.charCodeAt(i) - 48) * p; p = p === 2 ? 9 : p - 1; }
      if ((s % 11 < 2 ? 0 : 11 - s % 11) !== +c[n]) return false;
    }
    return true;
  };
  var DDD = " 11 12 13 14 15 16 17 18 19 21 22 24 27 28 31 32 33 34 35 37 38 41 42 43 44 45 46 47 48 49 51 53 54 55 61 62 63 64 65 66 67 68 69 71 73 74 75 77 79 81 82 83 84 85 86 87 88 89 91 92 93 94 95 96 97 98 99 ";
  function tel(v) { var x = so(v); if (/^55/.test(x) && x.length > 11) x = x.slice(2); if (/^0/.test(x)) x = x.slice(1); return x.slice(0, 11); }
  function fCpf(v) { return partes(v, [3, 3, 3, 2], ["", ".", ".", "-"]); }
  function fCnpj(v) { return partes(v, [2, 3, 3, 4, 2], ["", ".", ".", "/", "-"]); }
  function cnpjLimpo(v) { var x = alfa(v).slice(0, 14); return x.slice(0, 12) + so(x.slice(12)); }
  function milhar(s) { return s.replace(/\B(?=(\d{3})+(?!\d))/g, "."); }

  var R = {
    cpf: { modo: "numeric", dica: "000.000.000-00", limpa: function (v) { return so(v).slice(0, 11); }, fmt: fCpf,
      erro: function (v) { return v.length < 11 ? "CPF tem 11 números; aqui tem " + v.length + "." : C.cpfValido(v) ? "" : "CPF inválido. Confira os números."; } },
    cnpj: { letra: true, modo: "text", dica: "00.000.000/0000-00", limpa: cnpjLimpo, fmt: fCnpj,
      erro: function (v) { return v.length < 14 ? "CNPJ tem 14 caracteres; aqui tem " + v.length + "." : C.cnpjValido(v) ? "" : "CNPJ inválido. Confira o que foi digitado."; } },
    documento: { letra: true, modo: "text", dica: "CPF ou CNPJ", limpa: cnpjLimpo, fmt: function (v) { return v.length <= 11 && /^\d*$/.test(v) ? fCpf(v) : fCnpj(v); },
      erro: function (v) { return v.length === 11 && /^\d+$/.test(v) ? R.cpf.erro(v) : v.length === 14 ? R.cnpj.erro(v) : "Digite um CPF (11 números) ou um CNPJ (14)."; } },
    cep: { modo: "numeric", dica: "00000-000", limpa: function (v) { return so(v).slice(0, 8); }, fmt: function (v) { return partes(v, [5, 3], ["", "-"]); },
      erro: function (v) { return v.length < 8 ? "CEP tem 8 números; aqui tem " + v.length + "." : ""; } },
    telefone: { modo: "tel", dica: "(81)98765-4321", limpa: tel, fmt: function (v) { return v.length < 3 ? (v ? "(" + v : "") : partes(v, v.length > 10 ? [2, 5, 4] : [2, 4, 4], ["(", ")", "-"]); },
      erro: function (v) {
        if (v.length < 10) return "Telefone com DDD tem 10 ou 11 números; aqui tem " + v.length + ".";
        if (DDD.indexOf(" " + v.slice(0, 2) + " ") < 0) return "O DDD " + v.slice(0, 2) + " não existe.";
        return v.length === 11 && v[2] !== "9" ? "Celular começa com 9 depois do DDD." : "";
      } },
    inteiro: { modo: "numeric", limpa: function (v, el) { return so(v).slice(0, +(el && el.getAttribute("data-tam")) || 20); }, fmt: function (v) { return v; } },
    email: { modo: "email", dica: "nome@empresa.com.br", livre: true, limpa: function (v) { return String(v).replace(/\s/g, "").toLowerCase(); }, fmt: function (v) { return v; },
      erro: function (v) { return /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/.test(v) ? "" : "E-mail inválido (ex.: nome@empresa.com.br)."; } },
    dinheiro: { banco: 2, antes: "R$ ", depois: "", dica: "R$ 0,00" },
    pct: { banco: 2, antes: "", depois: "%", dica: "0,00%", max: 100 },
    decimal: { banco: 3, antes: "", depois: "", dica: "" }
  };
  function casas(r, el) { return r === R.decimal && el && el.hasAttribute("data-casas") ? +el.getAttribute("data-casas") : r.banco; }
  function bLimpa(v) { var x = so(v); return x ? x.replace(/^0+(?=\d)/, "").slice(0, 13) : ""; }
  function bFmt(r, el, x) {
    if (!x) return "";
    var k = casas(r, el); while (x.length <= k) x = "0" + x;
    return r.antes + milhar(x.slice(0, x.length - k)) + (k ? "," + x.slice(-k) : "") + r.depois;
  }
  function bDe(r, el, n) { return n == null || n === "" || isNaN(n) ? "" : bFmt(r, el, String(Math.round(Math.abs(+n) * Math.pow(10, casas(r, el))))); }
  function limpo(r, el, v) { return r.banco ? bLimpa(v) : r.limpa(v, el); }
  C.formatar = function (nome, v) { var r = R[nome]; return r.banco ? bFmt(r, null, bLimpa(v)) : r.fmt(r.limpa(v)); };
  C.conferir = function (nome, v, el) {
    var r = R[nome], x = limpo(r, el, v), max;
    if (!x) return "";
    if (r.banco) { max = +(el && el.getAttribute("data-max")) || r.max; return max && +x / Math.pow(10, casas(r, el)) > max ? "No máximo " + bDe(r, el, max) + "." : ""; }
    return r.erro ? r.erro(x) : "";
  };
  function regra(el) { return el && el.tagName === "INPUT" && R[el.getAttribute("data-campo")] || null; }
  C.limpo = function (el) { return limpo(regra(el), el, el.value); };
  C.numero = function (el) { var r = regra(el), x = limpo(r, el, el.value); return x === "" ? null : +x / (r.banco ? Math.pow(10, casas(r, el)) : 1); };
  C.por = function (el, n) { var r = regra(el); preparar(el); el.value = r.banco ? bDe(r, el, n) : r.fmt(r.limpa(n == null ? "" : n, el)); mostrar(el, ""); };
  if (!g.document || !document.addEventListener) return;

  function preparar(el) {
    var r = regra(el);
    if (!r || el.__flxc) return;
    el.__flxc = true;
    var v = el.getAttribute("value");
    if (el.type !== "text") try { el.type = "text"; } catch (e) { /* segue */ }      /* type=number aceita "e", "+" e a roda do mouse */
    el.setAttribute("inputmode", r.banco ? "numeric" : r.modo); el.setAttribute("autocomplete", el.getAttribute("autocomplete") || "off");
    if (r.letra) { el.setAttribute("autocapitalize", "characters"); el.setAttribute("spellcheck", "false"); }
    if (r === R.email) { el.setAttribute("autocapitalize", "off"); el.setAttribute("spellcheck", "false"); }
    if (r.dica && !el.placeholder) el.placeholder = r.dica;
    if (!el.value && v) el.value = v;
    if (el.value) el.value = r.banco ? (/^-?\d+(\.\d+)?$/.test(el.value) ? bDe(r, el, el.value) : bFmt(r, el, bLimpa(el.value))) : r.fmt(r.limpa(el.value, el));   /* "1234.5" do servidor vira R$ 1.234,50 */
  }
  function mostrar(el, texto) {
    var cx = el.__flxcErro;
    if (cx && !texto) { cx.parentNode && cx.parentNode.removeChild(cx); el.__flxcErro = null; }
    if (!texto) { el.removeAttribute("aria-invalid"); return; }
    if (!cx || !cx.isConnected) {
      cx = document.createElement("small"); cx.className = "flxc-erro"; cx.setAttribute("role", "alert");
      cx.style.cssText = "display:block;margin-top:4px;color:var(--red,#e5484d);font-weight:600";
      el.parentNode.insertBefore(cx, el.nextSibling); el.__flxcErro = cx;
    }
    cx.textContent = texto; el.setAttribute("aria-invalid", "true");
  }
  function conferirCampo(el) { var t = C.conferir(el.getAttribute("data-campo"), el.value, el); mostrar(el, t); return t; }
  function noFim(el) { var p = el.value.length - (/%$/.test(el.value) ? 1 : 0); try { el.setSelectionRange(p, p); } catch (e) { /* segue */ } }
  function avisar(el) { el.dispatchEvent(new Event("input", { bubbles: true })); }
  function serve(r) { return r.letra ? /[0-9a-z]/i : /\d/; }

  document.addEventListener("keydown", function (ev) {
    var el = ev.target, r = regra(el); if (!r || r.livre || ev.ctrlKey || ev.metaKey || ev.altKey || ev.isComposing) return;
    var a = el.selectionStart, v = el.value;
    if (ev.key && ev.key.length === 1) { if (!serve(r).test(ev.key)) ev.preventDefault(); return; }
    if (r.banco || a !== el.selectionEnd) return;      /* o Backspace passa por cima do ponto, da barra e do traco */
    if (ev.key === "Backspace") { while (a > 0 && !serve(r).test(v.charAt(a - 1))) a--; if (a !== el.selectionStart) el.setSelectionRange(a, a); }
    if (ev.key === "Delete") { while (a < v.length && !serve(r).test(v.charAt(a))) a++; if (a !== el.selectionStart) el.setSelectionRange(a, a); }
  }, true);
  document.addEventListener("beforeinput", function (ev) {
    var el = ev.target, r = regra(el), t = ev.inputType || ""; if (!r || !r.banco || el.readOnly || el.disabled) return;
    if (t === "insertCompositionText" || /^history/.test(t)) return;
    var x = bLimpa(el.value), tudo = el.value && el.selectionStart === 0 && el.selectionEnd === el.value.length;
    if (/^insert/.test(t)) {
      var dado = ev.data; if (dado == null && ev.dataTransfer) dado = ev.dataTransfer.getData("text");
      if (t === "insertFromPaste" || t === "insertFromDrop") {      /* colar "38,50", "R$ 1.234,50" ou "38": vale o valor */
        var s = String(dado || "").replace(/[^\d,.]/g, ""), m = /[,.](\d{1,2})$/.exec(s);
        if (!so(s)) { ev.preventDefault(); return; }
        el.value = bDe(r, el, +(so(m ? s.slice(0, m.index) : s) + "." + (m ? m[1] : "0")));
      } else el.value = bFmt(r, el, bLimpa((tudo ? "" : x) + so(dado)));
    } else if (/^delete/.test(t)) el.value = bFmt(r, el, tudo ? "" : x.slice(0, -1).replace(/^0+$/, ""));
    else return;
    ev.preventDefault(); noFim(el); avisar(el);
  }, true);
  document.addEventListener("input", function (ev) {
    var el = ev.target, r = regra(el); if (!r) return;
    if (r.banco) { var b = bFmt(r, el, bLimpa(el.value)); if (b !== el.value) el.value = b; if (document.activeElement === el) noFim(el); }
    else {
      var fim = el.selectionStart === el.value.length, antes = r.livre ? 0 : el.value.slice(0, el.selectionStart || 0).replace(r.letra ? /[^0-9a-z]/gi : /\D/g, "").length, n = r.fmt(r.limpa(el.value, el));
      if (n !== el.value) {
        el.value = n;
        if (document.activeElement === el && !fim && !r.livre) { var p = 0, k = 0; while (p < n.length && k < antes) { if (serve(r).test(n.charAt(p))) k++; p++; } el.setSelectionRange(p, p); }
      }
    }
    if (el.__flxcErro) conferirCampo(el);
  }, true);
  document.addEventListener("focusin", function (ev) { if (regra(ev.target)) { preparar(ev.target); if (regra(ev.target).banco) setTimeout(function () { if (ev.target.selectionStart !== 0 || ev.target.selectionEnd !== ev.target.value.length) noFim(ev.target); }, 0); } }, true);
  document.addEventListener("click", function (ev) { var r = regra(ev.target); if (r && r.banco && ev.target.selectionStart === ev.target.selectionEnd) noFim(ev.target); }, true);
  document.addEventListener("focusout", function (ev) { if (regra(ev.target)) conferirCampo(ev.target); }, true);
  document.addEventListener("submit", function (ev) {
    var ruim = null;
    Array.prototype.forEach.call(ev.target.querySelectorAll("[data-campo]"), function (el) { if (regra(el) && conferirCampo(el) && !ruim) ruim = el; });
    if (ruim) { ev.preventDefault(); ev.stopImmediatePropagation(); ruim.focus(); }
  }, true);
  function ligar(raiz) { Array.prototype.forEach.call((raiz || document).querySelectorAll("[data-campo]"), preparar); }
  C.ligar = ligar; C.conferirCampo = conferirCampo;
  function iniciar() {
    ligar();
    if (g.MutationObserver) new MutationObserver(function (l) { l.forEach(function (m) { Array.prototype.forEach.call(m.addedNodes, function (n) { if (n.nodeType !== 1) return; if (n.hasAttribute("data-campo")) preparar(n); ligar(n); }); }); })
      .observe(document.documentElement, { childList: true, subtree: true });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", iniciar); else iniciar();
})(typeof window !== "undefined" ? window : globalThis);
