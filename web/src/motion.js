/* one calm way of moving for the whole site: the page glides, film titles rise line by line, pictures arrive quietly */
import Lenis from'./vendor/lenis.mjs';
const $$=(s,e=document)=>[...e.querySelectorAll(s)];let L=null,raf=0,io=null,still=false;
export const glide=reduce=>{still=reduce;if(reduce||!matchMedia('(hover:hover) and (pointer:fine)').matches)return;L=new Lenis({lerp:.115,wheelMultiplier:1,smoothWheel:true,syncTouch:false,prevent:n=>n.closest?.('#box,select,textarea')!=null});
 const t=n=>{L.raf(n);raf=requestAnimationFrame(t)};raf=requestAnimationFrame(t)};
export const jump=y=>{if(L){L.resize();L.scrollTo(y,{immediate:true,force:true})}scrollTo(0,y)};
/* a longer glide, for going to a slide */
export const sweep=y=>{if(L)L.scrollTo(y,{duration:1.1,easing:t=>1-(1-t)**4});else scrollTo({top:y,behavior:still?'auto':'smooth'})};
export const hold=on=>{if(L)on?L.stop():L.start()};
/* words sit in small windows; each line comes up a moment after the one above */
const split=h=>{if(h.dataset.cut)return;h.dataset.cut=1;const walk=document.createTreeWalker(h,4),T=[];while(walk.nextNode())T.push(walk.currentNode);
 T.forEach(n=>{const d=document.createDocumentFragment();n.data.split(/( +)/).forEach(w=>{if(!w.trim()){d.append(w);return}const o=document.createElement('span'),i=document.createElement('span');o.className='ln';i.textContent=w;o.append(i);d.append(o)});n.replaceWith(d)});lines(h)};
const lines=h=>{let y=null,k=-1;$$('.ln',h).forEach(o=>{const t=o.offsetTop;if(y===null||Math.abs(t-y)>4){k++;y=t}o.style.setProperty('--k',k)})};
export const dress=app=>{io?.disconnect();if(still)return;$$('.take .txt h1,.take .txt h2:not(.small),.hero .txt h1',app).forEach(split);$$('.hero',app).forEach(h=>requestAnimationFrame(()=>requestAnimationFrame(()=>h.classList.add('on'))));
 io=new IntersectionObserver(es=>{let i=0;es.forEach(e=>{if(!e.isIntersecting)return;const t=e.target;io.unobserve(t);t.style.setProperty('--d',Math.min(i++,3)*70+'ms');t.classList.add('here')})},{rootMargin:'0px 0px -6% 0px'});
 $$('.tile,.shots button',app).forEach(t=>{if(t.getBoundingClientRect().top>innerHeight*.9){t.classList.add('come');io.observe(t)}})};
/* called with how far a film has come in (0 = in place, 1 = still below) */
export const title=(t,e)=>{if(still)return;if(e<.42)t.classList.add('on');else if(e>=1)t.classList.remove('on')};
addEventListener('resize',()=>$$('[data-cut]').forEach(lines));document.fonts?.ready.then(()=>$$('[data-cut]').forEach(lines));
/* the menu bar steps aside while going down, and comes back when going up */
let was=0;export const bar=top=>{const y=scrollY,d=y-was;if(Math.abs(d)<6)return;was=y;top.classList.toggle('away',d>0&&y>innerHeight*.5&&!top.classList.contains('open')&&!top.contains(document.activeElement))};
/* point at a film in the wall and it starts to play */
export const peek=FILM=>{if(still||!matchMedia('(hover:hover) and (pointer:fine)').matches)return;let w=0,cur=null;const off=()=>{clearTimeout(w);if(!cur)return;const v=cur;cur=null;v.classList.remove('on');setTimeout(()=>{v.pause();v.removeAttribute('src');v.load();v.remove()},450)};
 addEventListener('pointerover',e=>{const t=e.target.closest?.('.tile[href^="/work/"]');if(!t){off();return}if(cur?.parentNode===t)return;off();const f=FILM(t.getAttribute('href').slice(6));if(!f)return;w=setTimeout(()=>{const v=document.createElement('video');v.muted=v.loop=v.playsInline=true;v.setAttribute('aria-hidden','true');v.tabIndex=-1;v.src=`/s/full/${f}.mp4`;v.onplaying=()=>{if(cur===v)v.classList.add('on')};t.querySelector('img').after(v);cur=v;v.play().catch(()=>{})},160)});addEventListener('turn',off)};
