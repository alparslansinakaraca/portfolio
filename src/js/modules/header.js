/* modules/header.js – Menü davranışları (yalnızca fonksiyonlar) */

/** Ana sayfadayken "index.html#bolum" linklerini "#bolum" yapar (sayfa yenilenmesin). */
function normalizeHomeLinks() {
  if (document.body.dataset.page !== 'home') return;
  document.querySelectorAll('a[href^="index.html#"]').forEach((link) => {
    link.setAttribute('href', link.getAttribute('href').replace('index.html', ''));
  });
}

/** Mobil menü aç/kapat, scroll gölgesi ve aktif bağlantı vurgusu. */
function initHeader() {
  const header = document.querySelector('.site-header');
  const nav = document.querySelector('.site-nav');
  const toggle = document.querySelector('.nav-toggle');
  if (!header || !nav || !toggle) return;

  const icon = toggle.querySelector('i');
  const links = [...nav.querySelectorAll('a')];
  const isHome = document.body.dataset.page === 'home';

  const setOpen = (open) => {
    nav.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    icon.className = open ? 'bx bx-x' : 'bx bx-menu';
  };
  const setActive = (id) => links.forEach((a) => a.classList.toggle('active', a.dataset.id === id));

  toggle.addEventListener('click', () => setOpen(!nav.classList.contains('is-open')));
  links.forEach((a) => a.addEventListener('click', () => setOpen(false)));
  document.addEventListener('click', (e) => { if (!header.contains(e.target)) setOpen(false); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setOpen(false); });

  const onScroll = () => {
    header.classList.toggle('is-scrolled', window.scrollY > 10);
    if (!isHome) return;
    let current = 'home';
    links.forEach(({ dataset }) => {
      const section = document.getElementById(dataset.id);
      if (section && section.getBoundingClientRect().top <= 140) current = dataset.id;
    });
    setActive(current);
  };

  if (!isHome) setActive(document.body.dataset.active);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}
