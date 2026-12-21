const launch=require('./launch.cjs'), assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
;(async()=>{
 const browser=await launch()
 try{
 const issues=new Set()
 let runs=0
 for(const theme of ['light','dark']){
  const p=await browser.newPage({viewport:{width:theme==='light'?360:1280,height:900},colorScheme:theme,reducedMotion:'reduce'})
  p.setDefaultTimeout(6000)
  await p.goto(process.env.BENCH_URL||pathToFileURL('dist/Instrument-Bench.html').href)
  await p.addScriptTag({path:require.resolve('axe-core/axe.min.js')})
  const check=async name=>{
   await p.evaluate(()=>document.fonts.ready)
   const results=await p.evaluate(async()=>{
    const {violations}=await axe.run({runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}})
    const problems=violations.flatMap(v=>v.nodes.map(n=>v.id+' '+n.target.join(' ')+' '+n.failureSummary.slice(0,180)))
    const root=document.querySelector('#tutor[open]')||document.querySelector('#panel[open]')||document.body
    for(const item of root.querySelectorAll('button,a[href],input,select,textarea,summary')){
     const el=item.matches('[type=checkbox],[type=radio]')?item.closest('label')||item:item
     const {width,height}=el.getBoundingClientRect()
     if((width||height)&&(width<43.99||height<43.99))problems.push('target '+el.tagName+' '+(el.className||el.id||el.textContent.slice(0,18))+' '+Math.round(width)+'x'+Math.round(height))
    }
    return problems
   })
   runs++
   for(const problem of results)if(!issues.has(theme+problem)){
    issues.add(theme+problem)
    console.log(theme,name,problem)
   }
  }
  await p.waitForSelector('.tile')
  await check('home')
  const ids=await p.locator('.tile').evaluateAll(nodes=>nodes.map(el=>el.dataset.id))
  for(const id of ids){
   await p.locator('.tile[data-id="'+id+'"]').click()
   for(const [index,selector] of ['.bench','.diagram','.viewer','.results'].entries()){
    if(index)await p.locator('#tab'+index).click()
    await p.waitForSelector('#content '+selector)
    await check(id+' / '+index)
   }
   await p.locator('#close').click()
   await p.waitForSelector('#panel',{state:'hidden'})
  }
  await p.locator('nav a[href="#/pack"]').click()
  await p.waitForSelector('#packContent button')
  await check('pack')
  await p.locator('#close').click()
  await p.locator('.floating').click()
  await p.waitForSelector('#tutor .chatView')
  await check('tutor')
  await p.close()
 }
 console.log(runs,'screens audited,',issues.size,'distinct findings')
 assert.equal(issues.size,0)
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
