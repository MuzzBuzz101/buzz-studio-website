/* the photos that circle: point at one (or tap it) and it comes forward with its story and its colors. Its colors stand beside it as small flat squares */
import RING from'./ring.json';import{url}from'./routes.js';
const cl=x=>Math.max(0,Math.min(1,x)),e2=s=>String(s).replace(/&/g,'&amp;');
export const ring=()=>`<div class="ring">${RING.map((p,i)=>`<a href="${url(p.to)}" data-open="${p.k}" data-r="${i}" aria-label="${e2(p.t)}. ${e2(p.w)}" draggable="false"><img src="/s/num/p${i}.webp" alt="" decoding="async" draggable="false"></a>`).join('')}</div><div class="card" aria-live="polite"></div>`;
const mix=(a,b,k)=>a+(b-a)*k;
/* where the chosen photo stands, and where its colors and words go */
const plan=(s,i,W,H)=>{const tall=W<H,P=RING[i].p,b=s.base[i]||[W/2,H/2];if(tall){const side=92,gap=16,w=Math.min(W-40-side-gap,H*.44*.72),h=w/.72,x0=(W-w-gap-side)/2,top=Math.max(84,H*.13);return{tall,h,w,x:x0+w/2,y:top+h/2,x0,y0:top+h,cw:w+gap+side,sx:x0+w+gap,sw:side}}
 const h=Math.min(H*.64,620),w=h*.72,cw=Math.min(330,W*.27),run=Math.min(44,W*.03),right=b[0]<W/2,m=Math.max(28,W*.04);let x=Math.max(m+w/2,Math.min(W-m-w/2,b[0]));x=right?Math.min(x,W-m-cw-run-w/2):Math.max(x,m+cw+run+w/2);const y=Math.max(88+h/2,H*.54);return{tall,h,w,x,y,right,run,cw,x0:right?x+w/2+run:x-w/2-run-cw,y0:y-h/2}};
const card=(s,i,W,H)=>{const r=RING[i],L=s.at=plan(s,i,W,H),c=s.card,n=r.p.length,Q=L.tall?36:H<620?32:42;let sw='';
 /* tall screens: the first square starts level with the photo and the last name ends level with it. Wide screens: the squares sit at the photo's foot */
 const step=L.tall?(L.h-Q-42)/(n-1):Q+(H<620?8:12),y1=L.tall?L.y-L.h/2:L.y0+L.h-Q-(n-1)*step-(H<620?46:66);
 r.p.forEach((p,q)=>{const y=y1+q*step,x=L.tall?L.sx:L.right?L.x0:L.x0+L.cw-Q,d='--i:'+q;
  sw+=`<i class="sq" style="left:${x}px;top:${y}px;width:${Q}px;height:${Q}px;background:${p[1]};${d}"></i><span class="nm2" style="${L.tall?`left:${x}px;width:${L.sw}px;top:${y+Q+7}px`:L.right?`left:${x+Q+16}px;top:${y+Q/2-13}px`:`right:${W-x+16}px;top:${y+Q/2-13}px`};${d}">${p[0]}</span>`});
 const go=/^photos/.test(r.to)?'Open in Photos':'See the project',words=`<h3>${e2(r.t)}</h3><small>${e2(r.w)}</small><p>${r.l}</p>`,link=`<a class="go" href="${url(r.to)}" data-open="${r.k}">${go}</a>`;
 c.className='card'+(L.tall?' tall':'')+(L.right||L.tall?'':' left');c.innerHTML=`<i class="veil" style="${L.tall?`left:0;right:0;top:${L.y0+4}px;height:230px`:`left:${L.x0-70}px;width:${L.cw+140}px;top:${L.y0-50}px;height:${L.h+100}px`}"></i>${L.tall?`<i class="veil" style="left:${L.sx-24}px;width:${L.sw+60}px;top:${L.y-L.h/2-24}px;height:${L.h+48}px"></i>`:''}${sw}<div class="wd" style="${L.tall?`left:${L.x0}px;width:${L.cw}px;top:${L.y0+26}px`:`left:${L.x0}px;width:${L.cw}px;top:${L.y0}px`}">${words}${L.tall?link:''}</div>${L.tall?'':`<div class="wd" style="left:${L.x0}px;width:${L.cw}px;top:${L.y0+L.h-34}px">${link}</div>`}`;void c.offsetWidth;c.classList.add('in')};
