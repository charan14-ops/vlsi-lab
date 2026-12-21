const {chromium,firefox,webkit}=require('playwright-core')
module.exports=async()=>{
 const browser=process.env.BROWSER||'chrome'
 const engine={chrome:chromium,firefox,webkit}[browser]
 if(!engine)throw Error('BROWSER must be chrome, firefox or webkit')
 const instance=await engine.launch(browser==='chrome'?{channel:'chrome'}:{})
 console.log(browser,instance.version())
 return instance
}
