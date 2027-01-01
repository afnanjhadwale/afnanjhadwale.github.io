const {chromium}=require('playwright');
const path=require('node:path'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch(process.env.CI?{headless:true}:{channel:'chrome',headless:true});
 try{
 for(const width of [1440,390,320]){
 const page=await browser.newPage({viewport:{width,height:925},reducedMotion:'reduce'});
 const errors=[];
 page.on('pageerror',e=>errors.push(e.message));page.on('requestfailed',r=>errors.push(r.url()));
 page.setDefaultTimeout(4000);
 await page.goto(require('node:url').pathToFileURL(path.resolve(__dirname,'../index.html')).href);
 const click=id=>page.locator('#'+id).click();
 const check=async text=>page.locator('.screen').filter({hasText:text}).waitFor({state:'visible'});
 const fit=async()=>assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),String(width));
 const set=async(id,v)=>page.locator('#'+id).evaluate((e,val)=>{e.value=val;e.dispatchEvent(new Event('input'))},v);
 await fit();
 if(!process.env.CI)await page.screenshot({path:'../site-'+width+'.png'});
 await page.locator('nav a[href="#experience"]').click();
 await page.waitForURL(/#experience$/);
 assert.ok(await page.locator('#experience h2').evaluate(el=>el.getBoundingClientRect().top<innerHeight));
 assert.equal(await page.locator('#experience .results a').count(),3);
 await page.locator('#experience a[href="#note-6"]').click();
 await page.locator('#note-6[open]').waitFor();
 await fit();
 await page.locator('[data-pin="2"]').click();assert.match(await page.locator('#pin').textContent(),/antenna/);
 await click('tick');await click('tick');await check('OFF');await click('tick');await check('ON');await set('rain',29);await click('tick');await check('ON');
 await set('rain',30);await click('tick');await check('Rain detected');
 await click('reset');await set('rain',30);await click('tick');await check('Blocked by rain');
 await click('reset');await set('tank',1);await click('tick');await check('cutoff');await fit();
 await click('tab-voice');await click('up');await check('Fan switched on');await click('right');await click('up');await check('TV switched on');await page.fill('#cmd','light on');await page.press('#cmd','Enter');await check('Light switched on');await fit();
 await click('tab-gpio');await check('0x04080000');await click('bit0');await check('00000001');await fit();
 await click('tab-pwm');await set('duty',80);await check('8.00 ms');await set('freq',500);await check('1.60 ms');await fit();
 await click('tab-mqtt');await click('ron');await check('LED ON');await set('mq',70);await click('pub');await check('LED OFF');await set('mq',71);await click('pub');await check('LED ON');await fit();
 await click('tab-leaf');await check('94%');await click('rice');await check('93%');await fit();
 await page.locator('summary').first().click();await page.locator('#note-1 a[href="#lab-pump"]').click();await check('OFF');
 assert.equal(await page.locator('details').count(),6);
 await page.evaluate(()=>Promise.all(Array.from(document.images,i=>i.decode())));
 assert.deepEqual(errors,[]);console.log('OK: 6 modules, board, images and navigation at',width);await page.close();
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
