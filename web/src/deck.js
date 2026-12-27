/* the slides for cafés and restaurants (/restaurants). Scrolling, the arrows, the keys and a sideways swipe all move the same slides.
   Change the packages in PACK: d = the day of the month for each reel (r) and photo (p). The counts come from these lists. */
import{sweep}from'./motion.js';
export const PACK=[
{id:'starter',n:'Starter',for:'For a small café, or a first month to see how I work.',r:[1,12,23],p:[4,9,16,20,27]},
{id:'main',n:'Main',for:'Enough to post three times a week. Right for most places.',r:[1,8,13,20,24],p:[3,5,10,15,17,22,27]},
{id:'full',n:'Full table',for:'For a busy place, a new menu or an opening. Something new five days a week.',r:[1,5,8,12,15,19,22,26],p:[2,4,7,9,11,14,16,18,20,23,25,28]}];
const REEL=[2,0,3,1,6,5,7,4],PHOTO=[13,15,8,16,11,10,14,12,17,9,18,19];
const im=(n,alt,c='')=>`<img class="${c}" src="/s/menu/${n}.webp" alt="${alt}" decoding="async">`;
const both=(n,alt,c)=>`<picture class="${c}"><source media="(max-aspect-ratio:1/1)" srcset="/s/menu/${n}-t.webp"><img src="/s/menu/${n}.webp" alt="${alt}" decoding="async"></picture>`;
const num=k=>`<span class="nm" aria-hidden="true"><span>${PACK.map(p=>`<i>${p[k].length}</i>`).join('')}</span></span>`;
const tile=(s,k,i)=>`<span class="ti ${k}" data-i="${i}" style="--x:${s%5};--y:${Math.floor(s/5)}">${k==='r'?`<canvas data-s="${s}" width="256" height="320"></canvas><svg viewBox="0 0 20 20"><path d="M6 4l10 6-10 6z"/></svg>`:''}</span>`;
const arrow=d=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
/* step = one stop. Some slides have more than one stop */
const STEPS=['The burger before','The burger after','Color','Your place',...PACK.map(p=>p.n),'Contact'],SCENE=[0,0,1,2,3,3,3,4];
export const deck=()=>`<section class="deck" aria-label="Monthly packages for cafés and restaurants" style="--n:${STEPS.length}"><div class="room">
<div class="sl burger"><div class="b0">${im('burger-a','A chicken burger, straight from the camera')}<h1>This is<br>a burger</h1></div><div class="b1"><picture><source media="(min-aspect-ratio:1/2) and (max-aspect-ratio:1/1)" srcset="/s/menu/burger-c.webp">${im('burger-b','The same burger, lit and finished for Big Bites')}</picture><div class="w"><h2>Now you<br>want one</h2><p>Same burger. I did the light, the color and the background for Big Bites.</p></div></div></div>
<div class="sl pasta">${both('pasta-a','Pasta, straight from the camera','raw')}${both('pasta-b','The same pasta after color','fin')}<div class="w"><h2>Every shot is colored by hand</h2><p class="sw"><span>From the camera</span><span>After I color it</span></p></div></div>
<div class="sl cook">${im('cook','A cook with a flaming pan')}<div class="w"><h2>I film what only you have</h2><ul><li>The sauce nobody else makes.</li><li>The cook who has been there since day one.</li><li>The table everybody wants.</li></ul><p>I eat at your place first and look for that one thing. Then I write the reel around it.</p></div></div>
<div class="sl month"><div class="w"><h2 class="hid">Packages</h2><div class="pk" role="group" aria-label="Choose a package">${PACK.map((p,i)=>`<button data-step="${4+i}" aria-pressed="${!i}">${p.n}</button>`).join('')}</div><div class="ns"><p>${num('r')}reels</p><p>${num('p')}photos</p></div><div class="fo">${PACK.map((p,i)=>`<div${i?'':' class="on"'}><p><span class="hid">${p.n}: ${p.r.length} reels and ${p.p.length} photos a month. </span>${p.for}</p><a class="btn" href="#contact-${p.id}">Ask for ${p.n}</a></div>`).join('')}</div></div>
<div class="cal"><div class="gr" aria-hidden="true">${[...Array(28)].map((_,i)=>`<b>${i+1}</b>`).join('')}${REEL.map((s,i)=>tile(s,'r',i)).join('')}${PHOTO.map((s,i)=>tile(s,'p',i)).join('')}</div><p class="ke">An example month. The ones that move are reels.</p></div></div>
<div class="sl table">${im('serve','A plate arriving at a guest’s table')}<div class="w"><h2>Save me<br>a table</h2><p>I come by, try the food and bring you ideas for your place. You get the price with them.</p><dl><dt>Every package</dt><dd>Ideas, shoot, edit, color, sound and two rounds of changes on each reel</dd><dt>How long</dt><dd>One month at a time</dd></dl><div class="acts"><a class="btn" href="#contact-food">Start a project</a><a class="go" href="#services-food">See restaurant films</a></div></div></div>
<div class="ct"><div class="tk">${STEPS.map((t,i)=>`<button data-step="${i}" aria-label="Slide ${i+1}: ${t}"><i></i></button>`).join('')}</div><div class="ar"><button data-move="-1" aria-label="Previous slide">${arrow('M19 12H5M11 6l-6 6 6 6')}</button><button data-move="1" aria-label="Next slide">${arrow('M5 12h14M13 6l6 6-6 6')}</button></div></div>
</div></section>`;
let D=null,at=-1,raf=0,vid=null,still=false;
const cell=(e,d)=>{e.style.setProperty('--c',(d-1)%7);e.style.setProperty('--w',Math.floor((d-1)/7))};
const month=k=>{const p=PACK[k];D.el.querySelectorAll('.ti').forEach(e=>{const i=+e.dataset.i,L=p[e.classList.contains('r')?'r':'p'],on=i<L.length;e.classList.toggle('off',!on);if(on)cell(e,L[i]);else if(!e.style.getPropertyValue('--c'))cell(e,PACK[2][e.classList.contains('r')?'r':'p'][i]);e.style.setProperty('--dl',(on?L[i]:0)*14+'ms')});
 D.el.querySelectorAll('.nm>span').forEach(e=>e.style.transform=`translate3d(0,${-k*100/3}%,0)`);D.el.querySelectorAll('.fo>div').forEach((e,i)=>{e.classList.toggle('on',i===k);e.inert=i!==k});D.el.querySelectorAll('.pk button').forEach((e,i)=>e.setAttribute('aria-pressed',i===k))};
