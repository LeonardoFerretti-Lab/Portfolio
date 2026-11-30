/* Leonardo Ferretti — Portfolio v2 «nero/oro» (Due capitoli)
   Header, menu mobile, sezione attiva, cambio lingua, Privacy & Cookie Policy, lightbox. Usato sia dalla pagina inglese
   (v2-nero-oro/index.html) sia da quella italiana (v2-nero-oro/it/index.html).
   L'apertura delle porte e lo scorrimento della giuntura sono solo CSS. */
(() => {
  'use strict';

  const root = document.documentElement;
  const isEn = root.lang === 'en';

  /* ---------- Anno nel footer ---------- */
  const year = document.querySelector('[data-year]');
  if (year) year.textContent = new Date().getFullYear();

  /* ---------- Header al scroll ---------- */
  const header = document.querySelector('[data-header]');
  const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 24);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* ---------- Menu mobile ---------- */
  const toggle = document.querySelector('[data-nav-toggle]');
  const nav = document.querySelector('[data-nav]');
  const toggleLabel = toggle.querySelector('.visually-hidden');

  const setNav = (open) => {
    toggle.setAttribute('aria-expanded', String(open));
    toggleLabel.textContent = isEn
      ? (open ? 'Close the menu' : 'Open the menu')
      : (open ? 'Chiudi il menu' : 'Apri il menu');
    nav.classList.toggle('is-open', open);
    root.classList.toggle('nav-open', open);
  };

  toggle.addEventListener('click', () => setNav(toggle.getAttribute('aria-expanded') !== 'true'));
  nav.addEventListener('click', (e) => { if (e.target.closest('a')) setNav(false); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
      setNav(false);
      toggle.focus();
    }
  });
  window.matchMedia('(min-width: 1000px)').addEventListener('change', (e) => { if (e.matches) setNav(false); });

  /* ---------- Sezione attiva nel menu ----------
     Osserva sezioni e progetti in una fascia al centro dello schermo: il più interno vince
     (un progetto prima della sua sezione). L'id resta in memoria per il cambio lingua,
     senza toccare l'indirizzo né la cronologia. */
  const navLinks = [...nav.querySelectorAll('a[href^="#"]')];
  const linkById = new Map(navLinks.map((a) => [a.getAttribute('href').slice(1), a]));
  let currentId = '';

  if ('IntersectionObserver' in window) {
    const inView = new Set();
    const update = () => {
      const el = [...inView].sort((a, b) => (a.contains(b) ? 1 : b.contains(a) ? -1 : 0))[0];
      currentId = el && el.id !== 'top' ? el.id : '';
      const section = el ? el.closest('section[id]') : null;
      navLinks.forEach((a) => a.removeAttribute('aria-current'));
      const link = section && linkById.get(section.id);
      if (link) link.setAttribute('aria-current', 'location');
    };
    const spy = new IntersectionObserver((entries) => {
      entries.forEach((entry) => (entry.isIntersecting ? inView.add(entry.target) : inView.delete(entry.target)));
      update();
    }, { rootMargin: '-45% 0px -50% 0px' });
    document.querySelectorAll('main section[id], main article[id]').forEach((el) => spy.observe(el));
  }

  /* ---------- Cambio lingua ----------
     Le due versioni hanno gli stessi id (#ux-ui, #demo-it, #contatti…): al clic il link
     dell'altra lingua punta alla sezione che si sta guardando, altrimenti all'hash dell'indirizzo. */
  document.querySelectorAll('[data-lang-link]').forEach((a) => {
    a.addEventListener('click', () => {
      const id = currentId || location.hash.slice(1);
      a.href = a.href.split('#')[0] + (id ? `#${id}` : '');
    });
  });

  /* ---------- Privacy & Cookie Policy ---------- */
  const policy = document.querySelector('[data-policy]');
  if (policy) {
    const closePolicy = () => {
      if (typeof policy.close === 'function') policy.close();
      else policy.removeAttribute('open');
    };
    document.querySelectorAll('[data-policy-open]').forEach((b) => b.addEventListener('click', () => {
      if (typeof policy.showModal === 'function') policy.showModal();
      else policy.setAttribute('open', '');
      policy.querySelector('.policy__body').scrollTop = 0;
      policy.querySelector('[data-policy-close]').focus();
    }));
    policy.querySelectorAll('[data-policy-close]').forEach((b) => b.addEventListener('click', closePolicy));
    // Clic sullo sfondo scuro = chiusura (Esc è gestito dal browser)
    policy.addEventListener('click', (e) => { if (e.target === policy) closePolicy(); });
  }

  /* ---------- Lightbox ----------
     Ogni progetto è un gruppo (data-gallery); l'ultima voce dei progetti UX/UI
     e di Calendart è la slide completa della presentazione (link di testo con data-alt). */
  const dialog = document.querySelector('[data-lightbox]');
  if (!dialog || typeof dialog.showModal !== 'function') return; // senza <dialog> i link aprono l'immagine

  // l'immagine del visualizzatore nasce qui: nel markup non c'è un <img> senza src
  const lbImg = document.createElement('img');
  lbImg.className = 'lightbox__img';
  lbImg.alt = '';
  dialog.querySelector('.lightbox__figure').prepend(lbImg);
  const lbCaption = dialog.querySelector('[data-lb-caption]');
  const lbCount = dialog.querySelector('[data-lb-count]');
  const btnPrev = dialog.querySelector('[data-lb-prev]');
  const btnNext = dialog.querySelector('[data-lb-next]');
  const btnClose = dialog.querySelector('[data-lb-close]');

  let items = [];
  let index = 0;
  let opener = null;

  const show = (i) => {
    index = (i + items.length) % items.length;
    const link = items[index];
    const thumb = link.querySelector('img');
    lbImg.classList.add('is-loading');
    lbImg.onload = () => lbImg.classList.remove('is-loading');
    lbImg.src = link.getAttribute('href');
    lbImg.alt = link.dataset.alt || (thumb ? thumb.alt : '');
    lbCaption.textContent = link.dataset.caption || '';
    lbCount.textContent = items.length > 1 ? `${index + 1} / ${items.length}` : '';
    btnPrev.hidden = btnNext.hidden = items.length < 2;
  };

  document.addEventListener('click', (e) => {
    const link = e.target.closest('a[data-gallery]');
    if (!link || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    items = [...document.querySelectorAll(`a[data-gallery="${link.dataset.gallery}"]`)];
    opener = link;
    show(items.indexOf(link));
    dialog.showModal();
    root.classList.add('lb-open');
    btnClose.focus();
  });

  btnPrev.addEventListener('click', () => show(index - 1));
  btnNext.addEventListener('click', () => show(index + 1));
  btnClose.addEventListener('click', () => dialog.close());

  dialog.addEventListener('keydown', (e) => {
    if (items.length < 2) return;
    if (e.key === 'ArrowLeft') { e.preventDefault(); show(index - 1); }
    if (e.key === 'ArrowRight') { e.preventDefault(); show(index + 1); }
  });

  // Clic fuori dall'immagine chiude
  dialog.addEventListener('click', (e) => {
    if (e.target === dialog || e.target.classList.contains('lightbox__inner') || e.target.classList.contains('lightbox__figure')) {
      dialog.close();
    }
  });

  // Swipe su touch
  let touchX = null;
  dialog.addEventListener('touchstart', (e) => { touchX = e.changedTouches[0].clientX; }, { passive: true });
  dialog.addEventListener('touchend', (e) => {
    if (touchX === null || items.length < 2) return;
    const dx = e.changedTouches[0].clientX - touchX;
    if (Math.abs(dx) > 50) show(index + (dx < 0 ? 1 : -1));
    touchX = null;
  });

  dialog.addEventListener('close', () => {
    root.classList.remove('lb-open');
    lbImg.removeAttribute('src');
    if (opener) opener.focus();
  });
})();
