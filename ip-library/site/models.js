// Pure digital models. Time units are local to each demonstration.
export const bits=(n,width=8)=>Array.from({length:width},(_,i)=>(n>>>(width-1-i))&1)
export const hex=(n,width=2)=>'0x'+(n>>>0).toString(16).toUpperCase().padStart(width,'0')
export const gray=n=>n^(n>>1)
export function uart(byte,parity,corrupt=false){
 const data=bits(byte).reverse()
 const p=data.reduce((a,b)=>a^b,Number(parity===2))
 const frame=[0,...data,...(parity?[p]:[]),1]
 if(corrupt)frame[parity?1:9]^=1
 const rx=frame.slice(1,9).reduce((n,b,i)=>n|(b<<i),0)
 return {frame,rx,parityError:!!parity&&frame.slice(1,10).reduce((a,b)=>a^b,0)!==Number(parity===2),frameError:!frame.at(-1)}
}
export function fifo(){
 return {w:0,r:0,mem:Array(16).fill(null),wm:0,ws:0,rm:0,rs:0,full:false,empty:true,out:null}
}
// A simultaneous edge in both domains samples the same old state.
export function edge(s,wclk,rclk,input=null,pop=false){
 const next={...s,mem:s.mem.slice()}
 if(wclk){
  next.rm=gray(s.r);next.rs=s.rm
  if(input!==null&&!s.full){next.mem[s.w%16]=input;next.w=(s.w+1)%32}
  next.full=gray(next.w)===(s.rs^24)
 }
 if(rclk){
  next.wm=gray(s.w);next.ws=s.wm
  if(pop&&!s.empty){
   next.out=s.mem[s.r%16];next.mem[s.r%16]=null;next.r=(s.r+1)%32
  }
  next.empty=gray(next.r)===s.ws
 }
 return next
}
export function spi(mode,tx=0xA5,slave=0x3C){
 const idle=mode>>1,phase=mode&1
 const clk=[idle],mosi=[phase?0:tx>>7],miso=[phase?0:slave>>7],sample=[]
 for(let i=0;i<16;i++){
  clk.push(idle^((i+1)&1))
  const bit=Math.min(7,(i+1-phase)>>1)
  mosi.push(bits(tx)[bit]);miso.push(bits(slave)[bit])
  if(i%2===phase)sample.push(i+1)
 }
 return {clk,mosi,miso,sample}
}
export function i2c(addr,data,nack=false,read=false){
 const ack=Number(nack)
 const wire=[...bits((addr<<1)|Number(read)),ack]
 if(!nack)wire.push(...bits(data),Number(read))
 const scl=[1,1],sda=[1,0]
 for(const bit of wire){scl.push(0,1);sda.push(bit,bit)}
 scl.push(0,1,1);sda.push(0,0,1)
 return {wire,scl,sda,nack}
}
export function pwm(period,duty){
 return Array.from({length:48},(_,i)=>Number(period>0&&i%period<duty))
}
export function debounce(raw,stable){
 let level=0,count=0
 const synced=[],clean=[],rise=[]
 raw.forEach((bit,i)=>{
  synced.push(raw[i-1]??0)
  const observed=raw[i-2]??0
  count=observed===level?0:count+1
  const accept=count===stable
  if(accept){level=observed;count=0}
  clean.push(level);rise.push(Number(accept&&level))
 })
 return {synced,clean,rise}
}
export function crc(bytes,width){
 const reflected=width===32,poly=reflected?0xedb88320:0x1021
 let state=reflected?0xffffffff:0xffff
 const steps=[{state}]
 for(const byte of bytes){
  for(const bit of reflected?bits(byte).reverse():bits(byte)){
   const feedback=bit^(reflected?state&1:state>>>15)
   const shifted=reflected?state>>>1:(state<<1)&0xffff
   state=(shifted^(feedback?poly:0))>>>0
   steps.push({state,bit,feedback})
  }
 }
 return {steps,poly,result:reflected?~state>>>0:state}
}
export function alu(a,b,op){
 a>>>=0;b>>>=0
 const result=[a+b,a-b,a&b,a|b,a^b,a<<b,a>>>b,Number((a|0)<(b|0))][op]>>>0
 const signed=op===0?(a|0)+(b|0):(a|0)-(b|0)
 return {result,zero:result===0,negative:!!(result>>>31),
  carry:op===0?a+b>0xffffffff:op===1&&a>=b,
  overflow:op<2&&(signed>2147483647||signed< -2147483648)}
}
export function writeReg(bank,index,value){
 const next=bank.slice()
 if(index!==0)next[index]=value>>>0
 return next
}
// One complete transaction, with the UART ready and an optional RX byte.
export function apb(address,write,data,regs){
 const fault=![0,4,16,20,32,36,40,44].includes(address)||
  (write&&[4,20].includes(address))||(!write&&address===0&&regs.rx==null)
 const read=address===4?1+2*Number(regs.rx!=null):address===0?regs.rx:regs[address]
 const access={psel:1,penable:1,pready:1,pslverr:+fault,paddr:address,pwrite:+write,pwdata:data,prdata:write||fault?0:read??0}
 const next={...regs}
 if(!fault){
  if(write){
   if(address===0)next.tx=data&255
   else if(address===44)next[44]=(regs[44]??0)&~(data&1)
   else next[address]=data&(address===16?255:address===40?1:65535)
  }else if(address===0)next.rx=null
 }
 return {next,phases:[{...access,penable:0,pready:0,pslverr:0},access]}
}
