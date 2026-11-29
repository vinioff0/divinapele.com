/* ==========================================================================
   DIVINA PELE — Estrutura e conteúdo
   Renderiza o conteúdo de content.js, liga WhatsApp, navegação e componentes.
   Não depende de bibliotecas: o site funciona mesmo se o CDN de animação falhar.
   ========================================================================== */
(function () {
  'use strict';

  const C = window.DP_CONTENT || {};
  const contato = C.contato || {};
  const msgs = C.mensagens || {};
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------------- WhatsApp ---------------- */
  const waNumber = String(contato.whatsapp || '').replace(/\D/g, '');

  function waHref(key, item) {
    if (!waNumber) return '#agendar';
    let text = msgs[key] || msgs.hero || '';
    text = text.replace('{item}', item || 'este tratamento');
    return 'https://wa.me/' + waNumber + '?text=' + encodeURIComponent(text);
  }

  function bindWhatsApp(root = document) {
    $$('[data-wa]', root).forEach((a) => {
      a.href = waHref(a.dataset.wa, a.dataset.item);
      if (waNumber) { a.target = '_blank'; a.rel = 'noopener'; }
    });
  }

  /* ---------------- O cuidado / Tratamentos ---------------- */
  const careFallback = [
    { nome: 'Escuta', resumo: 'Uma conversa sem pressa para entender o que incomoda você, o que deseja mudar e o que prefere preservar.', imagem: 'assets/img/cafe', w: 1086, h: 1448, alt: 'Carrinho de café dourado na recepção da Divina Pele.' },
    { nome: 'Avaliação', resumo: 'A Dra. Letícia avalia sua pele e suas características com atenção individual, no tempo que for preciso.', imagem: 'assets/img/sala-tratamento', w: 941, h: 1672, alt: 'Sala de procedimentos da Divina Pele, com maca e iluminação suave.' },
    { nome: 'Plano sob medida', resumo: 'Você entende o que é indicado para você, em que ordem e por quê — antes de decidir qualquer coisa.', imagem: 'assets/img/nook-certificados', w: 941, h: 1672, alt: 'Canto da clínica com certificados iluminados e poltrona off-white.' }
  ];

  function imgSet(base, full) {
    // Aceita "assets/img/nome" (gera srcset) ou um caminho completo de arquivo.
    if (/\.(jpe?g|png|webp|avif)$/i.test(base)) return { src: base, srcset: '' };
    return { src: base + '-760.jpg', srcset: base + '-760.jpg 760w, ' + base + '.jpg ' + (full || 1086) + 'w' };
  }

  function renderCare() {
    const list = $('[data-care-list]');
    const stage = $('[data-care-stage]');
    if (!list || !stage) return;
    const real = Array.isArray(C.tratamentos) && C.tratamentos.length > 0;
    const items = real ? C.tratamentos : careFallback;

    if (real) {
      $('[data-care-eyebrow]').textContent = 'Tratamentos';
      $('[data-care-title]').innerHTML = 'Tratamentos <em>sob medida.</em>';
      $('[data-care-intro]').textContent = 'Cada procedimento começa por uma avaliação individual com a Dra. Letícia Sebem.';
      $$('[data-nav-cuidado]').forEach((a) => (a.textContent = 'Tratamentos'));
    }

    list.innerHTML = items.map((t, i) => {
      const im = imgSet(t.imagem || 'assets/img/sala-tratamento', t.w);
      const num = String(i + 1).padStart(2, '0');
      const details = (t.detalhes || []).map((d) => '<li>' + esc(d) + '</li>').join('');
      const hasCase = real && (C.resultados || []).some((r) => r.procedimento && t.nome.toLowerCase().includes(r.procedimento.toLowerCase()));
      const cta = real
        ? '<div class="care__ctas"><a class="link link--arrow" href="#agendar" data-wa="tratamento" data-item="' + esc(t.item || t.nome) + '">Quero saber mais</a>' +
          (hasCase ? '<a class="link care__case" href="#resultados">Ver um caso real</a>' : '') + '</div>'
        : (i === items.length - 1 ? '<a class="link link--arrow" href="#agendar" data-wa="hero">Agendar minha avaliação</a>' : '');
      return '<li class="care__item" data-care-item="' + i + '">' +
        '<div class="care__thumb" data-reveal="mask" data-dir="' + (i % 2 ? 'left' : 'right') + '"><img src="' + im.src + '"' + (im.srcset ? ' srcset="' + im.srcset + '" sizes="90vw"' : '') + ' width="' + (t.w || 1086) + '" height="' + (t.h || 1448) + '" loading="lazy" decoding="async" alt="' + esc(t.alt || t.nome) + '"' + (t.posicao ? ' style="object-position:' + esc(t.posicao) + '"' : '') + '></div>' +
        '<span class="care__num">' + num + '</span>' +
        '<h3 class="care__name">' + esc(t.nome) + '</h3>' +
        (t.subtitulo ? '<p class="care__sub">' + esc(t.subtitulo) + '</p>' : '') +
        '<p class="care__desc">' + esc(t.resumo) + '</p>' +
        (details ? '<ul class="care__details">' + details + '</ul>' : '') +
        cta + '</li>';
    }).join('');

    stage.innerHTML = items.map((t, i) => {
      const im = imgSet(t.imagem || 'assets/img/sala-tratamento', t.w);
      return '<img src="' + im.src + '"' + (im.srcset ? ' srcset="' + im.srcset + '" sizes="46vw"' : '') + ' width="' + (t.w || 1086) + '" height="' + (t.h || 1448) + '" loading="lazy" decoding="async" alt=""' + (t.posicao ? ' style="object-position:' + esc(t.posicao) + '"' : '') + (i === 0 ? ' class="is-active"' : '') + '>';
    }).join('');

    $('[data-care-total]').textContent = String(items.length).padStart(2, '0');

    // Troca de imagem: hover/foco (desktop) — o scroll também chama setCare via motion.js
    let current = 0;
    window.DP_setCare = function (i) {
      if (i === current && list.children[i].classList.contains('is-active')) return;
      const imgs = $$('img', stage);
      imgs.forEach((im, k) => {
        im.classList.remove('is-leaving');
        if (k === current && k !== i) im.classList.add('is-leaving');
        im.classList.toggle('is-active', k === i);
      });
      $$('.care__item', list).forEach((li, k) => li.classList.toggle('is-active', k === i));
      $('[data-care-current]').textContent = String(i + 1).padStart(2, '0');
      current = i;
    };
    window.DP_setCare(0);
    $$('.care__item', list).forEach((li, i) => {
      li.addEventListener('mouseenter', () => window.DP_setCare(i));
      li.addEventListener('focusin', () => window.DP_setCare(i));
    });
  }

  /* ---------------- Resultados (antes/depois) ---------------- */
  function renderResults() {
    const data = Array.isArray(C.resultados) ? C.resultados.filter((r) => r.antes && r.depois) : [];
    const sec = $('[data-results]');
    if (!sec || !data.length) return;
    sec.hidden = false;
    $$('[data-nav-resultados]').forEach((a) => (a.hidden = false));
    const stage = $('[data-results-stage]');
    const info = $('[data-results-info]');
    const thumbs = $('[data-results-thumbs]');
    let slider = null;

    function show(i) {
      const r = data[i];
      if (slider) slider.destroy();
      if (window.BeforeAfterSlider) {
        slider = new window.BeforeAfterSlider(stage, {
          before: r.antes, after: r.depois, width: r.w, height: r.h,
          altBefore: r.altAntes || 'Antes — ' + r.procedimento, altAfter: r.altDepois || 'Depois — ' + r.procedimento
        });
      } else {
        // Sem o componente: galeria convencional com a foto original
        stage.innerHTML = '<img src="' + esc(r.original || r.depois) + '" alt="Antes e depois — ' + esc(r.procedimento) + '">';
      }
      const num = String(i + 1).padStart(2, '0');
      info.innerHTML =
        '<span class="results__num">Caso ' + num + (data.length > 1 ? ' de ' + String(data.length).padStart(2, '0') : '') + '</span>' +
        '<h3 class="results__proc">' + esc(r.procedimento) + '</h3>' +
        (r.profissional ? '<p class="results__pro">Realizado por ' + esc(r.profissional) + '</p>' : '') +
        (r.descricao ? '<p class="results__desc">' + esc(r.descricao) + '</p>' : '') +
        '<div class="results__actions">' +
          '<a class="btn btn--solid btn--magnetic" href="#agendar" data-wa="resultados" data-item="' + esc(r.item || r.procedimento) + '"><span>Agendar avaliação</span>' +
          '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="1.5"/></svg></a>' +
          (r.original ? '<button class="link link--arrow" type="button" data-results-original>Ver foto original</button>' : '') +
        '</div>';
      const btn = $('[data-results-original]', info);
      if (btn) btn.addEventListener('click', () => openZoom('<img src="' + esc(r.original) + '" alt="Registro original do caso de ' + esc(r.procedimento) + ': antes e depois lado a lado.">'));
      bindWhatsApp(info);
      $$('button', thumbs).forEach((b, k) => b.setAttribute('aria-selected', String(k === i)));
    }
    if (data.length > 1) {
      thumbs.hidden = false;
      thumbs.innerHTML = data.map((r, i) => '<button type="button" role="tab" aria-label="Caso ' + (i + 1) + ': ' + esc(r.procedimento) + '"><img src="' + esc(r.depois) + '" alt=""></button>').join('');
      $$('button', thumbs).forEach((b, i) => b.addEventListener('click', () => show(i)));
    }
    show(0);
  }

  /* ---------------- Depoimentos ---------------- */
  function renderVoices() {
    // Só entram depoimentos reais com autorização explícita para publicação
    const data = Array.isArray(C.depoimentos) ? C.depoimentos.filter((d) => d.texto && d.autorizado === true) : [];
    const sec = $('[data-voices]');
    if (!sec || !data.length) return;
    sec.hidden = false;
    const slider = $('[data-voices-slider]');
    slider.innerHTML = data.map((d, i) => {
      const meta = [d.tipo, d.procedimento].filter(Boolean).map(esc).join(' <span>·</span> ');
      return '<blockquote class="voices__slide' + (i === 0 ? ' is-active' : '') + '"' + (i === 0 ? '' : ' aria-hidden="true"') + '><p>“' + esc(d.texto) + '”</p>' +
        '<footer>' + (d.autor ? '<cite>' + esc(d.autor) + '</cite>' : '') + (meta ? (d.autor ? ' <span>·</span> ' : '') + meta : '') + '</footer></blockquote>';
    }).join('');
    const slides = $$('.voices__slide', slider);
    const count = $('[data-voices-count]');
    let i = 0, timer;
    const go = (n) => {
      i = (n + slides.length) % slides.length;
      slides.forEach((s, k) => { s.classList.toggle('is-active', k === i); s.setAttribute('aria-hidden', String(k !== i)); });
      count.textContent = String(i + 1).padStart(2, '0') + ' / ' + String(slides.length).padStart(2, '0');
    };
    const auto = () => { clearInterval(timer); if (!reduced && slides.length > 1) timer = setInterval(() => go(i + 1), 7000); };
    $('[data-voices-prev]').addEventListener('click', () => { go(i - 1); auto(); });
    $('[data-voices-next]').addEventListener('click', () => { go(i + 1); auto(); });
    sec.addEventListener('mouseenter', () => clearInterval(timer));
    sec.addEventListener('mouseleave', auto);
    sec.addEventListener('focusin', () => clearInterval(timer));
    if (slides.length < 2) $('.voices__nav', sec).hidden = true;
    go(0); auto();
  }

  /* ---------------- Cursos ---------------- */
  function renderCourses() {
    const data = Array.isArray(C.cursos) ? C.cursos.filter((c) => c.nome) : [];
    const ul = $('[data-courses-list]');
    if (!ul || !data.length) return;
    ul.hidden = false;
    ul.innerHTML = data.map((c) => {
      const meta = [c.publico, c.modalidade, c.duracao].filter(Boolean).join(' · ');
      const cta = c.link
        ? '<a class="link link--arrow" href="' + esc(c.link) + '" target="_blank" rel="noopener">Inscrições</a>'
        : '<a class="link link--arrow" href="#agendar" data-wa="curso" data-item="' + esc(c.nome) + '">Quero saber mais</a>';
      return '<li><strong>' + esc(c.nome) + '</strong>' +
        (meta ? '<span>' + esc(meta) + '</span>' : '') +
        (c.proximaTurma ? '<span class="courses__next">Próxima turma: ' + esc(c.proximaTurma) + '</span>' : '') +
        (c.descricao ? '<p>' + esc(c.descricao) + '</p>' : '') + cta + '</li>';
    }).join('');
  }

  /* ---------------- Localização ---------------- */
  function renderPlace() {
    const end = C.endereco || {};
    const sec = $('[data-place]');
    const lines = [end.linha, [end.cidade, end.cep].filter(Boolean).join(' · ')].filter(Boolean);
    if (!sec || !lines.length) return;  // sem endereço confirmado, a seção não aparece
    sec.hidden = false;
    $$('[data-nav-local]').forEach((a) => (a.hidden = false));
    $('[data-place-addr]').innerHTML = lines.map(esc).join('<br>');
    const ref = $('[data-place-ref]'), hours = $('[data-place-hours]');
    if (end.referencia) { ref.hidden = false; ref.textContent = end.referencia; }
    if (end.horario) { hours.hidden = false; hours.textContent = end.horario; }
    const route = $('[data-place-route]');
    const query = encodeURIComponent(['Divina Pele', end.linha, end.cidade].filter(Boolean).join(', '));
    route.href = end.mapa || ('https://www.google.com/maps/search/?api=1&query=' + query);
    const map = $('[data-place-map]');
    if (end.mapaEmbed && /^https:\/\/(www\.)?google\.[a-z.]+\/maps\/embed/.test(end.mapaEmbed)) {
      map.innerHTML = '<iframe src="' + esc(end.mapaEmbed) + '" title="Mapa: localização da Divina Pele" loading="lazy" referrerpolicy="no-referrer-when-downgrade" allowfullscreen></iframe>';
    } else {
      // Sem mapa incorporado: foto da recepção com acesso ao Google Maps
      map.innerHTML = '<a class="place__photo" href="' + esc(route.href) + '" target="_blank" rel="noopener" aria-label="Abrir a localização no Google Maps">' +
        '<img src="assets/img/recepcao-divina-pele-760.jpg" width="760" height="1013" loading="lazy" decoding="async" alt="">' +
        '<span>Abrir no Google Maps</span></a>';
    }
  }

  /* ---------------- Contato / footer ---------------- */
  function renderContact() {
    const ig = String(contato.instagram || '').replace(/^@/, '');
    const igLink = $('[data-foot-ig]');
    if (ig && igLink) { igLink.hidden = false; igLink.href = 'https://instagram.com/' + encodeURIComponent(ig); igLink.textContent = 'Instagram @' + ig; }
    const end = C.endereco || {};
    const addrText = [end.linha, end.cidade, end.cep].filter(Boolean).join(' — ');
    const addr = $('[data-foot-addr]');
    if (addrText && addr) {
      addr.hidden = false;
      addr.innerHTML = end.mapa ? '<a class="link" href="' + esc(end.mapa) + '" target="_blank" rel="noopener">' + esc(addrText) + '</a>' : esc(addrText);
    }
    const waLabel = $('[data-foot-wa]');
    if (waNumber && waLabel && contato.whatsappExibicao) waLabel.textContent = 'WhatsApp ' + contato.whatsappExibicao;
    const line = $('[data-contact-line]');
    if (line) line.textContent = [ig ? '@' + ig : '', contato.whatsappExibicao || '', end.cidade || ''].filter(Boolean).join(' · ');
    if (!waNumber) $$('[data-foot-wa]').forEach((a) => (a.textContent = 'Agendar avaliação'));
    // Instagram do convite final segue o content.js
    const finalIg = $('[data-final-ig]');
    if (finalIg) {
      if (ig) { finalIg.href = 'https://instagram.com/' + encodeURIComponent(ig); finalIg.querySelector('strong').textContent = '@' + ig; }
      else finalIg.hidden = true;
    }
    $$('[data-year]').forEach((s) => (s.textContent = new Date().getFullYear()));
  }

  /* ---------------- Ampliação ---------------- */
  const dialog = $('[data-zoom-dialog]');
  function openZoom(html) {
    if (!dialog || typeof dialog.showModal !== 'function') return;
    $('[data-zoom-body]', dialog).innerHTML = html;
    dialog.showModal();
  }
  function bindZoom() {
    if (!dialog) return;
    $('[data-zoom-close]', dialog).addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', (e) => { if (e.target === dialog || e.target.matches('[data-zoom-body]')) dialog.close(); });
    $$('.mosaic__img img').forEach((img) => {
      img.setAttribute('tabindex', '0');
      img.setAttribute('role', 'button');
      img.setAttribute('aria-label', 'Ampliar: ' + img.alt);
      const open = () => {
        const set = img.getAttribute('srcset') || '';
        const big = (set.split(',').pop() || '').trim().split(' ')[0] || img.src;
        openZoom('<img src="' + big + '" alt="' + esc(img.alt) + '">');
      };
      img.addEventListener('click', open);
      img.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } });
    });
  }

  /* ---------------- Header, menu e tons de fundo ---------------- */
  function bindNav() {
    const nav = $('[data-nav]');
    const burger = $('[data-burger]');
    const menu = $('[data-menu]');
    const float = $('[data-wa-float]');
    let lastY = window.scrollY, finalInView = false;

    const onScroll = () => {
      const y = window.scrollY;
      nav.classList.toggle('is-scrolled', y > 30);
      const goingDown = y > lastY + 4, goingUp = y < lastY - 4;
      if (!document.body.classList.contains('menu-open')) {
        if (goingDown && y > window.innerHeight * .9) nav.classList.add('is-hidden');
        else if (goingUp || y < 120) nav.classList.remove('is-hidden');
      }
      if (float) float.classList.toggle('is-visible', y > window.innerHeight * .75 && !finalInView);
      // Flor do header se desenha com o progresso da página
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = Math.min(1, Math.max(0, y / (max || 1)));
      document.documentElement.style.setProperty('--draw', (1 - (.18 + .82 * p)).toFixed(4));
      lastY = y;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    const final = $('#agendar');
    if (final && 'IntersectionObserver' in window) {
      new IntersectionObserver(([e]) => { finalInView = e.isIntersecting; onScroll(); }, { threshold: .25 }).observe(final);
    }

    const setMenu = (open) => {
      burger.setAttribute('aria-expanded', String(open));
      burger.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
      menu.classList.toggle('is-open', open);
      menu.setAttribute('aria-hidden', String(!open));
      document.body.classList.toggle('menu-open', open);
      nav.classList.remove('is-hidden');
      if (window.DP_lenis) open ? window.DP_lenis.stop() : window.DP_lenis.start();
      document.documentElement.style.overflow = open ? 'hidden' : '';
      if (open) setTimeout(() => { const a = $('a', menu); a && a.focus(); }, 400);
    };
    burger.addEventListener('click', () => setMenu(!menu.classList.contains('is-open')));
    $$('a', menu).forEach((a) => a.addEventListener('click', () => setMenu(false)));
    document.addEventListener('keydown', (e) => {
      if (!menu.classList.contains('is-open')) return;
      if (e.key === 'Escape') { setMenu(false); burger.focus(); return; }
      // Mantém o foco dentro do menu aberto (burger + links + botão)
      if (e.key === 'Tab') {
        const items = [burger].concat($$('a:not([hidden])', menu));
        const idx = items.indexOf(document.activeElement);
        const next = e.shiftKey ? (idx <= 0 ? items.length - 1 : idx - 1) : (idx === items.length - 1 ? 0 : idx + 1);
        e.preventDefault(); items[next].focus();
      }
    });

    // Link ativo no header conforme a seção visível
    const navLinks = $$('.nav__links a');
    if ('IntersectionObserver' in window) {
      const spy = new IntersectionObserver((entries) => {
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          navLinks.forEach((a) => {
            const on = a.getAttribute('href') === '#' + e.target.id;
            a.classList.toggle('is-current', on);
            on ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current');
          });
        });
      }, { rootMargin: '-45% 0px -50% 0px' });
      $$('main > section[id]').forEach((s) => spy.observe(s));
    }

    // Fundo muda gradualmente conforme a seção no centro da tela
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((entries) => {
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          const tone = e.target.dataset.tone || 'light';
          document.body.classList.toggle('tone-dark', tone === 'dark');
          document.body.classList.toggle('tone-champagne', tone === 'champagne');
        });
      }, { rootMargin: '-50% 0px -50% 0px' });
      $$('[data-tone]').forEach((s) => io.observe(s));
    }
  }

  /* ---------------- Init ---------------- */
  renderCare();
  renderResults();
  renderVoices();
  renderCourses();
  renderPlace();
  renderContact();
  // Numeração do menu mobile acompanha só os itens visíveis
  $$('.menu__links a:not([hidden]) small').forEach((s, i) => (s.textContent = String(i + 1).padStart(2, '0')));
  bindWhatsApp();
  bindZoom();
  bindNav();
})();
