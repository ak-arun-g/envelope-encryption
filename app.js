(() => {

  // Theme Toggle (shared by all pages)
  const root = document.documentElement;
  const themeBtn = document.getElementById('theme-toggle');
  let savedTheme = null;
  try { savedTheme = localStorage.getItem('ew-color-mode'); } catch (e) {}
  if (savedTheme === 'light' || savedTheme === 'dark') {
    root.setAttribute('data-theme', savedTheme);
  }

  if (!savedTheme && window.matchMedia) {
    window.matchMedia('(prefers-color-scheme: light)').addEventListener('change', (e) => {
      let stored = null;
      try { stored = localStorage.getItem('ew-color-mode'); } catch (err) {}
      if (stored) return;
      root.setAttribute('data-theme', e.matches ? 'light' : 'dark');
      syncThemeButton();
    });
  }

  function isLightActive() {
    return root.getAttribute('data-theme') === 'light';
  }

  function syncThemeButton() {
    if (!themeBtn) return;
    const light = isLightActive();
    themeBtn.setAttribute('aria-label', light ? 'Switch to dark grey theme' : 'Switch to light grey theme');
    themeBtn.title = light ? 'Switch to dark grey theme' : 'Switch to light grey theme';
    themeBtn.innerHTML = light
      ? '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>'
      : '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>';
  }

  if (themeBtn) {
    syncThemeButton();
    themeBtn.addEventListener('click', () => {
      const next = isLightActive() ? 'dark' : 'light';
      root.setAttribute('data-theme', next);
      try { localStorage.setItem('ew-color-mode', next); } catch (e) {}
      syncThemeButton();
    });
  }

  // Mobile navigation
  const menuBtn = document.getElementById('menu-toggle');
  const primaryNav = document.getElementById('primary-nav');
  if (menuBtn && primaryNav) {
    const setMenu = (open) => {
      primaryNav.classList.toggle('is-open', open);
      menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      menuBtn.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
    };
    menuBtn.addEventListener('click', () => setMenu(!primaryNav.classList.contains('is-open')));
    primaryNav.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });
  }

  // Back to top (all pages)
  const topBtn = document.getElementById('to-top');
  if (topBtn) {
    window.addEventListener('scroll', () => { topBtn.hidden = window.scrollY < 600; }, { passive: true });
    topBtn.addEventListener('click', () => window.scrollTo({ top: 0 }));
  }

  // Highlight current section in the header nav
  const navAnchors = Array.from(document.querySelectorAll('.nav-links a[href^="#"]'));
  if (navAnchors.length && 'IntersectionObserver' in window) {
    const spy = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) {
          navAnchors.forEach((a) => a.classList.toggle('is-active', a.getAttribute('href') === '#' + en.target.id));
        }
      });
    }, { rootMargin: '-80px 0px -60% 0px' });
    navAnchors.forEach((a) => {
      const sec = document.getElementById(a.getAttribute('href').slice(1));
      if (sec) spy.observe(sec);
    });
  }

  // Copy to Clipboard
  document.querySelectorAll('[data-copy-target]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const targetId = btn.getAttribute('data-copy-target');
      const target = document.getElementById(targetId);
      if (!target) return;
      try {
        await navigator.clipboard.writeText(target.textContent.trim());
        const original = btn.textContent;
        btn.textContent = 'Copied';
        setTimeout(() => {
          btn.textContent = original;
        }, 1500);
      } catch {
        btn.textContent = 'Ctrl+C';
      }
    });
  });

  // Sizing calculator (performance page). Baseline values are measured, see the tables above it.
  const calc = document.getElementById('sizing-form');
  if (calc) {
    const field = (id) => Number(document.getElementById(id).value);
    const update = () => {
      const option = document.getElementById('calc-key').selectedOptions[0];
      const speedRatio = Number(calc.dataset.signs) / field('calc-signs');
      const cores = (field('calc-rps') * Number(option.value) * speedRatio) / 1000 / (field('calc-util') / 100);
      document.getElementById('calc-result').textContent =
        Number.isFinite(cores) && cores > 0 ? `${Math.max(1, Math.ceil(cores))} vCPU` : '–';
    };
    calc.addEventListener('input', update);
    update();
  }
})();
