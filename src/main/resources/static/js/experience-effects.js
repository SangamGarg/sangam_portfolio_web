/* Career V2 — derive enhancements from the rendered server content. */
(() => {
    'use strict';
    const section = document.getElementById('experience');
    if (!section) return;
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const fine = matchMedia('(hover: hover) and (pointer: fine)');
    const entries = [...section.querySelectorAll('.career-entry')];
    const track = section.querySelector('.career-track');
    const reveal = [...section.querySelectorAll('[data-career-reveal]')];
    const technologies = [/\bJava\s+\d+\b/gi,/\bSpring Boot\b/gi,/\bSpring MVC\b/gi,/\bSQL\b/gi,/\bmultithreading\b/gi,/\bAndroid\b/gi,/\bRESTful APIs\b/gi,/\bin-app ads\b/gi,/\bin memory database\b/gi,/\bdatabase indexing\b/gi,/\bWAR\/JAR\b/gi];
    const rules = [
        [/processing throughput/i, 'Higher processing throughput'],
        [/data retrieval times/i, 'Reduction in retrieval time'],
        [/reduction in code complexity/i, 'Less code complexity'],
        [/data processing efficiency/i, 'Improved processing efficiency'],
        [/app-generated revenue/i, 'Increase in app-generated revenue'],
        [/reducing reported issues/i, 'Reduction in reported issues']
    ];
    const make = (tag, cls, text) => { const el = document.createElement(tag); el.className=cls; if(text!==undefined) el.textContent=text; return el; };
    const monthIndex = name => ['jan','feb','mar','apr','may','jun','jul','aug','sep','oct','nov','dec'].indexOf(name.slice(0,3).toLowerCase());
    function monthValue(value) { const m=value.match(/^([A-Za-z]+)\s+(\d{4})$/); if(!m || monthIndex(m[1])<0)return null; return Number(m[2])*12+monthIndex(m[1]); }
    const highlight = /(?:\bover\s+)?\b\d+(?:\.\d+)?%|\b(?:Java\s+\d+|Spring Boot|Spring MVC|SQL|multithreading|Android|RESTful APIs|in-app ads|database indexing|Central KYC)\b/gi;
    const counters = new Map();
    entries.forEach(entry => {
        const designation=entry.querySelector('.career-designation');
        const description=entry.querySelector('.career-description');
        const meta=entry.querySelector('.career-meta');
        const metrics=entry.querySelector('.career-metrics');
        const tech=entry.querySelector('.career-tech');
        const text=description.textContent;
        const date=designation.textContent.match(/\(([^()]+?)\s*[–—-]\s*([^()]+?)\)\s*$/);
        if(date) {
            const current=/^present$/i.test(date[2].trim());
            const from=monthValue(date[1].trim());
            const now=new Date();
            const to=current?now.getFullYear()*12+now.getMonth():monthValue(date[2].trim());
            if(from!==null && to!==null && to>=from){
                designation.textContent=designation.textContent.slice(0,date.index).trimEnd();
                meta.append(make('span','career-date',date[0].slice(1,-1)));
                const months=to-from;
                const duration=[Math.floor(months/12)?`${Math.floor(months/12)} yr`:null,months%12?`${months%12} mo`:null].filter(Boolean).join(' ')||'< 1 mo';
                meta.append(make('span','career-duration',`Approx. ${duration}`));
                if(current)meta.append(make('span','career-status','Current role'));
                meta.hidden=false;
            }
        }
        // Only convert explicitly bulleted descriptions; retain all other text verbatim.
        const lines=text.trim().split(/\r?\n/).filter(line=>line.trim());
        if(lines.length && lines.every(line=>/^\s*•/.test(line))) {
            const list=make('ul','career-bullets');
            lines.forEach((line,i)=>{
                const li=make('li',''); li.style.setProperty('--career-i',i);
                const content=line.replace(/^\s*•\s*/, '');
                let end=0;
                for(const match of content.matchAll(highlight)) {li.append(document.createTextNode(content.slice(end,match.index)),make('strong','',match[0]));end=match.index+match[0].length;}
                li.append(document.createTextNode(content.slice(end))); list.append(li);
            });
            description.replaceWith(list);
        }
        const numbers=[];
        rules.forEach(([pattern,label])=>{
            const line=lines.find(l=>pattern.test(l));
            if(!line)return;
            const matches=[...line.matchAll(/(?:\bover\s+)?(\d+(?:\.\d+)?)%/gi)];
            if(matches.length!==1)return;
            const m=matches[0], prefix=/^over/i.test(m[0])?'>':'', target=Number(m[1]);
            const item=make('div','career-metric');
            const value=make('span','career-number',`${prefix}${m[1]}%`);
            item.append(value,make('span','career-metric-label',label)); metrics.append(item);
            numbers.push({value,target,prefix,precision:(m[1].split('.')[1]||'').length,final:value.textContent});
        });
        if(numbers.length){metrics.hidden=false;counters.set(entry,numbers);}
        const tags=new Map();
        technologies.forEach(pattern=>{for(const m of text.matchAll(pattern))tags.set(m[0].toLowerCase(),m[0]);});
        if(tags.size){tags.forEach(tag=>tech.append(make('span','career-chip',tag)));tech.hidden=false;}
    });
    const animated=new Set(), running=new Map();
    function finish(entry){const frame=running.get(entry);if(frame!==undefined)cancelAnimationFrame(frame);running.delete(entry);counters.get(entry)?.forEach(n=>n.value.textContent=n.final);}
    function count(entry){
        if(animated.has(entry)||!counters.has(entry))return;
        animated.add(entry);
        if(motion.matches||document.hidden){finish(entry);return;}
        let start;
        function tick(now){start??=now;const p=Math.min(1,(now-start)/1000);counters.get(entry).forEach(n=>n.value.textContent=`${n.prefix}${(n.target*(1-(1-p)**3)).toFixed(n.precision)}%`);if(p<1)running.set(entry,requestAnimationFrame(tick));else finish(entry);}
        running.set(entry,requestAnimationFrame(tick));
    }
    let visible=false,scrollFrame=0;
    function update(){scrollFrame=0; if(!track)return;const b=track.getBoundingClientRect();const position=innerHeight*.72;const progress=motion.matches?1:Math.max(0,Math.min(1,(position-b.top)/Math.max(1,b.height)));track.style.setProperty('--career-progress',progress);entries.forEach(e=>e.classList.toggle('career-lit',motion.matches||e.getBoundingClientRect().top+34<=position));}
    function schedule(){if(visible&&!document.hidden&&!scrollFrame)scrollFrame=requestAnimationFrame(update);}
    function sync(){section.classList.toggle('career-active',visible&&!document.hidden&&!motion.matches);schedule();}
    function show(el){el.classList.remove('career-wait');el.classList.add('career-shown');}
    let revealObserver, metricObserver;
    if('IntersectionObserver' in window){
        revealObserver=new IntersectionObserver(items=>items.forEach(item=>{if(item.isIntersecting){show(item.target);revealObserver.unobserve(item.target);}}),{threshold:0,rootMargin:'0px 0px -40px 0px'});
        reveal.forEach((el,i)=>{el.style.setProperty('--career-delay',`${Math.min(i,3)*100}ms`);if(!motion.matches&&el.getBoundingClientRect().top>innerHeight){el.classList.add('career-wait');revealObserver.observe(el);}else show(el);});
        metricObserver=new IntersectionObserver(items=>items.forEach(item=>{if(item.isIntersecting){count(item.target.closest('.career-entry'));metricObserver.unobserve(item.target);}}),{threshold:.15});
        entries.forEach(e=>{if(counters.has(e))metricObserver.observe(e.querySelector('.career-metrics'));});
        new IntersectionObserver(items=>{visible=items[0].isIntersecting;sync();}).observe(section);
    } else {visible=true;reveal.forEach(show);entries.forEach(count);sync();}
    addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule);update();
    const resets=[];
    entries.forEach(entry=>{
        const card=entry.querySelector('.career-card');let frame=0;
        const reset=()=>{cancelAnimationFrame(frame);frame=0;card.style.removeProperty('--career-x');card.style.removeProperty('--career-y');};resets.push(reset);
        card.addEventListener('pointermove',e=>{if(motion.matches||!fine.matches||e.pointerType!=='mouse')return;const x=e.clientX,y=e.clientY;cancelAnimationFrame(frame);frame=requestAnimationFrame(()=>{const b=card.getBoundingClientRect();card.style.setProperty('--career-x',`${x-b.left}px`);card.style.setProperty('--career-y',`${y-b.top}px`);frame=0;});});
        card.addEventListener('pointerleave',reset);card.addEventListener('pointercancel',reset);
    });
    document.addEventListener('visibilitychange',()=>{if(document.hidden){running.forEach((_,entry)=>finish(entry));resets.forEach(fn=>fn());}sync();});
    motion.addEventListener('change',()=>{if(motion.matches){reveal.forEach(show);revealObserver?.disconnect();metricObserver?.disconnect();entries.forEach(entry=>{animated.add(entry);finish(entry);});resets.forEach(fn=>fn());}sync();update();});
    fine.addEventListener('change',()=>resets.forEach(fn=>fn()));
})();
