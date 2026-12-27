/* numbers that grow, the same way as in the launch film. They start again every time they come into view */
const cl=x=>Math.max(0,Math.min(1,x)),mix=(a,b,k)=>a+(b-a)*k,sm=k=>{k=cl(k);return k*k*(3-2*k)},out=k=>1-(1-cl(k))**4,back=k=>{k=cl(k);return 1+2.2*(k-1)**3+1.2*(k-1)**2};
const GOLD='#a87c33';
/* a mechanical counter: each digit is a wheel that rolls */
export const odo=(to,plus)=>`<span class="odo" data-to="${to}" aria-hidden="true">${to.toLocaleString('en-US').split('').map(c=>c===','?'<i class="com">,</i>':`<i class="w"><b>${c}</b><u>${[0,1,2,3,4,5,6,7,8,9,0].map(d=>`<s>${d}</s>`).join('')}</u></i>`).join('')}${plus?'<i class="plus">+</i>':''}</span>`;
export const stat=(to,plus,label)=>`<p class="stat">${odo(to,plus)}<span class="hid">${to.toLocaleString('en-US')}${plus?' plus':''} </span><span>${label}</span></p>`;
const wheel=x=>x<.3?0:sm((x-.3)/.7);
const set=(el,v)=>{const o=el.o||=(()=>{const w=[...el.querySelectorAll('.w')];return{w,u:w.map(e=>e.lastChild),com:el.querySelector('.com'),plus:el.querySelector('.plus'),to:+el.dataset.to}})(),n=o.w.length;let fr=wheel(v%1),lead=0;
 for(let p=0;p<n;p++){const i=n-1-p,d=Math.floor(v/10**p)%10,on=p?cl((v-10**p)/(10**p*.12)+1):1;o.u[i].style.transform=`translate3d(-50%,${-(d+fr)*100/11}%,0)`;o.w[i].style.opacity=on;if(on<1)lead+=(1-on)*o.w[i].firstChild.offsetWidth;if(d!==9)fr=0}
 if(o.com){const on=cl((v-1000)/120+1);o.com.style.opacity=on;if(on<1)lead+=(1-on)*o.com.offsetWidth}
 el.style.transform=lead?`translate3d(${-lead}px,0,0)`:'';el.lead=lead;
 if(o.plus){const k=cl((v/o.to-.985)/.015);o.plus.style.opacity=k;o.plus.style.transform=`scale(${mix(.2,1,back(k))})`}};
