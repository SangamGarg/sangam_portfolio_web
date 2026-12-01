/* Skills V2: enhances server-rendered content; no external requests. */
(() => {
    const root = document.getElementById('skills');
    if (!root) return;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const mouse = matchMedia('(hover: hover) and (pointer: fine)');
    const cards = [...root.querySelectorAll('.skill-card')];
    const controls = root.querySelector('.skills-controls');
    const grid = root.querySelector('.skills-grid');
    const search = root.querySelector('input[type=search]');
    const filters = [...root.querySelectorAll('[data-skill-filter]')];
    const ns = 'http://www.w3.org/2000/svg';
    // Local, stylized technology marks and semantic fallback icons.
    const marks = {
        android: '<path fill="#3ddc84" d="M2 17a10 10 0 0 1 20 0Z"/><path stroke="#3ddc84" stroke-width="1.5" d="m5 4 3 5m11-5-3 5"/><circle fill="#183c30" cx="7" cy="13" r="1"/><circle fill="#183c30" cx="17" cy="13" r="1"/>',
        kotlin: '<path fill="#8055ff" d="M2 2h20L12 12 22 22H2Z"/><path fill="#ff7849" d="M2 2h20L2 22Z"/>',
        java: '<path stroke="#ed8845" fill="none" stroke-width="1.5" d="M10 11C3 6 18 7 12 1m3 10c-4-3 5-5 4-8"/><path stroke="#579ad5" fill="none" stroke-width="1.5" d="M4 13h13v4c0 5-13 5-13 0Zm13 1h3c4 0 2 5-3 5M2 23h20"/>',
        spring: '<path fill="#6db33f" d="M22 2C17 7 10 2 4 8-2 15 5 23 13 22 22 20 24 11 22 2Z"/><path stroke="#fff" fill="none" stroke-width="1.5" d="M3 21c7-6 12-5 17-13"/>',
        compose: '<path fill="#4285f4" d="m12 1 10 6v10l-10 6L2 17V7Z"/><path fill="#3ddc84" d="m12 1 10 6-10 6L2 7Z"/><path fill="#fff" d="m12 8 5 3v5l-5 3-5-3v-5Z"/>',
        docker: '<path fill="#2496ed" d="M1 12h16c1-2 3-2 6-1-1 3-3 4-5 4-2 6-7 8-12 6-4-1-5-5-5-9Z"/><path stroke="#2496ed" stroke-width="3" d="M3 8h3m1 0h3m1 0h3m1 0h3M7 4h3m1 0h3m1 0h3m-3-4h3"/>',
        firebase: '<path fill="#ffca28" d="m3 18 3-17 5 9 4-7 6 15-9 5Z"/><path fill="#f57c00" d="m3 18 8-8 4-7 6 15-9 5Z"/>',
        mongodb: '<path fill="#47a248" d="M12 1c-1 5-8 8-7 14 1 4 5 6 7 6 3-1 7-4 7-8 0-5-5-8-7-12Z"/><path stroke="#386e36" d="M12 10v14"/>',
        mysql: '<path fill="none" stroke="#1684a5" stroke-width="1.8" d="M2 4c6 0 10 2 13 6 3 0 5 2 7 5-4-1-5 0-6 1 0 3 3 5 4 6-7-3-10-8-11-12L2 4Z"/><circle cx="8" cy="7" r="1" fill="#1684a5"/>',
        sqlite: '<rect x="2" y="3" width="19" height="19" rx="3" fill="#1684b0"/><path fill="#fff" d="M6 19C8 9 12 4 23 1c-1 6-6 13-14 16l-3 5Z"/>',
        github: '<path fill="currentColor" d="M12 1a11 11 0 0 0-3.5 21.4v-3c-3 .7-3.5-1.3-4-2-.5-.7-1-1-1-1.4 1.4-.4 2 .8 2.5 1.3.8.9 1.7.5 2.5.3.1-.8.4-1.4.8-1.7-4-.5-6-2-6-5.5 0-1.7.6-2.9 1.7-4-.3-1-.2-2.3.2-3.2 1.5 0 2.6.6 3.5 1.2a12 12 0 0 1 6.6 0c1-.6 2-1.2 3.5-1.2.4.9.5 2.3.2 3.2 1.1 1.1 1.7 2.3 1.7 4 0 3.5-2 5-6 5.5.6.6.9 1.3.9 2.5v4A11 11 0 0 0 12 1Z"/>',
        postman: '<circle cx="12" cy="12" r="11" fill="#ff6c37"/><path stroke="#fff" stroke-width="1.8" stroke-linecap="round" d="m6 18 12-12m-8 8 4 1m-2-3-1-4"/>',
        intellij: '<path fill="#fa4f7e" d="M1 1h14l8 9-8 13H1Z"/><path fill="#3987ff" d="m14 1 9 4v18H12Z"/><rect x="4" y="4" width="16" height="16" fill="#151515"/><path stroke="#fff" stroke-width="2" d="M8 7v6m4-6h4v4q0 4-4 2M7 17h7"/>',
        hibernate: '<path fill="#59666c" d="m1 7 6-6h10l-6 6-4 7Z"/><path fill="#b59a58" d="m23 17-6 6H7l6-6 4-7Z"/>',
        thymeleaf: '<rect x="2" y="2" width="20" height="20" rx="4" fill="#17683e"/><path fill="#fff" d="M5 18c-2-8 5-12 14-12-1 9-7 13-14 12Z"/><path stroke="#17683e" d="m5 19 11-10"/>',
        phone: '<rect x="6" y="2" width="12" height="20" rx="3"/><path d="M10 18h4"/>',
        code: '<path d="m8 6-6 6 6 6m8-12 6 6-6 6m-2-15-4 18"/>',
        terminal: '<rect x="2" y="3" width="20" height="18" rx="3"/><path d="m6 8 4 4-4 4m7 0h5"/>',
        database: '<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v14c0 4 18 4 18 0V5M3 12c0 4 18 4 18 0"/>',
        layers: '<path d="m12 2 10 5-10 5L2 7Zm-10 10 10 5 10-5M2 17l10 5 10-5"/>',
        network: '<rect x="9" y="2" width="6" height="6" rx="1"/><rect x="2" y="16" width="6" height="6" rx="1"/><rect x="16" y="16" width="6" height="6" rx="1"/><path d="M12 8v4H5v4m7-4h7v4"/>',
        test: '<path d="M9 2h6m-5 0v7L4 19q-1 3 2 3h12q3 0 2-3L14 9V2M7 16h10"/>',
        flow: '<path d="M2 8h15l-4-4m4 4-4 4M22 16H7l4-4m-4 4 4 4"/>',
        brain: '<path d="M12 4C6-1 1 6 4 10c-5 4 0 11 5 9l3 3 3-3c5 2 10-5 5-9 3-4-2-11-8-6Zm0 0v18M4 10h4m8 0h4"/>',
        cube: '<path d="m12 2 10 5v10l-10 5-10-5V7Zm0 10 10-5M12 12 2 7m10 5v10"/>',
        file: '<path d="M5 2h9l5 5v15H5Zm9 0v6h5M8 12h8m-8 4h8"/>'
    };
    const semantic = new Set(['phone','code','terminal','database','layers','network','test','flow','brain','cube','file']);
    const categories = {android:'phone',java:'code',tools:'terminal',database:'database',others:'layers'};
    const iconFor = name => {
        const n = name.toLowerCase();
        const rules = [/android studio|android sdk/, /kotlin/, /jetpack compose/, /^java$/, /spring/, /docker/, /firebase/, /mongodb/, /mysql/, /sqlite/, /github/, /postman/, /intellij/, /hibernate/, /thymeleaf/, /room|database/, /test/, /ml kit/, /ar core/, /coroutine|flow/, /api|web services|socket|retrofit|broadcast|services|servlet/, /pattern|architecture|injection|hilt|object-oriented|data structures/, /xml|json|jsp|content provider/, /activities/];
        const icons = ['android','kotlin','compose','java','spring','docker','firebase','mongodb','mysql','sqlite','github','postman','intellij','hibernate','thymeleaf','database','test','brain','cube','flow','network','layers','file','phone'];
        const index = rules.findIndex(r => r.test(n));
        return index < 0 ? 'code' : icons[index];
    };
    function icon(target, key) {
        const svg = document.createElementNS(ns,'svg');
        svg.setAttribute('viewBox','0 0 24 24');
        svg.setAttribute('aria-hidden','true');
        svg.setAttribute('focusable','false');
        if (semantic.has(key)) { svg.setAttribute('fill','none'); svg.setAttribute('stroke','currentColor'); svg.setAttribute('stroke-width','1.65'); svg.setAttribute('stroke-linecap','round'); svg.setAttribute('stroke-linejoin','round'); }
        // Only constant SVG strings above are inserted, never server data.
        svg.innerHTML = marks[key] || marks.code;
        target.replaceChildren(svg);
    }
    const entries = cards.map(card => {
        icon(card.querySelector('.skill-category-icon'), categories[card.dataset.skillCategory] || 'layers');
        const chips = [...card.querySelectorAll('.skill-chip')].map((el,i) => {
            const name = el.querySelector('.skill-name').textContent.trim();
            icon(el.querySelector('.skill-icon'),iconFor(name));
            el.style.setProperty('--skill-i',String(Math.min(i,12)));
            return {el,name:name.toLowerCase()};
        });
        const count = card.querySelector('.skill-count');
        count.textContent = `${chips.length} ${chips.length === 1 ? 'skill' : 'skills'}`;
        count.hidden = false;
        return {card,chips,count};
    });
    const total = entries.reduce((sum,e)=>sum+e.chips.length,0);
    const categoryTotal = cards.length;
    const counters = [[root.querySelector('[data-skills-total]'),total],[root.querySelector('[data-skills-categories]'),categoryTotal]];
    counters.forEach(([el,n])=>el.textContent=n);
    let selected='all';
    function apply() {
        const q=search.value.trim().toLowerCase(); let visible=0;
        entries.forEach(({card,chips,count})=>{
            const allowed=selected==='all'||card.dataset.skillCategory===selected;
            let matched=0;
            chips.forEach(({el,name})=>{const show=allowed&&name.includes(q);el.hidden=!show;if(show)matched++;});
            card.hidden=!allowed||(q!==''&&matched===0);
            count.textContent=q ? `${matched} / ${chips.length} skills` : `${chips.length} ${chips.length===1?'skill':'skills'}`;
            visible+=matched;
            if(!card.hidden&&(q||selected!=='all')) {card.classList.remove('skills-wait');card.classList.add('skills-shown');}
        });
        grid.classList.toggle('skills-filtered',Boolean(q)||selected!=='all');
        root.querySelector('.skills-results').textContent=`Showing ${visible} of ${total} skills`;
        root.querySelector('.skills-empty').hidden=visible!==0;
    }
    filters.forEach(btn=>btn.addEventListener('click',()=>{selected=btn.dataset.skillFilter;filters.forEach(b=>b.setAttribute('aria-pressed',String(b===btn)));apply();}));
    search.addEventListener('input',apply); controls.hidden=false; apply();
    let counterFrame=0, counted=false;
    function finishCounters(){cancelAnimationFrame(counterFrame);counters.forEach(([el,n])=>el.textContent=n);}
    function animateCounters(){if(counted)return;counted=true;if(reduced.matches||document.hidden)return;let start;function tick(now){start??=now;const t=Math.min(1,(now-start)/850);counters.forEach(([el,n])=>el.textContent=Math.round(n*(1-(1-t)**3)));if(t<1)counterFrame=requestAnimationFrame(tick);}counterFrame=requestAnimationFrame(tick);}
    let inView=false;
    const sync=()=>{root.classList.toggle('skills-active',inView&&!document.hidden&&!reduced.matches);if(document.hidden||reduced.matches)finishCounters();};
    if('IntersectionObserver' in window){
        const reveal=new IntersectionObserver(items=>items.forEach(({target,isIntersecting})=>{if(!isIntersecting)return;target.classList.remove('skills-wait');target.classList.add('skills-shown');if(target.classList.contains('skills-overview'))animateCounters();reveal.unobserve(target);}),{threshold:.08});
        root.querySelectorAll('[data-skills-reveal]').forEach((el,i)=>{el.style.setProperty('--skills-delay',`${Math.min(i,4)*65}ms`);if(!reduced.matches&&el.getBoundingClientRect().top>innerHeight)el.classList.add('skills-wait');reveal.observe(el);});
        const activity=new IntersectionObserver(([entry])=>{inView=entry.isIntersecting;sync();});activity.observe(root);
    } else {inView=true;sync();}
    document.addEventListener('visibilitychange',sync);reduced.addEventListener('change',()=>{if(reduced.matches)root.querySelectorAll('.skills-wait').forEach(el=>{el.classList.remove('skills-wait');el.classList.add('skills-shown');});sync();});
    cards.forEach(card=>{let frame=0,point;card.addEventListener('pointermove',e=>{if(!mouse.matches||reduced.matches||e.pointerType!=='mouse')return;point=[e.clientX,e.clientY];if(frame)return;frame=requestAnimationFrame(()=>{frame=0;const b=card.getBoundingClientRect();card.style.setProperty('--skill-x',`${point[0]-b.left}px`);card.style.setProperty('--skill-y',`${point[1]-b.top}px`);});});card.addEventListener('pointerleave',()=>{cancelAnimationFrame(frame);frame=0;card.style.removeProperty('--skill-x');card.style.removeProperty('--skill-y');});});
})();
