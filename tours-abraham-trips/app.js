{
  const html = document.documentElement;
  const WA = '529843109566';
  const WA_MSG = {es: 'Hola, vi su página web y quiero información', en: "Hello, I saw your website and I'd like information"};

  /* ---------- Idioma ---------- */
  const ATTRS = ['placeholder', 'aria-label', 'alt', 'content', 'title'];
  const tEls = Array.from(document.querySelectorAll('[data-en]'));
  tEls.forEach(e => { e.dataset.es = e.innerHTML; });
  const aEls = [];
  ATTRS.forEach(a => {
    document.querySelectorAll('[data-en-' + a + ']').forEach(e => {
      e.setAttribute('data-es-' + a, e.getAttribute(a) || '');
      aEls.push([e, a]);
    });
  });
  const titleEs = document.title;
  let lang = 'es';
  function setLang(l) {
    lang = l === 'en' ? 'en' : 'es';
    html.lang = lang;
    tEls.forEach(e => { e.innerHTML = lang === 'en' ? e.dataset.en : e.dataset.es; });
    aEls.forEach(([e, a]) => { e.setAttribute(a, e.getAttribute('data-' + lang + '-' + a)); });
    document.title = lang === 'en' && html.dataset.titleEn ? html.dataset.titleEn : titleEs;
    document.querySelectorAll('.lang button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lang === lang)));
    document.querySelectorAll('.wa-link').forEach(a => { a.href = 'https://wa.me/' + WA + '?text=' + encodeURIComponent(WA_MSG[lang]); });
    try { localStorage.setItem('ws-lang', lang); } catch (e) {}
  }
  let saved = null;
  try { saved = localStorage.getItem('ws-lang'); } catch (e) {}
  const nav0 = (navigator.language || 'es').toLowerCase();
  setLang(saved || (nav0.startsWith('es') ? 'es' : 'en'));
  document.querySelectorAll('.lang button').forEach(b => b.addEventListener('click', () => setLang(b.dataset.lang)));

  /* ---------- Menú ---------- */
  const hdr = document.querySelector('.hdr');
  const burger = document.querySelector('.burger');
  const nav = document.getElementById('nav');
  function navTop() { if (hdr) html.style.setProperty('--navtop', hdr.getBoundingClientRect().bottom + 'px'); }
  if (burger && nav) {
    burger.addEventListener('click', () => {
      const open = burger.getAttribute('aria-expanded') !== 'true';
      navTop();
      burger.setAttribute('aria-expanded', String(open));
      nav.classList.toggle('open', open);
      document.body.style.overflow = open ? 'hidden' : '';
    });
    nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
      burger.setAttribute('aria-expanded', 'false'); nav.classList.remove('open'); document.body.style.overflow = '';
    }));
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && nav.classList.contains('open')) { burger.click(); burger.focus(); }
    });
  }
  const onScroll = () => { if (hdr) hdr.classList.toggle('small', window.scrollY > 30); };
  window.addEventListener('scroll', onScroll, {passive: true});
  onScroll();

  /* ---------- Portada ---------- */
  const heroImg = document.querySelector('.hero-media img');
  if (heroImg) {
    const show = () => heroImg.classList.add('loaded');
    if (heroImg.complete && heroImg.naturalWidth) show();
    heroImg.addEventListener('load', show);
    heroImg.addEventListener('error', show);
    const media = document.querySelector('.hero-media');
    const desk = window.matchMedia('(min-width: 769px)');
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
    let ticking = false;
    window.addEventListener('scroll', () => {
      if (ticking || !desk.matches || calm.matches) return;
      ticking = true;
      requestAnimationFrame(() => {
        const y = Math.min(window.scrollY, 900);
        media.style.transform = 'translate3d(0,' + (y * 0.25) + 'px,0)';
        ticking = false;
      });
    }, {passive: true});
  }
  document.querySelectorAll('.hero h1 .w').forEach((w, i) => { w.style.animationDelay = (0.2 + i * 0.28) + 's'; });

  /* ---------- Aparición al bajar ---------- */
  const rv = document.querySelectorAll('.rv');
  if ('IntersectionObserver' in window) {
    html.classList.add('js-io');
    const io = new IntersectionObserver(ents => {
      ents.forEach(en => {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, {threshold: 0.12, rootMargin: '0px 0px -40px 0px'});
    rv.forEach(e => io.observe(e));

    /* Estrellas y contador de opiniones */
    const cnt = document.querySelectorAll('.count');
    const io2 = new IntersectionObserver(ents => {
      ents.forEach(en => {
        if (!en.isIntersecting) return;
        io2.unobserve(en.target);
        const box = en.target;
        box.querySelectorAll('.ws-estrellas').forEach(s => s.classList.add('stars-anim'));
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        box.querySelectorAll('[data-ws="calificacion"],[data-ws="opiniones"]').forEach(n => {
          const finalTxt = n.textContent.trim();
          const target = parseFloat(finalTxt.replace(/,/g, ''));
          if (isNaN(target)) return;
          const dec = finalTxt.includes('.') ? 1 : 0;
          const t0 = performance.now();
          const step = now => {
            const p = Math.min((now - t0) / 1800, 1);
            const v = target * (1 - Math.pow(1 - p, 3));
            n.textContent = p < 1 ? v.toFixed(dec) : finalTxt;
            if (p < 1) requestAnimationFrame(step);
          };
          requestAnimationFrame(step);
        });
      });
    }, {threshold: 0.4});
    cnt.forEach(c => io2.observe(c));
  }

  /* ---------- Pestañas ---------- */
  const tabs = Array.from(document.querySelectorAll('[role="tab"]'));
  function selTab(t) {
    tabs.forEach(x => {
      const on = x === t;
      x.setAttribute('aria-selected', String(on));
      x.tabIndex = on ? 0 : -1;
      const p = document.getElementById(x.getAttribute('aria-controls'));
      if (p) p.hidden = !on;
    });
  }
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => selTab(t));
    t.addEventListener('keydown', e => {
      let j = null;
      if (e.key === 'ArrowRight') j = (i + 1) % tabs.length;
      if (e.key === 'ArrowLeft') j = (i - 1 + tabs.length) % tabs.length;
      if (j !== null) { e.preventDefault(); selTab(tabs[j]); tabs[j].focus(); }
    });
  });

  /* ---------- Galería ---------- */
  const items = Array.from(document.querySelectorAll('.gal button'));
  const lb = document.getElementById('lb');
  if (items.length && lb) {
    const stage = lb.querySelector('.lb-stage');
    const cap = lb.querySelector('.lb-c');
    let idx = 0, lastFocus = null;
    const render = () => {
      stage.innerHTML = items[idx].innerHTML;
      cap.textContent = (idx + 1) + ' / ' + items.length;
    };
    const open = i => { idx = i; lastFocus = document.activeElement; render(); lb.classList.add('open'); document.body.style.overflow = 'hidden'; lb.querySelector('.lb-x').focus(); };
    const close = () => { lb.classList.remove('open'); document.body.style.overflow = ''; if (lastFocus) lastFocus.focus(); };
    const go = d => { idx = (idx + d + items.length) % items.length; render(); };
    items.forEach((b, i) => b.addEventListener('click', () => open(i)));
    lb.querySelector('.lb-x').addEventListener('click', close);
    lb.querySelector('.lb-p').addEventListener('click', () => go(-1));
    lb.querySelector('.lb-n').addEventListener('click', () => go(1));
    lb.addEventListener('click', e => { if (e.target === lb) close(); });
    document.addEventListener('keydown', e => {
      if (!lb.classList.contains('open')) return;
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowRight') go(1);
      if (e.key === 'ArrowLeft') go(-1);
    });
    let sx = null;
    lb.addEventListener('touchstart', e => { sx = e.touches[0].clientX; }, {passive: true});
    lb.addEventListener('touchend', e => {
      if (sx === null) return;
      const dx = e.changedTouches[0].clientX - sx;
      if (Math.abs(dx) > 45) go(dx < 0 ? 1 : -1);
      sx = null;
    });
  }

  /* ---------- Formulario ---------- */
  const form = document.getElementById('cform');
  if (form) {
    const MSG = {
      es: {name: 'Escribe tu nombre (mínimo 2 letras).', msg: 'Cuéntanos qué tour te interesa (mínimo 5 letras).', hi: 'Hola, soy', txt: 'Mensaje'},
      en: {name: 'Please enter your name (at least 2 letters).', msg: 'Tell us which tour you are interested in (at least 5 letters).', hi: 'Hello, my name is', txt: 'Message'}
    };
    const done = document.getElementById('done');
    const send = document.getElementById('sendwa');
    const check = (el, ok, key) => {
      el.setAttribute('aria-invalid', String(!ok));
      document.getElementById(el.id + '-err').textContent = ok ? '' : MSG[lang][key];
      return ok;
    };
    form.addEventListener('submit', e => {
      e.preventDefault();
      const n = form.elements.nombre, m = form.elements.mensaje;
      const okN = check(n, n.value.trim().length >= 2, 'name');
      const okM = check(m, m.value.trim().length >= 5, 'msg');
      if (!okN) { n.focus(); return; }
      if (!okM) { m.focus(); return; }
      const t = MSG[lang].hi + ' ' + n.value.trim() + '.\n' + MSG[lang].txt + ': ' + m.value.trim();
      send.href = 'https://wa.me/' + WA + '?text=' + encodeURIComponent(t);
      done.classList.add('show');
      send.focus();
    });
  }

  const y = document.getElementById('yr');
  if (y) y.textContent = String(new Date().getFullYear());
}
