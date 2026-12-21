// Chrome Event Timing records trusted click-to-paint durations rounded to 8 ms.
// Entries below the observer's 16 ms floor can be absent. Count observed entries only.
const launch=require('./launch.cjs'),assert=require('node:assert/strict')
;(async()=>{
 assert.ok(process.env.BENCH_URL)
 const browser=await launch()
 try{
 const settle=Number(process.env.SETTLE_MS||0)
 console.log('Settle time',settle,'ms before theme and first tab')
 const mobile=process.env.MOBILE_4G==='1'
 const action=mobile?'tap':'click'
 const durations=[]
 for(const width of mobile?[360,768]:[360,768,1280,1920]){
  const p=await browser.newPage(mobile?{
   viewport:{width,height:width===360?800:1024},isMobile:true,hasTouch:true,deviceScaleFactor:2
  }:{viewport:{width,height:900}})
  if(mobile){
   const cdp=await p.context().newCDPSession(p)
   await cdp.send('Emulation.setCPUThrottlingRate',{rate:4})
   await cdp.send('Network.enable')
   await cdp.send('Network.emulateNetworkConditions',{offline:false,latency:150,downloadThroughput:1600*1024/8,uploadThroughput:750*1024/8,connectionType:'cellular4g'})
   console.log('4x CPU slowdown, 150 ms added latency, 1.6 Mbps download')
  }
  await p.goto(process.env.BENCH_URL)
  await p.waitForSelector('.tile')
  if(settle)await p.waitForTimeout(settle)
  await p.evaluate(()=>{
   window.samples=[]
   window.delays=[]
   window.clicks=0
   const observed=el=>el?.matches('#theme,[role=tab]')
   document.addEventListener('click',e=>{if(observed(e.target.closest('button')))window.clicks++},true)
   new PerformanceObserver(list=>{
    for(const e of list.getEntries())if(e.name==='click'&&observed(e.target?.closest('button'))){
     window.samples.push(e.duration)
     if(e.duration>=100)window.delays.push({id:e.target.id,total:e.duration,queued:Math.round(e.processingStart-e.startTime),processing:Math.round(e.processingEnd-e.processingStart)})
    }
   }).observe({type:'event',durationThreshold:16})
  })
  for(let n=0;n<2;n++)await p.locator('#theme')[action]({position:{x:6,y:22}})
  await p.locator('[data-id=pwm_timer]')[action]()
  await p.waitForSelector('#lab-period')
  if(settle)await p.waitForTimeout(settle)
  for(let n=0;n<3;n++){
   for(const [i,ready] of [[1,'.paths'],[2,'.plot'],[3,'.score'],[0,'#lab-period']]){
    await p.locator('#tab'+i)[action]()
    await p.waitForSelector(ready)
    assert.equal(await p.locator('#tab'+i).getAttribute('aria-selected'),'true')
    await p.waitForTimeout(150)
   }
  }
  await p.waitForTimeout(350)
  const {samples,clicks,delays}=await p.evaluate(()=>({samples,clicks,delays}))
  if(delays.length)console.log(delays)
  assert.equal(clicks,14)
  console.log(width,clicks,'clicks, observed durations',samples.join(', '))
  durations.push(...samples)
  await p.close()
 }
 console.log('Click-to-paint, ms',durations.length,'reported, maximum',Math.max(0,...durations))
 if(durations.some(x=>x>=100))process.exitCode=1
 }finally{await browser.close()}
})()