const HC=[2,4,5,7,8,10,11,13],CS=HC.reduce((a,h)=>[...a,a.at(-1)+h],[0]);
const load=(()=>{const c={};return u=>c[u]||=Object.assign(new Image(),{src:u})})();
const fit=c=>{const r=Math.min(2,devicePixelRatio||1),W=c.offsetWidth,H=c.offsetHeight;if(c.width!==Math.round(W*r)||c.height!==Math.round(H*r)){c.width=Math.round(W*r);c.height=Math.round(H*r)}const x=c.getContext('2d');x.setTransform(r,0,0,r,0,0);x.clearRect(0,0,W,H);return[x,W,H]};
const dot=(x,X,Y,r)=>{const g=x.createRadialGradient(X,Y,0,X,Y,r*4);g.addColorStop(0,'#d9a441aa');g.addColorStop(1,'#d9a44100');x.fillStyle=g;x.beginPath();x.arc(X,Y,r*4,0,7);x.fill();x.fillStyle='#b98630';x.beginPath();x.arc(X,Y,r,0,7);x.fill()};
const rings=(x,X,Y,t,R)=>{for(let i=0;i<3;i++){const k=cl((t-i*.11)/1.1);if(k<=0||k>=1)continue;x.globalAlpha=(1-k)*.55;x.strokeStyle=GOLD;x.lineWidth=1.5;x.beginPath();x.arc(X,Y,R*out(k),0,7);x.stroke()}x.globalAlpha=1};
const draw={
 films(s,t){const v=60*sm(t/2.6),[x,W,H]=fit(s.cv),tall=W<H,im=load('/s/num/films.webp'),g=Math.max(20,W*.036),gap=tall?3:4,ra=tall?.78:.5625,foot=tall?34:44;
  let cw=(tall?W-2*g:W*.56)/8,ph=(cw-gap)*ra+gap;const lim=(H*(tall?.52:H<500?.7:.8)-foot)/13;if(ph>lim){cw*=lim/ph;ph=(cw-gap)*ra+gap}
  const x0=tall?(W-8*cw)/2:W-g-8*cw,B=H-foot,tw=cw-gap,th=ph-gap;let j=0;
  if(im.complete&&im.naturalWidth)for(let c=0;c<8;c++)for(let r=0;r<HC[c];r++,j++){const u=cl((v-j)/2);if(u<=0)continue;const o=back(u),w=tw*mix(.55,1,o),h=th*mix(.55,1,o),X=x0+c*cw+tw/2,Y=B-r*ph-th/2+(1-o)*26,sw=126/ra>224?224:126/ra,sh=sw*ra;
   x.globalAlpha=cl(u*2.5);x.save();x.beginPath();x.roundRect(X-w/2,Y-h/2,w,h,3);x.clip();x.drawImage(im,(j%10)*224+(224-sw)/2,Math.floor(j/10)*126+(126-sh)/2,sw,sh,X-w/2,Y-h/2,w,h);if(u<1){x.fillStyle=`rgba(226,180,96,${.8*(1-u)})`;x.fillRect(X-w/2,Y-h/2,w,h)}x.restore()}
  x.globalAlpha=1;const P=[[x0-10,B-8],...HC.map((h,c)=>[x0+c*cw+tw/2,B-h*ph-14])],V=[0,...CS.slice(1)],at=q=>{let i=0;while(i<7&&q>V[i+1])i++;const k=cl((q-V[i])/(V[i+1]-V[i]));return[mix(P[i][0],P[i+1][0],k),mix(P[i][1],P[i+1][1],k)]};
  if(v>0){x.strokeStyle=GOLD;x.lineWidth=1.6;x.lineJoin='round';x.beginPath();x.moveTo(...P[0]);for(let i=1;i<9&&V[i]<v;i++)x.lineTo(...P[i]);x.lineTo(...at(v));x.stroke();dot(x,...at(v),tall?4:6)}
  rings(x,...at(60),t-2.5,Math.min(W,H)*.2);return v},
 people(s,t){const v=18*sm(t/2.1),[x,W,H]=fit(s.cv),tall=W<H,im=load('/s/num/people.webp'),g=Math.max(20,W*.036);
  const p=tall?Math.min((W-2*g)/5,H*.44/3.75):Math.min(W*.5/5,H*.72/3.6),q=p*.875,cx=tall?W/2:g+p*2.5,cy=tall?Math.min(H-54-q*1.5-p/2,H*.65):H*.53,R0=p*.465;let i=0;
  [4,5,4,5].forEach((n,r)=>{for(let c=0;c<n;c++,i++){const X=cx+(c-(n-1)/2)*p,Y=cy+(r-1.5)*q,u=cl((v-i)/1.1),e=cl((t-i*.02)*3);
   if(u<1){x.globalAlpha=.45*e*(1-u);x.strokeStyle=GOLD;x.lineWidth=1.2;x.beginPath();x.arc(X,Y,R0*.96,0,7);x.stroke()}x.globalAlpha=1;if(u<=0)continue;const R=R0*mix(.35,1,back(u))*(1+.07*Math.sin(Math.PI*u));
   x.globalAlpha=cl(u*3);x.save();x.beginPath();x.arc(X,Y,Math.max(0,R),0,7);x.clip();x.imageSmoothingQuality='high';if(im.complete&&im.naturalWidth)x.drawImage(im,(i%6)*440+1,Math.floor(i/6)*440+1,438,438,X-R,Y-R,2*R,2*R);if(u<1){x.fillStyle=`rgba(226,180,96,${.8*(1-u)})`;x.fillRect(X-R,Y-R,2*R,2*R)}x.restore();x.globalAlpha=1;if(i===17)rings(x,X,Y,t-1.95,p*1.9)}});return v},
 photos(s,t){const v=3000*sm(t/2.4),W=s.fill.offsetWidth,H=s.fill.offsetHeight,tall=W<H,rx=tall?W*.53:Math.min(W*.4,H*.92),ry=H*(tall?.3:.3),h=H*(tall?.215:.31),w=h*.72,cy=H*(tall?.5:.54),sp=t*.2+out(t/2.6)*1.7;
  s.im||=[...s.fill.querySelectorAll('.ring img')];s.im.forEach((e,i)=>{const a=i/12*Math.PI*2+sp,z=Math.cos(a),d=(z+1)/2,f=back((t-.1-i*.07)/.9),o=cl((t-.1-i*.07)*4),S=mix(.46,1,d**1.6)*mix(.6,1,f);
   e.style.width=w+'px';e.style.height=h+'px';e.style.opacity=o*mix(.62,1,d);e.style.zIndex=Math.round(d*10);e.style.transform=`translate3d(${W/2+Math.sin(a)*rx*f-w/2}px,${cy+z*ry*f-h/2}px,0) perspective(1200px) rotateY(${-Math.sin(a)*30}deg) scale(${S})`});return v}};
