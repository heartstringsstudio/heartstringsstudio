/* Heartstrings Studio home page. Everything a visitor reads is in index.html;
   this file only adds the in-page player, the name fitting, the "Who's yours?"
   box, the pinned phone bar and the Analytics events. With scripts off, every
   song is a plain YouTube link and every contact link still works. */
(function () {
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const phone = matchMedia('(max-width: 860px)');
  const track = (name, data) => { if (typeof gtag === 'function') gtag('event', name, data); };
  const placementOf = el =>
    el.closest('.pin') ? 'sticky'
    : el.closest('.hero') ? 'hero'
    : el.closest('.week') ? 'weekly'
    : el.closest('.row') ? 'wall'
    : el.closest('.you') ? 'whos_yours'
    : el.closest('.words') ? 'reviews'
    : el.closest('.bill') ? 'pricing'
    : el.closest('.quiet') ? 'memorial_band'
    : el.closest('.tim') ? 'about'
    : el.closest('.faq') ? 'faq'
    : el.closest('.close') ? 'closing'
    : el.closest('footer') ? 'footer'
    : 'other';

  /* ---------- Songs ----------
     Every .play is a real YouTube link inside a .song that also holds an .art.
     A tap swaps the .art for a player, one at a time; nothing loads until
     then. Add data-file="assets/songs/tina.mp3" to a link and it plays that
     file instead, with YouTube as the fallback if the file won't load. */
  let now = null;

  function stop(refocus) {
    if (!now) return;
    const { song, art, face, btn, label } = now;
    now = null;
    art.replaceChildren(...face);
    song.classList.remove('is-playing');
    btn.textContent = label;
    btn.removeAttribute('aria-label');
    if (refocus) btn.focus({ preventScroll: true });
  }

  function youtube(id, title) {
    const frame = document.createElement('iframe');
    frame.src = 'https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1&rel=0&playsinline=1';
    frame.title = 'Now playing: ' + title;
    frame.allow = 'autoplay; encrypted-media; picture-in-picture';
    frame.referrerPolicy = 'strict-origin-when-cross-origin';
    frame.allowFullscreen = true;
    return frame;
  }

  function audio(file, id, title) {
    const el = document.createElement('audio');
    el.controls = true;
    el.src = file;
    el.setAttribute('aria-label', title);
    let counted = false;
    el.addEventListener('timeupdate', () => {
      if (counted || el.currentTime < 30) return;
      counted = true;
      track('song_30s', { event_category: 'engagement', event_label: title });
    });
    el.addEventListener('error', () => { if (el.isConnected) el.replaceWith(youtube(id, title)); });
    el.play().catch(() => {});
    return el;
  }

  function play(btn) {
    const song = btn.closest('.song');
    const mine = now && now.btn === btn;
    stop();
    if (mine) return;
    const art = song.querySelector('.art');
    const title = btn.dataset.title;
    const id = new URL(btn.href).searchParams.get('v');
    now = { song, art, btn, face: [...art.childNodes], label: btn.textContent };
    const bar = document.createElement('p');
    bar.className = 'bar';
    const name = document.createElement('span');
    name.textContent = title;
    const out = document.createElement('a');
    out.href = 'https://youtu.be/' + id;
    out.target = '_blank';
    out.rel = 'noopener';
    out.textContent = 'Open on YouTube';
    bar.append(name, out);
    art.replaceChildren(btn.dataset.file ? audio(btn.dataset.file, id, title) : youtube(id, title), bar);
    song.classList.add('is-playing');
    btn.textContent = 'Stop';
    btn.setAttribute('aria-label', 'Stop “' + title + '”');
    track('song_play', { event_category: 'engagement', event_label: title, placement: placementOf(btn) });
    const r = art.getBoundingClientRect();
    if (r.top < 0 || r.bottom > innerHeight) art.scrollIntoView({ block: 'center', behavior: calm.matches ? 'auto' : 'smooth' });
  }

  for (const btn of $$('.play')) {
    btn.setAttribute('role', 'button');
    btn.addEventListener('click', e => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button || !navigator.onLine) return;
      e.preventDefault();
      play(btn);
    });
    btn.addEventListener('keydown', e => { if (e.key === ' ') { e.preventDefault(); btn.click(); } });
  }
  addEventListener('keydown', e => { if (e.key === 'Escape') stop(true); });

  /* ---------- Names as wide as the page ----------
     Measures each name and sizes it to its column, however long it is, so
     adding a person is just adding a section. */
  function fit(el) {
    const box = el.closest('.fit').clientWidth;
    if (!box) return;
    el.style.setProperty('--k', 10);
    const cap = phone.matches ? 46 : el.closest('#tina') ? 25 : 30;
    el.style.setProperty('--k', Math.min(cap, 10 * box / el.getBoundingClientRect().width * .985).toFixed(2));
  }
  const names = $$('.name');
  const fitAll = () => names.forEach(fit);

  /* ---------- Who's yours? ----------
     The name goes into the visitor's own message and nowhere else: not into
     the links (Analytics can read those), not into any event. */
  const field = document.getElementById('nm');
  const last = document.getElementById('last');
  const pen = document.createElement('canvas').getContext('2d');
  let started = false;

  function fitField() {
    field.style.fontSize = '';
    if (!field.value) return;
    pen.font = '900 100px Besley';
    const width = pen.measureText(field.value.toUpperCase()).width;
    const most = parseFloat(getComputedStyle(field).fontSize);
    field.style.fontSize = Math.min(most, field.clientWidth / width * 100) + 'px';
  }
  const who = () => field.value.trim();
  function named() {
    const name = who() || 'them';
    last.textContent = name;
    fit(last);
    fitField();
    $$('[data-about]').forEach(a => { a.textContent = 'Message me about ' + name; });
  }
  field.addEventListener('input', () => {
    named();
    if (!started && who()) { started = true; track('name_typed', { event_category: 'engagement' }); }
  });

  document.fonts.ready.then(() => { fitAll(); if (field.value) named(); });
  let wait;
  let width = innerWidth;
  addEventListener('resize', () => {
    if (innerWidth === width) return;
    width = innerWidth;
    clearTimeout(wait);
    wait = setTimeout(() => { fitAll(); fitField(); }, 120);
  });

  /* ---------- Contact taps ----------
     One tap is one channel event plus one generate_lead, the only conversion.
     Then the message is started for them, at the last moment, so the typed
     name is never sitting in a link. */
  const LABEL = { messenger: 'Message me', callback: 'Pick a time', sms: 'Text me', tel: 'Call', email: 'Email me' };
  addEventListener('click', e => {
    const a = e.target.closest('a');
    if (!a) return;
    const href = a.getAttribute('href');
    const method = href.startsWith('https://m.me/') ? 'messenger'
      : href.startsWith('https://calendar.app.google/') ? 'callback'
      : href.startsWith('sms:') ? 'sms'
      : href.startsWith('tel:') ? 'tel'
      : href.startsWith('mailto:') ? 'email' : '';
    const placement = placementOf(a);
    if (!method) {
      if (href.includes('/jukebox/')) track('cta_click', { cta: 'hear_songs', event_category: 'engagement', event_label: 'Jukebox', placement });
      return;
    }
    if (method !== 'email') track(method + '_click', { event_category: 'engagement', event_label: LABEL[method], placement });
    track('generate_lead', { event_category: 'conversion', event_label: LABEL[method], method, placement });

    if ((method !== 'messenger' && method !== 'sms') || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button) return;
    const name = who();
    const text = encodeURIComponent('Hi Tim, I’d like to talk about a song' + (name ? ' for ' + name : '') + '.');
    e.preventDefault();
    location.href = method === 'messenger' ? href + '?text=' + text : href + '?&body=' + text;
  });

  /* ---------- Pinned phone bar, section views, scroll depth ---------- */
  if ('IntersectionObserver' in window) {
    const bar = document.querySelector('.pin');
    const near = new Set();
    const watch = new IntersectionObserver(entries => {
      entries.forEach(e => e.isIntersecting ? near.add(e.target) : near.delete(e.target));
      bar.classList.toggle('show', !near.size);
      bar.inert = !!near.size;
    });
    $$('[data-nopin], footer').forEach(el => watch.observe(el));

    /* Seen means half the section is on screen, or it fills half the screen. */
    const seen = new Set();
    const views = new IntersectionObserver(entries => entries.forEach(e => {
      if (!e.isIntersecting || seen.has(e.target)) return;
      if (e.intersectionRatio < .5 && e.intersectionRect.height < innerHeight * .5) return;
      seen.add(e.target);
      const section = e.target.id || 'hero';
      track('section_view', { section, event_category: 'engagement', event_label: section, non_interaction: true });
    }), { threshold: Array.from({ length: 21 }, (_, i) => i / 20) });
    $$('section').forEach(el => views.observe(el));
  }

  const marks = [25, 50, 75, 90, 100];
  function depth() {
    const most = document.documentElement.scrollHeight - innerHeight;
    const at = most > 0 ? Math.min(100, Math.round(scrollY / most * 100)) : 100;
    while (marks.length && at >= marks[0]) {
      const percent = marks.shift();
      track('scroll_depth', { percent, event_category: 'engagement', event_label: percent + '%', non_interaction: true });
    }
  }
  let tick = false;
  addEventListener('scroll', () => {
    if (tick) return;
    tick = true;
    requestAnimationFrame(() => { tick = false; depth(); });
  }, { passive: true });
})();
