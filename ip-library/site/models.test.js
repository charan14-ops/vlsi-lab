import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {valueAt} from './traces.js'
import * as m from './models.js'

// Read the committed Icarus captures, including their native integer tick units.
function capture(id){
 const {signals}=JSON.parse(readFileSync(new URL('../waves/'+id+'.json',import.meta.url)))
 const byName=new Map(signals.map(s=>[s.name.split('.').pop(),s]))
 const read=(name,t)=>Number('0b'+valueAt(byName.get(name),t))
 const rises=(name='clk')=>byName.get(name).changes.filter(([,v])=>v==='1').map(([t])=>t)
 return {read,rises}
}
test('UART frame agrees at every captured bit center and reports injected errors',()=>{
 const {read,rises}=capture('uart')
 const edges=rises(),start=edges.find(t=>read('tx',t)===0)
 const bit=(edges[2]-edges[1])*read('DIV',start)
 const byte=read('tx_data',start)
 assert.equal(byte,65)
 assert.deepEqual(m.uart(byte,0).frame,Array.from({length:10},(_,i)=>read('tx',start+(i+.5)*bit)))
 assert.ok(m.uart(0x59,0,true).frameError)
 for(const parity of [1,2]){
  assert.equal(m.uart(0x41,parity).frame[9],parity-1)
  assert.ok(m.uart(0x73,parity,true).parityError)
 }
})
test('FIFO replays asynchronous events, Gray pointers, flag latency and data',()=>{
 const {read,rises}=capture('async_fifo')
 const w=new Set(rises('wclk')),r=new Set(rises('rclk'))
 let state=m.fifo()
 for(const t of [...new Set([...w,...r])].sort((a,b)=>a-b)){
  state=m.edge(state,w.has(t),r.has(t),read('push',t)?read('din',t):null,!!read('pop',t))
  for(const [key,value] of Object.entries({wg:m.gray(state.w),rg:m.gray(state.r),full:+state.full,empty:+state.empty,dout:state.out??0}))
   assert.equal(value,read(key,t),key+' at '+t)
 }
 assert.equal(state.out,15)
 assert.ok(state.empty)
})
test('SPI captures mode 0 and samples the wire-check pair in all four modes',()=>{
 const {read,rises}=capture('spi')
 for(const mode of [0,1,2,3]){
  const s=m.spi(mode)
  assert.equal(s.clk[0],mode>>1)
  for(const [name,byte] of [['mosi',0xa5],['miso',0x3c]]){
   const sampled=s.sample.map(i=>s[name][i])
   assert.deepEqual(sampled,m.bits(byte))
   if(mode===0)assert.deepEqual(sampled,rises('sclk').map(t=>read(name,t)))
  }
 }
})
test('I2C address, write byte and ACK slots match observed bus lines',()=>{
 const {read,rises}=capture('i2c')
 const clocks=rises('scl_i').slice(1,-1)
 assert.deepEqual(m.i2c(0x50,0xa5).wire,clocks.map(t=>read('sda_i',t)))
 assert.deepEqual(m.i2c(0x21,0x3c,false,true).wire,[...m.bits(0x43),0,...m.bits(0x3c),1])
 assert.deepEqual(m.i2c(0x50,0,true).wire,[...m.bits(0xa0),1])
})
test('PWM steady-state capture, saturation and stop',()=>{
 const {read,rises}=capture('pwm_timer')
 const active=rises().filter(t=>read('enable',t))
 assert.equal(active.length,9)
 assert.deepEqual(m.pwm(4,2).slice(0,active.length),active.map(t=>read('pwm',t)))
 assert.ok(m.pwm(2,5).every(Boolean))
 assert.ok(!m.pwm(0,3).some(Boolean))
})
test('CRC state matches after each accepted byte, stall and clear',()=>{
 const {read,rises}=capture('crc')
 let bytes=[]
 for(const t of rises().filter(t=>read('rst_n',t))){
  if(read('clear',t))bytes=[]
  else if(read('valid',t))bytes.push(read('data',t))
  for(const width of [16,32])assert.equal(m.crc(bytes,width).result,read('crc'+width,t))
 }
 const digits=new TextEncoder().encode('123456789')
 assert.equal(m.crc(digits,16).result,0x29b1)
 assert.equal(m.crc(digits,32).result,0xcbf43926)
})
test('Debounce reproduces both synchronizer delay and threshold',()=>{
 const {read,rises}=capture('debounce')
 const edges=rises().filter(t=>read('rst_n',t))
 const actual=m.debounce(edges.map(t=>read('raw',t)),8)
 for(const name of ['synced','clean','rise'])assert.deepEqual(actual[name],edges.map(t=>read(name,t)))
 assert.equal(actual.rise.reduce((a,b)=>a+b),1)
})
test('Register writes, combinational results and flags match every directed edge',()=>{
 const {read,rises}=capture('alu_rf')
 let bank=Array(16).fill(0)
 for(const t of rises().filter(t=>read('rst_n',t))){
  if(read('we',t))bank=m.writeReg(bank,read('wa',t),read('wd',t))
  const a=bank[read('ra',t)],b=bank[read('rb',t)]
  for(const [key,v] of Object.entries({a,b,...m.alu(a,b,read('op',t))}))assert.equal(+v,read(key,t),key+' at '+t)
 }
})
test('APB setup and access replay including UART, GPIO and error',()=>{
 const {read,rises}=capture('soc')
 let regs={20:0x3c},count=0
 for(const t of rises().filter(t=>read('penable',t-1))){
  const write=read('pwrite',t-1)
  const {phases,next}=m.apb(read('paddr',t-1),write,read('pwdata',t-1),regs)
  for(const [i,phase] of phases.entries()){
   for(const [key,value] of Object.entries(phase)){
    if(key==='prdata'&&(write||i===0))continue
    assert.equal(value,read(key,t-1-(1-i)*10000),key+' at '+t)
   }
  }
  regs=next;count++
  assert.equal(regs[16]??0,read('gpio_o',t))
 }
 assert.equal(count,6)
 assert.equal(regs.tx,0x41)
 assert.equal(regs[16],0xa5)
})
