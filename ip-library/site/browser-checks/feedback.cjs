// Local responsiveness sample. Two animation frames bound the next paint opportunity.
// Timings vary with machine load. Run separately from parallel browser tests.
const launch=require('./launch.cjs'),assert=require('node:assert/strict')
;(async()=>{
 assert.ok(process.env.BENCH_URL)
 const browser=await launch()
 try{
 const measurements=[]
 for(const width of [360,768,1280,1920]){
  const p=await browser.newPage({viewport:{width,height:900}})
  await p.goto(process.env.BENCH_URL)
  await p.waitForSelector('.tile')
  // The app updates the theme and selected tab synchronously before loading lazy content.
  const measure=selector=>p.locator(selector).evaluate(async el=>{
   await new Promise(requestAnimationFrame)
   const start=performance.now()
   el.click()
   await new Promise(requestAnimationFrame)
   await new Promise(requestAnimationFrame)
   return Math.round(performance.now()-start)
  })
  const samples=[await measure('#theme'),await measure('#theme')]
  await p.locator('[data-id=pwm_timer]').click()
  await p.waitForSelector('#lab-period')
  for(let round=0;round<3;round++){
   for(const [i,ready] of [[1,'.paths'],[2,'.plot'],[3,'.score'],[0,'#lab-period']]){
    samples.push(await measure('#tab'+i))
    await p.waitForSelector(ready)
    assert.equal(await p.locator('#tab'+i).getAttribute('aria-selected'),'true')
   }
  }
  console.log(width,samples.join(', '))
  measurements.push(...samples)
  await p.close()
 }
 const values=measurements.sort((a,b)=>a-b)
 const p95=values[Math.ceil(.95*values.length)-1]
 console.log('Synthetic two-frame timing, ms',values.length,'samples, p95',p95,'max',values.at(-1))
 if(p95>=100)process.exitCode=1
 }finally{await browser.close()}
})()
