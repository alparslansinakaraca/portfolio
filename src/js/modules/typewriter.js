/* modules/typewriter.js – Hero yazı makinesi (roller HTML'deki data-roles="A|B|C" değerinden okunur) */
function initTypewriter() {
  const target = document.querySelector('.typewriter');
  if (!target) return;

  const roles = (target.dataset.roles || '').split('|').filter(Boolean);
  if (!roles.length) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { target.textContent = roles[0]; return; }

  let roleIndex = 0, charIndex = 0, deleting = false;
  const tick = () => {
    const word = roles[roleIndex];
    charIndex += deleting ? -1 : 1;
    target.textContent = word.slice(0, charIndex);

    let delay = deleting ? 45 : 85;
    if (!deleting && charIndex === word.length) { deleting = true; delay = 1400; }
    else if (deleting && charIndex === 0) { deleting = false; roleIndex = (roleIndex + 1) % roles.length; delay = 350; }
    setTimeout(tick, delay);
  };
  tick();
}
