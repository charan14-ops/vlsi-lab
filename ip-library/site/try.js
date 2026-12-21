import {t} from './strings.js'
import {demoText as d} from './strings.js?demo'
import * as m from './models.js'
import './demos.css'

const pad=n=>m.bits(n,5).join('')
const tag=(name,value,hot=false)=>`<span class="meter${hot?' hot':''}">${name} <b>${value}</b></span>`
const markers=(bits,labels,at)=>'<div class="cells">'+bits.map((v,i)=>`<div class="${at===i?'lit':''}"><small>${labels[i]}</small><b>${v}</b></div>`).join('')+'</div>'
function drawTraces(rows,edges=[],cursor=-1){
 const n=rows[0][1].length
 const x=i=>i*400/n
 return '<div class="lines">'+rows.map(([label,values],j)=>{
  let path='M0 '+(values[0]?7:35)
  values.forEach((bit,i)=>path+='V'+(bit?7:35)+'H'+x(i+1))
  return `<div><b>${label}</b><svg role="img" aria-label="${label} ${values.join('')}" viewBox="0 0 400 42" preserveAspectRatio="none">
  ${cursor>=0?'<rect x="'+x(cursor)+'" width="'+x(1)+'" height="42" fill="#ffffff25"/>':''}
  <path d="${path}" stroke="${['#70efcc','#9fcaff','#eeb7ff','#ffac9d'][j]}" stroke-width="2" vector-effect="non-scaling-stroke" fill="none"/>
  ${edges.map(i=>'<path stroke="#ffcf70" stroke-dasharray="4 2" stroke-width="2" d="M'+x(i)+' 0v42"/>').join('')}
  </svg></div>`
 }).join('')+'</div>'
}
const field=(key,label,control)=>`<label for="lab-${key}">${label}${control}</label>`
const input=(key,label,value,len=8)=>field(key,label,`<input id="lab-${key}" maxlength="${len}" value="${value}" autocomplete="off" spellcheck="false">`)
const select=(key,label,options)=>field(key,label,`<select id="lab-${key}">${options.map((name,i)=>'<option value="'+i+'">'+name+'</option>').join('')}</select>`)
const range=(key,label,min,max,value)=>field(key,label,`<output>${value}</output><input type="range" id="lab-${key}" min="${min}" max="${max}" value="${value}">`)
const toggle=(key,label,on=false)=>`<label class="switch"><input type="checkbox" id="lab-${key}" ${on?'checked':''}>${label}</label>`
const button=(key,text)=>`<button type="button" data-act="${key}">${text}</button>`
const group=(...items)=>'<div class="fields">'+items.join('')+'</div>'

