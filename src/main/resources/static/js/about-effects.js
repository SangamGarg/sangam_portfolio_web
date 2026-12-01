'use strict';
(() => {
  const section = document.getElementById('about');
  if (!section) return;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const fine = matchMedia('(hover: hover) and (pointer: fine)');
  const targets = [...section.querySelectorAll('[data-about-reveal]')];
  const running = new Map();
  let visible = false;
  let revealObserver;
  function finishCounters() {
    for (const [el, job] of running) { cancelAnimationFrame(job.frame); el.textContent = job.original; }
    running.clear();
  }
  function count(el) {
    if (motion.matches || el.dataset.aboutCounted || document.hidden) return;
    const original = el.textContent.trim();
    const match = /^(\d+(?:\.\d+)?)(\+?)$/.exec(original);
    if (!match) return; // Preserve unexpected or nonnumeric server values verbatim.
    el.dataset.aboutCounted = 'true';
    const value = Number(match[1]);
    if (!Number.isFinite(value)) return;
    const decimals = (match[1].split('.')[1] || '').length;
    const job = {original, frame:0};
    let start;
    function tick(now) {
      start ??= now;
      const t = Math.min(1,(now-start)/950);
      el.textContent = (value*(1-Math.pow(1-t,3))).toFixed(decimals)+match[2];
      if (t < 1 && !motion.matches && !document.hidden) job.frame=requestAnimationFrame(tick);
      else { el.textContent=original; running.delete(el); }
    }
    running.set(el,job); job.frame=requestAnimationFrame(tick);
  }
  function show(el) {
    el.classList.remove('about-wait'); el.classList.add('about-shown');
    el.querySelectorAll('[data-about-count]').forEach(count);
  }
  function active() { section.classList.toggle('about-active',visible && !motion.matches && !document.hidden); }
  if ('IntersectionObserver' in window) {
    const visibility = new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;active();if(!visible)finishCounters();});
    visibility.observe(section);
    if (!motion.matches) {
      revealObserver = new IntersectionObserver(entries=>entries.forEach(entry=>{
        if(entry.isIntersecting){show(entry.target);revealObserver.unobserve(entry.target);}
      }),{threshold:.08});
      targets.forEach(el=>{if(el.getBoundingClientRect().top>innerHeight)el.classList.add('about-wait');revealObserver.observe(el);});
    }
  }
  section.querySelectorAll('.about-card').forEach(card=>{
    let frame=0, point;
    card.addEventListener('pointermove',event=>{
      if(motion.matches || !fine.matches || event.pointerType!=='mouse')return;
      point=[event.clientX,event.clientY];
      if(!frame)frame=requestAnimationFrame(()=>{frame=0;const rect=card.getBoundingClientRect();card.style.setProperty('--about-x',`${point[0]-rect.left}px`);card.style.setProperty('--about-y',`${point[1]-rect.top}px`);});
    },{passive:true});
    card.addEventListener('pointerleave',()=>{cancelAnimationFrame(frame);frame=0;card.style.removeProperty('--about-x');card.style.removeProperty('--about-y');});
  });
  document.addEventListener('visibilitychange',()=>{active();if(document.hidden)finishCounters();});
  motion.addEventListener('change',()=>{active();if(motion.matches){revealObserver?.disconnect();finishCounters();targets.forEach(el=>el.classList.remove('about-wait'));}});
})();
