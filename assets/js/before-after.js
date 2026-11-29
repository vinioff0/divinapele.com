/* ==========================================================================
   BeforeAfterSlider — comparador antes/depois reutilizável (sem dependências)

   Uso:
     const s = new BeforeAfterSlider(elemento, {
       before: 'antes.jpg', after: 'depois.jpg',
       altBefore: '...', altAfter: '...', width: 536, height: 1000
     });
     s.destroy();

   Comportamento: ANTES é a base; DEPOIS fica sobreposto à esquerda da linha.
   Arrastar para a direita revela o DEPOIS; para a esquerda, o ANTES.
   Mouse, toque, clique em qualquer ponto e teclado (setas, Home, End).
   ========================================================================== */
(function () {
  'use strict';

  const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

  class BeforeAfterSlider {
    constructor(root, opts) {
      this.root = root;
      this.o = Object.assign({ start: 50, intro: true, labelBefore: 'Antes', labelAfter: 'Depois' }, opts);
      this.pos = this.target = this.o.start;
      this.dragging = false;
      this.raf = null;
      this.build();
      this.bind();
      this.render();
    }

    build() {
      const o = this.o;
      const el = document.createElement('div');
      el.className = 'ba is-hint';
      if (o.width && o.height) el.style.aspectRatio = o.width + ' / ' + o.height;
      el.innerHTML =
        '<img class="ba__img" src="' + o.before + '" alt="' + (o.altBefore || o.labelBefore) + '" width="' + (o.width || '') + '" height="' + (o.height || '') + '" loading="lazy" decoding="async" draggable="false">' +
        '<div class="ba__after"><img class="ba__img" src="' + o.after + '" alt="' + (o.altAfter || o.labelAfter) + '" width="' + (o.width || '') + '" height="' + (o.height || '') + '" loading="lazy" decoding="async" draggable="false"></div>' +
        '<span class="ba__tag ba__tag--after" aria-hidden="true">' + o.labelAfter + '</span>' +
        '<span class="ba__tag ba__tag--before" aria-hidden="true">' + o.labelBefore + '</span>' +
        '<div class="ba__line" aria-hidden="false">' +
          '<button class="ba__handle" type="button" role="slider" aria-label="Comparar antes e depois — use as setas" aria-valuemin="0" aria-valuemax="100" aria-valuenow="50" aria-valuetext="50% depois">' +
            '<svg viewBox="0 0 40 20" aria-hidden="true"><path class="ba__chev ba__chev--l" d="M13 4 7 10l6 6" fill="none" stroke="currentColor" stroke-width="1.4"/><path class="ba__chev ba__chev--r" d="M27 4l6 6-6 6" fill="none" stroke="currentColor" stroke-width="1.4"/></svg>' +
          '</button>' +
        '</div>';
      this.root.innerHTML = '';
      this.root.appendChild(el);
      this.el = el;
      this.after = el.querySelector('.ba__after');
      this.line = el.querySelector('.ba__line');
      this.handle = el.querySelector('.ba__handle');
    }

    bind() {
      const el = this.el;
      this.onDown = (e) => {
        if (e.button !== undefined && e.button !== 0) return;
        this.dragging = true;
        this.stopHint();
        el.classList.add('is-dragging');
        try { el.setPointerCapture(e.pointerId); } catch (_) {}
        this.setFromX(e.clientX, true);
      };
      this.onMove = (e) => { if (this.dragging) this.setFromX(e.clientX, true); };
      this.onUp = () => { this.dragging = false; el.classList.remove('is-dragging'); };
      this.onKey = (e) => {
        const step = e.shiftKey ? 10 : 4;
        const map = { ArrowLeft: -step, ArrowDown: -step, ArrowRight: step, ArrowUp: step };
        if (e.key in map) { e.preventDefault(); this.stopHint(); this.go(this.target + map[e.key]); }
        else if (e.key === 'Home') { e.preventDefault(); this.go(0); }
        else if (e.key === 'End') { e.preventDefault(); this.go(100); }
      };
      el.addEventListener('pointerdown', this.onDown);
      el.addEventListener('pointermove', this.onMove);
      el.addEventListener('pointerup', this.onUp);
      el.addEventListener('pointercancel', this.onUp);
      this.handle.addEventListener('keydown', this.onKey);

      // Transição inicial sutil ao entrar na tela
      if (this.o.intro && !reduced() && 'IntersectionObserver' in window) {
        this.io = new IntersectionObserver(([entry]) => {
          if (!entry.isIntersecting) return;
          this.io.disconnect();
          this.sweep([50, 30, 68, 50], 2600);
        }, { threshold: 0.55 });
        this.io.observe(el);
      }
    }

    setFromX(x, immediate) {
      const r = this.el.getBoundingClientRect();
      this.go(((x - r.left) / r.width) * 100, immediate);
    }

    go(v, fast) {
      this.target = clamp(v, 0, 100);
      this.fast = !!fast;
      this.cancelSweep();
      this.loop();
    }

    loop() {
      if (this.raf) return;
      const tick = () => {
        const k = reduced() ? 1 : (this.fast ? 0.45 : 0.18);
        this.pos += (this.target - this.pos) * k;
        if (Math.abs(this.target - this.pos) < 0.05) this.pos = this.target;
        this.render();
        this.raf = this.pos === this.target ? null : requestAnimationFrame(tick);
      };
      this.raf = requestAnimationFrame(tick);
    }

    sweep(points, duration) {
      const seg = duration / (points.length - 1);
      const t0 = performance.now();
      const step = (now) => {
        if (this.dragging) return;
        const t = now - t0;
        const i = Math.min(points.length - 2, Math.floor(t / seg));
        const local = clamp((t - i * seg) / seg, 0, 1);
        this.pos = this.target = points[i] + (points[i + 1] - points[i]) * easeInOut(local);
        this.render();
        if (t < duration) this.sweepRaf = requestAnimationFrame(step);
      };
      this.sweepRaf = requestAnimationFrame(step);
    }

    cancelSweep() { if (this.sweepRaf) cancelAnimationFrame(this.sweepRaf); this.sweepRaf = null; }

    stopHint() { this.el.classList.remove('is-hint'); }

    render() {
      const p = this.pos;
      this.after.style.clipPath = 'inset(0 ' + (100 - p) + '% 0 0)';
      this.line.style.left = p + '%';
      this.el.style.setProperty('--ba-pos', p);
      const v = Math.round(p);
      this.handle.setAttribute('aria-valuenow', v);
      this.handle.setAttribute('aria-valuetext', v + '% depois');
      this.el.classList.toggle('show-before', p < 88);
      this.el.classList.toggle('show-after', p > 12);
    }

    destroy() {
      this.cancelSweep();
      if (this.raf) cancelAnimationFrame(this.raf);
      if (this.io) this.io.disconnect();
      this.el.removeEventListener('pointerdown', this.onDown);
      this.el.removeEventListener('pointermove', this.onMove);
      this.el.removeEventListener('pointerup', this.onUp);
      this.el.removeEventListener('pointercancel', this.onUp);
      this.root.innerHTML = '';
    }
  }

  window.BeforeAfterSlider = BeforeAfterSlider;
})();
