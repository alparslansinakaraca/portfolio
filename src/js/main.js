/* main.js – Giriş noktası: bileşenleri yükler, sonra modülleri başlatır */
document.addEventListener('DOMContentLoaded', async () => {
  const loaded = await loadIncludes();
  if (!loaded) return;

  normalizeHomeLinks();
  removeCurrentItems();
  initHeader();
  initTypewriter();
  initContactForm();
  initFooterYear();
  initBackToTop();
  initReveal();
  scrollToHash();
});
