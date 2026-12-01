/* Projects V2: enhance server-rendered data, without additional requests. */
(() => {
  'use strict';
  const root = document.getElementById('projects');
  if (!root) return;
  const cards = [...root.querySelectorAll('.project-card')];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const pointer = matchMedia('(hover: hover) and (pointer: fine)');
  const tools = root.querySelector('.projects-tools');
  const input = root.querySelector('.projects-search input');
  const filters = root.querySelector('.projects-filters');
  const results = root.querySelector('.projects-results');
  const empty = root.querySelector('.projects-empty');
  const dialog = root.querySelector('.project-lightbox');
  const preview = dialog.querySelector('img');
  const total = root.querySelector('[data-project-total]');
  let selected = 'All', opener = null, visible = false, counterFrame = 0;
  // Only infer technologies explicitly named in the title or rendered alt text.
  const technologies = [ ['Android', /\bandroid\b/i], ['Kotlin', /\bkotlin\b/i], ['MVVM', /\bmvvm\b/i], ['Spring Boot', /\bspring\s+boot\b/i], ['Java', /\bjava\b/i], ['Jetpack Compose', /\bjetpack\s+compose\b/i], ['React', /\breact\b/i], ['Thymeleaf', /\bthymeleaf\b/i], ['Flutter', /\bflutter\b/i], ['Python', /\bpython\b/i], ['JavaScript', /\bjavascript\b/i], ['TypeScript', /\btypescript\b/i] ];
  const allCategories = new Set();
  const data = cards.map((card, i) => {
    const name = card.querySelector('.project-title').textContent.trim();
    const image = card.querySelector('.project-img');
    const text = `${name} ${image.alt || ''}`;
    const tech = technologies.filter(([, pattern]) => pattern.test(text)).map(([label]) => label);
    const categories = [];
    if (/\b(?:app|application|android|mobile)\b/i.test(text)) categories.push('Applications');
    if (/\bandroid\b/i.test(text)) categories.push('Android');
    if (/\bspring\s+boot\b/i.test(text)) categories.push('Spring Boot');
    if (/\bpersonal\s+project\b/i.test(text)) categories.push('Personal');
    if (/\bfreelance\b/i.test(text)) categories.push('Freelance');
    if (/\bdeployed\b/i.test(text)) categories.push('Deployed');
    if (!categories.length) categories.push('Other projects');
    categories.forEach(c => allCategories.add(c));
    card.dataset.projectBrand = /portfolio/i.test(name) ? 'gold' : /quonote/i.test(name) ? 'cyan' : /fitness|muscleplay/i.test(name) ? 'orange' : /indian study/i.test(name) ? 'green' : ['gold','cyan','orange','green'][i % 4];
    const chips = card.querySelector('.project-tech');
    tech.forEach(label => { const chip = document.createElement('span'); chip.className = 'project-chip'; chip.textContent = label; chips.append(chip); });
    chips.hidden = !tech.length;
    card.querySelectorAll('.project-action').forEach(link => {
      const raw = (link.getAttribute('href') || '').trim();
      let valid = false;
      if (raw && !/^(?:#|null|undefined|n\/?a|none|-|javascript:)/i.test(raw)) {
        try { valid = ['http:', 'https:'].includes(new URL(raw, document.baseURI).protocol); } catch (_) { /* invalid */ }
      }
      if (!valid) { link.removeAttribute('href'); link.removeAttribute('target'); link.setAttribute('aria-disabled','true'); link.setAttribute('role','link'); link.setAttribute('title','Link unavailable'); link.querySelector('.project-arrow').hidden = true; link.querySelector('span').textContent += ' unavailable'; }
    });
    const expand = card.querySelector('.project-expand');
    const open = () => {
      if (!image.getAttribute('src') || (image.complete && !image.naturalWidth)) return;
      opener = expand; preview.src = image.currentSrc || image.src; preview.alt = image.alt || name;
      dialog.querySelector('.project-lightbox-caption').textContent = name;
      if (!dialog.open) dialog.showModal();
      dialog.querySelector('.project-close').focus();
    };
    if (typeof dialog.showModal === 'function' && image.getAttribute('src')) {
      expand.hidden = false; expand.setAttribute('aria-label', `View ${name} image fullscreen`);
      expand.addEventListener('click', open);
      image.addEventListener('error', () => { expand.hidden = true; });
      if (image.complete && !image.naturalWidth) expand.hidden = true;
    }
    return {card, categories, search: `${text} ${tech.join(' ')} ${categories.join(' ')}`.toLocaleLowerCase()};
  });
  dialog.querySelector('.project-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });
  dialog.addEventListener('close', () => { preview.removeAttribute('src'); if (opener?.isConnected) opener.focus({preventScroll:true}); opener = null; });
  function filter() {
    const query = input.value.trim().toLocaleLowerCase(); let count = 0;
    data.forEach(item => { const match = (selected === 'All' || item.categories.includes(selected)) && query.split(/\s+/).every(term => item.search.includes(term)); item.card.hidden = !match; if (match) count++; });
    filters.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.category === selected)));
    results.textContent = `Showing ${count} of ${cards.length} projects`;
    empty.hidden = count !== 0;
  }
  ['All', ...allCategories].forEach(category => {
    const button = document.createElement('button'); button.type = 'button'; button.dataset.category = category; button.textContent = category;
    button.addEventListener('click', () => { selected = category; filter(); }); filters.append(button);
  });
  input.addEventListener('input', filter);
  empty.querySelector('button').addEventListener('click', () => { selected = 'All'; input.value = ''; filter(); input.focus(); });
  total.textContent = String(cards.length); tools.hidden = false; filter();
  // Reveal each element once; unenhanced HTML stays visible if JS is unavailable.
  const targets = [root.querySelector('.projects-heading'), tools, ...cards];
  let revealObserver;
  if ('IntersectionObserver' in window && !reduced.matches) {
    revealObserver = new IntersectionObserver(entries => entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.remove('projects-wait'); entry.target.classList.add('projects-shown'); revealObserver.unobserve(entry.target);
    }), {threshold: 0.06});
    targets.forEach((el, i) => { el.style.setProperty('--project-delay', `${Math.min(i % 3, 2) * 90}ms`); if (el.getBoundingClientRect().top > innerHeight) el.classList.add('projects-wait'); revealObserver.observe(el); });
  }
  let counted = false;
  function animateCount() {
    if (counted || reduced.matches || !cards.length) return;
    counted = true; let start;
    const tick = now => { start ??= now; const t = Math.min(1, (now - start)/850); total.textContent = String(Math.round(cards.length * (1 - (1-t)**3))); if (t < 1 && !reduced.matches && !document.hidden && visible) counterFrame = requestAnimationFrame(tick); else total.textContent = String(cards.length); };
    counterFrame = requestAnimationFrame(tick);
  }
  const active = () => root.classList.toggle('projects-active', visible && !document.hidden && !reduced.matches);
  if ('IntersectionObserver' in window) new IntersectionObserver(entries => { visible = entries[0].isIntersecting; active(); if (visible) animateCount(); }, {threshold:0}).observe(root);
  else { visible = true; active(); }
  document.addEventListener('visibilitychange', () => { active(); if (document.hidden) { cancelAnimationFrame(counterFrame); total.textContent = String(cards.length); } });
  // Coalesce pointer updates into one frame, reset when leaving or switching input mode.
  function motion(el, update, reset) {
    let frame = 0, latest = null;
    const clear = () => { cancelAnimationFrame(frame); frame = 0; latest = null; reset(); };
    el.addEventListener('pointermove', e => {
      if (reduced.matches || !pointer.matches || e.pointerType !== 'mouse') return;
      latest = {x:e.clientX,y:e.clientY}; if (frame) return;
      frame = requestAnimationFrame(() => { frame = 0; if (!latest) return; const box = el.getBoundingClientRect(); if (box.width && box.height) update(latest.x-box.left, latest.y-box.top, box); });
    });
    el.addEventListener('pointerleave', clear); el.addEventListener('pointercancel', clear);
    reduced.addEventListener?.('change', clear); pointer.addEventListener?.('change', clear);
    document.addEventListener('visibilitychange', () => { if (document.hidden) clear(); });
  }
  cards.forEach(card => {
    motion(card, (x,y,b) => { const clamp = v => Math.max(-1,Math.min(1,v)); card.style.setProperty('--project-x',`${x}px`); card.style.setProperty('--project-y',`${y}px`); card.style.setProperty('--project-rx',`${-clamp(y/b.height*2-1)*3}deg`); card.style.setProperty('--project-ry',`${clamp(x/b.width*2-1)*3}deg`); }, () => { ['--project-x','--project-y','--project-rx','--project-ry'].forEach(k => card.style.removeProperty(k)); });
    card.querySelectorAll('.project-action[href]').forEach(link => motion(link, (x,y,b) => { link.style.setProperty('--project-mx',`${Math.max(-4,Math.min(4,(x-b.width/2)*.08))}px`); link.style.setProperty('--project-my',`${Math.max(-4,Math.min(4,(y-b.height/2)*.14))}px`); }, () => { link.style.removeProperty('--project-mx'); link.style.removeProperty('--project-my'); }));
  });
  reduced.addEventListener?.('change', () => { active(); if (reduced.matches) { revealObserver?.disconnect(); targets.forEach(el => el.classList.remove('projects-wait')); cancelAnimationFrame(counterFrame); total.textContent = String(cards.length); } });
})();
