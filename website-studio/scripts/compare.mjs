#!/usr/bin/env node
// Local screenshot board. Captures only rendered pixels, user-supplied labels and small diagnostics.
import {createRequire} from 'node:module';
import {join,resolve} from 'node:path';
import {mkdirSync,readdirSync,realpathSync,writeFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
const [dest,...pairs]=process.argv.slice(2);
if(!dest || pairs.length<4 || pairs.length>8 || pairs.length%2)
 throw Error('Usage: node compare.mjs output-folder "Name A" file-or-loopback-url "Name B" file-or-loopback-url [up to four pairs]');
const hide=process.env.STUDIO_HIDE?.trim();
const views=[];
for(let i=0;i<pairs.length;i+=2){
 const label=pairs[i].trim(), target=pairs[i+1];
 if(!label)throw Error('Each version needs a label');
 const url=/^https?:/i.test(target)?new URL(target):pathToFileURL(realpathSync(target));
 if(url.protocol!=='file:'&&(!['localhost','[::1]','127.0.0.1'].includes(url.hostname)||url.username||url.password))
  throw Error('Use a file or local loopback preview without credentials');
 views.push({label,url:url.href});
}
const require=createRequire(resolve(process.env.STUDIO_MODULES||process.cwd(),'website-studio.cjs'));
let chromium;
try {({chromium}=require('playwright'))}catch{throw Error('Use a project with Playwright or set STUDIO_MODULES to its node_modules directory.')}
const out=resolve(dest);
mkdirSync(out,{recursive:true});
if(readdirSync(out).length)throw Error('Choose an empty output folder');
const browser=await chromium.launch(process.env.STUDIO_BROWSER_CHANNEL ? {channel:process.env.STUDIO_BROWSER_CHANNEL} : {});
const results=[], sizes=[['Phone',390,844],['Desktop',1280,800]];
try {
 for (const [layout,width,height] of sizes){
  for (const [i,{label,url}] of views.entries()){
   const ctx=await browser.newContext({viewport:{width,height},reducedMotion:'reduce',hasTouch:layout==='Phone',colorScheme:'light',deviceScaleFactor:1});
   try {
    const page=await ctx.newPage(), prefix=layout.toLowerCase()+'-'+(i+1);
    const r={label,layout,width,height,exceptionCount:0,requestFailures:0};
    page.on('pageerror',()=>r.exceptionCount++);
    page.on('response',resp=>{if(resp.status()>=400)r.requestFailures++});
    page.on('requestfailed',()=>r.requestFailures++);
    await page.goto(url,{waitUntil:'load',timeout:25000});
    await page.evaluate(async()=>{
     await Promise.race([document.fonts.ready,new Promise(ok=>setTimeout(ok,3500))]);
     await new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(ok)));
    });
    const shot=async(name,fullPage=false)=>{
     r[name]=prefix+'-'+name+'.png';
     await page.screenshot({path:join(out,r[name]),fullPage,animations:'disabled',timeout:18000})
    };
    r.overflow=Math.max(0,await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth));
    await shot('opening');
    await shot('full',true);
    if(hide){
     r.hidden=await page.evaluate(selector=>{
      const matches=document.querySelectorAll(selector);
      for(const node of matches)node.style.setProperty('opacity','0','important');
      return matches.length;
     },hide);
     await shot('masked');
    }
    results.push(r);
    console.log(prefix,'overflow',r.overflow,'errors',r.exceptionCount,'failed requests',r.requestFailures,hide?'masked '+r.hidden:'')
   }finally{await ctx.close()}
  }
 }
}finally{await browser.close()}
const files={encoding:'utf8',flag:'wx'};
writeFileSync(join(out,'shots.json'),JSON.stringify(results,null,2)+'\n',files);
const escape=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const markup=sizes.map(([name])=>`<section id="${name}" ${name==='Desktop'?'hidden':''}>${results.filter(x=>x.layout===name).map(r=>`<figure><figcaption>${escape(r.label)}<small>${r.width} × ${r.height}${r.hidden!=null?' · '+r.hidden+' masked':''}${r.overflow?' · '+r.overflow+'px overflow':''}${r.exceptionCount||r.requestFailures?' · check errors':''}</small></figcaption><a href="${r.opening}" target="_blank" rel="noopener"><img src="${r.opening}" data-opening="${r.opening}" data-full="${r.full}" data-masked="${r.masked||''}" alt="${escape(r.label+' '+name)}"></a></figure>`).join('')}</section>`).join('');
const html=`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Website Studio · Compare</title><style>
*{box-sizing:border-box}body{margin:0;background:#191a1b;color:#faf7eb;font:1rem/1.5 system-ui,sans-serif}
header,div{display:flex;gap:16px;align-items:center;flex-wrap:wrap}header{justify-content:space-between;padding:16px 3vw;border-bottom:1px solid #454548}
h1{font-size:1.2rem;margin:0}select{font:inherit;background:#292a2c;color:inherit;border:1px solid #838384;min-height:44px;padding:6px 12px}label{display:flex;gap:8px;align-items:center}input{width:22px;height:22px;accent-color:#ffbd61}label,button{min-height:44px;cursor:pointer}a:focus-visible,select:focus-visible,input:focus-visible{outline:3px solid #ffbd61;outline-offset:3px}
section{display:grid;grid-template-columns:repeat(${views.length},minmax(0,1fr));gap:20px;margin:auto;max-width:2030px;padding:20px 3vw}
#Phone{max-width:${views.length*420+80}px}figure{margin:0;min-width:0}figcaption{display:flex;align-items:baseline;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:12px;overflow-wrap:anywhere}small,p{color:#c2c3c4}p{margin:8px 3vw 24px}a,img{display:block;width:100%}a{overflow:clip}body.gray img{filter:grayscale(1)}body.blur img{filter:blur(6px) grayscale(1)}[hidden]{display:none}
@media(max-width:980px){section{grid-template-columns:1fr 1fr}}@media(max-width:640px){section{grid-template-columns:1fr}#Phone{max-width:420px}}
</style><body class="gray"><header><h1>Website Studio / Compare</h1><div>
<select aria-label="Screen" id="size"><option>Phone</option><option>Desktop</option></select>
<select aria-label="Capture" id="view"><option value="opening">First screen</option><option value="full">Full page</option>${hide?'<option value="masked">Masked</option>':''}</select>
<select aria-label="Treatment" id="mode"><option value="gray">Grayscale</option><option value="blur">Blur</option><option value="color">Original</option></select></div></header>
${markup}<p>Select an image to inspect its source at full resolution. Test the working page separately.</p>
<script>
function show(){
 const layout=document.querySelector('#size').value,shot=document.querySelector('#view').value;
 document.body.className=document.querySelector('#mode').value;
 for(const s of document.querySelectorAll('section')){
  s.hidden=s.id!==layout;
  for(const img of s.querySelectorAll('img')){
   img.src=img.dataset[shot];img.parentElement.href=img.dataset[shot]
  }
 }
}
document.querySelectorAll('select').forEach(el=>el.onchange=show);
</script></body></html>`;
writeFileSync(join(out,'index.html'),html,files);
console.log('Saved '+results.length+' viewport comparisons in '+out);
if(results.some(r=>r.exceptionCount||r.requestFailures||r.overflow>1))process.exitCode=1;