export const pick=(s,i)=>{if(s.pick===i)return;s.pick=i;clearTimeout(s.out);s.out=0;if(i<0){s.card.classList.remove('in');s.el.classList.remove('held');return}const im=s.im[i].firstElementChild;if(!im.dataset.big){im.dataset.big=1;const b=new Image;b.onload=()=>{im.src=b.src};b.src=`/s/num/p${i}-l.webp`}card(s,i,s.fill.offsetWidth,s.fill.offsetHeight);s.el.classList.add('held')};
export const listen=s=>{s.pick=-1;s.q=RING.map(()=>0);s.base=[];s.turn=s.lt=s.hold=0;s.card=s.el.querySelector('.card');s.im=[...s.el.querySelectorAll('.ring a')];let lx=0,ly=0,wait=0,want=-1,touch=false;
 const inside=(x,y)=>{const L=s.at,f=s.fill.getBoundingClientRect(),p=26;x-=f.left;y-=f.top;return L.right===false?x>L.x0-p&&x<L.x+L.w/2+p&&y>L.y-L.h/2-p&&y<L.y+L.h/2+p:x>L.x-L.w/2-p&&x<L.x0+L.cw+p&&y>L.y-L.h/2-p&&y<L.y+L.h/2+p};
 s.el.addEventListener('pointerdown',e=>{touch=e.pointerType!=='mouse'});
 s.el.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse'||e.clientX===lx&&e.clientY===ly)return;lx=e.clientX;ly=e.clientY;touch=false;if(s.pick>=0&&inside(lx,ly)){clearTimeout(s.out);s.out=0;return}const a=e.target.closest?.('.ring a');const n=a?+a.dataset.r:-1;if(n!==want){want=n;clearTimeout(wait);if(n>=0&&n!==s.pick)wait=setTimeout(()=>{want=-1;clearTimeout(s.out);s.out=0;pick(s,n)},90)}if(n<0||n===s.pick)if(s.pick>=0&&!s.out)s.out=setTimeout(()=>pick(s,-1),260)});
 s.el.addEventListener('pointerleave',e=>{clearTimeout(wait);want=-1;if(e.pointerType==='mouse')pick(s,-1)});
 s.el.addEventListener('focusin',e=>{const a=e.target.closest('.ring a');if(a&&a.matches(':focus-visible'))pick(s,+a.dataset.r)});
 s.el.addEventListener('keydown',e=>{if(e.key==='Escape')pick(s,-1)});
 s.el.addEventListener('click',e=>{const a=e.target.closest('.ring a');if(touch&&a&&s.pick!==+a.dataset.r){e.preventDefault();pick(s,+a.dataset.r)}else if(touch&&!a&&!e.target.closest('.card a'))pick(s,-1)})};
export const reset=s=>{s.turn=s.lt=s.hold=0;s.q.fill(0);pick(s,-1);s.im.forEach(e=>e.style.opacity=0)};
/* one frame of the circle */
export const turn=(s,t,out,back)=>{const W=s.fill.offsetWidth,H=s.fill.offsetHeight,tall=W<H,rx=tall?W*.53:Math.min(W*.4,H*.92),ry=H*.3,h=H*(tall?.215:.31),w=h*.72,cy=H*(tall?.5:.54),dt=Math.min(.05,Math.max(0,t-s.lt)),on=s.pick>=0;s.lt=t;
 if(on&&(s.W!==W||s.H!==H))card(s,s.pick,W,H);s.W=W;s.H=H;
 s.hold+=((on?1:0)-s.hold)*(1-Math.exp(-dt/.13));s.turn+=dt*.2*(1-.6*s.hold);const sp=s.turn+out(t/2.6)*1.7;
 s.im.forEach((e,i)=>{const a=i/12*Math.PI*2+sp,z=Math.cos(a),d=(z+1)/2,f=back((t-.1-i*.07)/.9),o=cl((t-.1-i*.07)*4),S=mix(.46,1,d**1.6)*mix(.6,1,f),X=W/2+Math.sin(a)*rx*f,Y=cy+z*ry*f;s.base[i]=[X,Y];
  s.q[i]+=((s.pick===i?1:0)-s.q[i])*(1-Math.exp(-dt/.115));const q=s.q[i]<.001?0:s.q[i],L=q&&s.at||{x:X,y:Y,h};
  if(s.pick===i)e.at=[L.x,L.y,L.h/h];const G=e.at||[X,Y,S],g=q;
  e.style.width=w+'px';e.style.height=h+'px';e.style.opacity=o*mix(mix(.62,1,d)*(1-.66*s.hold),1,g);e.style.zIndex=q>.02?20+Math.round(q*10):Math.round(d*10);e.style.transform=`translate3d(${mix(X,G[0],g)-w/2}px,${mix(Y,G[1],g)-h/2}px,0) perspective(1200px) rotateY(${-Math.sin(a)*30*(1-g)}deg) scale(${mix(S,G[2],g)})`})};