export default function mount(root,b){
 const copy=d[b.id],render=demos[b.id]
 if(!render){root.textContent=t.plannedTry;return}
 root.className='reveal bench'
 root.innerHTML=`<div class="benchTop"><h3>${copy.name}</h3>${button('reset',d.reset)}</div>
 <div class="deck"><div class="picture"></div><div class="reading" role="status"></div></div>
 <div class="validation" role="alert"></div><div class="controls"></div>
 <details class="values modelTable"><summary>${t.resultTable}</summary><div tabindex="0"></div></details>
 <p class="caption">${copy.caption||copy.hint||copy.tap}</p><p class="disclosure">${t.demo}</p>`
 const $=key=>root.querySelector('#lab-'+key)
 const controls=root.querySelector('.controls'),error=root.querySelector('.validation')
 const picture=root.querySelector('.picture'),reading=root.querySelector('.reading')
 let timer
 function stop(){clearInterval(timer);timer=null}
 root.cleanup=stop
 function run(length,ms,draw){
  stop()
  if(matchMedia('(prefers-reduced-motion: reduce)').matches){draw(length-1);return}
  let i=0;draw(i)
  timer=setInterval(()=>{
   if(!root.isConnected||i>=length-1){stop();return}
   draw(++i)
  },ms)
 }
 function invalid(key,message){
  $(key).setAttribute('aria-invalid','true')
  throw new RangeError(message)
 }
 function number(key,max=255){
  const raw=$(key).value.trim().replace(/^0x/i,'')
  if(!/^[a-f\d]+$/i.test(raw)||raw.length>(max>255?8:2)||parseInt(raw,16)>max)
   invalid(key,max===127?d.address:max===255?d.byte:d.word)
  return parseInt(raw,16)
 }
 const details=root.querySelector('.modelTable')
 const container=details.querySelector('div')
 let table
 function renderTable(){
  if(!details.open||!table)return
  const [labels,rows]=table()
  container.innerHTML='<table><thead><tr>'+labels.map(label=>'<th scope="col">'+label+'</th>').join('')+
   '</tr></thead><tbody>'+rows.map(([key,...cells])=>'<tr><th scope="row">'+key+'</th>'+
    cells.map(value=>'<td>'+value+'</td>').join('')+'</tr>').join('')+'</tbody></table>'
 }
 details.ontoggle=renderTable
 function traces(rows,edges,cursor){
  table=()=>[[t.step,...rows.map(([label])=>label)],rows[0][1].map((_,i)=>[i+1,...rows.map(([,bits])=>bits[i])])]
  return drawTraces(rows,edges,cursor)
 }
 function show(html,text,makeTable){
  if(makeTable)table=makeTable
  renderTable()
  picture.innerHTML=html
  if(reading.textContent!==text)reading.textContent=text
 }
 const update=render({$,copy,show,traces,run,number,invalid,stop,
  layout:html=>controls.innerHTML=html,
  interval:(fn,ms)=>{stop();timer=setInterval(()=>root.isConnected?fn():stop(),ms)},
  action:key=>controls.querySelector('[data-act="'+key+'"]')})
 function dispatch(key){
  error.textContent=''
  controls.querySelectorAll('[aria-invalid]').forEach(el=>el.removeAttribute('aria-invalid'))
  for(const slider of controls.querySelectorAll('[type=range]'))slider.previousElementSibling.value=slider.value
  try{update(key)}catch(err){
   if(!(err instanceof RangeError))throw err
   stop();error.textContent=err.message;reading.textContent='';picture.textContent=d.invalid
  }
 }
 controls.oninput=e=>dispatch(e.target.id.slice(4))
 controls.onclick=e=>{const cmd=e.target.closest('button')?.dataset.act;if(cmd)dispatch(cmd)}
 root.querySelector('[data-act=reset]').onclick=()=>{stop();mount(root,b);root.querySelector('[data-act=reset]').focus({preventScroll:true})}
 dispatch('init')
}

