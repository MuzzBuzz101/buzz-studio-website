/* the footer: a real 3D camera on a dark table. The visitor turns it, and picks which film lights it */
import{I}from'./icons.js';import{LOGO}from'./mark.js';
const WA='https://wa.me/905391387374';
const LIGHTS=['Studio light','Raccoon','Shawn X'];
export const foot=(nav,tall)=>`<footer class="end"><img class="still" src="/s/cam/still${tall()?'-t':''}.jpg" alt="" loading="lazy" decoding="async"><div class="lights" role="group" aria-label="Light the camera with"><p class="hint" aria-live="polite"></p>${LIGHTS.map((t,i)=>`<button data-l="${i}" aria-pressed="${!i}"${i?` aria-label="${t} film"`:''}>${t}</button>`).join('')}<button data-near>Closer</button></div><div class="fc"><a class="big" href="#home" aria-label="Buzz Studio, home">${LOGO}</a><p class="lead">Films and photos for restaurants, brands and artists.</p><div class="ways"><a href="${WA}" target="_blank" rel="noreferrer">${I.whatsapp}WhatsApp</a><a href="mailto:shahkazim2016@gmail.com">${I.email}Email</a><a href="https://instagram.com/buzz_studio101" target="_blank" rel="noreferrer">${I.instagram}Instagram</a><a href="https://linkedin.com/in/syed-muzammil-shah-kazmi" target="_blank" rel="noreferrer">${I.linkedin}LinkedIn</a></div><div class="map">${nav.map(([h,t])=>`<a href="#${h}">${t}</a>`).join('')}</div><small>Buzz Studio, ${new Date().getFullYear()}</small></div></footer>`;
/* one camera for the whole visit: it moves from footer to footer, so it only loads once */
let C=null,f=null,booted=0,obs=[];
const script=u=>new Promise((r,j)=>{const s=document.createElement('script');s.src=u;s.onload=r;s.onerror=j;document.head.append(s)});
const boot=()=>{if(booted)return;booted=1;const go=()=>script('/s/cam/model.js').then(()=>script('/s/cam/cam.js')).catch(()=>C.fail());'requestIdleCallback'in window?requestIdleCallback(go,{timeout:1500}):setTimeout(go,300)};
const make=()=>{const d=document.createElement('div');d.className='stage';const c=document.createElement('canvas');c.tabIndex=0;c.setAttribute('role','img');c.setAttribute('aria-label','A black film camera with a leather strap on a dark table. Drag, or use the arrow keys, to turn it.');d.append(c);
 C=window.__cam={canvas:c,box:d,on:false,dim:0,light(){},near(){},ready:0,dead:0,say(t){C.hint=t;const h=f?.querySelector('.hint');if(h)h.textContent=t},live(){C.ready=1;f?.classList.add('live')},fail(){C.dead=1;d.remove();f?.classList.add('pic')}}};
export const camera=(app,still)=>{obs.forEach(o=>o.disconnect());obs=[];if(C)C.on=false;f=app.querySelector('.end');if(!f)return;
 const see=new IntersectionObserver(e=>{if(e.at(-1).isIntersecting){f.classList.add('lit');see.disconnect()}},{threshold:.18});see.observe(f);obs.push(see);
 const weak=navigator.connection?.saveData||(navigator.deviceMemory||8)<=2;
 if(still||weak||C?.dead){f.classList.add('pic');return}
 if(!C)make();f.querySelector('.still').after(C.box);C.near(false);C.light(0);if(C.ready){f.classList.add('live');C.say(C.hint)}
 const far=new IntersectionObserver(e=>{if(e.at(-1).isIntersecting){boot();far.disconnect()}},{rootMargin:'220% 0px'}),on=new IntersectionObserver(e=>{C.on=e.at(-1).isIntersecting});far.observe(f);on.observe(f);obs.push(far,on);dim()};
/* the light comes up as the footer comes in. Called on every scroll frame */
export const dim=()=>{if(!C||!f||!f.isConnected)return;const r=f.getBoundingClientRect(),k=Math.max(0,Math.min(1,(innerHeight-r.top)/Math.min(innerHeight,r.height)));C.dim=Math.max(0,Math.min(1,(k-.12)/.7))};
addEventListener('click',e=>{const b=e.target.closest('.lights button');if(!b||!C)return;if(b.dataset.l){b.parentNode.querySelectorAll('[data-l]').forEach(x=>x.setAttribute('aria-pressed',x===b));C.light(+b.dataset.l)}else{const n=f.classList.toggle('near');b.textContent=n?'Step back':'Closer';C.near(n)}});
