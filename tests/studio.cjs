const {chromium}=require('playwright');
const fs=require('fs'),assert=require('node:assert/strict');
(async()=>{const b=await chromium.launch();
try{
const page=await b.newPage({viewport:{width:1366,height:850},reducedMotion:'reduce'});
const errors=[];page.on('pageerror',e=>errors.push(e.message));
await page.route('https://lab.invalid/**',r=>{const path=new URL(r.request().url()).pathname;return path.startsWith('/assets/')?r.fulfill({contentType:'image/webp',body:fs.readFileSync('.'+path)}):r.fulfill({contentType:'text/html',body:fs.readFileSync('index.html')})});
await page.route('https://cdn.jsdelivr.net/**',r=>r.abort());
page.setDefaultTimeout(7000);
await page.goto('https://lab.invalid/');
const click=s=>page.locator(s).first().click();
const go=key=>page.goto('https://lab.invalid/#'+key);
await click('#scopeToggle');
await page.getByRole('button',{name:'Input B'}).click();
assert.match(await page.locator('#signalCount').textContent(),/2 of 12/);
await click('#clearScope');
assert.match(await page.locator('#signalCount').textContent(),/1 of 12/);
await click('[data-g="NOT"]');
assert.equal(await page.locator('#signalChart polyline').count(),2);
await click('.focusBtn');
await go('learn');
await page.waitForSelector('main.focused .focusBtn');
await click('.focusBtn');
await click('[data-filter="2"]');
assert.equal(await page.locator('.grid article:visible').count(),0);
await click('[data-filter="0"]');
assert.ok(await page.locator('.grid article:visible').count()>0);
await go('projects');
await click('[data-save]');
await click('[data-filter="1"]');
assert.equal(await page.locator('.grid article:visible').count(),1);
await click('[data-save]');
await go('tools');
const field=page.locator('input[type=number]').first(),initial=await field.inputValue();
await page.locator('input[type=range]').first().press('End');
assert.notEqual(await field.inputValue(),initial);
await page.getByText('Reset values',{exact:true}).first().click();
assert.equal(await field.inputValue(),initial);
console.log('PASS signals, focus, filters, calculator controls');
await go('fifo');
for(let i=0;i<5;i++)await click('#pushByte');
assert.match(await page.locator('#queueNote').textContent(),/Full/);
await click('#popByte');await click('#pushByte');
assert.match(await page.locator('#queueNote').textContent(),/46 into slot 0/);
for(const n of [43,44,45,46]){await click('#popByte');assert.ok((await page.locator('#queueNote').textContent()).includes('Read '+n+' '))}
await click('#popByte');
assert.match(await page.locator('#queueNote').textContent(),/Empty/);
await go('pwm');
await click('[data-duty="75"]');
await page.locator('#period').press('End');
assert.equal(await page.locator('#pulseStats').textContent(),'500 Hz · 1500 µs high · 500 µs low');
for(const d of [0,100]){
 await click('[data-duty="'+d+'"]');
 assert.match(await page.locator('#pulseStats').textContent(),d?/0 µs low$/:/· 0 µs high/);
}
console.log('PASS FIFO wraparound, boundary checks and PWM timing');
for(const key of ['uart','spi']){
 await page.setViewportSize({width:320,height:800});
 await go(key);
 const zoom=page.locator('#zoomTrace');
 assert.equal(await zoom.getAttribute('aria-pressed'),'true');
 assert.equal(await page.locator('#tickSpan').innerText(),'Ticks 0–4');
 assert.ok(await page.locator('#inspectFault').isHidden());
 await click('#zoomTrace');
 assert.equal(await page.locator('#tickSpan').innerText(),key==='spi'?'Ticks 0–18':'Ticks 0–11');
 await click('#nextTick');
 await click('#nextTick');
 assert.match(await page.locator('#phase').textContent(),key==='spi'?/Sample D7/:/Read D0/);
 await click('#finishTick');
 assert.match(await page.locator('#captured').textContent(),/0x96 · Match/);
 await page.locator('#fault').selectOption('3');
 await click('#finishTick');
 assert.match(await page.locator('#captured').textContent(),/0x9E · Mismatch/);
 await click('#inspectFault');
 assert.equal(await page.locator('#scrub').inputValue(),key==='spi'?'10':'5');
 assert.equal(await zoom.getAttribute('aria-pressed'),'true');
 assert.equal(await page.locator('#tickSpan').innerText(),key==='spi'?'Ticks 8–12':'Ticks 3–7');
 assert.match(await page.locator('#why').innerText(),/captures 1 at D3.*sender drove 0/);
 assert.ok(await page.locator('#scrub').evaluate(el=>document.activeElement===el));
 await page.keyboard.press('ArrowLeft');
 assert.ok(await page.locator('#inspectFault').isHidden());
 await click('#restoreByte');
 assert.ok(await page.locator('#inspectFault').isHidden());
 assert.equal(await page.locator('a[download]').count(),2);
 await click('#runTick');
 await go('projects');
 await page.waitForTimeout(650);
 assert.equal(await page.locator('.serialProjects a').count(),3);
}
console.log('PASS mobile zoom, error inspection, keyboard stepping, serial steps, fault injection, project links and playback cleanup');
await click('.serialProjects a[href="#fsm"]');
await click('#markerEnd');
const count=page.locator('#markerCount'),tick=page.locator('#markerTick');
assert.equal(await count.textContent(),'2 matches · Clock 4, 7');
await click('#overlap');
assert.equal(await count.textContent(),'1 match · Clock 4');
await click('#markerExample');
await click('#markerBits button:nth-child(4)');
for(let i=0;i<4;i++)await click('#markerStep');
assert.equal(await tick.textContent(),'Clock 4 / 8 · S2 · Hit 0');
await click('#markerBack');
assert.match(await tick.textContent(),/S3/);
await click('#markerReset');
assert.match(await tick.textContent(),/Clock 0/);
assert.equal(await page.locator('a[download]').count(),2);
console.log('PASS FSM editing, overlap, stepping, rewind and downloads');
for(const width of [1366,390,320,768,1024]){
 await page.setViewportSize({width,height:930});
 for(const key of ['lab','learn','projects','progress','portfolio','timing','verilog','kmap','adder','tools','fifo','pwm','uart','spi','fsm']){
 await page.goto('https://lab.invalid/#'+key);
 await page.locator('main[data-page="'+key+'"] .studioHero').waitFor();
 const overflow=await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
 assert.equal(overflow,0,key+' at '+width);
 }
 console.log('checked',width)
}
assert.deepEqual(errors,[]);
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
