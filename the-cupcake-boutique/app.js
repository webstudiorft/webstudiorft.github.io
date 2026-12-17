{
  const root = document.documentElement;
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const WA = '529843128308';

  /* ---------- idioma ---------- */
  const store = {
    get(k){ try { return window.localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v){ try { window.localStorage.setItem(k, v); } catch (e) { /* sin almacenamiento */ } }
  };
  const ATTRS = ['aria-label', 'placeholder', 'alt', 'title'];
  const setLang = (lang, save) => {
    root.lang = lang;
    const t = root.getAttribute('data-title-' + lang);
    if (t) document.title = t;
    document.querySelectorAll('.lang button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lang === lang)));
    ATTRS.forEach(a => {
      document.querySelectorAll('[data-' + lang + '-' + a + ']').forEach(el => el.setAttribute(a, el.getAttribute('data-' + lang + '-' + a)));
    });
    const wa = document.querySelector('.wa-float');
    if (wa) {
      const msg = lang === 'en' ? 'Hi, I saw your website and would like information' : 'Hola, vi su página web y quiero información';
      wa.href = 'https://wa.me/' + WA + '?text=' + encodeURIComponent(msg);
    }
    if (save) store.set('ws-lang', lang);
    document.dispatchEvent(new CustomEvent('langchange'));
  };
  const saved = store.get('ws-lang');
  const nav = (navigator.language || 'es').toLowerCase();
  setLang(saved === 'es' || saved === 'en' ? saved : (nav.startsWith('es') ? 'es' : 'en'), false);
  document.querySelectorAll('.lang button').forEach(b => b.addEventListener('click', () => setLang(b.dataset.lang, true)));

  /* ---------- menú fijo y hamburguesa ---------- */
  const hdr = document.querySelector('.hdr');
  const onScroll = () => { if (hdr) hdr.classList.toggle('small', window.scrollY > 30); };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  const burger = document.querySelector('.burger');
  const menu = document.getElementById('nav');
  if (burger && menu) {
    const close = () => { burger.setAttribute('aria-expanded', 'false'); menu.classList.remove('open'); };
    burger.addEventListener('click', () => {
      const open = burger.getAttribute('aria-expanded') !== 'true';
      burger.setAttribute('aria-expanded', String(open));
      menu.classList.toggle('open', open);
    });
    menu.querySelectorAll('a').forEach(a => a.addEventListener('click', close));
    document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
  }

  /* ---------- portada ---------- */
  const heroImg = document.querySelector('.hero-media img');
  if (heroImg) {
    const done = () => heroImg.classList.add('loaded');
    if (heroImg.complete && heroImg.naturalWidth) done(); else { heroImg.addEventListener('load', done); heroImg.addEventListener('error', done); }
    const media = document.querySelector('.hero-media');
    const desk = window.matchMedia('(min-width: 901px)');
    if (!reduce && media) {
      let ticking = false;
      window.addEventListener('scroll', () => {
        if (ticking) return;
        ticking = true;
        window.requestAnimationFrame(() => {
          const y = desk.matches ? Math.min(window.scrollY, 900) * 0.25 : 0;
          media.style.transform = 'translate3d(0,' + y + 'px,0)';
          ticking = false;
        });
      }, { passive: true });
    }
  }

  /* ---------- apariciones ---------- */
  const rv = document.querySelectorAll('.rv');
  const countUp = el => {
    const end = parseInt(el.textContent.replace(/[^0-9]/g, ''), 10);
    if (!end || reduce) return;
    const t0 = performance.now();
    const dur = 1600;
    const step = now => {
      const k = Math.min(1, (now - t0) / dur);
      el.textContent = String(Math.round(end * (1 - Math.pow(1 - k, 3))));
      if (k < 1) window.requestAnimationFrame(step); else el.textContent = String(end);
    };
    window.requestAnimationFrame(step);
  };
  const reveal = el => {
    el.classList.add('in');
    if (el.classList.contains('rate-bar')) {
      el.classList.add('pop');
      el.querySelectorAll('[data-count]').forEach(countUp);
    }
  };
  if ('IntersectionObserver' in window && !reduce) {
    const io = new IntersectionObserver(entries => {
      entries.forEach(en => { if (en.isIntersecting) { reveal(en.target); io.unobserve(en.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    rv.forEach(el => io.observe(el));
  } else {
    root.classList.add('no-io');
    rv.forEach(el => el.classList.add('in'));
  }

  /* ---------- abierto / cerrado (hora de Playa del Carmen) ---------- */
  const HOURS = { 1: [660, 1230], 2: [660, 1230], 3: [660, 1230], 4: [660, 1230], 5: [660, 1230], 6: [660, 1230], 0: null };
  const nowCancun = () => {
    const parts = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Cancun', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date());
    const get = t => (parts.find(p => p.type === t) || {}).value;
    const days = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
    return { day: days[get('weekday')], min: (parseInt(get('hour'), 10) % 24) * 60 + parseInt(get('minute'), 10) };
  };
  const paintStatus = () => {
    let n;
    try { n = nowCancun(); } catch (e) { return; }
    const h = HOURS[n.day];
    const open = !!h && n.min >= h[0] && n.min < h[1];
    const en = root.lang === 'en';
    document.querySelectorAll('[data-status]').forEach(el => {
      el.classList.toggle('open', open);
      el.classList.toggle('closed', !open);
      el.textContent = open ? (en ? 'Open now' : 'Abierto ahora') : (en ? 'Closed' : 'Cerrado');
    });
    document.querySelectorAll('.hours tr[data-day]').forEach(tr => tr.classList.toggle('today', Number(tr.dataset.day) === n.day));
  };
  paintStatus();
  document.addEventListener('langchange', paintStatus);
  window.setInterval(paintStatus, 60000);

  /* ---------- pestañas del menú ---------- */
  const tabs = Array.from(document.querySelectorAll('.tab'));
  const pick = tab => {
    tabs.forEach(t => {
      const on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      const p = document.getElementById(t.getAttribute('aria-controls'));
      if (p) p.hidden = !on;
    });
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => pick(t));
    t.addEventListener('keydown', e => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      const nx = tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length];
      pick(nx); nx.focus();
    });
  });

  /* ---------- galería ---------- */
  const lb = document.querySelector('.lb');
  const shots = Array.from(document.querySelectorAll('.gallery button'));
  if (lb && shots.length) {
    const box = lb.querySelector('.lb-ph');
    const count = lb.querySelector('.count');
    let idx = 0; let last = null;
    const show = i => {
      idx = (i + shots.length) % shots.length;
      box.innerHTML = shots[idx].querySelector('.ph').innerHTML;
      count.textContent = (idx + 1) + ' / ' + shots.length;
    };
    const open = i => { last = document.activeElement; show(i); lb.classList.add('open'); lb.setAttribute('aria-hidden', 'false'); lb.querySelector('.x').focus(); };
    const close = () => { lb.classList.remove('open'); lb.setAttribute('aria-hidden', 'true'); if (last) last.focus(); };
    shots.forEach((s, i) => s.addEventListener('click', () => open(i)));
    lb.querySelector('.x').addEventListener('click', close);
    lb.querySelector('.prev').addEventListener('click', () => show(idx - 1));
    lb.querySelector('.next').addEventListener('click', () => show(idx + 1));
    lb.addEventListener('click', e => { if (e.target === lb) close(); });
    document.addEventListener('keydown', e => {
      if (!lb.classList.contains('open')) return;
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowRight') show(idx + 1);
      if (e.key === 'ArrowLeft') show(idx - 1);
    });
    let sx = null;
    lb.addEventListener('touchstart', e => { sx = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener('touchend', e => {
      if (sx === null) return;
      const dx = e.changedTouches[0].clientX - sx;
      if (Math.abs(dx) > 45) show(idx + (dx < 0 ? 1 : -1));
      sx = null;
    });
  }

  /* ---------- formulario de contacto ---------- */
  const form = document.getElementById('contact-form');
  if (form) {
    const date = form.querySelector('#f-fecha');
    if (date) {
      const d = new Date();
      const pad = v => String(v).padStart(2, '0');
      date.min = d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
    }
    const out = document.getElementById('form-out');
    const send = document.getElementById('wa-send');
    const fail = (input, bad) => input.closest('.field').classList.toggle('bad', bad);
    form.addEventListener('submit', e => {
      e.preventDefault();
      const en = root.lang === 'en';
      const name = form.querySelector('#f-nombre');
      const msg = form.querySelector('#f-mensaje');
      let ok = true;
      const nv = name.value.trim(); const mv = msg.value.trim();
      fail(name, nv.length < 2); if (nv.length < 2) ok = false;
      fail(msg, mv.length < 5); if (mv.length < 5) ok = false;
      let dv = '';
      if (date) {
        dv = date.value;
        const past = !!dv && !!date.min && dv < date.min;
        fail(date, past); if (past) ok = false;
      }
      if (!ok) { out.classList.remove('show'); const b = form.querySelector('.bad input, .bad textarea'); if (b) b.focus(); return; }
      let text = (en ? 'Hi, I saw your website. My name is ' : 'Hola, vi su página web. Mi nombre es ') + nv + '.';
      if (dv) text += (en ? '\nDate: ' : '\nFecha: ') + dv;
      text += (en ? '\nMessage: ' : '\nMensaje: ') + mv;
      send.href = 'https://wa.me/' + WA + '?text=' + encodeURIComponent(text);
      out.classList.add('show');
      send.focus();
    });
    form.querySelectorAll('input, textarea').forEach(i => i.addEventListener('input', () => i.closest('.field').classList.remove('bad')));
  }

  /* ---------- año ---------- */
  document.querySelectorAll('[data-year]').forEach(el => { el.textContent = String(new Date().getFullYear()); });
}
