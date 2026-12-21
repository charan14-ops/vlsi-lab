import {selected,valueAt,upper,format} from './traces.js'
import {t} from './strings.js'
import {waveText as w} from './strings.js?wave'

const clamp=(x,lo,hi)=>Math.max(lo,Math.min(hi,x))
const colors=['#7ae5ce','#fac57d','#a2c8ff','#f6b3ca']
const dash=['','6 2','2 2','8 2 2 2']
export function viewer(root,id,{rows,end,edges,cycles,scale}){
 const $=q=>root.querySelector(q)
 const ns=time=>Number((time*scale).toFixed(6))+' ns'
 const btn=(k,label,caption)=>`<button type="button" data-cmd="${k}" aria-label="${label}" title="${label}">${caption}</button>`
 root.innerHTML=`<div class="board">
  <div class="instrument"><strong><i></i>${t.status}</strong><output></output></div>
  <div class="plotrow"><div class="keys">${rows.map(s=>`<button type="button" data-line="${s.name}"><span>${s.name}</span><code></code></button>`).join('')}</div>
  <div class="plot" tabindex="0" role="group" aria-label="${w.label}" aria-describedby="instructions">
  <svg aria-hidden="true"></svg><div class="cursor"></div><span class="bubble"></span></div></div>
  <div class="axis"></div>
  <div class="tools">${btn('out',w.zoomOut,'−')}${btn('in',w.zoomIn,'+')}${btn('fit',w.fit,w.fit)}
  ${btn('prev',w.stepBack,'‹')}${btn('next',w.stepNext,'›')}<button type="button" data-cmd="pin"></button></div>
 </div>
 <form class="jump"><select aria-label="${w.radix}"><option value="2">BIN</option><option value="16" selected>HEX</option><option value="10">DEC</option></select>
 <input aria-label="${w.jump}" placeholder="${w.example}" maxlength="20"><button>${w.go}</button></form>
 <div class="feedback" role="status"></div>
 <p id="instructions">${w.labels[id]} ${w.help} ${w.legend}</p><details class="values"><summary>${t.table}</summary><div tabindex="0"></div></details>`
 const plot=$('.plot'), svg=$('svg'), labels=[...root.querySelectorAll('.keys button')]
 let start=0,span=end,at=cycles[0]?.[0]??0,pinned=false,base=16,active=selected.get(id)
 let width=0,frame=0,lastTap=0,drag=null,pinch=null
 const rowHeight=rows.some(s=>s.width>16)?68:48
 labels.forEach(button=>button.style.height=rowHeight+'px')
 const height=rows.length*rowHeight,points=new Map()
 const x=t=>(t-start)*width/span
 const ratio=client=>clamp((client-plot.getBoundingClientRect().left)/Math.max(1,plot.clientWidth),0,1)
 const val=(s,t)=>format(valueAt(s,t),base)
 function marker(){
  const pos=clamp((at-start)/span,0,1)
  $('.cursor').style.left=pos*100+'%'
  $('.bubble').textContent=ns(at)
  $('.bubble').style.left='clamp(40px,'+pos*100+'%,calc(100% - 40px))'
  $('output').textContent=(pinned?'◆ ':'◇ ')+ns(at)
  const pin=$('[data-cmd=pin]')
  pin.textContent=pinned?w.unpin:w.pin
  pin.setAttribute('aria-pressed',pinned)
  labels.forEach((el,i)=>{
   const text=val(rows[i],at)
   el.querySelector('code').textContent=text
   el.title=rows[i].name+' = '+text
   el.setAttribute('aria-pressed',active===rows[i].name)
  })
 }
 function draw(){
  width=Math.max(1,plot.clientWidth)
  svg.setAttribute('viewBox','0 0 '+width+' '+height)
  let html='<defs><pattern id="unknown" width="6" height="6" patternUnits="userSpaceOnUse"><path d="M0 6L6 0" stroke="#fc8a98"/></pattern></defs>'
  for(let j=1;j<8;j++)html+='<path stroke="#294655" stroke-dasharray="2 4" d="M'+width*j/8+' 0v'+height+'"/>'
  rows.forEach((s,i)=>{
   const y=rowHeight*(i+.5), c=colors[i%4], a=s.changes
   if(active===s.name)html+=`<rect x="0" y="${y-rowHeight/2}" width="100%" height="${rowHeight}" fill="#1a4652"/>`
   let idx=upper(a,start),time=start,bits=valueAt(s,start),path=''
   while(time<start+span){
    const to=Math.min(a[idx]?.[0]??Infinity,start+span)
    const l=x(time),r=x(to),mid=(l+r)/2,wide=r-l
    const label=format(bits,base)
    if(/[xz]/i.test(bits)){
     const unknown=/x/i.test(bits)
     html+=`<rect x="${l}" y="${y-11}" width="${wide}" height="22" fill="${unknown?'url(#unknown)':'none'}"/><path d="M${l} ${y}H${r}" stroke="${unknown?'#ff9eaa':c}" stroke-dasharray="2 3"/>`
    }else if(s.width===1)path+=(path?'L':'M')+l+' '+(bits==='1'?y-11:y+11)+'H'+r
    else{
     const gap=Math.min(4,wide/2)
     path+=`M${l} ${y}L${l+gap} ${y-11}H${r-gap}L${r} ${y}L${r-gap} ${y+11}H${l+gap}Z`
    }
    if((s.width>1||/[xz]/i.test(bits))&&wide>8*label.length+10)
     html+=`<text x="${mid}" y="${y+4}" fill="#f5fbff" text-anchor="middle">${label}</text>`
    time=to
    if(idx<a.length)bits=a[idx++][1]
   }
   html+=`<path d="${path}" fill="none" stroke="${c}" stroke-width="${active===s.name?2.8:1.65}" stroke-dasharray="${dash[i%4]||'none'}"/>`
  })
  svg.innerHTML=html
  $('.axis').innerHTML=[start,start+span/2,start+span].map(n=>'<span>'+ns(n)+'</span>').join('')
  marker()
 }
 function table(){
  if(!$('.values').open)return
  const times=[...new Set(rows.flatMap(s=>s.changes.map(x=>x[0])))].sort((a,b)=>a-b)
  $('.values div').innerHTML='<table><thead><tr><th>ns</th>'+rows.map(s=>'<th>'+s.name+'</th>').join('')+'</tr></thead><tbody>'+times.map(time=>'<tr><th>'+ns(time)+'</th>'+rows.map(s=>'<td>'+val(s,time)+'</td>').join('')+'</tr>').join('')+'</tbody></table>'
 }
 function move(time,lock=true){
  at=clamp(Math.round(time),0,end);pinned=lock
  if(at<start||at>start+span){start=clamp(at-span/2,0,end-span);draw()}else marker()
 }
 function zoom(factor,pivot=(at-start)/span){
  const anchor=start+span*pivot
  span=clamp(span/factor,Math.min(end,Math.max(1,end/512)),end)
  start=clamp(anchor-span*pivot,0,end-span)
  at=clamp(at,start,start+span)
  draw()
 }
 function command(key){
  if(key==='in'||key==='out')zoom(key==='in'?2:.5)
  if(key==='fit'){start=0;span=end;draw()}
  if(key==='pin'){pinned=!pinned;marker()}
  if(key==='prev'||key==='next'){
   const i=key==='prev'?upper(edges,Math.ceil(at)-1)-1:upper(edges,at)
   move(edges[i]?.[0]??(key==='prev'?0:end))
  }
  if(key==='home'||key==='end')move(key==='home'?0:end)
 }
 $('.tools').onclick=e=>command(e.target.dataset.cmd)
 labels.forEach((el,i)=>el.onclick=()=>{
  active=active===rows[i].name?null:rows[i].name
  selected.set(id,active);draw()
 })
 $('.values').ontoggle=table
 $('select').onchange=e=>{base=+e.target.value;draw();table()}
 $('form').onsubmit=e=>{
  e.preventDefault()
  const v=$('input').value.trim().toLowerCase()
  const cyc=v.match(/^(?:#|cycle\s*)(\d+)$/),tm=v.match(/^(\d+(?:\.\d+)?)\s*(ps|ns|us|µs)?$/)
  const target=cyc?cycles[+cyc[1]-1]?.[0]:tm?+tm[1]*({ps:.001,us:1000,'µs':1000}[tm[2]]??1)/scale:NaN
  if(!Number.isFinite(target)||target>end){$('.feedback').textContent=w.badTime;return}
  $('.feedback').textContent='';move(target);plot.focus({preventScroll:true})
 }
 plot.onkeydown=e=>{
  const key={ArrowLeft:'prev',ArrowRight:'next',Home:'home',End:'end','+':'in','=':'in','-':'out',' ':'pin'}[e.key]
  if(key){e.preventDefault();command(key)}
 }
 plot.addEventListener('wheel',e=>{
  if(e.ctrlKey||e.metaKey){e.preventDefault();zoom(e.deltaY<0?1.3:1/1.3,ratio(e.clientX))}
 },{passive:false})
 function spread(){
  const [a,b]=points.values()
  return {dist:Math.max(1,Math.hypot(a.x-b.x,a.y-b.y)),pivot:ratio((a.x+b.x)/2)}
 }
 plot.onpointerdown=e=>{
  plot.setPointerCapture(e.pointerId)
  points.set(e.pointerId,{x:e.clientX,y:e.clientY})
  if(points.size===2){pinch=spread();drag=null;lastTap=0;return}
  drag={x:e.clientX,start,moved:false}
 }
 plot.onpointermove=e=>{
  if(points.has(e.pointerId))points.set(e.pointerId,{x:e.clientX,y:e.clientY})
  cancelAnimationFrame(frame)
  frame=requestAnimationFrame(()=>{
   if(points.size===2&&pinch){
    const next=spread();zoom(next.dist/pinch.dist,next.pivot);pinch=next;return
   }
   if(drag){
    const dx=e.clientX-drag.x
    if(Math.abs(dx)>3)drag.moved=true
    if(e.pointerType==='touch')move(start+ratio(e.clientX)*span)
    else if(drag.moved){
     start=clamp(drag.start-dx/width*span,0,end-span);at=clamp(at,start,start+span);draw()
    }
   }else if(!pinned&&!points.size&&e.pointerType!=='touch')move(start+ratio(e.clientX)*span,false)
  })
 }
 function release(e){
  cancelAnimationFrame(frame)
  if(e.type==='pointerup'&&drag&&!drag.moved&&!pinch){
   const now=performance.now()
   if(e.pointerType==='touch'&&lastTap&&now-lastTap<330){command('fit');lastTap=0}
   else{move(start+ratio(e.clientX)*span);lastTap=now}
  }
  points.delete(e.pointerId);drag=null
  if(!points.size)pinch=null
 }
 plot.onpointerup=plot.onpointercancel=release
 const observer=new ResizeObserver(draw)
 observer.observe(plot)
 root.cleanup=()=>{observer.disconnect();cancelAnimationFrame(frame)}
 draw()
}
