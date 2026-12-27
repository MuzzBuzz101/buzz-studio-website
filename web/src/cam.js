import * as T from 'three';import{GLTFLoader}from'three/addons/loaders/GLTFLoader.js';
/* the 3D camera in the footer. window.__cam is made by end.js: {canvas, say, on, dim} */
const mk=n=>(window.__marks||=[]).push([n,performance.now()]);const O=window.__cam,q=new URLSearchParams(O.still?'still':''),{PI,sin,cos,exp,min,max,sqrt,random}=Math,mix=(a,b,k)=>a+(b-a)*k,cl=(x,a=0,b=1)=>min(b,max(a,x));
const cv=O.canvas,hint={set textContent(v){O.say(v)}},box=()=>[cv.parentNode.clientWidth||innerWidth,cv.parentNode.clientHeight||innerHeight],calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
/* ---- the lights. One list drives everything: what the metal reflects, what the glass reflects, and where shadows fall.
   panel: position, width, height, colour, brightness. The panel always faces the camera body. */
const LOOKS=[
 {env:[0x14110f,1],panels:[[[-4.6,4.2,3.4],3.4,2.4,0xffead0,7.5],[[4.9,2.0,-1.6],.7,4.2,0xffdcb4,13],[[.2,4.6,-3.6],6.5,1.5,0xfff1e0,6]],key:[[-4.6,4.2,3.4],0xffe9d0,150],rim:[[4.6,2.6,-3.2],0xffd6a6,90],glow:[0x57524d,.55],film:0},
 {env:[0x050403,.6],panels:[[[-3.6,2.3,4.2],4.4,2.5,0xffb06a,3.6],[[4.4,2.6,-3.0],1.0,3.6,0xffa050,9],[[0,4.4,-3.6],6,1.6,0xffb070,5]],key:[[-3.6,2.8,4.2],0xffffff,95],rim:[[3.4,2.6,-4.4],0xffffff,130],glow:[0,0],film:'/s/cam/kitchen.mp4',tint:[1,.62,.34]},
 {env:[0x030405,.6],panels:[[[-3.6,2.3,4.2],4.4,2.5,0xcfdcff,3.0],[[4.4,2.6,-3.0],1.0,3.6,0x9fd8ff,8],[[0,4.4,-3.6],6,1.6,0x9fc4ff,5]],key:[[-3.6,2.8,4.2],0xffffff,85],rim:[[3.4,2.6,-4.4],0xffffff,120],glow:[0,0],film:'/s/cam/night.mp4',tint:[.8,.86,1]}];
