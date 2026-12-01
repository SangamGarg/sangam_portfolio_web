'use strict';
(() => {
  const section = document.querySelector('#contact');
  const footer = document.querySelector('.portfolio-footer');
  if (!section || !footer) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const mouse = matchMedia('(hover: hover) and (pointer: fine)');
  const cards = [...section.querySelectorAll('.contact-card')];
  const emailText = section.querySelector('.contact-email-text');
  const copy = section.querySelector('.contact-copy');
  const status = section.querySelector('.contact-copy-status');
  const email = emailText?.textContent.match(/[\w.!#$%&'*+/=?^`{|}~-]+@[\w.-]+\.[a-z]{2,}/i)?.[0];
  if (email && copy && status) {
    copy.hidden = false;
    let noticeTimer;
    copy.addEventListener('click', async () => {
      let success = false;
      try { if (!navigator.clipboard?.writeText) throw new Error('Clipboard unavailable'); await navigator.clipboard.writeText(email); success = true; }
      catch (_) {
        const field = document.createElement('textarea'); field.value = email; field.readOnly = true;
        field.style.cssText = 'position:fixed;left:0;top:0;opacity:0;pointer-events:none';
        document.body.append(field); field.select();
        try { success = document.execCommand('copy'); } catch (_) {} finally { field.remove(); copy.focus({preventScroll:true}); }
      }
      clearTimeout(noticeTimer);
      status.classList.remove('copy-flash'); void status.offsetWidth;
      status.textContent = success ? 'Email address copied!' : 'Could not copy. Select the email address to copy manually.';
      status.classList.add('copy-flash');
      noticeTimer = setTimeout(() => { status.textContent = ''; status.classList.remove('copy-flash'); }, 3200);
    });
  }
  // Progressive enhancement: retain /contact as a same-tab fallback.
  const toggle = section.querySelector('.contact-form-toggle');
  const panel = section.querySelector('#inline-contact-panel');
  const grid = section.querySelector('.contact-grid');
  const closeForm = panel?.querySelector('.contact-form-close');
  if (toggle && panel && grid && closeForm && panel.querySelector('form')) {
    const label = toggle.querySelector('.contact-toggle-label');
    toggle.setAttribute('aria-expanded', 'false');
    const setOpen = open => {
      panel.classList.remove('contact-form-opening');
      panel.hidden = !open;
      grid.classList.toggle('contact-form-open', open);
      toggle.setAttribute('aria-expanded', String(open));
      if (label) label.textContent = open ? 'Close Form' : 'Send Email';
      if (open) {
        if (!reduced.matches) panel.classList.add('contact-form-opening');
        panel.querySelector('input')?.focus({preventScroll:true});
        if (matchMedia('(max-width: 800px)').matches) panel.scrollIntoView({block:'nearest',behavior:reduced.matches?'instant':'smooth'});
      } else toggle.focus({preventScroll:true});
    };
    toggle.addEventListener('click', e => {
      if (e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
      e.preventDefault(); setOpen(panel.hidden);
    });
    closeForm.addEventListener('click', () => setOpen(false));
    panel.addEventListener('keydown', e => { if (e.key === 'Escape') { e.preventDefault(); setOpen(false); } });
    panel.addEventListener('animationend', e => { if (e.target === panel) panel.classList.remove('contact-form-opening'); });
  }
  const year = footer.querySelector('[data-footer-year]');
  if (year) { year.textContent = String(new Date().getFullYear()); year.closest('.footer-copyright').hidden = false; }
  const enabled = e => mouse.matches && !reduced.matches && e.pointerType === 'mouse';
  cards.forEach(card => {
    let frame = 0;
    const reset = () => { cancelAnimationFrame(frame); frame = 0; card.style.setProperty('--contact-rx','0deg'); card.style.setProperty('--contact-ry','0deg'); };
    card.addEventListener('pointermove', e => {
      if (!enabled(e)) return;
      cancelAnimationFrame(frame);
      const x = e.clientX, y = e.clientY;
      frame = requestAnimationFrame(() => {
        const r = card.getBoundingClientRect();
        const px = Math.max(0,Math.min(1,(x-r.left)/r.width)); const py = Math.max(0,Math.min(1,(y-r.top)/r.height));
        card.style.setProperty('--contact-x',`${px*100}%`); card.style.setProperty('--contact-y',`${py*100}%`);
        card.style.setProperty('--contact-rx',`${(.5-py)*6}deg`); card.style.setProperty('--contact-ry',`${(px-.5)*6}deg`);
      });
    });
    card.addEventListener('pointerleave',reset); card.addEventListener('pointercancel',reset);
    reduced.addEventListener?.('change',reset); mouse.addEventListener?.('change',reset);
    card.querySelectorAll('.contact-action,.contact-copy').forEach(button => {
      const resetButton = () => { button.style.removeProperty('--mag-x'); button.style.removeProperty('--mag-y'); };
      button.addEventListener('pointermove',e => { if (!enabled(e)) return; const r=button.getBoundingClientRect(); button.style.setProperty('--mag-x',`${Math.max(-4,Math.min(4,(e.clientX-r.left-r.width/2)*.07))}px`); button.style.setProperty('--mag-y',`${Math.max(-4,Math.min(4,(e.clientY-r.top-r.height/2)*.12))}px`); });
      button.addEventListener('pointerleave',resetButton);button.addEventListener('pointercancel',resetButton);reduced.addEventListener?.('change',resetButton);
    });
  });
  const targets = [...document.querySelectorAll('#contact [data-contact-reveal],.portfolio-footer [data-contact-reveal]')];
  if ('IntersectionObserver' in window) {
    const visible = new Map();
    const sync = () => [section,footer].forEach(el => el.classList.toggle('contact-active',!!visible.get(el)&&!document.hidden&&!reduced.matches));
    const activity = new IntersectionObserver(entries => { entries.forEach(e => visible.set(e.target,e.isIntersecting));sync(); });
    [section,footer].forEach(el => activity.observe(el));
    document.addEventListener('visibilitychange',sync); reduced.addEventListener?.('change',sync);
    const reveal = new IntersectionObserver(entries => entries.forEach(e => { if(e.isIntersecting){e.target.classList.remove('contact-pending');e.target.classList.add('contact-entered');reveal.unobserve(e.target);} }),{threshold:.08});
    if (!reduced.matches) targets.forEach((el,i) => { if(el.getBoundingClientRect().top>innerHeight){el.style.setProperty('--contact-delay',`${Math.min(i,3)*100}ms`);el.classList.add('contact-pending');reveal.observe(el);} });
    reduced.addEventListener?.('change',() => { if(reduced.matches) targets.forEach(el => {el.classList.remove('contact-pending');reveal.unobserve(el);}); });
  }
  const ring = document.querySelector('.back-to-top .footer-ring-value');
  if (ring) {
    let queued = false;
    const draw = () => { queued=false;const range=document.documentElement.scrollHeight-innerHeight;const fraction=range>0?Math.max(0,Math.min(1,scrollY/range)):0;ring.style.strokeDashoffset=String(100-100*fraction); };
    const schedule = () => { if(!queued){queued=true;requestAnimationFrame(draw);} };
    addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule);addEventListener('load',schedule);draw();
    if ('ResizeObserver' in window) new ResizeObserver(schedule).observe(document.body);
  }
})();
