'use strict';
function toggleMenu(force) {
  const menu = document.querySelector('.menu-links');
  const button = document.querySelector('.hamburger-icon');
  if (!menu || !button) return;
  const open = typeof force === 'boolean' ? force : !menu.classList.contains('open');
  menu.classList.toggle('open', open);
  button.classList.toggle('open', open);
  button.setAttribute('aria-expanded', String(open));
}
(() => {
  const root = document.documentElement;
  const themeButton = document.querySelector('.theme-toggle');
  const topButton = document.querySelector('.back-to-top');
  const progress = document.querySelector('.scroll-progress');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  if (!['light','dark'].includes(root.dataset.theme)) root.dataset.theme = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  function updateThemeButton() {
    if (!themeButton) return;
    const dark = root.dataset.theme === 'dark';
    const label = dark ? 'Switch to light theme' : 'Switch to dark theme';
    themeButton.textContent = dark ? '☀' : '☾';
    themeButton.setAttribute('aria-label', label);
    themeButton.title = label;
  }
  updateThemeButton();
  themeButton?.addEventListener('click', () => {
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    updateThemeButton();
    try { localStorage.setItem('theme', root.dataset.theme); } catch (_) {}
  });
  topButton?.addEventListener('click', () => scrollTo({top:0, behavior:motion.matches?'auto':'smooth'}));
  let scheduled = false;
  const sections = [...document.querySelectorAll('main section[id]')];
  const links = [...document.querySelectorAll('#desktop-nav a, #hamburger-nav a')];
  function updateScroll() {
    const range = root.scrollHeight - innerHeight;
    if (progress) progress.style.transform = `scaleX(${range > 0 ? Math.max(0,Math.min(1,scrollY/range)) : 0})`;
    topButton?.classList.toggle('visible', scrollY > 500);
    const current = sections.filter(s=>s.getBoundingClientRect().top <= 150).at(-1);
    links.forEach(link=>{
      const active = !!current && link.hash === '#'+current.id;
      link.classList.toggle('active',active);
      if(active) link.setAttribute('aria-current','location'); else link.removeAttribute('aria-current');
    });
    scheduled=false;
  }
  function schedule(){if(!scheduled){scheduled=true;requestAnimationFrame(updateScroll);}}
  addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule);addEventListener('load',schedule);updateScroll();
  document.addEventListener('keydown', event=>{if(event.key==='Escape' && document.querySelector('.menu-links.open')){toggleMenu(false);document.querySelector('.hamburger-icon')?.focus();}});
  document.addEventListener('click',event=>{if(!event.target.closest('.hamburger-menu'))toggleMenu(false);});
  if ('IntersectionObserver' in window && !motion.matches) {
    const observer = new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('revealed');observer.unobserve(entry.target);}}),{threshold:.08});
    document.querySelectorAll('main section:not(#profile) .title, main section:not(#profile) .details-container, #about .section__pic-container, #contact .contact-info-container').forEach(el=>{if(el.getBoundingClientRect().top>innerHeight){el.classList.add('reveal-pending');observer.observe(el);}});
  }
})();
