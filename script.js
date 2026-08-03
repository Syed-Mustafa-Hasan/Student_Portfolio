document.addEventListener('DOMContentLoaded', () => {

  /* ============================================================
     THEME TOGGLE (persisted in localStorage)
     ============================================================ */
  const root = document.documentElement;
  const themeToggle = document.getElementById('theme-toggle');
  const THEME_KEY = 'smh-portfolio-theme';

  function applyTheme(theme) {
    root.setAttribute('data-theme', theme);
    themeToggle.setAttribute('aria-pressed', theme === 'light' ? 'true' : 'false');
    themeToggle.setAttribute('aria-label', theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode');
  }

  const savedTheme = localStorage.getItem(THEME_KEY);
  if (savedTheme) {
    applyTheme(savedTheme);
  } else {
    applyTheme('dark'); // dark is the defined default
  }

  themeToggle.addEventListener('click', () => {
    const current = root.getAttribute('data-theme');
    const next = current === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    localStorage.setItem(THEME_KEY, next);
  });

  /* ============================================================
     MOBILE NAV TOGGLE
     ============================================================ */
  const navToggle = document.getElementById('nav-toggle');
  const navMenu = document.getElementById('nav-menu');
  const navLinks = document.querySelectorAll('[data-nav-link]');

  function closeMenu() {
    navMenu.classList.remove('is-open');
    navToggle.setAttribute('aria-expanded', 'false');
    navToggle.setAttribute('aria-label', 'Open menu');
    document.body.style.overflow = '';
  }

  function openMenu() {
    navMenu.classList.add('is-open');
    navToggle.setAttribute('aria-expanded', 'true');
    navToggle.setAttribute('aria-label', 'Close menu');
    document.body.style.overflow = 'hidden';
  }

  navToggle.addEventListener('click', () => {
    const isOpen = navMenu.classList.contains('is-open');
    isOpen ? closeMenu() : openMenu();
  });

  navLinks.forEach(link => link.addEventListener('click', closeMenu));

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && navMenu.classList.contains('is-open')) closeMenu();
  });

  /* ============================================================
     HEADER SCROLL STATE + ACTIVE NAV LINK
     ============================================================ */
  const header = document.getElementById('site-header');
  const sections = document.querySelectorAll('main section[id]');

  function onScroll() {
    header.classList.toggle('is-scrolled', window.scrollY > 12);
  }
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  if ('IntersectionObserver' in window && sections.length) {
    const navObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const id = entry.target.getAttribute('id');
          navLinks.forEach(link => {
            const match = link.getAttribute('href') === `#${id}`;
            link.classList.toggle('is-active', match);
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
    }, { threshold: 0.15, rootMargin: '0px 0px -60px 0px' });

    revealEls.forEach(el => revealObserver.observe(el));
  } else {
    revealEls.forEach(el => el.classList.add('is-visible'));
  }

  /* ============================================================
     TERMINAL TYPEWRITER EFFECT
     ============================================================ */
  const terminalBody = document.getElementById('terminal-body');
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const terminalLines = [
    { text: '>>> mustafa = Instructor()', type: 'code' },
    { text: '>>> mustafa.teach(python=True)', type: 'code' },
    { text: '"Turning confusion into \'aha!\' moments"', type: 'output' },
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
    cursor.className = 'terminal__cursor';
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

    // clear and loop
    if (!document.hidden) {
      typeTerminal();
    }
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
  const copyBtn = document.getElementById('copy-btn');
  const copyLabel = document.getElementById('copy-btn-label');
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
      copyLabel.textContent = 'Copied!';

      clearTimeout(copyResetTimer);
      copyResetTimer = setTimeout(() => {
        copyBtn.classList.remove('is-copied');
        copyLabel.textContent = 'Copy';
      }, 2200);
    } catch (err) {
      copyLabel.textContent = 'Press Ctrl+C';
    }
  }

  if (copyBtn) copyBtn.addEventListener('click', copyEmail);

  /* ============================================================
     BACK TO TOP
     ============================================================ */
  const backToTop = document.getElementById('back-to-top');
  if (backToTop) {
    backToTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    });
  }

  /* ============================================================
     FOOTER YEAR
     ============================================================ */
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

});