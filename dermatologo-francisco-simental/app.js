{
  const d = document, root = d.documentElement;
  root.classList.add('js');

  /* ---------- idioma ---------- */
  const KEY = 'ws-lang';
  let lang = 'es';
  try { const s = localStorage.getItem(KEY); if (s === 'es' || s === 'en') lang = s; else lang = (navigator.language || 'es').toLowerCase().startsWith('es') ? 'es' : 'en'; }
  catch (e) { lang = (navigator.language || 'es').toLowerCase().startsWith('es') ? 'es' : 'en'; }

  const splitTitle = () => {
    const h = d.querySelector('.hero h1');
    if (!h) return;
    const words = h.textContent.trim().split(/\s+/);
    h.setAttribute('aria-label', h.textContent.trim());
    h.innerHTML = words.map((w, i) => '<span class="w" aria-hidden="true" style="animation-delay:' + (0.25 + i * 0.18).toFixed(2) + 's">' + w + '</span>').join(' ');
  };

  const applyLang = (l) => {
    lang = l;
    root.lang = l;
    d.querySelectorAll('[data-en]').forEach(el => {
      const v = el.getAttribute(l === 'en' ? 'data-en' : 'data-es');
      if (v === null) return;
      if (el.tagName === 'TITLE') { d.title = v; } else { el.innerHTML = v; }
    });
    ['placeholder', 'aria-label', 'content', 'alt', 'title'].forEach(a => {
      d.querySelectorAll('[data-en-' + a + ']').forEach(el => {
        const v = el.getAttribute('data-' + l + '-' + a);
        if (v !== null) el.setAttribute(a, v);
      });
    });
    d.querySelectorAll('.lang button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lang === l)));
    splitTitle();
    d.dispatchEvent(new CustomEvent('langchange'));
  };
  d.querySelectorAll('.lang button').forEach(b => b.addEventListener('click', () => {
    try { localStorage.setItem(KEY, b.dataset.lang); } catch (e) {}
    applyLang(b.dataset.lang);
  }));
  applyLang(lang);

  /* ---------- menú ---------- */
  const hdr = d.querySelector('.hdr'), burger = d.querySelector('.burger'), mnav = d.querySelector('.mnav');
  const setTop = () => { if (hdr && mnav) mnav.style.setProperty('--mtop', hdr.getBoundingClientRect().bottom + 'px'); };
  const onScroll = () => { if (hdr) hdr.classList.toggle('small', window.scrollY > 40); setTop(); };
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', setTop);
  onScroll();
  if (burger && mnav) {
    const close = () => { burger.setAttribute('aria-expanded', 'false'); mnav.classList.remove('open'); };
    burger.addEventListener('click', () => {
      const o = burger.getAttribute('aria-expanded') !== 'true';
      setTop();
      burger.setAttribute('aria-expanded', String(o));
      mnav.classList.toggle('open', o);
    });
    mnav.querySelectorAll('a').forEach(a => a.addEventListener('click', close));
    d.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
  }

  /* ---------- portada ---------- */
  const himg = d.querySelector('.hero-media img');
  if (himg) {
    const ok = () => himg.classList.add('ok');
    if (himg.complete && himg.naturalWidth) ok(); else himg.addEventListener('load', ok);
    const media = d.querySelector('.hero-media');
    const mq = window.matchMedia('(min-width:1024px) and (prefers-reduced-motion:no-preference)');
    let tick = false;
    window.addEventListener('scroll', () => {
      if (!mq.matches || tick) return;
      tick = true;
      requestAnimationFrame(() => { const y = Math.min(window.scrollY, 900); media.style.transform = 'translate3d(0,' + (y * 0.25) + 'px,0)'; tick = false; });
    }, { passive: true });
  }

  /* ---------- aparición ---------- */
  const rv = d.querySelectorAll('.rv, .stars-anim');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } }), { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    rv.forEach(el => io.observe(el));
  } else { rv.forEach(el => el.classList.add('in')); }

  /* ---------- contadores ---------- */
  const counters = d.querySelectorAll('[data-count]');
  const runCount = el => {
    const end = parseFloat(el.dataset.count), dec = (el.dataset.count.split('.')[1] || '').length, t0 = performance.now(), dur = 1600;
    const step = t => { const p = Math.min((t - t0) / dur, 1); el.textContent = (end * (1 - Math.pow(1 - p, 3))).toFixed(dec); if (p < 1) requestAnimationFrame(step); };
    if (window.matchMedia('(prefers-reduced-motion:reduce)').matches) { el.textContent = end.toFixed(dec); return; }
    requestAnimationFrame(step);
  };
  if ('IntersectionObserver' in window) {
    const io2 = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { runCount(en.target); io2.unobserve(en.target); } }), { threshold: 0.5 });
    counters.forEach(c => io2.observe(c));
  }

  /* ---------- carrusel ---------- */
  d.querySelectorAll('.car').forEach(c => {
    const tr = c.querySelector('.car-track');
    c.querySelectorAll('.car-nav button').forEach(b => b.addEventListener('click', () => {
      const card = tr.querySelector('.rev');
      const w = card ? card.getBoundingClientRect().width + 16 : 300;
      tr.scrollBy({ left: b.dataset.dir === 'next' ? w : -w, behavior: 'smooth' });
    }));
  });

  /* ---------- pestañas ---------- */
  d.querySelectorAll('[role=tablist]').forEach(tl => {
    const tabs = [...tl.querySelectorAll('[role=tab]')];
    const sel = t => {
      tabs.forEach(x => { const on = x === t; x.setAttribute('aria-selected', String(on)); x.tabIndex = on ? 0 : -1; const p = d.getElementById(x.getAttribute('aria-controls')); if (p) p.hidden = !on; });
    };
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => sel(t));
      t.addEventListener('keydown', e => {
        if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); const n = tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length]; sel(n); n.focus(); }
      });
    });
  });

  /* ---------- galería ---------- */
  const lb = d.querySelector('.lb');
  if (lb) {
    const items = [...d.querySelectorAll('.gal button')];
    const stage = lb.querySelector('.lb-stage'), cap = lb.querySelector('.lb-c');
    let idx = 0, last = null;
    const show = i => {
      idx = (i + items.length) % items.length;
      const ph = items[idx].querySelector('.ph').cloneNode(true);
      ph.className = 'ph';
      stage.replaceChildren(ph);
      cap.textContent = (idx + 1) + ' / ' + items.length;
    };
    const open = i => { last = d.activeElement; show(i); lb.classList.add('open'); d.body.style.overflow = 'hidden'; lb.querySelector('.lb-x').focus(); };
    const close = () => { lb.classList.remove('open'); d.body.style.overflow = ''; if (last) last.focus(); };
    items.forEach((b, i) => b.addEventListener('click', () => open(i)));
    lb.querySelector('.lb-x').addEventListener('click', close);
    lb.querySelector('.lb-p').addEventListener('click', () => show(idx - 1));
    lb.querySelector('.lb-n').addEventListener('click', () => show(idx + 1));
    lb.addEventListener('click', e => { if (e.target === lb) close(); });
    d.addEventListener('keydown', e => {
      if (!lb.classList.contains('open')) return;
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowRight') show(idx + 1);
      if (e.key === 'ArrowLeft') show(idx - 1);
    });
    let x0 = null;
    lb.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener('touchend', e => {
      if (x0 === null) return;
      const dx = e.changedTouches[0].clientX - x0;
      if (Math.abs(dx) > 45) show(idx + (dx < 0 ? 1 : -1));
      x0 = null;
    });
  }

  /* ---------- formulario de cita ---------- */
  const form = d.getElementById('cita-form');
  if (form) {
    const pad = n => String(n).padStart(2, '0');
    const now = new Date();
    const today = now.getFullYear() + '-' + pad(now.getMonth() + 1) + '-' + pad(now.getDate());
    const fecha = form.querySelector('#fecha');
    fecha.min = today;
    const msgs = {
      es: { req: 'Este campo es obligatorio.', past: 'Elige una fecha a partir de hoy.', name: 'Escribe tu nombre (mínimo 2 letras).' },
      en: { req: 'This field is required.', past: 'Choose today or a later date.', name: 'Enter your name (at least 2 letters).' }
    };
    const setErr = (el, m) => { const e = d.getElementById(el.id + '-err'); if (e) e.textContent = m || ''; el.setAttribute('aria-invalid', m ? 'true' : 'false'); };
    const done = d.getElementById('cita-ok'), link = d.getElementById('cita-wa');
    form.addEventListener('submit', e => {
      e.preventDefault();
      const M = msgs[lang];
      const s = form.querySelector('#servicio'), h = form.querySelector('#hora'), n = form.querySelector('#nombre');
      let bad = null;
      [s, fecha, h, n].forEach(el => setErr(el, ''));
      if (!s.value) { setErr(s, M.req); bad = bad || s; }
      if (!fecha.value) { setErr(fecha, M.req); bad = bad || fecha; }
      else if (fecha.value < today) { setErr(fecha, M.past); bad = bad || fecha; }
      if (!h.value) { setErr(h, M.req); bad = bad || h; }
      if (n.value.trim().length < 2) { setErr(n, M.name); bad = bad || n; }
      if (bad) { bad.focus(); done.classList.remove('show'); return; }
      const sv = s.options[s.selectedIndex].text;
      const txt = lang === 'en'
        ? 'Hello, I would like to book an appointment.\nService: ' + sv + '\nDate: ' + fecha.value + '\nTime: ' + h.value + '\nName: ' + n.value.trim()
        : 'Hola, quiero agendar una cita.\nServicio: ' + sv + '\nFecha: ' + fecha.value + '\nHora: ' + h.value + '\nNombre: ' + n.value.trim();
      link.href = 'https://wa.me/' + form.dataset.wa + '?text=' + encodeURIComponent(txt);
      done.classList.add('show');
      link.focus();
    });
  }
}
