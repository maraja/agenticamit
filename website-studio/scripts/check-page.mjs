#!/usr/bin/env node
// Render a local page with the project's own Playwright. No network upload or dependency installs.
import { createRequire } from 'node:module';
import { resolve, join } from 'node:path';
import { mkdirSync, readdirSync, writeFileSync, realpathSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const [input, output, sizes='320,390,768,1024,1440'] = process.argv.slice(2);
if (!input || !output) throw Error('Usage: node check-page.mjs path-or-local-url output-folder [320,390,768,1440]');
const widths = [...new Set(sizes.split(',').map(Number))];
if (!widths.length || widths.some(w=>!Number.isInteger(w) || w<240 || w>4096))
  throw Error('Widths must be comma-separated integers between 240 and 4096');
const url = /^https?:/i.test(input) ? new URL(input) : pathToFileURL(realpathSync(input));
if (url.protocol!=='file:' && !['localhost','127.0.0.1','[::1]'].includes(url.hostname))
  throw Error('Use a local file path or a loopback preview URL');
const req = createRequire(resolve(process.env.STUDIO_MODULES || process.cwd(), 'website-studio.cjs'));
let chromium;
try { ({chromium}=req('playwright')); }
catch { throw Error('Run from a project with Playwright, or set STUDIO_MODULES to its node_modules folder.'); }
let axe;
try { axe = req.resolve('axe-core/axe.min.js'); } catch {}
// Only assess pairs the designer says must stay separate. Overlaying imagery is often deliberate.
const separate=JSON.parse(process.env.STUDIO_SEPARATE||'[]');
if(!Array.isArray(separate)||separate.some(pair=>!Array.isArray(pair)||pair.length!==2||pair.some(sel=>typeof sel!=='string'||!sel.trim())))
  throw Error('STUDIO_SEPARATE must be a JSON array of selector pairs');
const out = resolve(output);
mkdirSync(out, {recursive:true});
if (readdirSync(out).length) throw Error('Choose a new or empty output folder');
const browser = await chromium.launch(process.env.STUDIO_BROWSER_CHANNEL ? {channel:process.env.STUDIO_BROWSER_CHANNEL} : {});
const runs = [];
try {
  for (const width of widths) {
    const height = width <= 480 ? 844 : 900;
    const ctx = await browser.newContext({viewport:{width,height}, deviceScaleFactor:1, reducedMotion:'reduce',hasTouch:width<=480});
    const page = await ctx.newPage();
    const entry = {width,height,errors:[], warnings:[], axe:axe ? 'pending':'unavailable'};
    runs.push(entry);
    page.on('pageerror',()=>entry.errors.push('Unhandled page exception'));
    page.on('console',msg=>{ if(msg.type()==='error')entry.errors.push('Console error'); });
    page.on('response',r=>{ if(r.status()>=400)entry.errors.push(r.request().resourceType()+' HTTP '+r.status()); });
    page.on('requestfailed',r=>entry.warnings.push(r.resourceType()+' request failed'));
    try {
      await page.goto(url.href,{waitUntil:'load',timeout:25000});
      await page.evaluate(async()=>{
        await Promise.race([document.fonts.ready,new Promise(r=>setTimeout(r,3000))]);
        await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
      });
      Object.assign(entry,await page.evaluate(()=>{
        const root = document.documentElement;
        const imgs = [...document.images];
        const visible = e=>{
          const r=e.getBoundingClientRect();
          return r.width && r.height && r.bottom>0 && r.top<innerHeight && r.left<innerWidth && r.right>0;
        };
        return {
          overflowPx:Math.max(0,root.scrollWidth-root.clientWidth),
          titlePresent:!!document.title.trim(), langPresent:!!root.lang,
          headingLevels:[...document.querySelectorAll('h1,h2,h3,h4,h5,h6')].map(e=>Number(e.tagName[1])),
          imagesWithoutAlt:imgs.filter(i=>!i.hasAttribute('alt') && !i.closest('[aria-hidden=true]') && !['presentation','none'].includes(i.role)).length,
          unloadedInView:imgs.filter(i=>visible(i) && (!i.complete || !i.naturalWidth)).length
        };
      }));
      if(separate.length){
        entry.separation=await page.evaluate(pairs=>{
          const matches=selector=>Array.from(document.querySelectorAll(selector))
            .filter(el=>el.checkVisibility({opacityProperty:true,visibilityProperty:true}))
            .flatMap(el=>Array.from(el.getClientRects()).filter(r=>r.width&&r.height).map(rect=>({el,rect})));
          return pairs.map(([a,b],i)=>{
            const first=matches(a),second=matches(b);
            let checked=0,collisions=0;
            for(const left of first)for(const right of second){
              if(left.el===right.el)continue;
              checked++;
              const x=left.rect,y=right.rect;
              if(Math.min(x.right,y.right)-Math.max(x.left,y.left)>1 &&
                 Math.min(x.bottom,y.bottom)-Math.max(x.top,y.top)>1)collisions++;
            }
            return {pair:i+1,checked,collisions};
          });
        },separate);
        for(const r of entry.separation){
          if(!r.checked)entry.warnings.push('No visible pair to compare for group '+r.pair);
          if(r.collisions)entry.errors.push('Overlap in group '+r.pair+' ('+r.collisions+' intersections)');
        }
      }
      if(entry.overflowPx>1) entry.errors.push('Horizontal overflow');
      if(entry.imagesWithoutAlt) entry.errors.push('Image missing alt');
      if(entry.unloadedInView) entry.errors.push('Image unavailable in viewport');
      if(!entry.titlePresent || !entry.langPresent) entry.warnings.push('Check document title and language');
      if(!entry.headingLevels.includes(1)) entry.warnings.push('Check primary heading');
      entry.screenshot=width+'.png';
      await page.screenshot({path:join(out,entry.screenshot),fullPage:true,animations:'disabled',timeout:15000});
      if(axe){
        try {
          await page.addScriptTag({path:axe});
          entry.axe=await page.evaluate(async()=>{
            // Chrome blocks the scanner's duplicate XHR for linked CSS on file URLs.
            // The page's own load errors still go to the listeners above.
            const local=location.protocol==='file:';
            const a=await window.axe.run(document,{...(local?{preload:false}:{}),runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}});
            return {preloadDisabled:local,violations:a.violations.map(v=>({id:v.id,impact:v.impact,nodes:v.nodes.length})),needsReview:a.incomplete.map(i=>i.id)};
          });
          if(entry.axe.violations.length) entry.errors.push('Review axe violations');
        } catch { entry.axe='could not run'; entry.warnings.push('axe-core could not run'); }
      }
    } catch (err) {entry.errors.push('Page inspection failed: '+err.name);}
    finally {await ctx.close();}
    console.log(width+'px',entry.errors.length+' errors, '+entry.warnings.length+' warnings, axe '+(typeof entry.axe==='string'?entry.axe:entry.axe.violations.length+' violations'));
  }
} finally {
  writeFileSync(join(out,'report.json'),JSON.stringify({at:new Date().toISOString(),browser:browser.version(),reducedMotion:true,runs},null,2)+'\n');
  await browser.close();
}
if (runs.some(r=>r.errors.length)) process.exitCode=1;
