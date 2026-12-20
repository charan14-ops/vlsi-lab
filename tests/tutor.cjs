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
   const questions=[],chats=[],requests=[];
   let rows=[];
   await page.route('**/rest/v1/vlsi_chat_*',async route=>{
    const req=route.request(),url=new URL(req.url());
    const headers={'Access-Control-Allow-Origin':'*'};
    const thread=url.searchParams.get('thread')?.slice(3);
    if(req.method()==='POST')rows.push(req.postDataJSON());
    if(req.method()==='DELETE')rows=rows.filter(row=>row.thread!==thread);
    const json=url.pathname.endsWith('history')?[...new Set(rows.map(r=>r.thread))].map(id=>({
     thread:id,title:rows.find(r=>r.thread===id).question,turns:rows.filter(r=>r.thread===id).length,last_at:new Date().toISOString()
    })):rows.filter(r=>r.thread===thread);
    await route.fulfill({headers,json});
   });
   await page.route('**/functions/v1/vlsi-tutor',async route=>{
    const question=route.request().postDataJSON().question;
    const body=route.request().postDataJSON();
    assert.equal(body.mode,'auto');
    requests.push(body);
    if(!body.allowSearch||['hi tutor','Tell me a joke','one more'].includes(question)){
     chats.push(body);
     return route.fulfill({headers:{'Access-Control-Allow-Origin':'*'},json:{answer:'Generated '+chats.length,sources:[]}});
    }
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
   const chat=async q=>{
    const count=await page.locator('.casual').count();
    await ask(q);
    const last=page.locator('.casual').nth(count);
    await last.waitFor();
    return last.innerText();
   };
   assert.equal(questions.length+searches+rows.length,0);
   await page.click('#clearChat');
   await page.selectOption('#aiMode','notes');
   await ask('When does XOR output 1?');
   assert.match(await page.locator('#messages').innerText(),/inputs are different/);
   assert.equal(searches,0);
   await page.selectOption('#aiMode','wiki');
   await ask('What is a FinFET?');
   await page.getByText('Wikipedia · Test <img>',{exact:true}).waitFor();
   assert.equal(searches,1);
   await page.selectOption('#aiMode','auto');
   const signin=()=>page.evaluate(()=>{servicePromise=Promise.resolve({auth:{getSession:async()=>({data:{session:{user:{id:'student'},access_token:'test'}}})}})});
   await signin();
   await ask('What is RTL?');
   await page.getByText('Searched the web · Tavily',{exact:true}).waitFor();
   assert.equal(await page.locator('#messages img').count(),0);
   assert.equal(await page.locator('#messages .reference[href^="javascript:"]').count(),0);
   await page.getByText('Saved to History').waitFor();
   await ask('Show an example');
   await page.getByText('Saved to History').nth(1).waitFor();
   assert.equal(questions[0],'What is RTL?');
   assert.equal(requests[1].history[0].question,'What is RTL?');
   assert.equal(rows.length,2);
   await page.reload();await signin();await page.click('#askAI');await page.click('#chatHistory');
   await page.locator('.resume').click();
   await page.locator('#messages .answer').nth(1).waitFor();
   assert.equal(await page.locator('#messages .answer').count(),2);
   await ask('What about synthesis?');
   await page.getByText('Saved to History').waitFor();
   assert.equal(requests[2].history[1].question,'Show an example');
   await ask('What is a flip flop?');
   await page.getByText('Saved to History').nth(1).waitFor();
   await ask('z'.repeat(240));
   await page.getByText('Saved to History').nth(2).waitFor();
   assert.ok(questions[4].length<=380 && questions[4].endsWith('z'.repeat(240)));
   assert.equal(requests[4].history.length,4);
   await page.click('#clearChat');
   await ask('Hello tutor, Independent question');
   await page.getByText('Saved to History').waitFor();
   assert.equal(requests[5].history.length,0);
   assert.notEqual(rows[0].thread,rows[5].thread);
   await page.click('#chatHistory');
   assert.ok(await page.locator('#tutor').evaluate(el=>el.scrollWidth<=el.clientWidth));
   page.once('dialog',d=>d.accept());
   await page.getByRole('button',{name:'Delete chat What is RTL?'}).click();
   await page.locator('.resume').filter({hasText:'What is RTL?'}).waitFor({state:'hidden'});
   assert.equal(rows.length,1);
   await page.click('#clearChat');
   await page.selectOption('#aiMode','auto');
   assert.equal(await chat('hi tutor'),'Generated 1');
   await page.getByText('Saved to History').waitFor();
   assert.equal(questions.length,6);
   assert.equal(rows[1].sources.length,0);
   assert.equal(await chat('Tell me a joke'),'Generated 2');
   assert.equal(await chat('one more'),'Generated 3');
   assert.deepEqual(chats[2].history,[{question:'hi tutor',answer:'Generated 1'},{question:'Tell me a joke',answer:'Generated 2'}]);
   await page.selectOption('#aiMode','auto');
   await ask('Hi, explain XOR');
   await page.getByText('Saved to History').nth(3).waitFor();
   assert.equal(questions[6],'Hi, explain XOR');
   await page.click('#chatHistory');
   await page.locator('.resume').filter({hasText:'hi tutor'}).click();
   await page.locator('#messages .casual').nth(2).waitFor();
   assert.equal(await page.locator('#messages summary').count(),1);
   await page.evaluate(()=>document.dispatchEvent(new CustomEvent('lab-session',{detail:null})));
   assert.equal(await page.locator('#messages .answer').count(),0);
   assert.equal(await page.locator('.resume').count(),0);
   await page.selectOption('#aiMode','auto');
   await ask('limit');
   await page.getByText(/Daily search limit/).waitFor();
   await page.uncheck('#allowSearch');
   assert.equal(await chat('Latest version?'),'Generated 4');
   assert.equal(requests.at(-1).allowSearch,false);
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
