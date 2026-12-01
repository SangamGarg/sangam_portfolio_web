'use strict';
(() => {
  const hero = document.getElementById('profile');
  if (!hero) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const fine = matchMedia('(hover: hover) and (pointer: fine)');
  const card = hero.querySelector('.section__pic-container');
  const buttons = [...hero.querySelectorAll('.btn-container .btn')];
  const typing = hero.querySelector('.profile-typing');
  const typed = hero.querySelector('.profile-typed');
  const roles = [...hero.querySelectorAll('.sec-texts li')].map(el => el.textContent.trim()).filter(Boolean);
  let timer, role = 0, count = 0, deleting = false, visible = true;
  function stopTyping() { clearTimeout(timer); }
  function tick() {
    if (reduced.matches || !visible || document.hidden || !roles.length || !typed) return;
    const letters = Array.from(roles[role]);
    count += deleting ? -1 : 1;
    typed.textContent = letters.slice(0, count).join('');
    let delay = deleting ? 38 : 75;
    if (!deleting && count === letters.length) { deleting = true; delay = 1700; }
    else if (deleting && count === 0) { deleting = false; role = (role + 1) % roles.length; delay = 250; }
    timer = setTimeout(tick, delay);
  }
  function syncTyping() {
    stopTyping();
    if (!typing || !typed || !roles.length) return;
    typing.hidden = reduced.matches;
    if (!reduced.matches && visible && !document.hidden) timer = setTimeout(tick, 120);
  }
  function resetCard() { card?.style.setProperty('--profile-rx','0deg'); card?.style.setProperty('--profile-ry','0deg'); }
  function resetButton(btn) { btn.style.setProperty('--mag-x','0px'); btn.style.setProperty('--mag-y','0px'); }
  // Stable untransformed bounds are captured on pointer entry to avoid feedback jitter.
  function track(el, update, reset) {
    let bounds, frame = 0, x = 0, y = 0;
    const clear = () => { cancelAnimationFrame(frame); frame = 0; bounds = null; reset(); };
    el.addEventListener('pointerenter', e => { if (fine.matches && !reduced.matches && e.pointerType === 'mouse') bounds = el.getBoundingClientRect(); });
    el.addEventListener('pointermove', e => {
      if (!bounds || reduced.matches || !fine.matches || e.pointerType !== 'mouse') return;
      x = Math.max(-1, Math.min(1, (e.clientX - bounds.left) / bounds.width * 2 - 1));
      y = Math.max(-1, Math.min(1, (e.clientY - bounds.top) / bounds.height * 2 - 1));
      if (!frame) frame = requestAnimationFrame(() => { frame = 0; update(x,y); });
    });
    ['pointerleave','pointercancel','blur'].forEach(event => el.addEventListener(event,clear));
    reduced.addEventListener('change',clear); fine.addEventListener('change',clear);
    window.addEventListener('resize',clear,{passive:true});
  }
  if (card) track(card,(x,y)=>{card.style.setProperty('--profile-rx',`${-y*6}deg`);card.style.setProperty('--profile-ry',`${x*6}deg`);},resetCard);
  buttons.forEach(btn=>track(btn,(x,y)=>{btn.style.setProperty('--mag-x',`${x*5}px`);btn.style.setProperty('--mag-y',`${y*5}px`);},()=>resetButton(btn)));
  if ('IntersectionObserver' in window) new IntersectionObserver(entries => {
    visible = entries[0].isIntersecting; hero.classList.toggle('profile-offscreen',!visible); syncTyping();
  }).observe(hero);
  reduced.addEventListener('change',syncTyping);
  document.addEventListener('visibilitychange',syncTyping);
  syncTyping();
})();
