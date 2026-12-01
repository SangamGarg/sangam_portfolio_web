/* Banners V2 — native browser APIs, no external dependencies. */
(() => {
    'use strict';
    const section = document.getElementById('portfolio');
    if (!section) return;
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const pointer = matchMedia('(hover: hover) and (pointer: fine)');
    const cards = [...section.querySelectorAll('.banner-card')];
    const reveal = [...section.querySelectorAll('[data-banner-reveal]')];
    let visible = false;
    const sync = () => section.classList.toggle('banner-active', visible && !document.hidden && !motion.matches);
    let observer;
    function show(el) { el.classList.remove('banner-wait'); el.classList.add('banner-shown'); }
    if ('IntersectionObserver' in window) {
        observer = new IntersectionObserver(entries => entries.forEach(entry => {
            if (entry.isIntersecting) { show(entry.target); observer.unobserve(entry.target); }
        }), {threshold: .12});
        reveal.forEach(el => { if (!motion.matches && el.getBoundingClientRect().top > innerHeight) { el.classList.add('banner-wait'); observer.observe(el); } else show(el); });
        new IntersectionObserver(entries => { visible = entries[0].isIntersecting; sync(); }).observe(section);
    } else { reveal.forEach(show); }
    document.addEventListener('visibilitychange', sync);
    const resets = [];
    cards.forEach(card => {
        const shell = card.parentElement;
        const cta = card.querySelector('.banner-cta');
        let frame = 0;
        const reset = () => {
            cancelAnimationFrame(frame); frame = 0;
            ['--rx','--ry','--bx','--by'].forEach(prop => card.style.removeProperty(prop));
            ['--mx','--my'].forEach(prop => cta.style.removeProperty(prop));
        };
        resets.push(reset);
        shell.addEventListener('pointermove', event => {
            if (motion.matches || !pointer.matches || event.pointerType !== 'mouse') return;
            const x = event.clientX, y = event.clientY;
            cancelAnimationFrame(frame);
            frame = requestAnimationFrame(() => {
                const b = shell.getBoundingClientRect(), c = cta.getBoundingClientRect();
                const clamp = (v,min,max) => Math.min(max,Math.max(min,v));
                const px = clamp((x-b.left)/b.width,0,1), py = clamp((y-b.top)/b.height,0,1);
                card.style.setProperty('--bx', `${px*100}%`); card.style.setProperty('--by', `${py*100}%`);
                card.style.setProperty('--rx', `${(0.5-py)*8}deg`); card.style.setProperty('--ry', `${(px-0.5)*8}deg`);
                const near = x >= c.left-12 && x <= c.right+12 && y >= c.top-12 && y <= c.bottom+12;
                cta.style.setProperty('--mx', `${near?clamp((x-c.left-c.width/2)*.04,-5,5):0}px`);
                cta.style.setProperty('--my', `${near?clamp((y-c.top-c.height/2)*.12,-4,4):0}px`);
                frame = 0;
            });
        });
        shell.addEventListener('pointerleave', reset);
        shell.addEventListener('pointercancel', reset);
    });
    motion.addEventListener('change', () => { if (motion.matches) { reveal.forEach(show); observer?.disconnect(); resets.forEach(reset => reset()); } sync(); });
    pointer.addEventListener('change', () => resets.forEach(reset => reset()));
    document.addEventListener('visibilitychange', () => { if(document.hidden) resets.forEach(reset => reset()); });
})();
