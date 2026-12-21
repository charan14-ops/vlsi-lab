const launch=require('./launch.cjs'),{pathToFileURL}=require('node:url'),assert=require('node:assert/strict')
;(async()=>{
 const browser=await launch()
 try{
 for(const width of [360,1280,768,1920]){
  const p=await browser.newPage({viewport:{width,height:900},hasTouch:width<=768,reducedMotion:width===768?'reduce':'no-preference',colorScheme:width===1920?'dark':'light'})
  p.setDefaultTimeout(8500)
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  await p.goto(process.env.BENCH_URL||pathToFileURL('dist/Instrument-Bench.html').href)
  for(const id of ['uart','async_fifo','spi','i2c','pwm_timer','crc','debounce','alu_rf','soc']){
   console.log(width,id)
   const el=s=>p.locator(s),input=s=>el('#lab-'+s),select=(s,v)=>input(s).selectOption(String(v))
   const hit=async key=>{
    const btn=el('[data-act='+key+']')
    if(width===360)await btn.tap()
    else if(width===768)await btn.press('Enter')
    else await btn.click()
   }
   const shows=async re=>{await el('.deck').filter({hasText:re}).waitFor()}
   await el('[data-id='+id+']').click()
   await el('.reading').waitFor()
   await el('.disclosure').waitFor()
   await el('.modelTable summary').click()
   await el('.modelTable tbody tr').first().waitFor()
   assert.doesNotMatch(await el('.modelTable').innerText(),/undefined|NaN/)
   await el('.modelTable summary').click()
   if(id==='uart'){
    await input('data').fill('B');await shows(/0x42/)
    await select('parity',1);await input('flip').check();await shows(/Parity error/)
    await select('parity',0);await shows(/Framing error/)
    await input('data').fill('xyz');await el('.validation:not(:empty)').waitFor()
    await hit('reset');await hit('send')
   }
   if(id==='async_fifo'){
    await hit('push');await input('delay').check()
    for(let i=0;i<3;i++)await hit('clock')
    await hit('pop');await shows(/Last pop 0x00/)
    await hit('auto');await p.waitForTimeout(560);await hit('auto')
   }
   if(id==='spi'){
    await input('cpol').check();await input('cpha').check();await shows(/Mode 3/);await hit('send')
   }
   if(id==='i2c'){
    await input('addr').fill('FF');await el('.validation:not(:empty)').waitFor()
    await input('addr').fill('21');await input('nack').check();await shows(/Address rejected/)
    await input('nack').uncheck();await select('dir',1);await shows(/ends read/)
   }
   if(id==='pwm_timer'){await input('duty').press('End');await shows(/100.0%/)}
   if(id==='crc'){
    await select('width',1);await shows(/0xCBF43926/);await hit('next');await shows(/Bit 1 /)
    await select('fmt',1);await input('data').fill('3');await el('.validation:not(:empty)').waitFor()
    await hit('known');await shows(/matches/)
   }
   if(id==='debounce'){await input('stable').press('Home');await hit('bounce');await hit('step')}
   if(id==='alu_rf'){await shows(/0x80000000/);await hit('commit');await shows(/Stored in R3/);await select('ra',0);assert.ok(await input('a').isDisabled())}
   if(id==='soc'){
    await hit('preset');await shows(/UART accepted/)
    await select('addr',8);await hit('send');await shows(/Bus error/)
   }
   assert.equal(await el('#panel').evaluate(el=>el.scrollWidth>el.clientWidth),false)
   if(process.env.SHOTS&&width===360){
    await p.waitForTimeout(300)
    await p.screenshot({path:process.env.SHOTS+id+'.png'})
   }
   await hit('reset')
   await el('#close').click()
   await el('#panel').waitFor({state:'hidden'})
   assert.deepEqual(errors,[])
  }
  await p.close()
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e.message.slice(0,420),e.stack.split('\n').filter(x=>x.includes('.cjs:')).map(x=>x.slice(-90)));process.exitCode=1})
