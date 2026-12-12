{
  const WA = '529841823432';
  const WA_MSG = {
    es: 'Hola, vi su página web y quiero información',
    en: "Hello, I saw your website and I'd like some information"
  };
  const doc = document.documentElement;
  const qs = (s, r) => (r || document).querySelector(s);
  const qsa = (s, r) => Array.prototype.slice.call((r || document).querySelectorAll(s));
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let lang = 'es';
  const hooks = [];

  /* ---------- Idioma ---------- */
  const store = {
    get() { try { return localStorage.getItem('td-lang'); } catch (e) { return null; } },
    set(v) { try { localStorage.setItem('td-lang', v); } catch (e) { /* sin almacenamiento */ } }
  };
  function applyLang(l) {
    lang = l === 'en' ? 'en' : 'es';
    doc.lang = lang;
    qsa('[data-es]').forEach(el => {
      const v = el.getAttribute('data-' + lang);
      if (v !== null) el.textContent = v;
    });
    qsa('[data-es-aria]').forEach(el => el.setAttribute('aria-label', el.getAttribute('data-' + lang + '-aria')));
    qsa('[data-es-ph]').forEach(el => el.setAttribute('placeholder', el.getAttribute('data-' + lang + '-ph')));
    qsa('[data-es-alt]').forEach(el => el.setAttribute('alt', el.getAttribute('data-' + lang + '-alt')));
    const b = document.body;
    if (b.dataset.esTitle) document.title = lang === 'en' ? b.dataset.enTitle : b.dataset.esTitle;
    const md = qs('meta[name="description"]');
    if (md && b.dataset.esDesc) md.setAttribute('content', lang === 'en' ? b.dataset.enDesc : b.dataset.esDesc);
    qsa('a[data-wa]').forEach(a => { a.href = 'https://wa.me/' + WA + '?text=' + encodeURIComponent(WA_MSG[lang]); });
    qsa('.lang button').forEach(btn => btn.setAttribute('aria-pressed', String(btn.dataset.lang === lang)));
    hooks.forEach(fn => fn());
  }
  let initial = store.get();
  if (initial !== 'es' && initial !== 'en') {
    const nl = (navigator.language || 'es').toLowerCase();
    initial = nl.indexOf('es') === 0 ? 'es' : 'en';
  }
  qsa('.lang button').forEach(btn => btn.addEventListener('click', () => { store.set(btn.dataset.lang); applyLang(btn.dataset.lang); }));

  /* ---------- Encabezado y menú móvil ---------- */
  const hdr = qs('.hdr');
  const burger = qs('.burger');
  const mnav = qs('.mnav');
  function onScroll() { if (hdr) hdr.classList.toggle('is-small', window.scrollY > 40); }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  function setMenu(open) {
    if (!burger || !mnav) return;
    if (open) {
      const r = hdr.getBoundingClientRect();
      mnav.style.setProperty('--mtop', Math.max(0, r.bottom) + 'px');
    }
    burger.setAttribute('aria-expanded', String(open));
    mnav.classList.toggle('is-open', open);
    document.body.style.overflow = open ? 'hidden' : '';
    if (open) { const f = qs('a', mnav); if (f) f.focus(); }
  }
  if (burger) burger.addEventListener('click', () => setMenu(burger.getAttribute('aria-expanded') !== 'true'));
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && burger && burger.getAttribute('aria-expanded') === 'true') { setMenu(false); burger.focus(); }
  });
  window.addEventListener('resize', () => { if (window.innerWidth >= 1000) setMenu(false); });

  /* ---------- Portada ---------- */
  const heroImg = qs('.hero-media img');
  if (heroImg) {
    const done = () => heroImg.classList.add('is-loaded');
    if (heroImg.complete && heroImg.naturalWidth) done(); else heroImg.addEventListener('load', done);
    const mqV = window.matchMedia('(max-width: 768px)');
    const setAlt = () => {
      const k = mqV.matches ? 'v' : 'h';
      heroImg.setAttribute('data-es-alt', heroImg.getAttribute('data-es-alt-' + k));
      heroImg.setAttribute('data-en-alt', heroImg.getAttribute('data-en-alt-' + k));
      heroImg.setAttribute('alt', heroImg.getAttribute('data-' + lang + '-alt-' + k));
    };
    setAlt();
    hooks.push(setAlt);
    const media = qs('.hero-media');
    const desk = window.matchMedia('(min-width: 900px)');
    let ticking = false;
    const para = () => {
      ticking = false;
      if (!desk.matches || reduce) { media.style.transform = ''; return; }
      const y = Math.min(window.scrollY, window.innerHeight * 1.2);
      media.style.transform = 'translate3d(0,' + (y * 0.28).toFixed(1) + 'px,0)';
    };
    window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(para); } }, { passive: true });
    para();
  }

  /* ---------- Contadores y estrellas ---------- */
  function runCounter(el) {
    const raw = el.textContent.trim();
    const target = parseFloat(raw.replace(/,/g, ''));
    if (isNaN(target) || reduce) return;
    const dec = (raw.split('.')[1] || '').length;
    const fmt = v => v.toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec });
    const t0 = performance.now();
    const dur = 2000;
    const step = now => {
      const p = Math.min(1, (now - t0) / dur);
      const e = 1 - Math.pow(1 - p, 3);
      el.textContent = fmt(target * e);
      if (p < 1) requestAnimationFrame(step); else el.textContent = raw;
    };
    requestAnimationFrame(step);
  }

  /* ---------- Aparición al bajar ---------- */
  const reveals = qsa('.reveal');
  const animOnce = qsa('.count, .ws-estrellas.anim-on-view');
  if ('IntersectionObserver' in window) {
    doc.classList.add('io');
    const io = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (!en.isIntersecting) return;
        const t = en.target;
        if (t.classList.contains('reveal')) t.classList.add('is-in');
        if (t.classList.contains('count')) runCounter(t);
        if (t.classList.contains('anim-on-view')) t.classList.add('anim');
        io.unobserve(t);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    reveals.concat(animOnce).forEach(el => io.observe(el));
  } else {
    reveals.forEach(el => el.classList.add('is-in'));
  }

  /* ---------- Carrusel de opiniones ---------- */
  qsa('.car').forEach(car => {
    const track = qs('.car-track', car);
    const cards = qsa('.rev', track);
    const dotsBox = qs('.car-dots', car);
    if (!track || !cards.length) return;
    const dots = cards.map((c, i) => {
      const d = document.createElement('button');
      d.type = 'button';
      d.className = 'dot';
      d.setAttribute('data-es-aria', 'Opinión ' + (i + 1));
      d.setAttribute('data-en-aria', 'Review ' + (i + 1));
      d.setAttribute('aria-label', 'Opinión ' + (i + 1));
      d.addEventListener('click', () => go(i));
      dotsBox.appendChild(d);
      return d;
    });
    let cur = 0;
    function go(i) {
      cur = (i + cards.length) % cards.length;
      const c = cards[cur];
      track.scrollTo({ left: c.offsetLeft - (track.clientWidth - c.clientWidth) / 2, behavior: reduce ? 'auto' : 'smooth' });
      mark();
    }
    function mark() { dots.forEach((d, i) => d.setAttribute('aria-current', String(i === cur))); }
    let st;
    track.addEventListener('scroll', () => {
      clearTimeout(st);
      st = setTimeout(() => {
        const mid = track.scrollLeft + track.clientWidth / 2;
        let best = 0, bd = Infinity;
        cards.forEach((c, i) => { const d = Math.abs(c.offsetLeft + c.clientWidth / 2 - mid); if (d < bd) { bd = d; best = i; } });
        cur = best; mark();
      }, 80);
    }, { passive: true });
    const prev = qs('[data-car="prev"]', car), next = qs('[data-car="next"]', car);
    if (prev) prev.addEventListener('click', () => go(cur - 1));
    if (next) next.addEventListener('click', () => go(cur + 1));
    mark();
  });

  /* ---------- Pestañas del menú ---------- */
  qsa('[role="tablist"]').forEach(list => {
    const tabs = qsa('[role="tab"]', list);
    const select = t => {
      tabs.forEach(x => {
        const on = x === t;
        x.setAttribute('aria-selected', String(on));
        x.tabIndex = on ? 0 : -1;
        const p = document.getElementById(x.getAttribute('aria-controls'));
        if (p) p.hidden = !on;
      });
    };
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => select(t));
      t.addEventListener('keydown', e => {
        let j = null;
        if (e.key === 'ArrowRight') j = (i + 1) % tabs.length;
        if (e.key === 'ArrowLeft') j = (i - 1 + tabs.length) % tabs.length;
        if (e.key === 'Home') j = 0;
        if (e.key === 'End') j = tabs.length - 1;
        if (j !== null) { e.preventDefault(); tabs[j].focus(); select(tabs[j]); }
      });
    });
  });

  /* ---------- Galería con vista grande ---------- */
  const lb = qs('.lb');
  if (lb) {
    const items = qsa('.gal .g');
    const stage = qs('.lb-stage', lb);
    const count = qs('.lb-count', lb);
    let idx = 0, lastFocus = null;
    const show = i => {
      idx = (i + items.length) % items.length;
      stage.innerHTML = '';
      const clone = qs('.ph', items[idx]).cloneNode(true);
      stage.appendChild(clone);
      count.textContent = (idx + 1) + ' / ' + items.length;
    };
    const open = i => {
      lastFocus = document.activeElement;
      show(i);
      lb.classList.add('is-open');
      lb.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
      qs('.lb-x', lb).focus();
    };
    const close = () => {
      lb.classList.remove('is-open');
      lb.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
      if (lastFocus) lastFocus.focus();
    };
    items.forEach((it, i) => it.addEventListener('click', () => open(i)));
    qs('.lb-x', lb).addEventListener('click', close);
    qs('[data-lb="prev"]', lb).addEventListener('click', () => show(idx - 1));
    qs('[data-lb="next"]', lb).addEventListener('click', () => show(idx + 1));
    lb.addEventListener('click', e => { if (e.target === lb || e.target === stage) close(); });
    document.addEventListener('keydown', e => {
      if (!lb.classList.contains('is-open')) return;
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowRight') show(idx + 1);
      if (e.key === 'ArrowLeft') show(idx - 1);
      if (e.key === 'Tab') {
        const f = qsa('button', lb);
        const first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
    let sx = null, sy = null;
    stage.addEventListener('touchstart', e => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
    stage.addEventListener('touchend', e => {
      if (sx === null) return;
      const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) show(idx + (dx < 0 ? 1 : -1));
      sx = null;
    }, { passive: true });
  }

  /* ---------- Horario: abierto / cerrado (hora de Playa del Carmen) ---------- */
  const OPEN = 17 * 60, CLOSE = 23 * 60;
  function cancunNow() {
    const parts = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Cancun', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date());
    const get = t => (parts.find(p => p.type === t) || {}).value;
    const days = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
    return { day: days[get('weekday')], mins: (parseInt(get('hour'), 10) % 24) * 60 + parseInt(get('minute'), 10) };
  }
  function renderStatus() {
    const now = cancunNow();
    const open = now.mins >= OPEN && now.mins < CLOSE;
    qsa('[data-status]').forEach(el => {
      el.classList.toggle('open', open);
      el.classList.toggle('closed', !open);
      el.textContent = open
        ? (lang === 'en' ? 'Open now · until 23:00' : 'Abierto ahora · hasta las 23:00')
        : (lang === 'en' ? 'Closed · we open at 17:00' : 'Cerrado · abrimos a las 17:00');
    });
    qsa('.hours li').forEach(li => {
      const today = parseInt(li.dataset.day, 10) === now.day;
      li.classList.toggle('today', today);
      if (today) li.setAttribute('aria-current', 'date'); else li.removeAttribute('aria-current');
    });
  }
  if (qs('[data-status]') || qs('.hours')) { hooks.push(renderStatus); setInterval(renderStatus, 60000); }

  /* ---------- Formulario de reservación ---------- */
  const form = qs('#reserva');
  if (form) {
    const pad = n => String(n).padStart(2, '0');
    const today = new Date();
    const todayStr = today.getFullYear() + '-' + pad(today.getMonth() + 1) + '-' + pad(today.getDate());
    const fDate = qs('#f-fecha'), fTime = qs('#f-hora'), fPeople = qs('#f-personas'), fName = qs('#f-nombre'), fNotes = qs('#f-comentarios');
    fDate.min = todayStr;
    const okBox = qs('#ok'), okLink = qs('#ok-link');
    const MSG = {
      es: { date: 'Elige una fecha.', past: 'La fecha no puede ser anterior a hoy.', time: 'Elige una hora.', late: 'Esa hora ya pasó hoy; elige otra.', people: 'Indica cuántas personas.', name: 'Escribe tu nombre (mínimo 2 letras).' },
      en: { date: 'Choose a date.', past: 'The date cannot be earlier than today.', time: 'Choose a time.', late: 'That time has already passed today; choose another.', people: 'Tell us how many people.', name: 'Enter your name (at least 2 letters).' }
    };
    const setErr = (input, key) => {
      const box = qs('#' + input.id + '-err');
      if (key) { input.setAttribute('aria-invalid', 'true'); box.textContent = MSG[lang][key]; box.dataset.key = key; }
      else { input.removeAttribute('aria-invalid'); box.textContent = ''; delete box.dataset.key; }
    };
    hooks.push(() => qsa('.err', form).forEach(b => { if (b.dataset.key) b.textContent = MSG[lang][b.dataset.key]; }));
    const prettyDate = v => {
      const p = v.split('-').map(Number);
      const d = new Date(p[0], p[1] - 1, p[2]);
      return d.toLocaleDateString(lang === 'en' ? 'en-US' : 'es-MX', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    };
    function validate() {
      let ok = true, first = null;
      const fail = (el, k) => { setErr(el, k); ok = false; if (!first) first = el; };
      [fDate, fTime, fPeople, fName].forEach(el => setErr(el, null));
      if (!fDate.value) fail(fDate, 'date');
      else if (fDate.value < todayStr) fail(fDate, 'past');
      if (!fTime.value) fail(fTime, 'time');
      else if (fDate.value === todayStr) {
        const n = new Date();
        const hm = fTime.value.split(':').map(Number);
        if (hm[0] * 60 + hm[1] <= n.getHours() * 60 + n.getMinutes()) fail(fTime, 'late');
      }
      if (!fPeople.value) fail(fPeople, 'people');
      if (fName.value.trim().length < 2) fail(fName, 'name');
      if (first) first.focus();
      return ok;
    }
    function buildLink() {
      const peopleTxt = fPeople.options[fPeople.selectedIndex].text;
      const lines = lang === 'en'
        ? ['Hello, I would like to book a table at Trattoria del Centro.', 'Date: ' + prettyDate(fDate.value), 'Time: ' + fTime.value, 'Party size: ' + peopleTxt, 'Name: ' + fName.value.trim()]
        : ['Hola, quiero reservar una mesa en Trattoria del Centro.', 'Fecha: ' + prettyDate(fDate.value), 'Hora: ' + fTime.value, 'Personas: ' + peopleTxt, 'Nombre: ' + fName.value.trim()];
      if (fNotes.value.trim()) lines.push((lang === 'en' ? 'Comments: ' : 'Comentarios: ') + fNotes.value.trim());
      return 'https://wa.me/' + WA + '?text=' + encodeURIComponent(lines.join('\n'));
    }
    form.addEventListener('submit', e => {
      e.preventDefault();
      if (!validate()) { okBox.hidden = true; return; }
      okLink.href = buildLink();
      okBox.hidden = false;
      okLink.focus();
    });
    form.addEventListener('input', () => { okBox.hidden = true; });
    form.addEventListener('change', () => { okBox.hidden = true; });
    hooks.push(() => { if (!okBox.hidden) okLink.href = buildLink(); });
  }

  const yr = qs('[data-year]');
  if (yr) yr.textContent = String(new Date().getFullYear());

  applyLang(initial);
}
