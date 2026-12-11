(function () {
  "use strict";
  var C = window.DIVEHAIR || {};
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var brl = function (v) { return "R$ " + Number(v).toFixed(2).replace(".", ",").replace(/\B(?=(\d{3})+(?!\d))/g, "."); };

  /* ---------- preços a partir da ficha ---------- */
  var maxOff = 0;
  Object.keys(C.kits || {}).forEach(function (id) {
    var k = C.kits[id];
    var pct = k.de ? Math.floor((1 - k.agora / k.de) * 100) : 0;
    if (pct > maxOff) maxOff = pct;
    var map = {
      agora: brl(k.agora), de: k.de ? "De " + brl(k.de) : "", pct: pct ? "-" + pct + "%" : "",
      parcela: k.parcela, porFrasco: k.porFrasco, porDia: k.porDia, economia: k.economia || ""
    };
    Object.keys(map).forEach(function (f) {
      $$('[data-k="' + id + "." + f + '"]').forEach(function (el) { el.textContent = map[f]; });
    });
    $$('[data-kit="' + id + '"]').forEach(function (a) { a.href = k.link; });
  });
  if (maxOff) $$("[data-maxoff]").forEach(function (el) { el.textContent = maxOff + "%"; });
  $$("[data-estoque]").forEach(function (el) { el.textContent = C.estoque + " kits"; });

  /* ---------- links de compra: repassa parâmetros da visita ---------- */
  var q = new URLSearchParams(location.search);
  function decorar(href) {
    try {
      var u = new URL(href, location.href);
      q.forEach(function (v, n) { if (!(n === "clickid" && u.searchParams.get("clickid"))) u.searchParams.set(n, v); });
      if (!u.searchParams.get("clickid") && q.get("rtkcid")) u.searchParams.set("clickid", q.get("rtkcid"));
      return u.href;
    } catch (e) { return href; }
  }
  $$("a[data-kit]").forEach(function (a) { a.href = decorar(a.href); });

  /* postback InitiateCheckout (padrão Divessence), um por clique, sem prender a navegação */
  var rtk = q.get("rtkcid");
  $$(".smartplayer-click-event").forEach(function (a) {
    a.addEventListener("click", function (ev) {
      if (!rtk || !C.redtrack) return;
      ev.preventDefault();
      var dest = a.href, foi = false;
      var go = function () { if (!foi) { foi = true; location.href = dest; } };
      try {
        fetch(C.redtrack.dominio + "/postback?clickid=" + encodeURIComponent(rtk) + "&type=InitiateCheckout",
          { method: "GET", keepalive: true }).catch(function () {}).finally(go);
      } catch (e) { go(); }
      setTimeout(go, 2000);
    });
  });

  /* ---------- contador: termina à meia-noite de Brasília ---------- */
  function restante() {
    var p = new Intl.DateTimeFormat("en-GB", { timeZone: "America/Sao_Paulo", hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23" })
      .formatToParts(new Date()).reduce(function (o, x) { o[x.type] = +x.value; return o; }, {});
    return 86400 - (p.hour * 3600 + p.minute * 60 + p.second);
  }
  var pad = function (n) { return (n < 10 ? "0" : "") + n; };
  function tick() {
    var d = restante(), v = { hh: pad(Math.floor(d / 3600)), mm: pad(Math.floor(d % 3600 / 60)), ss: pad(d % 60) };
    Object.keys(v).forEach(function (k) { $$('[data-bf="' + k + '"]').forEach(function (el) { el.textContent = v[k]; }); });
  }
  tick(); setInterval(tick, 1000);

  /* ---------- rolagem suave até a oferta ---------- */
  $$('a[href="#comprar"]').forEach(function (a) {
    a.addEventListener("click", function (e) { var el = $("#comprar"); if (el) { e.preventDefault(); el.scrollIntoView({ behavior: "smooth", block: "start" }); } });
  });

  /* ---------- galeria ---------- */
  var main = $("#lfMain"), thumbs = $$("#lfThumbs img");
  function show(i) {
    i = (i + thumbs.length) % thumbs.length;
    thumbs.forEach(function (t, k) { t.classList.toggle("on", k === i); });
    main.src = thumbs[i].src; main.alt = thumbs[i].alt;
    thumbs[i].scrollIntoView({ block: "nearest", inline: "nearest", behavior: "smooth" });
  }
  var cur = function () { return thumbs.findIndex(function (t) { return t.classList.contains("on"); }); };
  thumbs.forEach(function (t, k) { t.addEventListener("click", function () { show(k); }); });
  $$("[data-gal]").forEach(function (b) { b.addEventListener("click", function () { show(cur() + Number(b.dataset.gal)); }); });
  var x0 = null;
  if (main) {
    main.addEventListener("touchstart", function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    main.addEventListener("touchend", function (e) { if (x0 === null) return; var dx = e.changedTouches[0].clientX - x0; x0 = null; if (Math.abs(dx) > 40) show(cur() + (dx < 0 ? 1 : -1)); }, { passive: true });
  }

  /* ---------- acordeões ---------- */
  $$(".lf-pd .pd-head").forEach(function (b) { b.addEventListener("click", function () { b.closest(".lf-pd").classList.toggle("open"); }); });
  $$(".lf-faq .q > button").forEach(function (b) { b.addEventListener("click", function () { b.closest(".q").classList.toggle("open"); }); });

  /* ---------- carrosséis com setas ---------- */
  function passo(track, card, dir) {
    var c = $(card, track); if (!c) return;
    var g = parseFloat(getComputedStyle(track).gap) || 16, s = c.getBoundingClientRect().width + g, m = track.scrollWidth - track.clientWidth;
    var alvo = dir > 0 ? (track.scrollLeft >= m - 4 ? 0 : Math.min(track.scrollLeft + s, m)) : (track.scrollLeft <= 4 ? m : Math.max(track.scrollLeft - s, 0));
    track.scrollTo({ left: alvo, behavior: "smooth" });
  }
  $$("[data-car]").forEach(function (b) {
    b.addEventListener("click", function () {
      var t = document.getElementById(b.dataset.car);
      passo(t, b.dataset.card, Number(b.dataset.dir));
    });
  });
  var rt = $("#lfReasonsTrack"), rd = $("#lfReasonsDots");
  if (rt && rd) {
    rt.addEventListener("scroll", function () {
      var c = $(".lf-rcard", rt); if (!c) return;
      var g = parseFloat(getComputedStyle(rt).gap) || 24, i = Math.round(rt.scrollLeft / (c.getBoundingClientRect().width + g));
      [].forEach.call(rd.children, function (x, k) { x.classList.toggle("active", k === i); });
    }, { passive: true });
    [].forEach.call(rd.children, function (d, i) {
      d.addEventListener("click", function () { var c = $(".lf-rcard", rt), g = parseFloat(getComputedStyle(rt).gap) || 24; rt.scrollTo({ left: (c.getBoundingClientRect().width + g) * i, behavior: "smooth" }); });
    });
  }

  /* ---------- teste da queda ---------- */
  var niveis = [
    { t: "—", c: "#EEF4FA", m: "Marque os sinais ao lado." },
    { t: "Normal", c: "#F2C230", m: "Seu cabelo está dando os primeiros avisos. É o melhor momento pra agir." },
    { t: "Atenção", c: "#F08A2E", m: "Seus folículos já estão enfraquecendo. Quanto antes tratar, mais fios você salva." },
    { t: "Alto", c: "#FF6A4D", m: "Sua raiz está pedindo socorro. A queda tende a acelerar se nada for feito." },
    { t: "Muito alto", c: "#FF4D3D", m: "Seu cabelo está em alerta máximo. Você precisa tratar a raiz agora." }
  ];
  var cbs = $$(".qz-cb");
  function quiz() {
    var n = cbs.filter(function (c) { return c.checked; }).length;
    var lv = n === 0 ? 0 : Math.min(4, Math.ceil(n / 2));
    var L = niveis[lv], el = $("#dhLv"), msg = $("#dhMsg"), cnt = $("#dhCount");
    if (el) { el.textContent = L.t; el.style.color = L.c; }
    if (msg) msg.textContent = L.m;
    if (cnt) cnt.textContent = n === 0 ? "" : n + (n === 1 ? " sinal marcado" : " sinais marcados");
    var r = $(".qz-result"); if (r) r.setAttribute("data-n", n);
  }
  cbs.forEach(function (c) { c.addEventListener("change", quiz); }); quiz();

  /* ---------- linha do tempo, barra fixa ---------- */
  var j = $("#lfJourney");
  if (j && "IntersectionObserver" in window) {
    j.classList.add("js-reveal");
    var jo = new IntersectionObserver(function (es) { es.forEach(function (e) { e.target.classList.toggle("in", e.isIntersecting); }); }, { threshold: .25, rootMargin: "0px 0px -8% 0px" });
    $$(".lf-jstep", j).forEach(function (s) { jo.observe(s); });
  }
  var st = $("#lfSticky"), cta = $("#lfCta"), kits = $("#comprar");
  if (st && cta) {
    var agendado = false;
    var upd = function () {
      agendado = false;
      var passou = cta.getBoundingClientRect().bottom < 0;
      var k = kits ? kits.getBoundingClientRect() : null;
      var naOferta = k ? (k.top < innerHeight * .85 && k.bottom > 0) : false;
      st.classList.toggle("show", passou && !naOferta);
    };
    var pedir = function () { if (!agendado) { agendado = true; requestAnimationFrame(upd); } };
    addEventListener("scroll", pedir, { passive: true }); addEventListener("resize", pedir, { passive: true }); upd();
  }

  /* ---------- menu ---------- */
  var mb = $("#dhMenuBtn"), md = $("#dhMenu");
  if (mb && md) {
    mb.addEventListener("click", function () { var o = md.hasAttribute("hidden"); if (o) md.removeAttribute("hidden"); else md.setAttribute("hidden", ""); mb.setAttribute("aria-expanded", String(o)); });
    $$("a", md).forEach(function (a) { a.addEventListener("click", function () { md.setAttribute("hidden", ""); mb.setAttribute("aria-expanded", "false"); }); });
  }
})();
