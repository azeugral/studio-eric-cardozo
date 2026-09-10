/* =============================================================================
   Eric Cardozo - interacoes da landing
   Regra do projeto: nenhum listener de scroll. Tudo via IntersectionObserver.
   Toda animacao respeita prefers-reduced-motion.
   ============================================================================= */
(() => {
  "use strict";

  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  const soft = () => !reduce.matches;
  const $  = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];

  /* ---------------------------------------------------------------- nav ---- */
  const nav = $("#nav");
  const navToggle = $("#navToggle");
  const navLinks = $("#navLinks");

  // sentinela de 1px no topo: troca o estado do nav sem ouvir o scroll
  const sentinel = document.createElement("div");
  sentinel.setAttribute("aria-hidden", "true");
  sentinel.style.cssText = "position:absolute;top:0;left:0;width:1px;height:1px";
  document.body.prepend(sentinel);
  new IntersectionObserver(
    ([e]) => nav.dataset.stuck = String(!e.isIntersecting),
    { rootMargin: "-72px 0px 0px 0px" }
  ).observe(sentinel);

  const closeMenu = () => {
    nav.dataset.open = "false";
    navToggle.setAttribute("aria-expanded", "false");
    navToggle.setAttribute("aria-label", "Abrir menu");
  };

  navToggle.addEventListener("click", () => {
    const open = nav.dataset.open !== "true";
    nav.dataset.open = String(open);
    navToggle.setAttribute("aria-expanded", String(open));
    navToggle.setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu");
  });
  navLinks.addEventListener("click", (e) => { if (e.target.closest("a")) closeMenu(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeMenu(); });

  /* ------------------------------------------------- revelacao ao rolar ---- */
  // Comunica hierarquia: o conteudo entra na ordem em que deve ser lido.
  const revealIO = new IntersectionObserver((entries, obs) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.dataset.revealed = "true";
      obs.unobserve(entry.target);
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -8% 0px" });

  const watchReveal = (el) => (soft() ? revealIO.observe(el) : (el.dataset.revealed = "true"));
  $$("[data-reveal]").forEach(watchReveal);
  $$(".step").forEach(watchReveal);

  // O hero esta sempre no viewport inicial, entao entra sem depender do observer.
  // Sem isso, abrir o site numa aba em segundo plano deixaria a dobra em branco
  // ate o visitante voltar para ela.
  requestAnimationFrame(() => {
    $$(".hero [data-reveal]").forEach((el) => {
      revealIO.unobserve(el);
      el.dataset.revealed = "true";
    });
  });

  /* ---------------------------------------------- portfolio (carrossel) ---- */
  const carousel = $("#carousel");
  const track = $("#track");
  const status = $("#gridStatus");
  const filters = $$(".filter");
  const prevBtn = $("#prevBtn");
  const nextBtn = $("#nextBtn");
  const progress = $("#progressBar");
  const LABEL = { all: "Todos", neo: "Neo-oriental", black: "Blackwork", sketch: "Sketch", fine: "Fineline" };
  let current = "all";

  const slides = () => $$(".slide", track);
  const shown = () => slides().filter((s) => !s.hidden);

  const stepSize = () => {
    const first = shown()[0];
    if (!first) return 320;
    const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
    return first.getBoundingClientRect().width + gap;
  };

  // Barra de progresso e setas: estado do carrossel, nao decoracao.
  // O listener e do proprio trilho (passivo), nunca do scroll da janela.
  let ticking = false;
  const syncCarousel = () => {
    const max = carousel.scrollWidth - carousel.clientWidth;
    const ratio = max > 0 ? carousel.clientWidth / carousel.scrollWidth : 1;
    const pos = max > 0 ? carousel.scrollLeft / max : 0;
    progress.style.setProperty("--p", ratio.toFixed(4));
    progress.style.setProperty("--x", `${(pos * (1 / ratio - 1) * 100).toFixed(2)}%`);
    if (prevBtn) prevBtn.disabled = carousel.scrollLeft <= 2;
    if (nextBtn) nextBtn.disabled = carousel.scrollLeft >= max - 2;
    ticking = false;
  };
  const queueSync = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(syncCarousel);
  };
  carousel.addEventListener("scroll", queueSync, { passive: true });

  const slideBy = (dir) => carousel.scrollBy({
    left: dir * stepSize() * 2,
    behavior: soft() ? "smooth" : "auto",
  });
  if (prevBtn) prevBtn.addEventListener("click", () => slideBy(-1));
  if (nextBtn) nextBtn.addEventListener("click", () => slideBy(1));

  carousel.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") { e.preventDefault(); slideBy(1); }
    if (e.key === "ArrowLeft")  { e.preventDefault(); slideBy(-1); }
  });

  // Arrasto com o ponteiro, para o carrossel responder tambem no desktop.
  // Sem setPointerCapture: a captura redirecionaria o clique seguinte para o
  // proprio carrossel e o visualizador nunca abriria.
  let startX = 0, startScroll = 0, moved = 0, justDragged = false;

  const onMove = (e) => {
    const dx = e.clientX - startX;
    moved = Math.abs(dx);
    if (moved > 4) carousel.dataset.dragging = "true";
    carousel.scrollLeft = startScroll - dx;
  };
  const onUp = () => {
    justDragged = moved > 4;
    moved = 0;
    delete carousel.dataset.dragging;
    window.removeEventListener("pointermove", onMove);
  };

  carousel.addEventListener("pointerdown", (e) => {
    if (e.pointerType === "touch" || e.button !== 0) return; // o toque ja rola sozinho
    moved = 0;
    startX = e.clientX;
    startScroll = carousel.scrollLeft;
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp, { once: true });
  });

  const applyFilter = (cat) => {
    current = cat;
    slides().forEach((s) => { s.hidden = cat !== "all" && s.dataset.cat !== cat; });
    filters.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.filter === cat)));

    const n = shown().length;
    status.textContent = `${n} ${n === 1 ? "peça" : "peças"} em ${LABEL[cat]}.`;

    carousel.scrollTo({ left: 0, behavior: soft() ? "smooth" : "auto" });

    // entrada escalonada das pecas que passaram no filtro
    if (soft()) {
      shown().slice(0, 8).forEach((s, i) => {
        s.animate(
          [{ opacity: 0, transform: "translateX(24px)" }, { opacity: 1, transform: "none" }],
          { duration: 500, delay: i * 45, easing: "cubic-bezier(.16,1,.3,1)", fill: "backwards" }
        );
      });
    }
    requestAnimationFrame(syncCarousel);
  };

  filters.forEach((b) => b.addEventListener("click", () => applyFilter(b.dataset.filter)));

  // atalho vindo da secao de estilos
  $$("[data-goto]").forEach((a) => {
    a.addEventListener("click", () => applyFilter(a.dataset.goto));
  });

  let resizeTimer;
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(syncCarousel, 180);
  });
  syncCarousel();
  // as imagens mudam a largura do trilho conforme carregam
  window.addEventListener("load", syncCarousel);

  /* ------------------------------------------------- estilos (sticky) ---- */
  // A imagem troca junto com o bloco lido: o texto e a peca sempre batem.
  const styleBlocks = $$(".style");
  const stageImgs = $$("#styleStage img");

  if (styleBlocks.length && stageImgs.length) {
    const setStyle = (key) => {
      styleBlocks.forEach((b) => b.dataset.active = String(b.dataset.style === key));
      stageImgs.forEach((i) => i.dataset.active = String(i.dataset.style === key));
    };

    const styleIO = new IntersectionObserver((entries) => {
      const hit = entries.filter((e) => e.isIntersecting)
                         .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (hit) setStyle(hit.target.dataset.style);
    }, { threshold: 0.55, rootMargin: "-15% 0px -25% 0px" });

    styleBlocks.forEach((b) => {
      styleIO.observe(b);
      b.addEventListener("pointerenter", () => setStyle(b.dataset.style));
    });
  }

  /* -------------------------------------------------------------- faq ---- */
  const setPanel = (btn, open) => {
    const panel = btn.nextElementSibling;
    btn.setAttribute("aria-expanded", String(open));

    if (!soft()) { panel.style.height = open ? "auto" : "0px"; return; }

    const from = panel.getBoundingClientRect().height;
    panel.style.height = "auto";
    const to = open ? panel.getBoundingClientRect().height : 0;
    panel.style.height = `${from}px`;
    panel.getBoundingClientRect(); // forca o reflow antes de animar

    panel.getAnimations().forEach((a) => a.cancel());
    const anim = panel.animate(
      [{ height: `${from}px` }, { height: `${to}px` }],
      { duration: 420, easing: "cubic-bezier(.16,1,.3,1)" }
    );
    anim.onfinish = () => { panel.style.height = open ? "auto" : "0px"; };
  };

  $$(".faq__q").forEach((q) => {
    q.addEventListener("click", () => {
      const open = q.getAttribute("aria-expanded") !== "true";
      $$(".faq__q").forEach((o) => { if (o !== q && o.getAttribute("aria-expanded") === "true") setPanel(o, false); });
      setPanel(q, open);
    });
  });

  /* --------------------------------------------------------- lightbox ---- */
  const lb     = $("#lightbox");
  const lbImg  = $("#lbImg");
  const lbCap  = $("#lbCap");
  let lbList   = [];
  let lbIndex  = 0;
  let lastFocus = null;

  const render = () => {
    const tile = lbList[lbIndex];
    if (!tile) return;
    lbImg.src = tile.dataset.full;
    lbImg.alt = tile.dataset.title;
    lbCap.textContent = `${tile.dataset.title}. ${LABEL[tile.dataset.cat]}.`;
  };

  const openLb = (tile) => {
    lbList = shown();
    lbIndex = Math.max(0, lbList.indexOf(tile));
    lastFocus = document.activeElement;
    lb.hidden = false;
    requestAnimationFrame(() => lb.dataset.open = "true");
    document.body.style.overflow = "hidden";
    render();
    $("#lbClose").focus();
  };

  const closeLb = () => {
    lb.dataset.open = "false";
    document.body.style.overflow = "";
    setTimeout(() => { lb.hidden = true; lbImg.src = ""; }, 400);
    if (lastFocus) lastFocus.focus();
  };

  const step = (dir) => {
    lbIndex = (lbIndex + dir + lbList.length) % lbList.length;
    render();
  };

  carousel.addEventListener("click", (e) => {
    if (justDragged) { justDragged = false; return; } // foi arrasto, nao clique
    const slide = e.target.closest(".slide");
    if (slide) openLb(slide);
  });

  $("#lbClose").addEventListener("click", closeLb);
  $("#lbPrev").addEventListener("click", () => step(-1));
  $("#lbNext").addEventListener("click", () => step(1));
  lb.addEventListener("click", (e) => { if (e.target === lb) closeLb(); });

  document.addEventListener("keydown", (e) => {
    if (lb.dataset.open !== "true") return;
    if (e.key === "Escape") closeLb();
    if (e.key === "ArrowLeft") step(-1);
    if (e.key === "ArrowRight") step(1);
    if (e.key === "Tab") {
      // mantem o foco dentro do dialogo
      const f = $$("button", lb);
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  /* ------------------------------------------------- botao magnetico ---- */
  // Feedback fisico no CTA principal. Fora do fluxo de layout: so transform.
  if (soft() && window.matchMedia("(pointer:fine)").matches) {
    $$("[data-magnetic]").forEach((el) => {
      const strength = 0.28;
      el.addEventListener("pointermove", (e) => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left - r.width / 2) * strength;
        const y = (e.clientY - r.top - r.height / 2) * strength;
        el.style.transform = `translate(${x}px, ${y}px)`;
      });
      el.addEventListener("pointerleave", () => { el.style.transform = ""; });
    });
  }

  /* --------------------------------------------- video: economia movel ---- */
  const strip = $(".hero__media video");
  if (strip) {
    if (reduce.matches) {
      strip.removeAttribute("autoplay");
      strip.pause();
    } else {
      // so roda enquanto estiver na tela
      new IntersectionObserver(([e]) => {
        if (e.isIntersecting) strip.play().catch(() => {});
        else strip.pause();
      }, { threshold: 0.1 }).observe(strip);
    }
  }
})();
