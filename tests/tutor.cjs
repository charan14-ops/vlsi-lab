// Browser test with controlled model and search responses. No student data or downloads.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
(async()=>{
 const browser=await chromium.launch();
 try{
  for(const width of [320,390,1280]){
   const page=await browser.newPage({viewport:{width,height:740}});
   page.setDefaultTimeout(6000);
   const errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   let searches=0;
   await page.route('https://preview.invalid/',route=>route.fulfill({contentType:'text/html',body:fs.readFileSync('index.html','utf8')}));
   await page.route('https://preview.invalid/tutor.mjs',route=>route.fulfill({contentType:'application/javascript',body:`
    onmessage=({data})=>{
     if(data.question.includes('pause'))return;
     if(data.question.includes('fail'))return postMessage({error:true});
     postMessage({answer:data.question.includes('invent')?'<img src=x>':data.context.split('.')[0]});
    }`}));
   await page.route('https://en.wikipedia.org/**',route=>{
    searches++;
    return route.fulfill({headers:{'Access-Control-Allow-Origin':'*'},json:{query:{pages:{1:{title:'Test <img>',extract:'A FinFET has a fin-shaped channel.',index:1}}}}});
   });
   await page.goto('https://preview.invalid/');
   await page.click('#askAI');
   await page.getByText('When does XOR output 1?',{exact:true}).click();
   await page.click('#sendAI');
   await page.locator('#messages .answer').first().waitFor();
   assert.match(await page.locator('#messages').innerText(),/AI answer · XOR gate/);
   assert.equal(searches,0);
   const ask=async q=>{await page.fill('#askText',q);await page.click('#sendAI')};
   await ask('invent XOR');
   await page.getByText(/AI wording could not/).waitFor();
   assert.equal(await page.locator('#messages img').count(),0);
   await page.check('#useWiki');
   await ask('What is a FinFET?');
   await page.getByText('Wikipedia · Test <img>',{exact:true}).waitFor();
   assert.equal(searches,1);
   assert.equal(await page.locator('#messages img').count(),0);
   await page.uncheck('#useWiki');
   await ask('pause XOR');
   await page.getByRole('button',{name:'Stop',exact:true}).click();
   await page.getByText('Generation stopped.').waitFor();
   await ask('fail XOR');
   await page.getByText(/AI unavailable/).waitFor();
   assert.ok(await page.locator('#tutor').evaluate(el=>el.scrollWidth<=el.clientWidth));
   await page.click('#clearChat');
   assert.equal(await page.locator('#messages .answer').count(),0);
   await page.keyboard.press('Escape');
   assert.equal(await page.locator('#tutor').isVisible(),false);
   assert.deepEqual(errors,[]);
   console.log('PASS tutor '+width);
   await page.close();
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
