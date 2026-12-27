/* café photos 06 to 15 are plain black files on the live site, so they are left out */
import{WORDS as W}from'./words.js';import raw from './raw.json';import ratio from './photos.json';
const c=s=>s.replace(/\s*[—–]\s*/g,(m,i,a)=>/\d/.test(a[i-1]||'')&&/\d/.test(a[i+m.length]||'')?' to ':', ').replace('European University of Lefke','European University');
export const projects=raw.projects.map(p=>{const[t,...s]=p.title.split(' — ');return{slug:p.slug,name:t,sub:s.join(', '),client:c(p.client),cat:p.category,year:p.year,film:!!p.videoSrc,tall:p.videoAspect==='9:16',text:W[p.slug]?.[0]||c(p.synopsis),more:W[p.slug]?.[1]||c(p.description),made:W[p.slug]?.[2]||c(p.specs.deliverable),roles:p.roles,tools:[...p.specs.gear,...p.specs.postTools],photos:p.gallery.filter(g=>!/lombard.*\/(0[6-9]|1[0-5])\.jpg/.test(g.src)).map(g=>({k:p.slug+'-'+g.src.split('/').pop().replace('.jpg',''),alt:g.alt}))}});
export const stills=raw.stills.map(s=>{const[f,n]=s.src.split('/').slice(-2);return{k:f.split('-')[0]+'-'+n.replace('.jpg',''),alt:c(s.alt),cat:s.category}});
export const R=ratio;
