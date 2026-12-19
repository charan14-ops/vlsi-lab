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
   const questions=[];
   await page.route('**/functions/v1/vlsi-tutor',async route=>{
    const question=route.request().postDataJSON().question;
    questions.push(question);
    const headers={'Access-Control-Allow-Origin':'*'};
    if(question==='pause')return route.abort();
    if(question==='limit')return route.fulfill({status:429,headers,json:{error:'daily'}});
    return route.fulfill({headers,json:{answer:'Sample <img src=x>',sources:[
     {title:'Study guide',url:'https://example.org/guide'},{title:'bad',url:'javascript:alert(1)'}]}});
   });
   await page.route('https://en.wikipedia.org/**',route=>{
    searches++;
    return route.fulfill({headers:{'Access-Control-Allow-Origin':'*'},json:{query:{pages:{1:{title:'Test <img>',extract:'A FinFET has a fin-shaped channel.',index:1}}}}});
   });
   await page.goto('https://preview.invalid/');
   await page.click('#askAI');
   await page.getByText('When does XOR output 1?',{exact:true}).click();
   await page.click('#sendAI');
   await page.getByText('Sign in to VLSI Lab',{exact:true}).waitFor();
   assert.equal(questions.length,0);
   const ask=async q=>{await page.fill('#askText',q);await page.click('#sendAI')};
   await page.selectOption('#aiMode','notes');
   await ask('When does XOR output 1?');
   assert.match(await page.locator('#messages').innerText(),/inputs are different/);
   assert.equal(searches,0);
   await page.selectOption('#aiMode','wiki');
   await ask('What is a FinFET?');
   await page.getByText('Wikipedia · Test <img>',{exact:true}).waitFor();
   assert.equal(searches,1);
   await page.selectOption('#aiMode','web');
   await page.evaluate(()=>{servicePromise=Promise.resolve({auth:{getSession:async()=>({data:{session:{access_token:'test'}}})}})});
   await ask('What is RTL?');
   await page.getByText('Web AI · Tavily',{exact:true}).waitFor();
   assert.equal(await page.locator('#messages img').count(),0);
   assert.equal(await page.locator('#messages .reference[href^="javascript:"]').count(),0);
   await page.getByText('Ask a follow-up').click();
   await ask('Show an example');
   await page.locator('#messages .reply').nth(1).waitFor();
   assert.deepEqual(questions,['What is RTL?','Previous question: What is RTL? Follow-up: Show an example']);
   await ask('limit');
   await page.getByText(/Daily search limit/).waitFor();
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
