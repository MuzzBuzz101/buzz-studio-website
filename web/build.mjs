/* node web/build.mjs <path to an esbuild program> [folder that holds node_modules/three]
   Writes public/s/site.js, public/s/site.css and src/generated/pages.json. The second part is only needed after a change to web/src/cam.js. */
import{execFileSync}from'node:child_process';import{readFileSync,writeFileSync,mkdtempSync,copyFileSync}from'node:fs';import{createHash}from'node:crypto';import{tmpdir}from'node:os';import{join,dirname}from'node:path';import{fileURLToPath,pathToFileURL}from'node:url';
const root=join(dirname(fileURLToPath(import.meta.url)),'..'),[,,esb,three]=process.argv,run=(a,env)=>execFileSync(esb,a,{cwd:root,stdio:'inherit',env:{...process.env,...env}});
if(!esb)throw new Error('Give the path to esbuild');
run(['web/src/app.js','--bundle','--minify','--format=iife','--outfile=public/s/site.js','--log-level=warning']);copyFileSync(join(root,'web/site.css'),join(root,'public/s/site.css'));
if(three)run(['web/src/cam.js','--bundle','--minify-whitespace','--minify-syntax','--format=iife','--outfile=public/s/cam/cam.js','--log-level=warning'],{NODE_PATH:join(three,'node_modules')});
const t=join(mkdtempSync(join(tmpdir(),'buzz-')),'pages.mjs');writeFileSync(join(root,'web/src/_all.js'),"export*from'./pages.js';export*from'./routes.js';");
run(['web/src/_all.js','--bundle','--format=esm','--outfile='+t,'--log-level=warning']);
globalThis.addEventListener??=()=>{};globalThis.document??={addEventListener(){}};globalThis.matchMedia??=()=>({matches:false});
const m=await import(pathToFileURL(t)),v=createHash('sha256').update(readFileSync(join(root,'public/s/site.js'))).update(readFileSync(join(root,'public/s/site.css'))).digest('hex').slice(0,10);
const pages={};for(const k of m.KEYS){const[,d]=m.meta(k);pages[k==='lost'?'lost':m.url(k)]={title:m.title(k),description:d,image:m.image(k),film:k==='home'||k==='work-aaignaish-moon'?'moon':'',body:m.view(k).replace(/ poster="[^"]*"/g,'')}}
writeFileSync(join(root,'src/generated/pages.json'),JSON.stringify({v,nav:m.nav(),pages}));console.log(Object.keys(pages).length+' pages, version '+v);
