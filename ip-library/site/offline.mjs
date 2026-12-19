import { build } from 'vite'
import { writeFile } from 'node:fs/promises'
const result = await build({
  configFile:false,
  build:{write:false,assetsInlineLimit:1000000,cssCodeSplit:false,
    rollupOptions:{input:'index.html',output:{inlineDynamicImports:true}}}
})
const output=result.output
const js=output.find(x=>x.type==='chunk').code
const css=output.find(x=>x.fileName.endsWith('.css')).source
const html=output.find(x=>x.fileName==='index.html').source
 .replace(/<script[^>]*><\/script>/,'')
 .replace(/<link[^>]*stylesheet[^>]*>/,()=>'<style>'+css+'</style>')
 .replace('</body>',()=>'<script type="module">'+js+'</script></body>')
await writeFile('dist/Instrument-Bench.html',html)
