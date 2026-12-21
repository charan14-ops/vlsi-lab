import {t,study as s} from './strings.js'
import {glossary} from './study.js'

const rows=items=>'<dl>'+items.map(([key,value])=>'<dt>'+key+'</dt><dd>'+value+'</dd>').join('')+'</dl>'
const link=(url,title)=>'<a target="_blank" rel="noopener noreferrer" href="'+url+'">'+title+' ↗</a>'
const status=state=>state==='pass'?s.passed:state==='fail'?s.failed:s.missing
const slack=n=>(n>=0?'+':'')+n.toFixed(3)+' ns'
export default async function proof(root,b){
 const files=import.meta.glob('../docs/blocks/*.report.json')
 const get=files['../docs/blocks/'+b.id+'.report.json']
 if(!get){root.textContent=t.noProof;return}
 const {default:r}=await get()
 if(r.fixture||r.id!==b.id||!r.revision)throw Error()
 const m=r.openlane, y=r.yosys
 const repo='https://github.com/charan14-ops/vlsi-lab/'
 const dir=repo+'tree/'+r.revision+'/ip-library/'
 const layout=m?new URL('../docs/blocks/pwm_timer.layout.png',import.meta.url).href:null
 root.innerHTML=`<div class="results">
  <div class="score"><div><strong>${r.summary.pass} / ${r.tests.length}</strong>${s.per}</div><div><strong>${y.cells.toLocaleString('en-US')}</strong>${s.cells}</div></div>
  ${rows([[s.sim,status(r.summary.fail?'fail':'pass')],[s.cross,status(r.verilator)],[s.lint,status(r.lint)],['Yosys',status(y.status)]])}
  <div class="links">${link(r.rtlRun,t.rtl)}${link(dir+'blocks/'+b.id+'/rtl/',s.source)}</div>
  <details><summary>${s.results} · ${r.tests.length}</summary><ol class="checks">${r.tests.map(x=>'<li><span>'+x.name+'</span><b>'+status(x.status)+'</b></li>').join('')}</ol></details>
  <details><summary>${s.types}</summary>${rows(Object.entries(y.byType).sort((a,b)=>b[1]-a[1]))}<p>${s.proofNote}</p></details>
  <details><summary>${s.tools}</summary>${rows(Object.entries(r.versions))}<div class="links">${link(repo+'commit/'+r.revision,r.revision.slice(0,10))}${link(repo+'blob/ip-library/ip-library/docs/blocks/'+b.id+'.report.json',s.report)}</div></details>
  ${m?`<h3>${t.layout}</h3><p>OpenLane ${m.version} · ${m.library}</p>
    ${rows([[s.clock,m.clockPeriodNs+' ns'],[s.area,m.areaUm2+' µm²'],[s.die,m.dieAreaUm2+' µm²'],[t.setup,slack(m.setupSlackNs)],[t.hold,slack(m.holdSlackNs)],[t.corners,m.drc],[t.lvs,status(m.lvs)]])}
    <div class="layoutMap" role="group" aria-label="${s.image}" tabindex="0" aria-describedby="panHelp"><img draggable="false" src="${layout}" alt="${s.layoutAlt}"></div>
    <div class="mapControls">${[['minus','−'],['plus','+'],['fit',s.fit],['left','←'],['up','↑'],['down','↓'],['right','→']].map(([key,label])=>'<button data-map="'+key+'" aria-label="'+s[key]+'">'+label+'</button>').join('')}<output>100%</output></div>
    <p id="panHelp">${s.pan}</p>
    <details><summary>${s.corners}</summary>${rows(Object.entries(m.checks))}<p>${s.note}</p></details>
    <div class="links">${link(m.flowRun,t.physical)}${link(repo+'blob/ip-library/ip-library/physical/pwm_timer/pwm_timer.gds.gz',s.gds)}${link(repo+'blob/ip-library/ip-library/AUDIT.md',s.audit)}</div>` : ''}
  <h3>${s.words}</h3><div id="proofTerms"></div>
 </div>`
 glossary(root.querySelector('#proofTerms'),['RTL','Lint','Synthesis',...(m?['Setup','Hold','Slack','DRC','LVS','GDS']:[])])
 if(m)setupMap(root)
}

function setupMap(root){
 const view=root.querySelector('.layoutMap'),image=view.firstElementChild
 const fingers=new Map()
 let scale=1,x=0,y=0,frame
 function draw(){
  cancelAnimationFrame(frame)
  const bound=(v,size)=>Math.sign(v)*Math.min(Math.abs(v),(scale-1)*size/2)
  x=bound(x,view.clientWidth);y=bound(y,view.clientHeight)
  image.style.transform='translate('+x+'px,'+y+'px) scale('+scale+')'
  root.querySelector('output').value=Math.round(scale*100)+'%'
 }
 function schedule(){
  cancelAnimationFrame(frame)
  frame=requestAnimationFrame(draw)
 }
 function zoom(factor,px=0,py=0,defer=false){
  const next=Math.min(8,Math.max(1,scale*factor))
  x=px+(x-px)*next/scale;y=py+(y-py)*next/scale
  scale=next;defer?schedule():draw()
 }
 function command(key){
  if(key==='fit')scale=1
  if(key==='plus'||key==='minus')return zoom(key==='plus'?1.5:1/1.5)
  if(key==='left')x+=54
  if(key==='right')x-=54
  if(key==='up')y+=54
  if(key==='down')y-=54
  draw()
 }
 root.querySelectorAll('[data-map]').forEach(btn=>btn.onclick=()=>command(btn.dataset.map))
 view.onkeydown=e=>{
  const key={ArrowLeft:'left',ArrowRight:'right',ArrowDown:'down',ArrowUp:'up','+':'plus','=':'plus','-':'minus',Home:'fit'}[e.key]
  if(key){e.preventDefault();command(key)}
 }
 const point=e=>{
  const rect=view.getBoundingClientRect()
  return [e.clientX-rect.left-rect.width/2,e.clientY-rect.top-rect.height/2]
 }
 view.addEventListener('wheel',e=>{
  if(e.ctrlKey||e.metaKey){e.preventDefault();zoom(e.deltaY<0?1.2:1/1.2,...point(e))}
 },{passive:false})
 view.onpointerdown=e=>{
  if(fingers.size>=2)return
  fingers.set(e.pointerId,point(e));view.setPointerCapture(e.pointerId)
 }
 view.onpointermove=e=>{
  const old=fingers.get(e.pointerId)
  if(!old)return
  const p=point(e)
  fingers.set(e.pointerId,p)
  if(fingers.size===1){x+=p[0]-old[0];y+=p[1]-old[1];schedule()}
  else{
   const other=[...fingers.values()].find(v=>v!==p)
   const dist=a=>Math.max(1,Math.hypot(a[0]-other[0],a[1]-other[1]))
   zoom(dist(p)/dist(old),...other,true)
  }
 }
 view.onlostpointercapture=view.onpointerup=view.onpointercancel=e=>fingers.delete(e.pointerId)
}
