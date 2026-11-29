/* ==========================================================================
   DIVINA PELE — Sistema de movimento
   GSAP + ScrollTrigger (+ Lenis no desktop). Tudo declarativo por atributos:
     data-reveal="up|side|mask"  (mask aceita data-dir="up|right|left")
     data-split="words|lines"    revelação de texto palavra a palavra / linha a linha
     data-stagger                filhos entram em sequência
     data-speed="0.2"            parallax (positivo desce mais devagar)
     data-zoom                   zoom progressivo da imagem interna durante a rolagem
   Movimento-assinatura "O Voil": cortina plissada que se abre na seção A clínica.
   ========================================================================== */
(function () {
  'use strict';

  const root = document.documentElement;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const gsap = window.gsap, ST = window.ScrollTrigger;

  // Sem biblioteca, com movimento reduzido, ou se a página já desistiu de esperar
  // pelas animações (CDN lento): fica tudo no estado final, sem animação.
  if (reduced || !gsap || !ST || !root.classList.contains('motion')) { root.classList.remove('motion'); return; }
  window.DP_motionStarted = true;

  gsap.registerPlugin(ST);
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
  const fine = window.matchMedia('(pointer: fine)').matches;
  const isMobile = () => window.innerWidth <= 860;

  /* ---------------- Smooth scroll (somente mouse/trackpad, opcional) ----------------
     A Lenis carrega de forma assíncrona: pode chegar antes ou depois deste script. */
  let lenis = null;
  function initLenis() {
    if (lenis || !window.Lenis || !fine) return;
    lenis = new window.Lenis({ lerp: 0.085, smoothWheel: true, wheelMultiplier: 0.95 });
    lenis.on('scroll', ST.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    window.DP_lenis = lenis;
  }
  window.DP_initLenis = initLenis;
  initLenis();

  // Âncoras internas com rolagem suave e foco acessível
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const id = a.getAttribute('href');
    if (id.length < 2) return;
    const target = document.querySelector(id);
    if (!target || target.hidden) return;
    e.preventDefault();
    if (lenis) lenis.scrollTo(target, { duration: 1.6, easing: (t) => 1 - Math.pow(1 - t, 4) });
    else target.scrollIntoView({ behavior: 'smooth' });
    history.replaceState(null, '', id);
    target.setAttribute('tabindex', '-1');
    setTimeout(() => target.focus({ preventScroll: true }), 900);
  });

  /* ---------------- clip-path inset() robusto ----------------
     O navegador abrevia inset(13% 25% 13% 25%) para inset(13% 25%), o que
     confunde a interpolação. Animamos 4 números e escrevemos a string. */
  function clip(el, from, to, vars = {}, prop = 'clip') {
    const o = { t: from[0], r: from[1], b: from[2], l: from[3] };
    const write = prop === 'clip'
      ? () => { el.style.clipPath = 'inset(' + o.t + '% ' + o.r + '% ' + o.b + '% ' + o.l + '%)'; }
      : () => { el.style.inset = o.t + '% ' + o.r + '% ' + o.b + '% ' + o.l + '%'; };
    write();
    const done = vars.onComplete;
    return gsap.to(o, Object.assign({}, vars, {
      t: to[0], r: to[1], b: to[2], l: to[3], onUpdate: write,
      onComplete: () => { if (vars.clear) el.style.clipPath = 'none'; if (done) done(); }
    }));
  }

  /* ---------------- Utilitário de divisão de texto ---------------- */
  function splitWords(el) {
    const words = [];
    const walk = (node) => {
      Array.from(node.childNodes).forEach((child) => {
        if (child.nodeType === 3) {
          const parts = child.textContent.split(/(\s+)/);
          const frag = document.createDocumentFragment();
          parts.forEach((p) => {
            if (!p) return;
            if (/^\s+$/.test(p)) { frag.appendChild(document.createTextNode(' ')); return; }
            const w = document.createElement('span'); w.className = 'split-word';
            const i = document.createElement('span'); i.textContent = p;
            w.appendChild(i); frag.appendChild(w); words.push(i);
          });
          node.replaceChild(frag, child);
        } else if (child.nodeType === 1) walk(child);
      });
    };
    el.setAttribute('aria-label', el.textContent.replace(/\s+/g, ' ').trim());
    walk(el);
    Array.from(el.children).forEach((c) => c.setAttribute('aria-hidden', 'true'));
    return words;
  }

  function lineIndexes(words) {
    let line = -1, lastTop = null;
    return words.map((w) => {
      const top = Math.round(w.parentElement.getBoundingClientRect().top);
      if (lastTop === null || Math.abs(top - lastTop) > 6) { line++; lastTop = top; }
      return line;
    });
  }

  /* ---------------- Entrada cinematográfica do hero ---------------- */
  function heroIntro() {
    const media = $('[data-hero-media]');
    const img = $('[data-hero-media] img');
    const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
    tl.to('.nav', { opacity: 1, duration: 1.4 }, 0.6)
      .add(clip(media, [0, 0, 100, 0], [0, 0, 0, 0], { duration: 1.9, ease: 'expo.inOut', clear: true }), 0)
      .fromTo(img, { scale: 1.38 }, { scale: 1.08, duration: 2.8 }, 0.1)
      .to('.hero__title > span > span', { y: 0, yPercent: 0, duration: 1.6, stagger: 0.13 }, 0.75)
      .to('[data-hero-in]', { opacity: 1, y: 0, duration: 1.3, stagger: 0.12 }, 1.15)
      .add(() => {
        // Zoom lento e contínuo (respiração da imagem)
        gsap.to(img, { scale: 1.0, duration: 16, ease: 'sine.inOut', yoyo: true, repeat: -1 });
      });

    // Parallax e saída do hero
    gsap.to('[data-hero-media] picture', { yPercent: 14, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
    gsap.to('.hero__content', { y: -90, opacity: 0.15, ease: 'none', scrollTrigger: { trigger: '.hero', start: '35% top', end: 'bottom top', scrub: true } });
    gsap.to('.hero__name--cross', { xPercent: 8, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  }

  /* ---------------- Revelações ---------------- */
  function reveals() {
    $$('[data-reveal="up"]').forEach((el) => {
      gsap.from(el, { y: 44, opacity: 0, duration: 1.3, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 88%', once: true } });
    });
    $$('[data-reveal="side"]').forEach((el) => {
      gsap.from(el, { x: -60, opacity: 0, duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 90%', once: true } });
    });
    const insets = { up: [100, 0, 0, 0], right: [0, 100, 0, 0], left: [0, 0, 0, 100] };
    $$('[data-reveal="mask"]').forEach((el) => {
      const img = el.querySelector('img');
      const hasZoom = !!el.querySelector('[data-zoom]') || el.hasAttribute('data-zoom');
      const from = insets[el.dataset.dir] || insets.up;
      el.style.clipPath = 'inset(' + from.join('% ') + '%)';
      const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: 'top 85%', once: true } });
      tl.add(clip(el, from, [0, 0, 0, 0], { duration: 1.7, ease: 'expo.inOut', clear: true }), 0);
      if (img && !hasZoom) tl.fromTo(img, { scale: 1.3 }, { scale: 1, duration: 2.2, ease: 'expo.out', clearProps: 'transform' }, 0.1);
    });
    // "rise": família diferente da máscara — a peça sobe e se assenta, a moldura dourada se forma atrás
    $$('[data-reveal="rise"]').forEach((el) => {
      const frameEl = el.parentElement.querySelector('.courses__frame');
      const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: 'top 85%', once: true } });
      tl.from(el, { yPercent: 18, scale: 0.86, opacity: 0, duration: 1.8, ease: 'expo.out' }, 0);
      if (frameEl) tl.from(frameEl, { scale: 0.7, opacity: 0, duration: 2, ease: 'expo.out' }, 0.35);
    });
    $$('[data-stagger]').forEach((el) => {
      gsap.from(el.children, { y: 34, opacity: 0, duration: 1.2, ease: 'expo.out', stagger: 0.14, scrollTrigger: { trigger: el, start: 'top 88%', once: true } });
    });
  }

  function texts() {
    $$('[data-split]').forEach((el) => {
      const mode = el.dataset.split;
      const words = splitWords(el);
      if (mode === 'lines') {
        const lines = lineIndexes(words);
        gsap.set(words, { yPercent: 115 });
        ST.create({
          trigger: el, start: 'top 86%', once: true,
          onEnter: () => gsap.to(words, { yPercent: 0, duration: 1.3, ease: 'expo.out', delay: (i) => lines[i] * 0.13 + (i % 6) * 0.012 })
        });
      } else {
        gsap.set(words, { yPercent: 100, opacity: 0 });
        ST.create({
          trigger: el, start: 'top 84%', once: true,
          onEnter: () => gsap.to(words, { yPercent: 0, opacity: 1, duration: 1.1, ease: 'expo.out', stagger: 0.055 })
        });
      }
    });
  }

  /* ---------------- Parallax & zoom progressivo ---------------- */
  function depth() {
    $$('[data-speed]').forEach((el) => {
      const s = parseFloat(el.dataset.speed) || 0;
      gsap.fromTo(el, { y: () => -s * window.innerHeight * (isMobile() ? 0.25 : 0.5) },
        { y: () => s * window.innerHeight * (isMobile() ? 0.25 : 0.5), ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true, invalidateOnRefresh: true } });
    });
    $$('[data-zoom]').forEach((el) => {
      const img = el.querySelector('img');
      if (!img) return;
      gsap.fromTo(img, { scale: 1.2 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true } });
    });
    const orn = $('.doc__ornament svg');
    if (orn) gsap.to(orn, { rotate: 72, ease: 'none', scrollTrigger: { trigger: '.doc', start: 'top bottom', end: 'bottom top', scrub: true } });
  }

  /* ---------------- O cuidado: imagem fixa, conteúdo rola ---------------- */
  function care() {
    const mm = gsap.matchMedia();
    mm.add('(min-width: 861px)', () => {
      const items = $$('[data-care-item]');
      const triggers = items.map((li, i) => ST.create({
        trigger: li, start: 'top 58%', end: 'bottom 58%',
        onToggle: (self) => { if (self.isActive && window.DP_setCare) window.DP_setCare(i); }
      }));
      return () => triggers.forEach((t) => t.kill());
    });
  }

  /* ---------------- PICO · O Voil + imagem expandindo ---------------- */
  function experience() {
    const pin = $('[data-exp-pin]');
    const voil = $('[data-voil]');
    if (!pin || !voil) return;
    const frame = $('[data-exp-frame]'), img = $('[data-exp-img]'), shade = $('[data-exp-shade]');
    const title = $('[data-exp-title]');
    const words = splitWords(title);

    const mm = gsap.matchMedia();
    mm.add({ desk: '(min-width: 861px)', mob: '(max-width: 860px)' }, (ctx) => {
      const n = ctx.conditions.desk ? 16 : 10;
      voil.innerHTML = '';
      const pleats = [];
      for (let i = 0; i < n; i++) { const p = document.createElement('span'); p.className = 'voil__pleat'; voil.appendChild(p); pleats.push(p); }
      const half = n / 2;
      const left = pleats.slice(0, half), right = pleats.slice(half);
      const start = ctx.conditions.desk ? [13, 25, 13, 25] : [17, 9, 17, 9];

      gsap.set(img, { scale: 1.32 });
      gsap.set(shade, { opacity: 0 });
      gsap.set(words, { yPercent: 110, opacity: 0 });
      gsap.set(['[data-exp-eyebrow]', '[data-exp-sub]'], { opacity: 0, y: 30 });

      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: { trigger: pin, start: 'top top', end: ctx.conditions.desk ? '+=270%' : '+=190%', scrub: 1, pin: true, anticipatePin: 1, invalidateOnRefresh: true }
      });
      gsap.set(left, { transformOrigin: '0% 50%' });
      gsap.set(right, { transformOrigin: '100% 50%' });
      gsap.set(voil, { opacity: 1 });

      tl.to('[data-exp-hint]', { opacity: 0, y: -20, duration: 1 }, 0)
        // a cortina é puxada do centro para as laterais: as pregas se juntam em feixes
        .to(left, { xPercent: (i) => -78 * i, scaleX: 0.3, duration: 3, ease: 'power2.inOut', stagger: { each: 0.07, from: 'end' } }, 0.2)
        .to(right, { xPercent: (i) => 78 * (half - 1 - i), scaleX: 0.3, duration: 3, ease: 'power2.inOut', stagger: { each: 0.07, from: 'start' } }, 0.2)
        // a moldura cresce até ocupar a tela, levando os feixes de voil até as bordas
        .add(clip(frame, start, [0, 0, 0, 0], { duration: 4.2, ease: 'power2.inOut' }), 0.6)
        .add(clip(voil, start, [0, 0, 0, 0], { duration: 4.2, ease: 'power2.inOut' }, 'inset'), 0.6)
        .to(voil, { opacity: 0, duration: 1.3 }, 4.1)
        .to(img, { scale: 1, duration: 5, ease: 'power1.out' }, 0.6)
        .to(shade, { opacity: 1, duration: 1.8 }, 3.6)
        .to('[data-exp-eyebrow]', { opacity: 1, y: 0, duration: 1.2 }, 4.3)
        .to(words, { yPercent: 0, opacity: 1, duration: 1.4, stagger: 0.18, ease: 'power3.out' }, 4.5)
        .to('[data-exp-sub]', { opacity: 1, y: 0, duration: 1.2 }, 5.4)
        .to({}, { duration: 1.6 });

      return () => { voil.innerHTML = ''; frame.style.clipPath = ''; voil.style.inset = ''; };
    });
  }

  /* ---------------- Convite final: máscara que revela ---------------- */
  function finale() {
    const media = $('[data-final-media]');
    if (!media) return;
    const img = media.querySelector('img');
    clip(media, [10, 7, 10, 7], [0, 0, 0, 0], { ease: 'none', scrollTrigger: { trigger: '.final', start: 'top bottom', end: 'top 15%', scrub: true } });
    gsap.fromTo(img, { scale: 1.25 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '.final', start: 'top bottom', end: 'bottom bottom', scrub: true } });
  }

  /* ---------------- Microinterações: botões magnéticos ---------------- */
  function magnetic() {
    if (!fine) return;
    $$('.btn--magnetic').forEach((btn) => {
      const xTo = gsap.quickTo(btn, 'x', { duration: 0.6, ease: 'power3.out' });
      const yTo = gsap.quickTo(btn, 'y', { duration: 0.6, ease: 'power3.out' });
      btn.addEventListener('mousemove', (e) => {
        const r = btn.getBoundingClientRect();
        xTo((e.clientX - r.left - r.width / 2) * 0.22);
        yTo((e.clientY - r.top - r.height / 2) * 0.32);
      });
      btn.addEventListener('mouseleave', () => { xTo(0); yTo(0); });
    });
  }

  /* ---------------- Início ---------------- */
  let started = false;
  function start() {
    if (started) return; started = true;
    heroIntro();
    reveals();
    texts();
    depth();
    care();
    experience();
    finale();
    magnetic();
    window.addEventListener('load', () => ST.refresh());
  }
  // Espera as fontes (para medir linhas corretamente), com limite de tempo
  if (document.fonts && document.fonts.ready) {
    Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 1200))]).then(start);
  } else start();
})();