const set=n=>{if(n===at)return;at=n;const s=SCENE[n],r=D.room;r.dataset.at=n;D.sl.forEach((e,i)=>{e.classList.toggle('now',i===s);e.classList.toggle('past',i<s);e.inert=i!==s});r.classList.toggle('lt',n===1||s===3);if(s===3)month(n-4);else if(s<3)month(0);else month(2);
 D.tk.forEach((e,i)=>{e.classList.toggle('on',i<=n);i===n?e.setAttribute('aria-current','step'):e.removeAttribute('aria-current')});D.el.querySelector('[data-move="-1"]').disabled=!n;play()};
/* the eight reels are one small film, drawn into eight days */
const play=()=>{const on=D&&SCENE[at]===3&&D.see&&!document.hidden;if(!on||still){vid?.pause();cancelAnimationFrame(raf);raf=0;return}
 if(!vid){vid=document.createElement('video');vid.muted=vid.loop=vid.playsInline=true;vid.src='/s/menu/reels.mp4'}vid.play().catch(()=>{});
 if(!raf){const f=()=>{raf=requestAnimationFrame(f);if(vid.readyState<2||vid.t===vid.currentTime)return;vid.t=vid.currentTime;D.cv.forEach(c=>{if(c.parentNode.classList.contains('off'))return;const s=+c.dataset.s;c.x.drawImage(vid,s%4*256,Math.floor(s/4)*320,256,320,0,0,256,320)})};raf=requestAnimationFrame(f)}};
const stepH=()=>(D.el.offsetHeight-D.room.offsetHeight)/(STEPS.length-1);
const go=n=>{n=Math.max(0,n);const top=D.el.offsetTop;sweep(n>=STEPS.length?top+D.el.offsetHeight:top+n*stepH())};
export const slides=(app,reduce)=>{still=reduce;cancelAnimationFrame(raf);raf=0;vid?.pause();at=-1;const el=app.querySelector('.deck');D=el?{el,room:el.firstElementChild,sl:[...el.querySelectorAll('.sl')],tk:[...el.querySelectorAll('.tk button')],cv:[...el.querySelectorAll('.ti canvas')],see:true}:null;if(!D)return;D.cv.forEach(c=>c.x=c.getContext('2d'));set(0);requestAnimationFrame(()=>requestAnimationFrame(()=>D?.room.classList.add('go-on')))};
/* called on every scroll frame. Gives back null when the slides are not on screen, else whether the slide is light */
export const turnTo=()=>{if(!D)return null;const r=D.el.getBoundingClientRect(),see=r.bottom>0;if(see!==D.see){D.see=see;play()}set(Math.max(0,Math.min(STEPS.length-1,Math.round(-r.top/stepH()))));return r.bottom>40?{light:D.room.classList.contains('lt')}:null};
if(typeof document!=='undefined'&&document.querySelector){
 addEventListener('click',e=>{if(!D)return;const b=e.target.closest('.deck [data-step]'),m=e.target.closest('.deck [data-move]');if(b)go(+b.dataset.step);else if(m)go(at+ +m.dataset.move)});
 addEventListener('keydown',e=>{if(!D||!D.see||D.el.getBoundingClientRect().bottom<innerHeight*.6||e.metaKey||e.ctrlKey||e.altKey||/INPUT|TEXTAREA|SELECT|CANVAS/.test(e.target.tagName))return;const k={ArrowRight:1,ArrowLeft:-1}[e.key];if(k){e.preventDefault();go(at+k)}});
 let x=0,y=0;addEventListener('touchstart',e=>{x=e.touches[0].clientX;y=e.touches[0].clientY},{passive:true});addEventListener('touchend',e=>{if(!D||!e.target.closest?.('.deck'))return;const a=e.changedTouches[0].clientX-x,b=e.changedTouches[0].clientY-y;if(Math.abs(a)>50&&Math.abs(a)>Math.abs(b)*1.6)go(at+(a<0?1:-1))},{passive:true});
 document.addEventListener('visibilitychange',()=>D&&play())}
