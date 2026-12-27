/* thin gold line drawings: they draw themselves when they come into view, then one small part keeps moving */
const s=(b,c='')=>`<svg class="ic ${c}" viewBox="0 0 64 64" aria-hidden="true">${b}</svg>`,p=(d,c='',i=0)=>`<path pathLength="1" class="d ${c}" style="--i:${i}" d="${d}"/>`,g=(c,b)=>`<g class="${c}">${b}</g>`;
const sq=(x,y,i,c='')=>p(`M${x} ${y}h18v18h-18z`,c,i);
export const I={
problem:s(sq(11,11,0)+sq(35,11,1)+sq(11,35,2)+`<path class="gap" d="M35 35h18v18h-18z"/>`),
solution:s(sq(11,11,0)+sq(35,11,1)+sq(11,35,2)+`<rect class="fall" x="35" y="35" width="18" height="18"/>`),
roadmap:s(p('M8 46C20 46 18 20 32 20S44 44 56 18','',0)+`<circle class="pt" cx="8" cy="46" r="2.6"/><circle class="pt" cx="32" cy="20" r="2.6"/><circle class="pt" cx="56" cy="18" r="2.6"/><circle class="run" r="3.6"/>`),
deliverables:s(p('M18 12h36v24','',0)+p('M13 18h35v24','',1)+p('M8 24h34v26H8z','',2)+`<path class="tri" d="M21 31.500l10 5.500l-10 5.500z"/>`),
production:s(p('M10 28h44v24H10z','',0)+g('clap',p('M10 27l42-9l-1.500-7.500l-42 9z','',1)+p('M20 25l5-9M31 22.600l5-9M42 20.200l5-9','',2))),
editing:s(p('M8 18h22M34 18h22','',0)+p('M8 32h12M24 32h32','',1)+p('M8 46h30M42 46h14','',2)+g('head',`<path d="M8 10v44"/><path class="tip" d="M4.500 8h7l-3.500 5z"/>`)),
delivery:s(p('M20 8h24v48H20z','',0)+p('M29 50h6','',1)+g('drop',p('M32 18v18M25 29.500l7 7l7-7','',2))),
plan:s(p('M10 15h44v39H10z','',0)+p('M10 26h44M21 9v11M43 9v11','',1)+[[19,35],[32,35],[45,35],[19,45],[32,45]].map(([x,y],i)=>`<circle class="day" style="--i:${i}" cx="${x}" cy="${y}" r="2.300"/>`).join('')),
shoot:s(p('M8 20h12l4-7h16l4 7h12v32H8z','',0)+p('M32 24a11.500 11.500 0 1 0 .01 0z','',1)+g('iris',[0,60,120,180,240,300].map(a=>`<path transform="rotate(${a} 32 35.500)" d="M32 24l6.600 15.300"/>`).join(''))),
edit:s([16,32,48].map((x,i)=>p(`M${x} 10v44`,'',i)).join('')+[[16,40],[32,22],[48,34]].map(([x,y],i)=>`<circle class="knob k${i}" cx="${x}" cy="${y}" r="4.600"/>`).join('')),
deliver:s(p('M6 16h36v22H6z','',0)+p('M16 46h16','',1)+g('ph',p('M44 24h14v28H44z','',2))+`<path class="tri" d="M21 22.500l8 4.500l-8 4.500z"/>`),
whatsapp:s(p('M10 54l3.500-11.500A22 22 0 1 1 22 51z')+p('M24 23c-2 8 9 20 18 18l1.500-5l-6-3l-2.500 2.500c-3-1-5.500-3.500-6.500-6.500l2.500-2.500l-3-5.500z','',1),'c'),
email:s(p('M8 15h48v34H8z')+p('M8 17l24 18l24-18','',1),'c'),
instagram:s(p('M22 10h20a12 12 0 0 1 12 12v20a12 12 0 0 1-12 12H22a12 12 0 0 1-12-12V22a12 12 0 0 1 12-12z')+p('M32 22a10 10 0 1 0 .01 0z','',1)+`<circle class="pt" cx="45" cy="19" r="1.900"/>`,'c'),
linkedin:s(p('M14 10h36a4 4 0 0 1 4 4v36a4 4 0 0 1-4 4H14a4 4 0 0 1-4-4V14a4 4 0 0 1 4-4z')+p('M21 28v17M30 45V28M30 36c0-10 13-10 13 0v9','',1)+`<circle class="pt" cx="21" cy="20.500" r="2"/>`,'c')};
let io;/* anything with .play-in starts again each time it comes into view */
export const animate=(app,still)=>{io?.disconnect();const L=[...app.querySelectorAll('.play-in')];if(still){L.forEach(e=>e.classList.add('in','now'));return}io=new IntersectionObserver(es=>es.forEach(e=>e.target.classList.toggle('in',e.isIntersecting)),{rootMargin:'0px 0px -12% 0px'});L.forEach(e=>io.observe(e))};
