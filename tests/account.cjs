// Browser integration test only. All account traffic stays inside Playwright.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const fixture={url:'https://fixture.supabase.co',key:'fixture-only'};
const fixtureHtml=fs.readFileSync('index.html','utf8').replace(/const cloud=[^;]+;/, 'const cloud='+JSON.stringify(fixture)+';');
// Update the policy for the isolated test script and its simulated endpoint.
const hash=require('node:crypto').createHash('sha256').update(fixtureHtml.split('<script>')[1].split('</script>')[0].replace(/\r\n?/g,'\n')).digest('base64');
const html=fixtureHtml.replace(/script-src 'sha256-[^']+'/, "script-src 'sha256-"+hash+"'").replace(/connect-src [^;]+;/,'connect-src '+fixture.url+';');
const sdk=fs.readFileSync('node_modules/@supabase/supabase-js/dist/umd/supabase.js');
async function main(){
 const browser=await chromium.launch();
 try{
  for(const admin of [false,true]){
   const page=await browser.newPage({viewport:{width:360,height:800}});
   page.setDefaultTimeout(7000);
   const user={id:'demo-learner',email:'learner@example.invalid',app_metadata:{},user_metadata:{}};
   let refreshes=0,reports=0;let writes=0,attempts=0;
   const unexpected=[];
   const headers={'access-control-allow-origin':'https://lab.invalid','access-control-allow-methods':'GET, POST, OPTIONS','access-control-allow-headers':'*'};
   await page.route('**/*',async route=>{
    const req=route.request(),url=new URL(req.url());
    if(url.origin==='https://lab.invalid'&&/^\/assets\/(fuji|jaipur|aurora)\.webp$/.test(url.pathname))
     return route.fulfill({contentType:'image/webp',body:fs.readFileSync('.'+url.pathname)});
    if(url.origin==='https://lab.invalid')return route.fulfill({contentType:'text/html',body:html});
    if(url.hostname==='cdn.jsdelivr.net')return route.fulfill({headers,contentType:'application/javascript',body:sdk});
    if(url.origin!==fixture.url){unexpected.push(url.origin);return route.abort()}
    const reply=(json,status=200)=>route.fulfill({status,headers,json});
    if(req.method()==='OPTIONS')return route.fulfill({status:204,headers:{...headers,'access-control-allow-headers':req.headers()['access-control-request-headers']}});
    switch(url.pathname){
     case '/auth/v1/otp':return reply({});
     case '/auth/v1/token':
      if(url.searchParams.get('grant_type')!=='refresh_token')return reply({},400);
      refreshes++;
      return reply({access_token:'new-session',refresh_token:'new-refresh',expires_in:3600,token_type:'bearer',user});
     case '/auth/v1/verify':
      if(++attempts===1)return reply({message:'Expired code'},403);
      return reply({access_token:'test-session',refresh_token:'test-refresh',expires_in:3600,token_type:'bearer',user});
     case '/auth/v1/logout':return route.fulfill({status:204,headers});
     case '/rest/v1/rpc/vlsi_summary':
      reports++;
      return admin&&reports<=3?reply([{learners:reports+1,completed_lessons:12,bookmarks:5}]):reply({code:'42501',message:'Access denied'},403);
     case '/rest/v1/vlsi_progress':
      if(req.method()==='POST'){
       writes++;
       if(req.postDataJSON()[0].user_id!==user.id)return reply({},403);
       return reply([],201);
      }
      return reply([{user_id:user.id,kind:'lesson',item:'0'},{user_id:user.id,kind:'bookmark',item:'mux2'}]);
     default:unexpected.push(url.pathname);return route.abort();
    }
   });
   page.on('pageerror',error=>unexpected.push(error.message));
   await page.goto('https://lab.invalid/#learn');
   await page.getByRole('button',{name:'13',exact:true}).click();
   await page.getByText('My progress',{exact:true}).click();
   if(admin)await page.emulateMedia({reducedMotion:'reduce'});
   await page.getByRole('link',{name:admin?'Account and sync':'Sign in',exact:true}).click();
   await page.getByRole('button',{name:admin?'Play scenery':'Pause scenery'}).click();
   await page.getByRole('button',{name:'Next scene'}).click();
   await page.getByText('Hawa Mahal',{exact:true}).waitFor();
   await page.getByRole('button',{name:'Previous scene'}).click();
   await page.getByText('Mount Fuji',{exact:true}).waitFor();
   await page.waitForFunction(()=>[...document.querySelectorAll('.landscape')].every(img=>img.naturalWidth>0));
   for(const width of [320,390,768,912,1366]){
    await page.setViewportSize({width,height:800});
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
   }
   await page.setViewportSize({width:360,height:800});
   if(!admin)await page.locator('#rememberDevice').check();
   await page.getByLabel('Email',{exact:true}).fill(user.email);
   await page.getByText(admin?'I already have a code':'Send code',{exact:true}).click();
   if(!admin)assert.ok(await page.locator('#resend').isDisabled());
   await page.getByText('Edit email',{exact:true}).click();
   assert.equal(await page.getByLabel('Email',{exact:true}).inputValue(),user.email);
   await page.getByText('I already have a code',{exact:true}).click();
   await page.getByLabel('Email code').fill('123456');
   await page.getByText('Verify code').click();
   await page.getByText(/Code verification failed/).waitFor();
   await page.getByText('Verify code').click();
   await page.getByText('Merge progress').waitFor();
   assert.equal(writes,0);
   await page.getByText('Merge progress').click();
   await page.getByText(/Merged 1 lesson/).waitFor();
   assert.equal(writes,1);
   if(admin){
    await page.getByText('3',{exact:true}).waitFor();
    await page.getByText('Refresh totals').click();
    await page.getByText('4',{exact:true}).waitFor();
    const csv=await page.getByText('Export totals').getAttribute('href');
    assert.ok(decodeURIComponent(csv).includes(',4,12,5'));
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    await page.getByText('Refresh totals').click();
    await page.getByText('Admin dashboard').waitFor({state:'detached'});
    assert.equal(await page.getByText('Export totals').count(),0);
   }
   else assert.equal(await page.getByText('Admin dashboard').count(),0);
   if(admin)assert.equal(await page.evaluate(()=>localStorage.getItem('vlsi.lab.session')),null);
   if(!admin){
    await page.evaluate(()=>{
     const key='vlsi.lab.session',session=JSON.parse(localStorage.getItem(key));
     session.expires_at=Math.floor(Date.now()/1000)-86400*7;
     localStorage.setItem(key,JSON.stringify(session));
    });
    await page.reload();
    await page.getByText('Merge progress').waitFor();
    assert.equal(refreshes,1);
    assert.equal(await page.locator('#accountLink').textContent(),'Account');
   }
   await page.getByText('Sign out',{exact:true}).click();
   await page.getByText('Send code').waitFor();
   assert.equal(await page.getByText(user.email).count(),0);
   await page.reload();
   await page.getByText('Send code').waitFor();
   const address=page.locator('input[type=email]');
   assert.equal(await address.inputValue(),admin?'':user.email);
   if(!admin){
    await page.getByText('Forget email').click();
    await page.reload();
    await page.getByText('Send code').waitFor();
    assert.equal(await address.inputValue(),'');
   }
   assert.deepEqual(unexpected,[]);
   console.log('PASS simulated API responses for '+(admin?'administrator':'learner'));
   await page.close();
  }
 }finally{await browser.close()}
}
main().catch(error=>{console.error(error);process.exitCode=1});
