/* Certificates V2 — progressive enhancement of existing Thymeleaf data. */
(() => {
 'use strict';
 const root=document.querySelector('#certificates'); if(!root)return;
 const $=s=>root.querySelector(s), cards=[...root.querySelectorAll('.certificate-card')], reduced=matchMedia('(prefers-reduced-motion: reduce)'), fine=matchMedia('(hover:hover) and (pointer:fine)');
 const tools=$('.certificates-tools'), search=$('.certificates-search input'), filters=$('.certificates-filters'), results=$('.certificates-results'), empty=$('.certificates-empty'), dialog=$('.certificate-dialog'), preview=dialog.querySelector('img'), scroll=$('.certificate-image-scroll');
 const total=$('[data-cert-total]'), providerCount=$('[data-cert-providers]');
 let selected='All', gallery=[], index=0, zoom=1, opener=null, visible=false, countFrame=0, counted=false;
 const providers=new Set();
 function url(raw){if(!raw||/^(?:#|null|undefined|none|n\/?a|-|javascript:)/i.test(raw))return null;try{const u=new URL(raw,document.baseURI);return ['http:','https:'].includes(u.protocol)?u:null;}catch{return null;}}
 const data=cards.map(card=>{
   const name=card.querySelector('.certificate-title').textContent.trim(), image=card.querySelector('img'), link=card.querySelector('.certificate-credential');
   const destination=url((link.getAttribute('href')||'').trim()), host=destination?.hostname.toLowerCase()||'', text=`${name} ${image.alt}`;
   // A credential hosting service is not automatically the issuing organization.
   const matches=[];
   if(/\bgoogle\b/i.test(text)||/\bdigital marketing and e-commerce certificate\b/i.test(name)&&/(^|\.)coursera\.org$/.test(host)) matches.push('Google'); // original digital certificate visibly identifies Google
   if(/\budemy\b/i.test(text)||/(^|\.)udemy\.com$/.test(host))matches.push('Udemy');
   if(/\bcoursera\b/i.test(text)||/(^|\.)coursera\.org$/.test(host))matches.push('Coursera');
   if(/\binternshala\b/i.test(text))matches.push('Internshala');
   matches.forEach(p=>providers.add(p));
   card.dataset.certificateBrand=matches.includes('Google')?'google':matches.includes('Udemy')?'udemy':matches.includes('Coursera')?'coursera':matches.includes('Internshala')?'training':'training';
   const provider=card.querySelector('.certificate-provider'); provider.hidden=false; provider.querySelector('span').textContent=matches.length?matches.join(' / '):'Provider not specified';
   if(!destination){link.removeAttribute('href');link.removeAttribute('target');link.setAttribute('aria-disabled','true');link.setAttribute('role','link');link.querySelector('span').textContent='Credential unavailable';link.querySelector('.certificate-arrow').hidden=true;}
   const buttons=[...card.querySelectorAll('.certificate-expand,.certificate-preview')];
   const item={card,name,image,providers:matches.length?matches:['Not specified'],search:`${text} ${matches.join(' ')}`.toLowerCase(),available:!!image.getAttribute('src')};
   function unavailable(){item.available=false;buttons.forEach(b=>b.hidden=true);}
   if(image.complete&&!image.naturalWidth) unavailable();
   image.addEventListener('error',unavailable);
   if(item.available&&typeof dialog.showModal==='function')buttons.forEach(b=>{b.hidden=false;b.setAttribute('aria-label',`Preview ${name}`);b.addEventListener('click',()=>open(item,b));});
   return item;
 });
 function filter(){const terms=search.value.toLowerCase().trim().split(/\s+/);let n=0;data.forEach(item=>{const show=(selected==='All'||item.providers.includes(selected))&&terms.every(t=>item.search.includes(t));item.card.hidden=!show;if(show)n++;});filters.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.provider===selected)));results.textContent=`Showing ${n} of ${data.length} credentials`;empty.hidden=n!==0;}
 ['All',...providers,...(data.some(x=>x.providers.includes('Not specified'))?['Not specified']:[])].forEach(name=>{const b=document.createElement('button');b.type='button';b.dataset.provider=name;b.textContent=name;b.addEventListener('click',()=>{selected=name;filter();});filters.append(b);});
 search.addEventListener('input',filter);empty.querySelector('button').addEventListener('click',()=>{selected='All';search.value='';filter();search.focus();});total.textContent=data.length;providerCount.textContent=providers.size;tools.hidden=false;filter();
 function setZoom(value){zoom=Math.max(1,Math.min(3,value));preview.style.setProperty('--cert-zoom',`${zoom*100}%`);$('[data-cert-reset]').textContent=`${Math.round(zoom*100)}%`;$('[data-cert-minus]').disabled=zoom<=1;$('[data-cert-plus]').disabled=zoom>=3;}
 function display(){const item=gallery[index];if(!item)return;preview.src=item.image.currentSrc||item.image.src;preview.alt=item.image.alt||item.name;$('#certificate-dialog-title').textContent=item.name;$('.certificate-dialog-status').textContent=`Certificate ${index+1} of ${gallery.length}`;$('[data-cert-prev]').disabled=index===0;$('[data-cert-next]').disabled=index===gallery.length-1;setZoom(1);scroll.scrollTop=scroll.scrollLeft=0;}
 function open(item,button){gallery=data.filter(x=>!x.card.hidden&&x.available);index=gallery.indexOf(item);if(index<0)return;opener=button;display();dialog.showModal();$('[data-cert-close]').focus();}
 function step(n){if(index+n>=0&&index+n<gallery.length){index+=n;display();}}
 $('[data-cert-close]').addEventListener('click',()=>dialog.close());$('[data-cert-prev]').addEventListener('click',()=>step(-1));$('[data-cert-next]').addEventListener('click',()=>step(1));$('[data-cert-minus]').addEventListener('click',()=>setZoom(zoom-.25));$('[data-cert-plus]').addEventListener('click',()=>setZoom(zoom+.25));$('[data-cert-reset]').addEventListener('click',()=>setZoom(1));
 dialog.addEventListener('keydown',e=>{if(e.target===scroll)return;if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();step(e.key==='ArrowLeft'?-1:1);}});
 dialog.addEventListener('click',e=>{if(e.target===dialog){const b=dialog.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dialog.close();}});
 dialog.addEventListener('close',()=>{preview.removeAttribute('src');opener?.focus({preventScroll:true});opener=null;});
 const targets=[$('.certificates-heading'),tools,...cards];let observer;
 if('IntersectionObserver'in window&&!reduced.matches){observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.remove('certificates-wait');e.target.classList.add('certificates-shown');observer.unobserve(e.target);}}),{threshold:.06});targets.forEach((el,i)=>{el.style.setProperty('--certificate-delay',`${i%3*90}ms`);if(el.getBoundingClientRect().top>innerHeight)el.classList.add('certificates-wait');observer.observe(el);});}
 function finish(){cancelAnimationFrame(countFrame);total.textContent=data.length;providerCount.textContent=providers.size;}
 function count(){if(counted||reduced.matches)return;counted=true;let start;function tick(now){start??=now;const t=Math.min(1,(now-start)/850),p=1-(1-t)**3;total.textContent=Math.round(data.length*p);providerCount.textContent=Math.round(providers.size*p);if(t<1&&visible&&!document.hidden&&!reduced.matches)countFrame=requestAnimationFrame(tick);else finish();}countFrame=requestAnimationFrame(tick);}
 function active(){root.classList.toggle('certificates-active',visible&&!document.hidden&&!reduced.matches);}
 if('IntersectionObserver'in window)new IntersectionObserver(e=>{visible=e[0].isIntersecting;active();if(visible)count();else finish();}).observe(root);else{visible=true;active();}
 document.addEventListener('visibilitychange',()=>{active();if(document.hidden)finish();});
 function motion(el,update,reset){let frame=0,last;function clear(){cancelAnimationFrame(frame);frame=0;last=null;reset();}el.addEventListener('pointermove',e=>{if(reduced.matches||!fine.matches||e.pointerType!=='mouse')return;last=[e.clientX,e.clientY];if(frame)return;frame=requestAnimationFrame(()=>{frame=0;if(!last)return;const b=el.getBoundingClientRect();if(b.width&&b.height)update(last[0]-b.left,last[1]-b.top,b);});});el.addEventListener('pointerleave',clear);el.addEventListener('pointercancel',clear);reduced.addEventListener?.('change',clear);fine.addEventListener?.('change',clear);document.addEventListener('visibilitychange',()=>{if(document.hidden)clear();});}
 const clamp=(v,m)=>Math.max(-m,Math.min(m,v));
 cards.forEach(card=>{motion(card,(x,y,b)=>{card.style.setProperty('--certificate-x',`${x}px`);card.style.setProperty('--certificate-y',`${y}px`);card.style.setProperty('--certificate-rx',`${-clamp(y/b.height*2-1,1)*3}deg`);card.style.setProperty('--certificate-ry',`${clamp(x/b.width*2-1,1)*3}deg`);},()=>['--certificate-x','--certificate-y','--certificate-rx','--certificate-ry'].forEach(k=>card.style.removeProperty(k)));card.querySelectorAll('button.certificate-action,a.certificate-action[href]').forEach(b=>motion(b,(x,y,r)=>{b.style.setProperty('--certificate-mx',`${clamp((x-r.width/2)*.08,4)}px`);b.style.setProperty('--certificate-my',`${clamp((y-r.height/2)*.14,4)}px`);},()=>{b.style.removeProperty('--certificate-mx');b.style.removeProperty('--certificate-my');}));});
 reduced.addEventListener?.('change',()=>{active();if(reduced.matches){observer?.disconnect();targets.forEach(el=>el.classList.remove('certificates-wait'));finish();}});
})();
