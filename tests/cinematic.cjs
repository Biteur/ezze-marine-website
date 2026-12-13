const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path');
(async()=>{const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
for(const [width,height,reducedMotion] of [[1440,900,'no-preference'],[390,844,'no-preference'],[390,844,'reduce']]){
 const page=await browser.newPage({viewport:{width,height},reducedMotion}); const errors=[];page.on('pageerror',e=>errors.push(String(e)));
 await page.goto('file://'+path.resolve(__dirname,'..','dist/index.html')); await page.waitForTimeout(200);
 const scene=page.locator('.ocean-descent'); const enabled=await scene.evaluate(e=>e.classList.contains('cinematic-enabled')); assert.equal(enabled,reducedMotion==='no-preference');
 assert.equal(await page.locator('.service[href]').count(),6);
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
 if(enabled){await scene.evaluate(e=>window.scrollTo(0,e.offsetTop+e.offsetHeight*.57)); await page.waitForTimeout(250);const progress=await scene.evaluate(e=>Number(e.style.getPropertyValue('--progress')));assert(progress>.2&&progress<=1,progress); assert(await scene.evaluate(e=>Number(e.style.getPropertyValue('--rov')))>.1);}
 assert.equal(await page.locator('.descent-surface').count(),1);assert.equal(await page.locator('.descent-rays span').count(),5);
 for(const card of await page.locator('.service').all()){await card.scrollIntoViewIfNeeded();await page.waitForTimeout(120);}await page.waitForTimeout(1200);
 assert.equal(await page.evaluate(()=>[...document.querySelectorAll('.service')].every(s=>getComputedStyle(s).opacity==='1')),true,'cards visible after reveal');
 for(const file of ['services','tooling','diving','photogrammetry','projects','about','contact','privacy','thanks']){await page.goto('file://'+path.resolve(__dirname,'..','dist/'+file+'.html'));assert(await page.locator('h1').count());assert(await page.locator('.pagehead[data-scene]').count(),file+' scene');assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,file);}
 assert.deepEqual(errors,[]); console.log('PASS',width,height,reducedMotion,'all ten pages, overflow, service links, motion, no JS errors'); await page.close();
}
await browser.close()})().catch(e=>{console.error(e);process.exit(1)});
