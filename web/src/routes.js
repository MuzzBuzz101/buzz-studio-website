/* page keys inside the code (work-raccoon-restaurant) and the real addresses people see (/work/raccoon-restaurant) */
import{projects as P}from'./data.js';import{SERVICES as SV}from'./services.js';
const SLUG={food:'restaurant-videos',music:'music-videos',homes:'real-estate-videos',fashion:'fashion-films',events:'event-films',brand:'personal-branding'};
const PLAIN=['work','photos','services','monthly','restaurants','about','contact'];
const split=k=>{const a=k.split('-')[0];return[a,k.slice(a.length+1)]};
export const url=k=>{const[a,b]=split(k);if(!a||a==='home')return'/';if(!b)return'/'+a;if(a==='work')return P.some(p=>p.slug===b)?'/work/'+b:'/work?type='+b;if(a==='photos')return b==='fashion'?'/photos':'/photos?type='+b;if(a==='services')return'/services/'+SLUG[b];if(a==='contact')return'/contact?for='+b;return'/'+a};
export const route=(u=location)=>{const p=u.pathname.replace(/\/+$/,'').slice(1),q=new URLSearchParams(u.search),[a,b,c]=p.split('/');if(!p)return'home';if(c!=null||!PLAIN.includes(a))return'lost';
 if(b){if(a==='work'&&P.some(x=>x.slug===b))return'work-'+b;const s=a==='services'&&Object.keys(SLUG).find(k=>SLUG[k]===b);return s?'services-'+s:'lost'}
 const t=(q.get(a==='contact'?'for':'type')||'').replace(/[^a-z]/g,'');return t&&['work','photos','contact'].includes(a)?a+'-'+t:a};
/* links this page can open by itself; files and the admin are left to the browser */
export const ours=h=>/^\/(?:$|\?|(?:work|photos|services|monthly|restaurants|about|contact)(?:[/?]|$))/.test(h);
/* addresses from the old website and from the preview (/#contact, /#work-raccoon-restaurant) */
const WAS={'motion-stills':'photos',pipeline:'about',proposal:'services',retainer:'monthly'};
export const old=()=>{const h=location.hash.slice(1);if(!h||location.pathname!=='/')return;const k=WAS[h]||h,[a,b]=split(k);if(PLAIN.includes(a)&&(a!=='services'||!b||SLUG[b]))history.replaceState(null,'',url(k))};
const N=k=>P.find(p=>k==='work-'+p.slug),S=k=>SV.find(v=>k==='services-'+v.id);
const TYPE={'Food & Beverage':'Food video','Music Video':'Music video','Real Estate':'Real estate video','Fashion':'Fashion film','Cinematic':'Cinematic film','Events & Portraits':'Event film'};
const BASE={home:['Buzz Studio: video and photos for restaurants and brands','Buzz Studio makes films, reels and photos for restaurants, caf\u00e9s, real estate, fashion, artists and events, for clients worldwide.'],
work:['Work','Films and photos by Buzz Studio: food, music videos, real estate, fashion, events and cinematic reels.'],
photos:['Photos','Fashion, portrait, food, product, event and graduation photos by Buzz Studio.'],
services:['Services','Restaurant and caf\u00e9 videos, music videos, real estate videos, fashion films, event films and photography, for clients worldwide.'],
monthly:['Monthly content','New reels and photos for your restaurant, caf\u00e9 or brand every month. One plan covers the storyboard, the shoot, the edit and the color.'],
restaurants:['Monthly reels and photos for cafés and restaurants','Three monthly packages of reels and photos for cafés and restaurants. See what your month could look like, day by day.'],
about:['About Syed Muzammil Shah Kazmi','Creative producer behind Buzz Studio. I film, photograph, edit and grade for food, real estate, fashion, music and cinematic clients worldwide.'],
contact:['Contact','Tell Buzz Studio about your film or photos. Send a message, or write on WhatsApp, email or Instagram.'],
lost:['This page is not here','']};
export const meta=k=>{const p=N(k),s=S(k);if(p)return[p.name+(p.sub?', '+p.sub:'')+(TYPE[p.cat]&&p.film?' \u00b7 '+TYPE[p.cat]:''),p.text+' '+p.more];if(s)return[s.name,s.text.split('. ').slice(0,2).join('. ').replace(/\.?$/,'.')];return BASE[split(k)[0]]||BASE.lost};
export const title=k=>k==='home'?BASE.home[0]:meta(k)[0]+' | Buzz Studio';
export const image=k=>{const p=N(k),s=S(k);return p?`/images/projects/${p.slug}/cover.jpg`:'/images/share.jpg'};
export const KEYS=['home',...PLAIN,...P.map(p=>'work-'+p.slug),...SV.map(s=>'services-'+s.id),'lost'];