/* heavy steps wait for a moment without scrolling (three seconds at most), so the page never stops under the visitor's hand */
let moved=0;addEventListener('scroll',()=>moved=performance.now(),{passive:true});
const calmNow=()=>new Promise(r=>{const t=performance.now();(function f(){const n=performance.now();n-moved>200||n-t>3000?setTimeout(r,16):setTimeout(f,60)})()});
let gl;const open=()=>{try{gl=new T.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'default',preserveDrawingBuffer:q.has('still')})}catch(e){O.fail()}};moved=performance.now()-(O.still?1e4:0);calmNow().then(()=>{open();
if(gl)start().catch(e=>{console.warn(e);O.fail()})});
async function start(){
 gl.shadowMap.enabled=true;gl.shadowMap.type=T.PCFShadowMap;gl.toneMapping=T.ACESFilmicToneMapping;gl.toneMappingExposure=1;
 const s=new T.Scene(),eye=new T.PerspectiveCamera(24,1,.1,60),low=new T.PerspectiveCamera(24,1,.1,60),C=x=>new T.Color(x);
 /* camera model */
 mk('gl made');const bin=await fetch('data:application/octet-stream;base64,'+window.CAMERA_MODEL).then(r=>r.arrayBuffer()).then(b=>new Uint8Array(b)).catch(()=>Uint8Array.from(atob(window.CAMERA_MODEL),c=>c.charCodeAt(0)));window.CAMERA_MODEL=null;
 const man=new T.LoadingManager();
 const cam=(await new GLTFLoader(man).parseAsync(bin.buffer,'/s/cam/tex/')).scene;cam.scale.setScalar(10);s.add(cam);
 const solids=[],glass=[],ani=min(8,gl.capabilities.getMaxAnisotropy());
 cam.traverse(o=>{if(!o.isMesh)return;const m=o.material;if(m.name==='Camera_01_lens'){glass.push(o);return}
  for(const k of['map','normalMap','roughnessMap'])if(m[k])m[k].anisotropy=ani;
  m.aoMap=m.roughnessMap;m.aoMapIntensity=.9;o.castShadow=o.receiveShadow=true;
  if(/_body$/.test(m.name)){m.envMapIntensity=1.7;/* finder windows sit behind dark glass */m.onBeforeCompile=h=>{h.vertexShader=h.vertexShader.replace('void main() {','varying vec3 vL;void main() {vL=position;');h.fragmentShader=h.fragmentShader.replace('void main() {','varying vec3 vL;void main() {').replace('#include <opaque_fragment>','if(vL.z>-.012&&vL.z<.0150&&vL.y>.0555&&vL.y<.0755&&abs(vL.x)<.071)outgoingLight=min(outgoingLight*.10,vec3(.010));\n#include <opaque_fragment>')}}else{m.envMapIntensity=.8;m.roughness=.92}solids.push(o)});
 mk('model in');/* films, loaded whole so they can be read as light */
 const film=LOOKS.map(()=>null),dark=new T.DataTexture(new Uint8Array([0,0,0,255]),1,1);dark.needsUpdate=true;
 const getFilm=async i=>{const L=LOOKS[i];if(!L.film||film[i])return film[i];const v=document.createElement('video');v.muted=v.loop=v.playsInline=true;v.setAttribute('playsinline','');
  v.src=URL.createObjectURL(new Blob([await(await fetch(L.film)).blob()],{type:'video/mp4'}));await new Promise((r,j)=>{v.onloadeddata=r;v.onerror=j});const t=new T.VideoTexture(v);t.colorSpace=T.SRGBColorSpace;
  const c=document.createElement('canvas');c.width=48;c.height=27;const x=c.getContext('2d',{willReadFrequently:true}),soft=new T.CanvasTexture(c);soft.colorSpace=T.SRGBColorSpace;soft.generateMipmaps=false;soft.minFilter=soft.magFilter=T.LinearFilter;return film[i]={v,t,c,x,soft}};
 /* room: a glow behind the camera, or the film on a big soft screen */
 const NOISE='float rn(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}',END='\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\ngl_FragColor.rgb+=(rn(gl_FragCoord.xy)-.5)/170.;';
 const roomU={g:{value:C(0)},b:{value:C(0)},f:{value:dark},k:{value:0},lv:{value:1},mid:{value:new T.Vector3()}};
 const room=new T.Mesh(new T.SphereGeometry(20,48,32),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:roomU,vertexShader:'varying vec3 w;void main(){w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}',
  fragmentShader:NOISE+`uniform vec3 g,b,mid;uniform sampler2D f;uniform float k,lv;varying vec3 w;
  vec3 sm(vec2 u){vec3 c=vec3(0.);float t=0.;for(int i=0;i<16;i++){float n=float(i),q=sqrt((n+.5)/16.),a=n*2.39996,k=1.-q*.6;c+=texture2D(f,clamp(u+vec2(cos(a),sin(a)*1.78)*q*.052,.012,.988)).rgb*k;t+=k;}return c/t;}
  void main(){vec3 d=normalize(w-cameraPosition),m=normalize(mid-vec3(cameraPosition.x,abs(cameraPosition.y),cameraPosition.z));m.y=.06;d.y=abs(d.y);
  float a=length((d-normalize(m))*vec3(1.,1.5,1.));vec3 c=b*.35+g*exp(-a*a*7.);
  if(k>.5&&d.z<-.05){vec3 p=cameraPosition;p.y=abs(p.y);p+=d*((-9.-p.z)/d.z);float cx=mid.x+m.x/max(-m.z,.3)*9.;vec2 u=vec2((p.x-cx)/12.5+.5,(p.y+.35)/4.7);vec2 q=vec2(smoothstep(-.05,.10,u.x),1.)*smoothstep(vec2(-.05),vec2(.10),1.-u);c+=sm(clamp(u,.02,.98))*q.x*q.y*1.15;}
  gl_FragColor=vec4(c*lv,1.);${END}}`}));room.renderOrder=-2;s.add(room);
 /* reflections in the glass: every lens element mirrors the same panels, each with its own coating colour */
 const P3=()=>[0,1,2].map(()=>new T.Vector3()),gU={pc:{value:P3()},pu:{value:P3()},pv:{value:P3()},pl:{value:P3()},f:{value:dark},k:{value:0},lv:{value:1}};
 const gm=new T.ShaderMaterial({uniforms:gU,transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,
  vertexShader:'varying vec3 w,n;varying float z;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;z=p.z;n=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*p;}',
  fragmentShader:NOISE+`uniform vec3 pc[3],pu[3],pv[3],pl[3];uniform sampler2D f;uniform float k,lv;varying vec3 w,n;varying float z;
  void main(){vec3 V=normalize(w-cameraPosition),N=normalize(n);bool win=w.z<.2&&w.y>.5;if(win)N=vec3(0.,0.,1.);if(dot(N,V)>0.)N=-N;vec3 R=reflect(V,N);float F=.045+.95*pow(1.-max(dot(-V,N),0.),5.);
  float front=smoothstep(.575,.60,z);float h=fract(z*7.3);vec3 coat=mix(mix(vec3(.50,.22,.95),vec3(.18,.72,.62),step(.33,h)),vec3(1.,.55,.22),step(.66,h));coat=mix(coat,vec3(.78,.74,1.),front);
  vec3 c=vec3(0.);for(int i=0;i<3;i++){vec3 q=normalize(cross(pu[i],pv[i]));float t=dot(pc[i]-w,q)/dot(R,q);if(t<=0.)continue;vec3 h2=w+R*t-pc[i];vec2 e=vec2(dot(h2,normalize(pu[i]))/length(pu[i]),dot(h2,normalize(pv[i]))/length(pv[i]));
   vec2 a=1.-smoothstep(vec2(.86),vec2(1.05),abs(e));float m=a.x*a.y;vec3 L=pl[i]*(1.-.35*dot(e,e)*.5);if(i==0&&k>.5){L=texture2D(f,vec2(-e.x,e.y)*.5+.5).rgb*3.2;}c+=L*m;}
  c*=F*mix(2.1,4.2,front);if(win)c*=.35;vec3 o=c*coat*lv;gl_FragColor=vec4(o,F*.35*front);

  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  }`});glass.forEach(o=>{o.material=gm;o.renderOrder=3});
 /* table: soft baked shadow, and a blurred mirror of the scene */
 const rt=new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,samples:0});const SIZE=12;
 const tU={l:{value:null},r:{value:rt.texture},vp:{value:new T.Matrix4()},c:{value:C(0xffffff)},lv:{value:1},res:{value:new T.Vector2()}};
 const table=new T.Mesh(new T.PlaneGeometry(40,40),new T.ShaderMaterial({uniforms:tU,transparent:true,depthWrite:true,vertexShader:'varying vec3 w;void main(){w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}',
  fragmentShader:NOISE+`uniform sampler2D l,r;uniform mat4 vp;uniform vec3 c;uniform vec2 res;uniform float lv;varying vec3 w;
  void main(){vec3 V=normalize(cameraPosition-w);vec2 u=w.xz/${SIZE}.*vec2(1.,-1.)+.5;vec3 li=texture2D(l,u).rgb;float g=rn(floor(w.xz*420.))*.10+rn(floor(w.xz*170.))*.06;
  vec4 p=vp*vec4(w,1.);vec2 x=p.xy/p.w*.5+.5;vec3 m=vec3(0.);float a0=rn(gl_FragCoord.xy)*6.283,rad=.016;for(int i=0;i<10;i++){float n=float(i),q=sqrt((n+.5)/10.)*rad,a=n*2.39996+a0*.35;m+=textureLod(r,x+vec2(cos(a)*res.y/res.x,sin(a))*q,2.8).rgb;}m/=10.;
  float F=.07+.70*pow(1.-V.y,4.);vec3 o=vec3(.049,.047,.046)*(.92+g)*li*c*lv+m*F*(.94+g*.6);float d=length(w.xz);gl_FragColor=vec4(o,1.-smoothstep(5.,13.,d));${END}}`}));
 table.rotation.x=-PI/2;table.renderOrder=-1;s.add(table);
 /* shadow bake: 72 small shadows from points spread over each light, averaged, so the edge goes soft with distance like a real softbox */
 const key=new T.SpotLight(0xffffff,0,0,.42,.7,2),rim=new T.SpotLight(0xffffff,0,0,.5,.8,2);for(const l of[key,rim]){l.target.position.set(0,.3,.2);s.add(l,l.target)}key.castShadow=true;key.shadow.mapSize.set(2048,2048);key.shadow.radius=3;key.shadow.bias=-.0002;key.shadow.normalBias=.006;key.shadow.camera.near=2;
 const nap=()=>new Promise(r=>setTimeout(r,12));const bake=async L=>{const N=q.has('still')?160:72,bs=new T.Scene(),opt={type:T.HalfFloatType},one=new T.WebGLRenderTarget(768,768,opt),sum=new T.WebGLRenderTarget(768,768,{...opt,depthBuffer:false}),pl=new T.Mesh(new T.PlaneGeometry(40,40),new T.MeshLambertMaterial({color:0xffffff}));pl.rotation.x=-PI/2;pl.receiveShadow=true;
  const o=new T.OrthographicCamera(-SIZE/2,SIZE/2,SIZE/2,-SIZE/2,.1,20);o.position.y=10;o.up.set(0,0,-1);o.lookAt(0,0,0);
  const lamp=new T.SpotLight(0xffffff,0,0,.5,1,2);lamp.target.position.set(0,.2,.3);lamp.castShadow=true;lamp.shadow.mapSize.set(1024,1024);lamp.shadow.bias=-.0003;lamp.shadow.camera.near=1.5;bs.add(pl,lamp,lamp.target);
  const ghost=cam.clone();ghost.traverse(m=>{if(m.isMesh){m.material=new T.MeshBasicMaterial({colorWrite:false,depthWrite:false,side:T.DoubleSide});m.castShadow=!glass.some(g=>g.name===m.name)}});bs.add(ghost);
  const add=new T.ShaderMaterial({uniforms:{t:{value:one.texture}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'uniform sampler2D t;varying vec2 u;void main(){gl_FragColor=vec4(texture2D(t,u).rgb,1.);}',blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneFactor,depthTest:false,depthWrite:false,transparent:true}),qd=new T.Mesh(new T.PlaneGeometry(2,2),add);qd.frustumCulled=false;const qs=new T.Scene();qs.add(qd);
  gl.setRenderTarget(sum);gl.setClearColor(0,1);gl.clear();gl.setRenderTarget(null);const put=(pos,col,pw)=>{lamp.position.copy(pos);lamp.color.copy(col);lamp.intensity=pw;gl.setRenderTarget(one);gl.render(bs,o);gl.autoClear=false;gl.setRenderTarget(sum);gl.render(qs,o);gl.autoClear=true};
  const ks=Math.round(N*.55),v=new T.Vector3();for(let i=0;i<ks;i++){const[p,w,h]=L.panels[0];axes(p,w,h);const a=(i*.7548777)%1*2-1,b=(i*.5698403)%1*2-1;v.set(...p).addScaledVector(AU,a).addScaledVector(AV,b);put(v,C(L.film?0xffffff:L.panels[0][3]),330/ks);if(i%4===3){gl.setRenderTarget(null);await nap()}}
  const ds=N-ks;for(let i=0;i<ds;i++){const y=(i+.5)/ds*.9+.1,a=i*2.39996,r=sqrt(1-y*y);v.set(cos(a)*r*8,y*8,sin(a)*r*8);put(v,C(0xffffff),62/ds);if(i%4===3){gl.setRenderTarget(null);await nap()}}
  gl.setRenderTarget(null);one.dispose();lamp.shadow.dispose();return sum.texture};
 const AU=new T.Vector3(),AV=new T.Vector3(),mid=new T.Vector3(0,.34,.2);
 const axes=(p,w,h)=>{const n=mid.clone().sub(new T.Vector3(...p)).normalize();AU.crossVectors(new T.Vector3(0,1,0),n).normalize();AV.crossVectors(n,AU).multiplyScalar(h/2);AU.multiplyScalar(w/2)};
 const pm=new T.PMREMGenerator(gl);const envOf=L=>{const r=new T.Scene();r.add(new T.Mesh(new T.SphereGeometry(30,24,16),new T.MeshBasicMaterial({color:C(L.env[0]).multiplyScalar(L.env[1]),side:T.BackSide})));
  const fl=new T.Mesh(new T.CircleGeometry(14,32),new T.MeshBasicMaterial({color:0x0a0908}));fl.rotation.x=-PI/2;fl.position.y=-.9;r.add(fl);
  for(const[p,w,h,c,i]of[...L.panels,[[1.5,1.6,8],9,3.4,L.panels[0][3],.42],[[-7,2.2,-.5],1.2,4.5,L.panels[1][3],1.6]]){const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:C(c).multiplyScalar(i),side:T.DoubleSide}));m.position.set(...p);m.lookAt(mid);r.add(m)}return pm.fromScene(r,.008).texture};
 mk('setup');let look=-1,want=+q.get('l')||0,level=0,cur=null;const col=new T.Color(1,1,1),aim=new T.Color(1,1,1),kc=new T.Color(),rc=new T.Color();const ready=[];
 const prep=async i=>{if(ready[i])return ready[i];return ready[i]=(async()=>{await getFilm(i);const L=LOOKS[i];await calmNow();const env=envOf(L);await calmNow();return{env,shade:await bake(L)}})()};
 const swap=async i=>{const g=await prep(i);if(want!==i)return;const L=LOOKS[i];film.forEach((f,k)=>{if(f&&k!==i)f.v.pause()});cur=film[i];if(cur&&!cur.on){cur.on=1;if(i===1)cur.v.currentTime=5.75}if(cur&&!calm)cur.v.play().catch(()=>{});
  s.environment=g.env;tU.l.value=g.shade;roomU.g.value.set(L.glow[0]).multiplyScalar(L.glow[1]);roomU.b.value.set(L.env[0]);roomU.f.value=cur?cur.soft:dark;roomU.k.value=gU.k.value=cur?1:0;gU.f.value=cur?cur.t:dark;
  L.panels.forEach(([p,w,h,c,b],k)=>{axes(p,w,h);gU.pc.value[k].set(...p);gU.pu.value[k].copy(AU);gU.pv.value[k].copy(AV);const x=C(c);gU.pl.value[k].set(x.r*b,x.g*b,x.b*b)});
  key.position.set(...L.key[0]);rim.position.set(...L.rim[0]);kc.set(L.key[1]);rc.set(L.rim[1]);col.setRGB(1,1,1);aim.setRGB(1,1,1);if(cur){readFilm();col.copy(aim)}look=i;gl.shadowMap.needsUpdate=true};
 let beat=1;const readFilm=()=>{const f=cur;f.x.drawImage(f.v,0,0,48,27);f.soft.needsUpdate=true;const d=f.x.getImageData(0,0,48,27).data;let r=0,g=0,b=0,w=0;for(let i=0;i<d.length;i+=4){const R=(d[i]/255)**2.2,G=(d[i+1]/255)**2.2,B=(d[i+2]/255)**2.2,k=.02+max(R,G,B)*(.25+max(R,G,B)-min(R,G,B));r+=R*k;g+=G*k;b+=B*k;w+=k}r/=w;g/=w;b/=w;const m=max(r,g,b,.004),y=cl(sqrt(m/.30),.55,1.5),t=LOOKS[look<0?want:look].tint||[1,1,1];
  aim.setRGB(mix(r/m,t[0],.5)*y,mix(g/m,t[1],.5)*y,mix(b/m,t[2],.5)*y);beat=y};
 gl.shadowMap.autoUpdate=true;await new Promise(r=>setTimeout(r,30));mk('swap');await swap(want).catch(()=>{want=0;return swap(0)});gl.shadowMap.autoUpdate=false;gl.shadowMap.needsUpdate=true;
 mk('swapped');/* view */
 let W,H,dpr=min(devicePixelRatio||1,innerWidth>900?1.5:1.75);const size=()=>{[W,H]=box();gl.setPixelRatio(dpr);gl.setSize(W,H,false);const k=.5*dpr;rt.setSize(max(2,W*k|0),max(2,H*k|0));tU.res.value.set(W,H);eye.aspect=low.aspect=W/H;const T_=W/H<1;for(const c of[eye,low])c.setViewOffset(W,H,T_?0:-W*.222,(T_?H*.235:H*.04)*(c===low?-1:1),W,H)};size();new ResizeObserver(()=>{const b=box();if(b[0]!==W||b[1]!==H)size()}).observe(cv.parentNode);
 const st={yaw:-.46,pitch:.2,near:0},to={yaw:-.46,pitch:.2,near:0},tg=new T.Vector3();let t0=0,auto=1;
 const pose=()=>{const n=st.near*st.near*(3-2*st.near),tall=W/H<.9,fov=tall?28:24,half=Math.tan(fov*PI/360),wide=max((tall?.98/.40:1.62)/2/half,(tall?1.75:2.06/.56)/2/half/(W/H));const D=mix(max(wide,3.6),tall?3.4:2.3,n);tg.set(mix(-.02,.1,n),mix(tall?.22:.27,.335,n),mix(.18,.6,n));const y=st.yaw+(calm?0:sin(t0*.16)*.20*auto),p=cl(st.pitch+(calm?0:sin(t0*.11+1)*.025),.045,1.1);
  eye.fov=low.fov=fov;eye.position.set(tg.x+sin(y)*cos(p)*D,tg.y+sin(p)*D,tg.z+cos(y)*cos(p)*D);eye.lookAt(tg);eye.updateProjectionMatrix();eye.updateMatrixWorld();low.position.set(eye.position.x,-eye.position.y,eye.position.z);low.lookAt(tg.x,-tg.y,tg.z);low.updateProjectionMatrix();low.updateMatrixWorld();tU.vp.value.multiplyMatrices(low.projectionMatrix,low.matrixWorldInverse);roomU.mid.value.copy(tg)};
 const draw=()=>{const lv=(level*O.dim)**2;const L=LOOKS[max(look,0)];key.color.copy(kc).multiply(col);rim.color.copy(rc).multiply(col);key.intensity=L.key[2]*lv;rim.intensity=L.rim[2]*lv;s.environmentIntensity=lv*(cur?mix(.55,1,cl(beat/1.2)):1);roomU.lv.value=gU.lv.value=tU.lv.value=lv;tU.c.value.copy(col);
  pose();table.visible=false;gl.setRenderTarget(rt);gl.render(s,low);gl.setRenderTarget(null);table.visible=true;gl.render(s,eye)};
 /* input */
 let hold=null;const said=()=>hint.textContent='Drag to turn it.';const turn=(x,y)=>{const lim=st.near>.5?.75:1.15;to.yaw=cl(to.yaw-x,-lim,lim);to.pitch=cl(to.pitch+y,.06,.95)};
 cv.addEventListener('pointerdown',e=>{hold=[e.clientX,e.clientY];cv.setPointerCapture(e.pointerId)});cv.addEventListener('pointermove',e=>{if(!hold)return;turn((e.clientX-hold[0])*.0046,e.pointerType==='mouse'?(e.clientY-hold[1])*.0032:0);hold=[e.clientX,e.clientY]});for(const n of['pointerup','pointercancel'])cv.addEventListener(n,()=>hold=null);
 cv.addEventListener('keydown',e=>{const k={ArrowLeft:[-.14,0],ArrowRight:[.14,0],ArrowUp:[0,.09],ArrowDown:[0,-.09]}[e.key];if(k){turn(...k);e.preventDefault()}});
 O.near=on=>{to.near=on?1:0;if(on)to.yaw=cl(to.yaw,-.55,.55)};
 O.light=i=>{want=i;prep(i).catch(()=>{hint.textContent='That film did not load.';want=look})};
 /* run */
 let last=0,n=0,slow=0,busy=false;window.__times=[];const tick=now=>{requestAnimationFrame(tick);if(document.hidden||!O.on){last=now;if(cur&&!cur.v.paused)cur.v.pause();return}if(cur&&cur.v.paused&&!calm)cur.v.play().catch(()=>{});const raw=now-last;last=now;const dt=min(raw,50)/1000;t0+=dt;window.__times.push(raw);if(window.__times.length>600)window.__times.shift();
  const e=1-exp(-dt*5);st.yaw+=(to.yaw-st.yaw)*e;st.pitch+=(to.pitch-st.pitch)*e;st.near+=(to.near-st.near)*(1-exp(-dt*2.4));auto+=((hold?.25:1)-auto)*(1-exp(-dt*1.5));
  /* changing the light: down, swap in the dark, up */
  if(want!==look){level=max(0,level-dt*2.4);if(level===0&&!busy){busy=true;swap(want).catch(()=>{want=max(look,0)}).finally(()=>busy=false)}}else level=min(1,level+dt*.85);
  if(cur&&++n%4===0&&cur.v.readyState>1)readFilm();if(cur)col.lerp(aim,1-exp(-dt*7));
  if(raw>26)slow++;else slow=max(0,slow-.5);if(slow>50&&dpr>1){dpr=max(1,dpr-.5);slow=0;size()}draw()};
 window.__shot=async(o)=>{if(o.l!==undefined){want=o.l;await swap(o.l)}if(cur){cur.v.pause();await new Promise(r=>{cur.v.onseeked=r;cur.v.currentTime=o.t||1});await new Promise(r=>setTimeout(r,120));readFilm();col.copy(aim)}level=1;t0=o.time||0;Object.assign(st,{yaw:o.yaw??-.46,pitch:o.pitch??.2,near:o.near||0});if(o.w){size()}gl.shadowMap.needsUpdate=true;draw();draw()};
 said();level=1;mk('compile');await calmNow();await gl.compileAsync(s,eye).catch(()=>{});await calmNow();gl.setRenderTarget(rt);const two=gl.compileAsync(s,low).catch(()=>{});gl.setRenderTarget(null);await two;if(O.still)draw();else{/* put every picture and the first drawing on the graphics chip now, one small step at a time, before anybody sees it */
  const seenTex=new Set();cam.traverse(o=>{if(o.isMesh)for(const k of['map','normalMap','roughnessMap'])if(o.material[k])seenTex.add(o.material[k])});for(const x of seenTex){await calmNow();gl.initTexture(x)}await calmNow();
  pose();table.visible=false;gl.setRenderTarget(rt);gl.render(s,low);gl.setRenderTarget(null);table.visible=true;await calmNow();gl.render(s,eye);requestAnimationFrame(t=>{last=t;requestAnimationFrame(tick)})}mk('live');O.live();
 window.__ready=1;
}
