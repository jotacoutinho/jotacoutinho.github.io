(() => {
  const d = document.documentElement;
  const store = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
  const live = document.getElementById('live');

  // ---- Language ----
  const langBtns = document.querySelectorAll('[data-set-lang]');
  const motionBtn = document.querySelector('[data-motion]');
  function applyLang(l, announce) {
    d.dataset.lang = l;
    d.lang = l === 'pt' ? 'pt-BR' : 'en';
    langBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.setLang === l)));
    const block = document.querySelector(`[data-lang-block="${l}"]`);
    updateMotionLabel();
    if (announce) live.textContent = l === 'pt' ? 'Idioma alterado para português' : 'Language changed to English';
    observeReveals(block);
  }
  langBtns.forEach((b) => b.addEventListener('click', () => {
    const l = b.dataset.setLang;
    store('lang', l);
    // keep the reader at the same section after switching
    const hash = location.hash.replace(/^#(en|pt)-/, '');
    applyLang(l, true);
    if (hash) history.replaceState(null, '', `#${l}-${hash}`);
  }));

  // ---- Motion toggle ----
  function updateMotionLabel() {
    const reduced = d.classList.contains('reduce-motion');
    const l = d.dataset.lang;
    const label = motionBtn.dataset[`label${l === 'pt' ? 'Pt' : 'En'}${reduced ? 'Off' : 'On'}`];
    motionBtn.querySelector('.motion-label').textContent = label;
    motionBtn.setAttribute('title', label);
    motionBtn.setAttribute('aria-pressed', String(reduced));
  }
  motionBtn.addEventListener('click', () => {
    const reduced = d.classList.toggle('reduce-motion');
    store('motion', reduced ? 'reduce' : 'allow');
    updateMotionLabel();
    if (reduced) document.querySelectorAll('.reveal').forEach((el) => el.classList.add('in'));
  });

  // ---- Reveal on scroll ----
  const io = 'IntersectionObserver' in window
    ? new IntersectionObserver((entries) => entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      }), { rootMargin: '0px 0px -10% 0px', threshold: 0.12 })
    : null;
  function observeReveals(scope) {
    if (!scope) return;
    scope.querySelectorAll('.reveal:not(.in)').forEach((el) => (io ? io.observe(el) : el.classList.add('in')));
  }

  // ---- Scroll-linked hero + progress bar + active nav ----
  let ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const h = window.innerHeight;
      const y = window.scrollY;
      const max = d.scrollHeight - h;
      d.style.setProperty('--progress', max > 0 ? (y / max).toFixed(4) : 0);
      d.style.setProperty('--hero', Math.min(1, y / (h * 0.9)).toFixed(4));
      ticking = false;
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  const navObserver = 'IntersectionObserver' in window ? new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      const link = document.querySelector(`.nav-links a[href="#${e.target.id}"]`);
      if (!link) return;
      link.closest('ul').querySelectorAll('a').forEach((a) => a.removeAttribute('aria-current'));
      link.setAttribute('aria-current', 'true');
    });
  }, { rootMargin: '-45% 0px -50% 0px' }) : null;
  if (navObserver) document.querySelectorAll('main section[id]').forEach((s) => navObserver.observe(s));

  // Move focus to the section heading target for skip/nav links (screen readers + keyboard)
  document.addEventListener('click', (ev) => {
    const a = ev.target.closest('a[href^="#"]');
    if (!a) return;
    const target = document.getElementById(a.getAttribute('href').slice(1));
    if (target && !target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
    if (target) setTimeout(() => target.focus({ preventScroll: true }), 0);
  });

  applyLang(d.dataset.lang || 'en', false);
})();
