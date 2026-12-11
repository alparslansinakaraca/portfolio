/* modules/ui.js – Küçük arayüz fonksiyonları */

/** Footer'daki yıl bilgisini günceller. */
function initFooterYear() {
  document.querySelectorAll('.year').forEach((el) => { el.textContent = new Date().getFullYear(); });
}

/** Yukarı çık butonu. */
function initBackToTop() {
  const button = document.querySelector('.back-to-top');
  if (!button) return;
  button.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  const toggle = () => button.classList.toggle('is-visible', window.scrollY > 600);
  window.addEventListener('scroll', toggle, { passive: true });
  toggle();
}

/** "Diğer hizmetler" listesinde o an açık olan hizmeti gizler (data-hide-if === data-service). */
function removeCurrentItems() {
  document.querySelectorAll('[data-hide-if]').forEach((item) => {
    if (item.dataset.hideIf && item.dataset.hideIf === item.dataset.service) item.remove();
  });
}

/** Adres çubuğunda #bolum varsa, bileşenler yüklendikten sonra oraya kaydırır. */
function scrollToHash() {
  if (!window.location.hash) return;
  const target = document.getElementById(window.location.hash.slice(1));
  if (target) setTimeout(() => target.scrollIntoView(), 50);
}
