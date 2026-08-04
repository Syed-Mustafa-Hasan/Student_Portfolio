document.addEventListener('DOMContentLoaded', () => {

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ============================================================
     THEME TOGGLE (persisted in localStorage)
     ============================================================ */
  const root = document.documentElement;
  const themeToggle = document.getElementById('themeToggle');
  const THEME_KEY = 'smh-theme';

  function applyTheme(theme) {
    root.setAttribute('data-theme', theme);
    if (themeToggle) {
      themeToggle.setAttribute('aria-pressed', theme === 'light' ? 'true' : 'false');
      themeToggle.setAttribute('aria-label', theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode');
    }
  }

  applyTheme(root.getAttribute('data-theme') || 'dark');

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      applyTheme(next);
      try { localStorage.setItem(THEME_KEY, next); } catch (e) { /* storage unavailable */ }
    });
  }

  /* ============================================================
     MOBILE NAV TOGGLE
     ============================================================ */
  const navToggle = document.getElementById('navToggle');
  const navMenu = document.getElementById('primaryNav');
  const navLinks = document.querySelectorAll('[data-nav-link]');

  function closeMenu() {
    document.body.classList.remove('nav-open');
    if (navToggle) {
      navToggle.setAttribute('aria-expanded', 'false');
      navToggle.setAttribute('aria-label', 'Open menu');
    }
  }

  function openMenu() {
    document.body.classList.add('nav-open');
    if (navToggle) {
      navToggle.setAttribute('aria-expanded', 'true');
      navToggle.setAttribute('aria-label', 'Close menu');
    }
  }

  if (navToggle && navMenu) {
    navToggle.addEventListener('click', () => {
      document.body.classList.contains('nav-open') ? closeMenu() : openMenu();
    });
  }

  navLinks.forEach(link => link.addEventListener('click', closeMenu));

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && document.body.classList.contains('nav-open')) closeMenu();
  });

  /* ============================================================
     HEADER SCROLL STATE + ACTIVE NAV LINK
     ============================================================ */
  const header = document.getElementById('siteHeader');
  const sections = document.querySelectorAll('main section[id]');

  function onScroll() {
    if (header) header.classList.toggle('is-scrolled', window.scrollY > 12);
  }
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  if ('IntersectionObserver' in window && sections.length) {
    const navObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const id = entry.target.getAttribute('id');
          navLinks.forEach(link => {
            link.classList.toggle('is-active', link.getAttribute('href') === `#${id}`);
          });
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px', threshold: 0 });

    sections.forEach(section => navObserver.observe(section));
  }

  /* ============================================================
     SCROLL-REVEAL ANIMATIONS
     ============================================================ */
  const revealEls = document.querySelectorAll('.reveal');

  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -60px 0px' });

    revealEls.forEach(el => revealObserver.observe(el));
  } else {
    revealEls.forEach(el => el.classList.add('is-visible'));
  }

  /* ============================================================
     TERMINAL TYPEWRITER EFFECT
     ============================================================ */
  const terminalBody = document.getElementById('terminalBody');

  const terminalLines = [
    { text: '>>> mustafa = Instructor()', type: 'code' },
    { text: '>>> mustafa.teach(python=True)', type: 'code' },
    { text: '"Turning confusion into aha moments"', type: 'output' },
    { text: '>>> mustafa.render(scene="blender")', type: 'code' },
    { text: 'Rendering the next idea...', type: 'output' },
    { text: '>>> mustafa.status', type: 'code' },
    { text: '"Building. Learning. Repeating."', type: 'output' }
  ];

  function renderStatic() {
    terminalBody.innerHTML = '';
    terminalLines.forEach(line => {
      const span = document.createElement('span');
      span.className = line.type === 'code' ? 'tk-kw' : 'tk-out';
      span.textContent = line.text;
      terminalBody.appendChild(span);
      terminalBody.appendChild(document.createElement('br'));
    });
  }

  async function typeTerminal() {
    terminalBody.innerHTML = '';
    const cursor = document.createElement('span');
    cursor.className = 'terminal-cursor';
    terminalBody.appendChild(cursor);

    const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

    for (const line of terminalLines) {
      const span = document.createElement('span');
      span.className = line.type === 'code' ? 'tk-kw' : 'tk-out';
      terminalBody.insertBefore(span, cursor);

      for (const char of line.text) {
        span.textContent += char;
        await sleep(line.type === 'code' ? 26 : 14);
      }

      terminalBody.insertBefore(document.createElement('br'), cursor);
      await sleep(line.type === 'code' ? 220 : 420);
    }

    await sleep(2600);
    if (!document.hidden) typeTerminal();
  }

  if (terminalBody) {
    if (prefersReducedMotion) {
      renderStatic();
    } else {
      typeTerminal();
    }
  }

  /* ============================================================
     COPY EMAIL TO CLIPBOARD
     ============================================================ */
  const copyBtn = document.getElementById('copyBtn');
  const copyLabel = document.getElementById('copyBtnLabel');
  const emailAddress = 'mustafa.academics@gmail.com';
  let copyResetTimer = null;

  async function copyEmail() {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(emailAddress);
      } else {
        const textarea = document.createElement('textarea');
        textarea.value = emailAddress;
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
      }

      copyBtn.classList.add('is-copied');
      if (copyLabel) copyLabel.textContent = 'Copied!';

      clearTimeout(copyResetTimer);
      copyResetTimer = setTimeout(() => {
        copyBtn.classList.remove('is-copied');
        if (copyLabel) copyLabel.textContent = 'Copy';
      }, 2200);
    } catch (err) {
      if (copyLabel) copyLabel.textContent = 'Press Ctrl+C';
    }
  }

  if (copyBtn) copyBtn.addEventListener('click', copyEmail);

  /* ============================================================
     ONE OPEN EXPERIENCE ROW AT A TIME (progressive disclosure)
     ============================================================ */
  const indexRows = document.querySelectorAll('.index-row');
  indexRows.forEach(row => {
    row.addEventListener('toggle', () => {
      if (row.open) {
        indexRows.forEach(other => { if (other !== row) other.open = false; });
      }
    });
  });

  /* ============================================================
     FOOTER YEAR
     ============================================================ */
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

});
