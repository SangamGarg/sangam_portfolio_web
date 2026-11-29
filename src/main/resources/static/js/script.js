function toggleMenu() {
  const menu = document.querySelector('.menu-links');
  const button = document.querySelector('.hamburger-icon');
  const open = menu.classList.toggle('open');
  button.classList.toggle('open', open);
  button.setAttribute('aria-expanded', String(open));
}
(() => {
  const themeButton = document.querySelector('.theme-toggle');
  const topButton = document.querySelector('.back-to-top');
  const progress = document.querySelector('.scroll-progress');
  function updateThemeButton() {
    const dark = document.documentElement.dataset.theme === 'dark';
    const label = dark ? 'Switch to light theme' : 'Switch to dark theme';
    themeButton.textContent = dark ? '?' : '?';
    themeButton.setAttribute('aria-label', label);
    themeButton.title = label;
  }
  updateThemeButton();
  themeButton.addEventListener('click', () => {
    const theme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = theme;
    updateThemeButton();
    try { localStorage.setItem('theme', theme); } catch (e) { /* storage is optional */ }
  });
  topButton.addEventListener('click', () => window.scrollTo({top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'}));
  let scheduled = false;
  function updateScroll() {
    const range = document.documentElement.scrollHeight - innerHeight;
    progress.style.transform = `scaleX(${range > 0 ? scrollY / range : 0})`;
    topButton.classList.toggle('visible', scrollY > 500);
    scheduled = false;
  }
  addEventListener('scroll', () => { if (!scheduled) { requestAnimationFrame(updateScroll); scheduled = true; } }, {passive:true});
  updateScroll();
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && document.querySelector('.menu-links.open')) { toggleMenu(); document.querySelector('.hamburger-icon').focus(); }
  });
  if ('IntersectionObserver' in window) {
    const links = document.querySelectorAll('#desktop-nav a, #hamburger-nav a');
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) links.forEach(link => link.classList.toggle('active', link.hash === '#' + entry.target.id));
    }), {rootMargin:'-25% 0px -65% 0px'});
    document.querySelectorAll('main section[id]').forEach(section => observer.observe(section));
  }
})();