const demos={
 uart({$,traces,copy:c,show,layout,run,stop,number,invalid}){
  const rates=[9600,19200,57600,115200,1000000]
  layout(group(select('fmt',d.format,[c.char,d.hex]),input('data',d.data,'A',4))+
   group(select('baud',c.baud,rates),select('parity',c.parity,c.types))+group(button('send',c.send),toggle('flip',c.flip)))
  $('baud').value=3
  $('data').onfocus=()=>$('data').select()
  return key=>{
   stop()
   const ascii=$('fmt').value==='0'
   if(key==='fmt')$('data').value=ascii?'A':'41'
   const raw=$('data').value
   if(ascii&&!/^[\x00-\x7f]$/.test(raw))invalid('data',d.char)
   const byte=ascii?$('data').value.charCodeAt(0):number('data')
   const parity=+$('parity').value,baud=rates[+$('baud').value]
   const {frame,rx,frameError,parityError}=m.uart(byte,parity,$('flip').checked)
   const labels=['S',...Array.from({length:8},(_,i)=>'D'+i),...(parity?['P']:[]),'T']
   const draw=i=>show(tag('TX',m.hex(byte))+tag(c.rx,m.hex(rx))+tag(c.bit,(1e6/baud).toFixed(2))+
    traces([['RX',frame]],[],i)+markers(frame,labels,i),
    (frameError?c.frame:parityError?c.bad:c.ok)+' · S = '+d.start+' · T = '+d.stop+(parity?' · P = '+c.parity:''))
   if(key==='send'||key==='data')run(frame.length,Math.max(100,320*(9600/baud)**.25),draw)
   else draw(-1)
  }
 },
 spi({$,traces,copy:c,show,layout,run,stop}){
  layout(group(toggle('cpol',c.cpol),toggle('cpha',c.cpha))+button('send',c.send))
  return key=>{
   stop()
   const mode=2*$('cpol').checked+Number($('cpha').checked)
   const {clk,mosi,miso,sample}=m.spi(mode)
   const draw=i=>show(tag(d.mode,mode)+tag(d.sample,(mode===0||mode===3)?c.rising:c.falling)+
    traces([['SCLK',clk],['MOSI',mosi],['MISO',miso]],sample,i),
    'MOSI 0xA5 → · MISO 0x3C ←')
   if(key==='send')run(17,130,draw);else draw(-1)
  }
 },
 i2c({$,traces,copy:c,show,layout,run,stop,number}){
  layout(group(input('addr',c.addr,'50',4),input('data',c.data,'A5',4))+
   group(select('dir',d.mode,[d.write,d.read]),toggle('nack',c.nack))+button('send',c.send))
  return key=>{
   stop()
   const a=number('addr',127),data=number('data'),read=!!+$('dir').value
   const {scl,sda,nack}=m.i2c(a,data,$('nack').checked,read)
   const draw=i=>show(tag('START',m.hex(a))+tag('R/W',Number(read))+traces([['SCL',scl],['SDA',sda]],nack?[19]:[19,37],i)+
    '<div class="sequence">START → '+m.hex((a<<1)|read)+(nack?' → NACK':' → ACK → '+m.hex(data)+' → '+(read?'NACK':'ACK'))+' → STOP</div>',
    nack?c.reject:read?c.read:c.ok)
   if(key==='send'||key==='nack')run(scl.length,70,draw);else draw(-1)
  }
 },
 pwm_timer({$,traces,show,layout}){
  layout(range('period',d.period,0,24,4)+range('duty',d.duty,0,24,2))
  return ()=>{
   const n=+$('period').value,duty=+$('duty').value,f=n?Math.min(n,duty)/n:0
   show('<i class="led" style="--power:'+f+'"></i>'+tag('LED',(100*f).toFixed(1)+'%')+
    traces([['PWM',m.pwm(n,duty)]]),d.duty+' · '+Math.min(n,duty)+' / '+n)
  }
 },
 async_fifo({$,copy:c,show,layout,interval,stop,action}){
  layout(group(button('push',c.push),button('pop',c.pop),button('auto',c.auto),button('clock',c.clock))+
    group(range('w',c.wr,1,12,5),range('r',c.rd,1,12,3))+toggle('delay',c.delay))
  let state=m.fifo(),auto=false,value=0,w=0,r=0,blocked=false,remaining=0
  function tick(wc,rc,push,pop){
   blocked=(push&&state.full)||(pop&&state.empty)
   const accepted=push&&!state.full
   state=m.edge(state,wc,rc,push?value:null,pop)
   if(accepted)value=(value+1)&255
  }
  function draw(){
   const s=state,count=(s.w-s.r)&31
   const ring=s.mem.map((v,i)=>{
    const angle=i*Math.PI/8,x=150+123*Math.sin(angle),y=139-118*Math.cos(angle)
    const wr=s.w%16===i,rd=s.r%16===i
    return `<g transform="translate(${x} ${y})"><rect x="-18" y="-15" width="36" height="32" rx="7" fill="${v===null?'#183747':'#18635c'}" stroke="${wr?'#ffce73':rd?'#92caff':'#355567'}"/><text y="10">${v===null?'·':m.hex(v).slice(2)}</text><text class="ptr" y="-5">${wr&&rd?'W R':wr?'W':rd?'R':''}</text></g>`
   }).join('')
   const sync=$('delay').checked?'<div class="sync">'+c.sync+'<br>W → R &nbsp; '+pad(m.gray(s.w))+' → '+pad(s.wm)+' → '+pad(s.ws)+'<br>R → W &nbsp; '+pad(m.gray(s.r))+' → '+pad(s.rm)+' → '+pad(s.rs)+'<p>'+c.lag+'</p></div>':''
   show(`<svg viewBox="0 0 300 278" class="ring" role="img" aria-label="${count} / 16 ${c.slots}">${ring}
    <text x="150" y="104" class="big">${count} / 16</text>
    <text x="150" y="133">${c.bin} · ${c.gray}</text>
    <text x="150" y="158" fill="#ffce73">W ${pad(s.w)} · ${pad(m.gray(s.w))}</text>
    <text x="150" y="180" fill="#92caff">R ${pad(s.r)} · ${pad(m.gray(s.r))}</text></svg>`+
    tag(c.full,+s.full,s.full)+tag(c.empty,+s.empty,s.empty)+tag(c.out,s.out===null?'—':m.hex(s.out))+sync,
    (blocked?c.blocked+' · ':'')+c.push+' '+m.hex(value)+' · '+count+' '+c.slots,
    ()=>[[t.slot,t.data,t.pointer],s.mem.map((v,i)=>[i,v===null?'—':m.hex(v),[s.w%16===i?'W':'',s.r%16===i?'R':''].join(' ').trim()||'—'])])
  }
  return key=>{
   if(key==='auto'){
    auto=!auto;action('auto').textContent=auto?d.pause:c.auto
    remaining=240
    if(auto)interval(()=>{
     if(document.hidden||remaining--<=0){
      stop();auto=false;action('auto').textContent=c.auto;return
     }
     w+=+$('w').value;r+=+$('r').value
     const wc=w>=12,rc=r>=12
     w%=12;r%=12
     if(wc||rc){tick(wc,rc,wc,rc);draw()}
    },1000/12)
    else stop()
   }
   if(['push','pop','clock'].includes(key))tick(key!=='pop',key!=='push',key==='push',key==='pop')
   draw()
  }
 },
 crc({$,copy:c,layout,show,invalid,action}){
  layout(group(select('fmt',d.format,[d.text,d.hex]),select('width',c.profile,['CRC-16','CRC-32']))+
   input('data',c.input,'123456789',192)+group(button('prev',c.prev),button('next',c.next),button('seed',c.reset),button('known',c.known)))
  let index=0
  return key=>{
   if(key==='known'){ $('data').value='123456789';$('fmt').value='0' }
   if(key==='fmt')$('data').value=$('fmt').value==='1'?'31 32 33 34 35 36 37 38 39':'123456789'
   const width=$('width').value==='1'?32:16
   const raw=$('data').value
   const text=raw.replace(/\s/g,'')
   if($('fmt').value==='1'&&!/^(?:[a-f\d]{2})*$/i.test(text))invalid('data',d.bytes)
   const data=$('fmt').value==='1'?(text.match(/../g)||[]).map(s=>parseInt(s,16)):new TextEncoder().encode(raw)
   if(data.length>64)invalid('data',d.limit)
   const {steps,poly,result}=m.crc(data,width)
   index=key==='prev'?Math.max(0,index-1):key==='next'?Math.min(index+1,steps.length-1):0
   action('prev').disabled=!index;action('next').disabled=index===steps.length-1
   const {state,feedback,bit}=steps[index],expected=width===16?0x29B1:0xCBF43926
   const taps=m.bits(poly,width)
   const cells=m.bits(state,width).map((v,i)=>'<b class="'+(taps[i]?(feedback?'tap active':'tap'):'')+'">'+v+'</b>').join('')
   const known=Array.from(data).join()==='49,50,51,52,53,54,55,56,57'
   show(tag(c.final,m.hex(result,width/4))+tag(c.step,index+' / '+(steps.length-1))+
    '<div class="shift">'+cells+'</div>'+tag('Q',m.hex(state,width/4))+tag('IN',bit??'—')+tag('XOR',feedback??'—',feedback),
    (known&&result===expected?c.match:c.reference)+' · '+m.hex(expected,width/4),
    ()=>[[t.bit,'Q',t.tap],m.bits(state,width).map((v,i)=>[width-i-1,v,taps[i]])])
  }
 },
 debounce({$,traces,copy:c,layout,show,run,stop,action}){
  layout(group(button('bounce',c.bounce),button('step',d.step))+range('stable',c.stable,1,16,8)+range('noise',c.noise,1,10,4))
  let release=true,index=-1
  return key=>{
   stop()
   if(key==='bounce')release=!release
   const initial=Number(release),stable=+$('stable').value
   const raw=[...Array(stable+4).fill(initial),...Array.from({length:+$('noise').value*2},(_,i)=>i%2?initial:1-initial),...Array(stable+6).fill(1-initial)]
   const {synced,clean,rise}=m.debounce(raw,stable)
   action('bounce').textContent=c.bounce+' · '+(release?c.press:c.release)
   const draw=i=>{
    index=i
    show(tag('Raw',raw[i])+tag('Clean',clean[i])+tag('Rise',rise[i],rise[i])+
     traces([['Raw',raw],['Sync',synced],['Clean',clean],['Rise',rise]],[],i),
     d.clock+' '+(i+1)+' / '+raw.length+' · '+c.pulse+' '+(rise.indexOf(1)+1||'—'))
   }
   if(key==='bounce')run(raw.length,85,draw)
   else draw(key==='step'?(index+1)%raw.length:raw.length-1)
  }
 },
 alu_rf({$,copy:c,layout,show,number}){
  const names=Array.from({length:16},(_,i)=>'R'+i)
  layout(group(select('ra',c.left,names),select('rb',c.right,names),select('op',c.op,c.ops))+
   group(input('a',c.a,'7FFFFFFF',10),input('b',c.b,'1',10))+group(select('wa',c.dest,names),button('commit',c.commit)))
  let bank=Array(16).fill(0);bank[1]=0x7fffffff;bank[2]=1
  $('ra').value=1;$('rb').value=2;$('wa').value=3
  return key=>{
   const ra=+$('ra').value,rb=+$('rb').value,wa=+$('wa').value,op=+$('op').value
   const refresh=()=>{for(const [key,i] of [['a',ra],['b',rb]]){
    $(key).disabled=!i;$(key).value=m.hex(bank[i],8).slice(2)
   }}
   if(key==='ra'||key==='rb')refresh()
   if(key==='a'||key==='b'){
    const i=key==='a'?ra:rb
    bank=m.writeReg(bank,i,number(key,0xffffffff))
    if(ra===rb)$(key==='a'?'b':'a').value=$(key).value
   }
   number('a',0xffffffff);number('b',0xffffffff)
   const compute=()=>m.alu(bank[ra],bank[rb],op)
   const saved=compute().result
   if(key==='commit'){bank=m.writeReg(bank,wa,saved);refresh()}
   const {result,...flags}=compute()
   const grid=bank.map((v,i)=>`<div class="${ra===i||rb===i?'src':''} ${wa===i?'dst':''}">R${i} ${ra===i?'A':''}${rb===i?'B':''}${wa===i?'W':''}<b>${m.hex(v,8).slice(2)}</b></div>`).join('')
   show(tag(c.result,m.hex(result,8))+'<div class="registers">'+grid+'</div>'+
    Object.values(flags).map((v,i)=>tag(c.flags[i],+v,v)).join(''),
    key==='commit'?(wa?m.hex(saved,8)+' · '+c.stored+' R'+wa:c.fixed):'R'+ra+' · '+c.ops[op]+' · R'+rb,
    ()=>[[t.register,t.data,'A / B / W'],Array.from(bank,(v,i)=>['R'+i,m.hex(v,8),[ra===i?'A':'',rb===i?'B':'',wa===i?'W':''].join(' ').trim()||'—'])])
  }
 },
 soc({$,copy:c,layout,show,run,number,stop}){
  const addresses=[0,4,16,20,32,36,40,44,252]
  layout(button('preset',c.preset)+select('addr',c.target,addresses.map((a,i)=>m.hex(a)+' · '+c.targets[i]))+
   group(select('dir',c.direction,[d.write,d.read]),input('data',c.value,'41',10))+button('send',c.send))
  let regs={20:60}
  return key=>{
   stop()
   if(key==='preset'){$('addr').value=0;$('data').value='41';$('dir').value=0}
   const addr=addresses[+$('addr').value],write=$('dir').value==='0'
   $('data').disabled=!write
   const data=write?number('data',0xffffffff):0
   const {phases,next}=m.apb(addr,write,data,regs)
   const draw=i=>{
    const phase=phases[i]
    if(i===1)regs=next
    const signal=key=>'<div><b>'+key.toUpperCase()+'</b>'+phases.map((p,j)=>'<span class="'+(i===j?'lit':'')+'">'+p[key]+'</span>').join('')+'</div>'
    show(tag('PADDR',m.hex(addr))+tag(write?'PWDATA':'PRDATA',m.hex(write?data:phase.prdata,8))+
     '<div class="bus"><div><b>APB</b><b>'+c.stages[0]+'</b><b>'+c.stages[1]+'</b></div>'+
     ['psel','penable','pwrite','pready','pslverr'].map(signal).join('')+'</div>'+tag(c.gpio,m.hex(regs[16]??0))+tag('TX',regs.tx==null?'—':m.hex(regs.tx)),
     !i?c.setup:phase.pslverr?c.error:!write?c.read+' '+m.hex(phase.prdata,8):!addr?c.queued+' '+m.hex(regs.tx):c.stored+' '+m.hex(regs[addr],8),
     ()=>[['APB',...c.stages],['psel','penable','pwrite','pready','pslverr'].map(key=>[key.toUpperCase(),...phases.map(p=>p[key])])])
   }
   if(key==='preset'||key==='send')run(2,850,draw);else draw(0)
  }
 }
}
