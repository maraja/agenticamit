#!/usr/bin/env node
// Save rendered local evidence. These are position samples, not an FPS or quality score.
import {createRequire} from 'node:module'
import {resolve,join} from 'node:path'
import {mkdirSync,readdirSync,realpathSync,writeFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'

const [input,folder,selector,subject]=process.argv.slice(2)
if(!selector || !input || !folder) throw Error('Usage: node scroll-study.mjs file-or-loopback-url output-folder wrapper-selector [descendant-selector]')
const url=/^https?:/i.test(input)?new URL(input):pathToFileURL(realpathSync(input))
if(url.protocol!=='file:'&&!['localhost','127.0.0.1','[::1]'].includes(url.hostname))throw Error('Use a local file or loopback page')
const req=createRequire(resolve(process.env.STUDIO_MODULES||process.cwd(),'scroll-study.cjs'))
const {chromium}=req('playwright')
const out=resolve(folder)
mkdirSync(out,{recursive:true})
if(readdirSync(out).length)throw Error('Use a new or empty output folder')
const browser=await chromium.launch(process.env.STUDIO_BROWSER_CHANNEL ? {channel:process.env.STUDIO_BROWSER_CHANNEL} : {})
const results=[]
try{
 for(const [width,height] of [[390,844],[1280,800]]) for(const reduced of [false,true]){
   const ctx=await browser.newContext({viewport:{width,height},hasTouch:width<480,reducedMotion:reduced?'reduce':'no-preference',deviceScaleFactor:1})
   const page=await ctx.newPage()
   const row={width,height,reduced,errors:[],frames:[]}
   results.push(row)
   page.on('pageerror',()=>row.errors.push('Page exception'))
   try{
     await page.goto(url.href,{waitUntil:'load',timeout:25000})
     const scene=page.locator(selector)
     await scene.first().waitFor({state:'attached',timeout:5000})
     if(await scene.count()!==1)throw Error('Select exactly one wrapper')
     await page.evaluate(async()=>{
       await Promise.race([document.fonts.ready,new Promise(r=>setTimeout(r,3000))])
       await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))
     })
     // Centre short scenes, cover the sticky range of tall scenes, and include approach and exit.
     const limits=await scene.evaluate(el=>{
       const rect=el.getBoundingClientRect(),vh=innerHeight,top=rect.top+scrollY
       const max=document.scrollingElement.scrollHeight-vh
       const bound=y=>Math.round(Math.min(max,Math.max(0,y)))
       const inset=Math.min(vh*.2,rect.height*.24)
       return {from:bound(top-vh+inset),to:bound(top+rect.height-inset),scrollHeight:max+vh}
     })
     row.limits=limits
     if(limits.from>=limits.to)row.errors.push('No reachable passage. Check wrapper height or scroll owner.')
     const shots=reduced?[['early',.28],['late',.73]]:[['enter',0],['early',.28],['middle',.5],['idle',null],['late',.73],['exit',1],['reverse',.5]]
     for(const [name,frac] of shots){
       const y=frac===null?null:Math.round(limits.from+(limits.to-limits.from)*frac)
       if(y!==null)await page.evaluate(y=>window.scrollTo({top:y,behavior:'instant'}),y)
       await page.waitForTimeout(y===null?360:145)
       const frame=await scene.evaluate((el,part)=>{
         const box=el.getBoundingClientRect(),round=v=>Math.round(v*100)/100
         const targets=part?[...el.querySelectorAll(part)]:[]
         const target=targets.find(item=>item.getClientRects().length&&getComputedStyle(item).visibility!=='hidden')
         const local=target?.parentElement.getBoundingClientRect()
         const r=target?.getBoundingClientRect()
         return {y:scrollY,top:round(box.top),height:round(box.height),overflow:Math.max(0,document.documentElement.scrollWidth-innerWidth),
           subject:r&&r.width&&r.height?{index:targets.indexOf(target),localX:round(r.left-local.left),localY:round(r.top-local.top),x:round(r.left-box.left),y:round(r.top-box.top),width:round(r.width),height:round(r.height),opacity:getComputedStyle(target).opacity}:null}
       },subject||'')
       const file=width+'-'+(reduced?'reduced-':'')+name+'.jpg'
       await page.screenshot({path:join(out,file),quality:91})
       row.frames.push({name,file,requested:y,...frame})
       if(frame.overflow>1)row.errors.push(name+' horizontal overflow')
       if(y!==null&&Math.abs(frame.y-y)>2)row.errors.push(name+' scroll target missed')
     }
     const distance=(a,b,local=false)=>{
       const [x,y]=[a,b].map(n=>row.frames.find(f=>f.name===n)?.subject)
       if(!x||!y||x.index!==y.index)return null
       return Math.round((local?Math.hypot(x.localX-y.localX,x.localY-y.localY):Math.hypot(x.x-y.x,x.y-y.y))*100)/100
     }
     row.travelPx=distance('early','late')
     row.inParentPx=distance('early','late',true)
     if(!reduced){
       row.idlePx=distance('middle','idle')
       row.returnPx=distance('middle','reverse')
       if(subject&&row.frames.every(f=>!f.subject))row.errors.push('Subject missing in every sample. Verify breakpoint and selector.')
     }
     console.log(width,reduced?'reduced':'normal',JSON.stringify({travel:row.travelPx,inParent:row.inParentPx,idle:row.idlePx,reverse:row.returnPx,errors:row.errors}))
   }finally{await ctx.close()}
 }
}finally{
 await browser.close()
 writeFileSync(join(out,'samples.json'),JSON.stringify(results,null,2))
}
if(results.some(r=>r.errors.length))process.exitCode=1