export const scenes=`<section class="take num films" data-s="films"><div class="fill"><canvas aria-hidden="true"></canvas><h2 class="say"><span class="hid">60 plus films made</span>${odo(60,1)}<span aria-hidden="true" class="l">films made</span></h2></div><div class="dark"></div></section>
<section class="take num people" data-s="people"><div class="fill"><canvas aria-hidden="true"></canvas><h2 class="say"><span class="hid">18 clients and artists</span>${odo(18)}<span aria-hidden="true" class="l">clients and artists</span></h2></div><div class="dark"></div></section>
<section class="take num photos" data-s="photos"><div class="fill"><div class="ring" aria-hidden="true">${[...Array(12).keys()].map(i=>`<img src="/s/num/p${i}.webp" alt="" decoding="async">`).join('')}</div><h2 class="say"><span class="hid">3,000 plus photos taken</span>${odo(3000,1)}<span aria-hidden="true" class="l">photos taken</span></h2></div><div class="dark"></div></section>`;
let S=[],raf=0,io=null,still=false;const END={films:4.2,people:3.6,photos:1e9};
const say=(s,v,t)=>{set(s.odo,v);const T=+s.odo.dataset.to,D={films:2.6,people:2.1,photos:2.4}[s.k],h=t-D,b=h>0?Math.exp(-h/.1)*.035*Math.cos(h*24):0;s.odo.style.transform=`translate3d(${s.k==='photos'?-s.odo.lead/2:-s.odo.lead}px,0,0) scale(${mix(.86,1,v/T)*(1+b)})`;s.odo.style.opacity=cl(t*4);const k=out((t-.5)/.9);s.lab.style.opacity=k;s.lab.style.transform=`translate3d(0,${(1-k)*18}px,0)`};
const tick=now=>{raf=0;let more=0;for(const s of S)if(s.t0!=null){const t=still?1e3:Math.max(0,(now-s.t0)/1000);if(!s.done||s.k==='photos'){const v=still?(draw[s.k](s,s.k==='photos'?20:9)):draw[s.k](s,t);say(s,v,t)}if(t>END[s.k]||still)s.done=1;else more=1}if(more)go()};
const go=()=>{raf||=requestAnimationFrame(tick)};
/* called on every scroll frame */
export const watch=H=>{for(const s of S){const top=s.el.getBoundingClientRect().top,n=s.el.nextElementSibling?.getBoundingClientRect().top??H*2;if(s.t0==null&&top<H*.55&&n>H*.45){s.t0=performance.now();s.done=0;go()}else if(s.t0!=null&&(top>=H-1||n<=1)){s.t0=null;s.done=0;blank(s)}}};
const blank=s=>{set(s.odo,0);s.odo.style.opacity=0;s.lab.style.opacity=0;if(s.cv)fit(s.cv);else s.fill.querySelectorAll('.ring img').forEach(e=>e.style.opacity=0)};
const roll=(e,on)=>{cancelAnimationFrame(e.r);const T=+e.dataset.to;if(!on)return set(e,0);if(still)return set(e,T);const D=T>99?2.2:T>9?1.7:1.3,t0=performance.now()+120;const f=n=>{const k=(n-t0)/1000/D;set(e,T*sm(k));if(k<1)e.r=requestAnimationFrame(f)};e.r=requestAnimationFrame(f)};
export const start=(app,reduce)=>{still=reduce;io?.disconnect();cancelAnimationFrame(raf);raf=0;S=[...app.querySelectorAll('.num')].map(el=>({el,k:el.dataset.s,fill:el.firstElementChild,cv:el.querySelector('canvas'),odo:el.querySelector('.odo'),lab:el.querySelector('.l'),t0:null}));S.forEach(blank);if(S.length){load('/s/num/films.webp').onload=load('/s/num/people.webp').onload=()=>{S.forEach(s=>s.done=0);go()}}
 io=new IntersectionObserver(es=>es.forEach(e=>{const o=e.target;if(e.isIntersecting&&!o.live){o.live=1;roll(o,1)}else if(!e.isIntersecting&&o.live){o.live=0;roll(o,0)}}),{rootMargin:'0px 0px -8% 0px'});app.querySelectorAll('.odo').forEach(o=>{if(!o.closest('.num')){set(o,0);io.observe(o)}})};
addEventListener('resize',()=>{S.forEach(s=>s.done=0);go()});
