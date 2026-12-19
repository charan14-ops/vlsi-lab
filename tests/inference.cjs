// Exercise the actual pinned model when the worker changes. No accounts or private queries.
const {chromium}=require('playwright');
const fs=require('node:fs');
(async()=>{
 const browser=await chromium.launch();
 try{
  const page=await browser.newPage();
  await page.route('https://preview.invalid/',r=>r.fulfill({contentType:'text/html',body:fs.readFileSync('index.html','utf8')}));
  await page.route('https://preview.invalid/tutor.mjs',r=>r.fulfill({contentType:'application/javascript',body:fs.readFileSync('tutor.mjs','utf8')}));
  page.on('requestfailed',r=>console.log('Failed host',new URL(r.url()).host,r.failure().errorText));
  await page.goto('https://preview.invalid/');
  await page.click('#askAI');
  for(const q of ['When does XOR output 1?','What causes signed overflow?','What is a Karnaugh map?']){
   await page.fill('#askText',q);
   await page.click('#sendAI');
   await page.waitForFunction(()=>!document.querySelector('#askText').disabled,null,{timeout:150000});
   const label=await page.locator('#messages b').last().innerText();
   if(label.startsWith('AI unavailable'))throw Error('Model could not run');
   console.log('PASS inference',q,label,await page.locator('#messages .answer').last().innerText());
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
