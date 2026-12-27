/* the About picture: a sheet of ribbed glass slides away from the portrait and stays beside it. The pointer moves the glass */
export const portrait=`<div class="me"><img src="/s/num/about.webp" alt="Syed Muzammil Shah Kazmi looking through a camera"><canvas aria-hidden="true"></canvas></div>`;
const VS='attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}';
const FS=`precision highp float;varying vec2 v;uniform sampler2D t;uniform vec2 r,m;uniform float e,s,z,k;
float N(vec2 q){return fract(sin(dot(q,vec2(12.9898,78.233)))*43758.5453);}
vec2 U(vec2 q){float a=r.x/r.y,b=m.x/m.y;vec2 c=a>b?vec2(1.,b/a):vec2(a/b,1.);vec2 o=(1.-c)*vec2(.42,.36);vec2 u=o+q*c;return (u-vec2(.42,.46))/z+vec2(.42,.46);}
void main(){vec2 q=v;vec3 c=texture2D(t,U(q)).rgb;float px=1./r.x,x=(q.x-e);
 /* soft shadow the sheet throws on the picture */
 c*=1.-.42*smoothstep(-.085,0.,x)*step(x,0.);
 if(x>0.){float n=k,w=1./n,i=floor(x/w),f=fract(x/w)-.5;
  /* each rib is a small round lens: it shows a wide slice of what is behind it, turned around */
  float b=f*2.,bend=b*(1.-.28*b*b);vec3 g=vec3(0.);float cx=e+(i+.5)*w;
  for(int j=0;j<7;j++){float o=(float(j)-3.)/3.;g+=texture2D(t,U(vec2(cx-bend*w*1.75+o*w*.20,q.y+o*o*.004))).rgb;}g/=7.;
  float edge=pow(abs(b),6.);g*=1.-.5*edge;g=g*.93+.012;
  /* a light travels slowly across the sheet; every rib catches it a little later */
  float L=sin(s*.55-i*.23)*.62;float hi=exp(-pow((b-L)*5.5,2.))*(.10+.12*smoothstep(1.1,.0,abs(q.y-.35)));g+=vec3(1.,.93,.80)*hi;g+=vec3(1.,.96,.88)*exp(-pow((b+.78)*14.,2.))*.10;
  c=g;}
 /* the polished edge of the sheet */
 float d=abs(x)*r.x;c+=vec3(1.,.95,.86)*(exp(-d*d*.16)*.62+exp(-d*.12)*.07*step(0.,x));
 gl_FragColor=vec4(c+(N(gl_FragCoord.xy)-.5)/200.,1.);}`;
let stop=()=>{};
export const portraitGlass=(app,still)=>{stop();const box=app.querySelector('.me');if(!box||still)return;const im=box.querySelector('img'),cv=box.querySelector('canvas'),gl=cv.getContext('webgl',{alpha:false,antialias:false,powerPreference:'low-power'});if(!gl)return;
 const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));return o},P=gl.createProgram();
 try{gl.attachShader(P,sh(gl.VERTEX_SHADER,VS));gl.attachShader(P,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(P)}catch(e){console.warn(e.message);return}gl.useProgram(P);
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);const a=gl.getAttribLocation(P,'p');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);const u=n=>gl.getUniformLocation(P,n),Ur=u('r'),Um=u('m'),Ue=u('e'),Us=u('s'),Uz=u('z'),Uk=u('k');
 let rest=0,raf=0,seen=false,ok=false,t0=0,last=0,e=-.02,to=null,W=0,H=0;const PARK=.72,ease=x=>x<.5?4*x*x*x:1-(-2*x+2)**3/2;
 const size=()=>{const r=Math.min(devicePixelRatio||1,1.75);W=Math.round(box.clientWidth*r);H=Math.round(box.clientHeight*r);if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H;gl.viewport(0,0,W,H)}};
 const draw=now=>{raf=0;if(!seen||!ok)return;if(!box.isConnected){stop();return}if(!t0){t0=now;last=now}const dt=Math.min(.05,(now-last)/1000),T=(now-t0)/1000;last=now;size();
  const go=ease(Math.max(0,Math.min(1,(T-.35)/2.3)));
  if(go<1)e=-.02+(PARK+.02)*go;else{const aim=to??PARK+Math.sin(T*.22)*.03-Math.min(.5,Math.max(0,scrollY/innerHeight))*(innerWidth<=820?.75:0);e+=(aim-e)*(1-Math.exp(-dt*(to==null?1.6:4.2)))}
  gl.uniform2f(Ur,W,H);gl.uniform2f(Um,im.naturalWidth,im.naturalHeight);gl.uniform1f(Ue,e);gl.uniform1f(Us,T);gl.uniform1f(Uz,1.07-.05*go+Math.sin(T*.18)*.006);gl.uniform1f(Uk,Math.max(9,Math.round(box.clientWidth/34)));gl.drawArrays(gl.TRIANGLES,0,3);cv.classList.add('on');raf=requestAnimationFrame(draw)};
 const kick=()=>{raf||=requestAnimationFrame(draw)};
 const set=()=>{gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,im);for(const[k,v]of[[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,k,v);ok=true;kick()};
 im.decode().then(set,()=>{});
 const io=new IntersectionObserver(x=>{const i=x.at(-1).isIntersecting;if(!i&&seen)t0=0;seen=i;if(i){last=performance.now();kick()}});io.observe(box);
 const mv=x=>{if(x.pointerType==='mouse'){const b=box.getBoundingClientRect();to=Math.max(.04,Math.min(.97,(x.clientX-b.left)/b.width));clearTimeout(rest);rest=setTimeout(lv,1400)}},lv=()=>{clearTimeout(rest);to=null};/* the glass goes home when the hand rests, so the face is never left covered */box.addEventListener('pointermove',mv);box.addEventListener('pointerleave',lv);
 cv.addEventListener('webglcontextlost',()=>{cv.classList.remove('on');stop()});
 stop=()=>{cancelAnimationFrame(raf);raf=0;seen=ok=false;io.disconnect();gl.getExtension('WEBGL_lose_context')?.loseContext();stop=()=>{}}};
