import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const source=readFileSync(new URL('./index.html',import.meta.url),'utf8').split('<script>')[1].split('const $=')[0];
runInNewContext(source+`\nconst expect=(condition,label)=>{if(!condition)throw Error(label)};
const cases={AND:'0001',OR:'0111',XOR:'0110',NOT:'1100',NAND:'1110',NOR:'1000',XNOR:'1001'};
const bits=f=>[0,1,2,3].map(n=>f(n>>1,n%2)).join('');
for(const [name,expected] of Object.entries(cases))expect(bits((a,b)=>gateValue(name,a,b))===expected,name);
for(const [expr,expected] of [['a ^ b','0110'],['~(a & b)','1110'],['a | b & 0','0011'],['~a','1100'],['a & b | ~a & ~b','1001']])expect(bits(compile('assign y = '+expr+';'))===expected,expr);
for(const bad of ['a; alert(1)','a b','(a','a && b','a |','2','a)']){let rejected=false;try{compile('assign y = '+bad+';')(0,0)}catch{rejected=true}expect(rejected,bad)}
calculators.forEach(([, ,values,fn],i)=>expect(Math.abs(fn(...values)-[10/3,47,10,500][i])<1e-8,'calculator '+i));
console.log('PASS: 28 gate vectors, 20 expression vectors, 7 invalid expressions, 4 calculators');`,{console});
const html=readFileSync(new URL('./index.html',import.meta.url),'utf8');
const labs=html.slice(html.indexOf('const projects='),html.indexOf('function library()'));
runInNewContext(source+labs+`
let count=0;
for(const project of projects){
 const {headers,rows}=artifacts(project);
 for(const [bits,want] of rows){
  const inBits=Object.fromEntries([...bits].map((v,i)=>[headers[i],Number(v)]));
  const values=traceSignals(project[1],inBits);
  const got=headers.slice(bits.length).map(k=>values[k]).join('');
  if(got!==want)throw Error(project[1]+' inputs '+bits+': '+got+' != '+want);
  count++;
 }
}
console.log('PASS: '+count+' input combinations across '+projects.length+' walkthroughs');`,{console});
const dashboard=html.slice(html.indexOf('const lessons='),html.indexOf('function library()'));
runInNewContext(dashboard+`
done.add(2);bookmarks.add('mux2');
const snapshot=readBackup(backup());
if(snapshot.lessons[0]!==2||snapshot.projects[0]!=='mux2')throw Error('Backup mismatch');
for(const value of ['{}','null','bad',...[
 {projects:['<script>']},{format:'other'},{lessons:[-1]},{lessons:[12]},{lessons:['1']},{projects:null}
].map(obj=>JSON.stringify({...snapshot,...obj}))]){
 let invalid=false;
 try{readBackup(value)}catch{invalid=true}
 if(!invalid)throw Error('Accepted invalid file');
}
console.log('PASS: backup round trip and nine invalid imports');`,{console});

const extensions=html.slice(html.indexOf('function tick('),html.indexOf('function route()'));
runInNewContext(dashboard+extensions+`
for(let d=0;d<2;d++)for(let clk=0;clk<2;clk++)for(let q=0;q<2;q++){
 const changed=tick({d,clk,q},'d'),edge=tick({d,clk,q},'clk');
 if(changed.q!==q||changed.d===d||changed.clk!==clk||edge.q!==(clk?q:d)||edge.clk===clk||edge.d!==d)throw Error('Incorrect timing');
}
const owner='learner';
done.add(11);bookmarks.add('rx_check');
const rows=syncRows(owner),result=decodeRows(rows,owner);
if(result.lessons[0]!==11||result.projects[0]!=='rx_check')throw Error('Sync mismatch');
for(const invalid of [{...rows[0],user_id:'other'},{...rows[0],item:'12'},{...rows[1],item:'unknown'}]){
 let rejected=false;try{decodeRows([invalid],owner)}catch{rejected=true}
 if(!rejected)throw Error('Invalid row');
}
console.log('PASS: 16 flip-flop transitions, sync round trip and 3 row rejection checks');`,{console});

const icon=html.slice(html.indexOf('function gateShape('),html.indexOf('function symbol('));
const example=html.slice(html.indexOf('function assignment('),html.indexOf('function playground('));
runInNewContext(source+icon+example+`
for(const g of Object.keys(gates)){
 const f=compile('assign y = '+assignment(g)+';');
 for(let i=0;i<=1;i++)for(let j=0;j<=1;j++)if(f(i,j)!==gateValue(g,i,j))throw Error(g);
 if(gateShape(g).includes('<circle')!==['NOT','NOR','NAND','XNOR'].includes(g))throw Error(g+' shape');
}
console.log('PASS: 28 Verilog preset cases and 7 gate inversion symbols');`,{console});

runInNewContext(source+`
// Compute the optimal cost of each fully specified function independently,
// by combining the output masks of all possible ternary products.
const costs=Array(256).fill(Infinity);
costs[0]=0;
for(let n=0;n<27;n++){
 const pattern=n.toString(3).padStart(3,'0');
 let bits=0;
 for(let j=0;j<8;j++)if([...pattern].every((c,i)=>c==='2'||Number(c)===(j>>(2-i)&1)))bits|=1<<j;
 const cost=32+pattern.replaceAll('2','').length;
 for(let i=0;i<256;i++)costs[i|bits]=Math.min(costs[i|bits],costs[i]+cost);
}
for(let n=0;n<6561;n++){
 const cells=[...n.toString(3).padStart(8,'0')].map(Number);
 const solution=simplifyMap(cells);
 let ones=0,zeroes=0,possible=0;
 cells.forEach((cell,i)=>{
  if(cell===1)ones|=1<<i;
  if(cell===0)zeroes|=1<<i;
  if(solution.some(c=>(i&c.mask)===c.value))possible|=1<<i;
 });
 const cost=solution.reduce((v,g)=>v+32+g.terms.length,0);
 let minimum=Infinity;
 for(let j=0;j<256;j++)if((j&ones)===ones&&!(j&zeroes))minimum=Math.min(minimum,costs[j]);
 if((possible&ones)!==ones||(possible&zeroes)||cost!==minimum)throw Error('Map '+n);
}
for(let x=0;x<256;x++)for(let y=0;y<256;y++){
 const stages=carryTrace(x,y);
 for(let n=0;n<8;n++){
  const s=stages[n],weight=1<<n;
  const input=Number(x%weight+y%weight>=weight);
  if(s.input!==input||s.sum!==((x+y)>>n&1)||s.output!==Number(x%(2*weight)+y%(2*weight)>=2*weight))throw Error('Carry trace '+x+' '+y+' bit '+n);
 }
 const {result,carry,overflow}=addByte(x,y),signed=signedByte(x)+signedByte(y);
 if((stages[7].input^stages[7].output)!==overflow)throw Error('Sign bit carries');
 if(result!==(x+y)%256||carry!==Number(x+y>255)||overflow!==Number(signed>127||signed< -128))throw Error('Adder '+x+' '+y);
}
console.log('PASS: 524288 full adder stages, all 6561 ternary maps and 65536 byte pairs');`,{console});

runInNewContext(dashboard+`
for(const spi of [false,true])for(let value=0;value<256;value++){
 for(let fault=-1;fault<8;fault++){
  const frames=serialFrames(spi,value,fault);
  const reads=frames.filter(f=>f.sample);
  const expected=value^(fault<0?0:1<<fault);
  if(reads.length!==8||frames.at(-1).received!==expected)throw Error('RX mismatch');
  for(let i=0;i<8;i++){
   const index=2+i*(spi?2:1),f=frames[index];
   if(!f.sample||f.tx!==((value>>(spi?7-i:i))&1))throw Error('Wrong bit order');
   if(spi&&(f.cs||!f.clk||frames[index-1].clk||frames[index-1].wire!==f.wire))throw Error('SPI setup');
  }
  if(!spi&&(frames[0].tx!==1||frames[1].tx!==0||frames[10].tx!==1))throw Error('8N1 framing');
  if(spi&&(!frames[18].cs||frames[17].cs||frames[17].clk))throw Error('SPI select');
 }
}
console.log('PASS: 4608 UART and SPI frames including every single data-bit fault');`,{console});

runInNewContext(dashboard+`
for(const overlap of [true,false])for(let input=0;input<256;input++){
 const bits=input.toString(2).padStart(8,'0');
 let state=0,start=0;
 for(let i=1;i<=8;i++){
  const step=detectorStep(state,Number(bits[i-1]),overlap);
  const hit=bits.slice(start,i).endsWith('1011');
  if(hit&&!overlap)start=i;
  const expected=[3,2,1,0].find(n=>bits.slice(start,i).endsWith('101'.slice(0,n)));
  if(step.match!==hit||step.state!==expected)throw Error('Marker '+bits+' at '+i);
  state=step.state;
 }
}
console.log('PASS: 4096 sequence detector transitions in both overlap modes');`,{console});

runInNewContext(dashboard+`
for(let head=0;head<4;head++)for(let mask=0;mask<16;mask++)for(const en of [false,true]){
 const {winner,next}=choosePort(head,mask,en);
 const rank=i=>(i+4-head)%4;
 const expected=[0,1,2,3].filter(i=>en&&(mask>>i&1)).sort((a,b)=>rank(a)-rank(b))[0];
 if(winner!==expected||next!==(expected===undefined?head:(expected+1)%4))throw Error('Grant mismatch');
}
for(let mask=0;mask<8;mask++)for(const input of [null,255])for(const ready of [false,true]){
 const cells=[0,1,2].map(i=>mask&(1<<i)?2-i:null);
 const p=pipeEdge(cells,input,ready);
 // Move each original byte at most one stage, starting at the output.
 const expected=cells.slice(),out=ready?cells[2]:null;
 if(ready)expected[2]=null;
 for(let i=2;i>0;i--)if(expected[i]===null){expected[i]=expected[i-1];expected[i-1]=null}
 const incoming=expected[0]===null?input:null;
 if(expected[0]===null)expected[0]=input;
 if(p.taken!==incoming||p.sent!==out||p.after.some((x,i)=>x!==expected[i]))throw Error('Pipeline mismatch');
}
console.log('PASS: 128 round-robin decisions and 32 elastic pipeline cases');`,{console});

runInNewContext(dashboard+`
for(let x=0;x<256;x++)for(let y=0;y<256;y++){
 const m=x-128,n=y-128;
 const multiply=arithmeticTrace(false,m,n);
 if(multiply.length!==9||multiply[8].a*256+multiply[8].q!==m*n)throw Error('Booth '+m+' '+n);
 const divide=arithmeticTrace(true,x,y);
 if(!y){if(divide.length)throw Error('Zero divisor');continue}
 if(divide.length!==9||divide[8].q!==Math.floor(x/y)||divide[8].a!==x%y)throw Error('Divide '+x+' '+y);
 for(let i=1;i<=8;i++)if(divide[i].a!==(x>>(8-i))%y)throw Error('Partial remainder');
}
console.log('PASS: 65536 Booth products and 65536 division cases including zero divisors');`,{console});

runInNewContext(dashboard+`
for(let a=0;a<256;a++)for(let b=0;b<256;b++){
 const x=a>127?a-256:a,t=b>127?b-256:b;
 const values=[a+b,a-b,a&b,a|b,a^b,255-a,a*2,Math.floor(a/2)];
 for(let op=0;op<8;op++){
  const r=aluStep(op,a,b),y=(values[op]+256)%256;
  const exact=op===0?x+t:op===1?x-t:0;
  const c=[a+b>255,a>=b,false,false,false,false,a>=128,a%2][op];
  if(r.y!==y||r.n!==+(y>=128)||r.z!==+(y===0)||r.c!==+c||r.v!==+(exact>127||exact< -128))throw Error('ALU '+[op,a,b]);
 }
}
console.log('PASS 524288 ALU results and flags');`,{console});

runInNewContext(dashboard+`
cpuExamples.forEach((example,i)=>{
 const rom=assembleCPU(example[2]);
 for(let n=0;n<256;n++){
  let s=cpuStart(),writes=[];
  while(!s.halt&&s.clock<2400){
   if(s.phase===2&&(s.ir>>12)===7)writes.push(s.regs[(s.ir>>10)&3]);
   s=cpuTick(s,rom,n);
  }
  const expected=i===0?[(n+5)%256]:i===1?[n%16]:Array.from({length:n+1},(_,j)=>n-j);
  if(!s.halt||s.clock!==(i===2?15+9*n:12)||String(writes)!==String(expected)||String(s.log)!==String(expected.slice(-16)))throw Error('Program '+i+' input '+n);
 }
});
for(const bad of ['','IN R4','JNZ R0, 1','LDI R0, 256','OUT R2, 4','HALT R0','NOP']){
 let rejected=false;
 try{assembleCPU(bad)}catch{rejected=true}
 if(!rejected)throw Error('Invalid assembly accepted');
}
console.log('PASS 768 CPU runs and invalid assembly checks');`,{console});

runInNewContext(dashboard+`
for(let n=0;n<4096;n++){
 const bits=n.toString(2).padStart(12,'0');
 const w=guardTrace(true,bits),f=guardTrace(false,bits);
 let last=0,alarm=0,level=0;
 for(let i=1;i<=12;i++){
  if(!alarm){
   if(bits[i-1]==='1'){if(i-last===1)alarm=1;last=i}
   else if(i-last>=4)alarm=2;
  }
  const recent=bits.slice(0,i).slice(-3);
  if(recent==='111')level=1;
  if(recent==='000')level=0;
  if(w[i-1].out!==alarm||f[i-1].out!==level)throw Error('Trace '+bits+' clock '+i);
 }
}
console.log('PASS 98304 watchdog and filter clock checks');`,{console});

runInNewContext(dashboard+`
for(let seed=0;seed<65536;seed+=37){
 const tasks=examTasks(seed),answers=tasks.map(t=>String(t[2]));
 if(tasks.length!==10||examGrade(tasks,answers)!==10)throw Error('Assessment score');
 if(tasks[3][2]!==((tasks[3][6].indexOf('111')<0)?0:tasks[3][6].indexOf('111')+3))throw Error('Filter');
 if(tasks[9][2]!==['Timeout','Early fault','Healthy'][seed%3])throw Error('Watchdog');
 const cpu=assembleCPU(tasks[7][6]);let state=cpuStart();
 for(let i=0;i<12;i++)state=cpuTick(state,cpu,0);
 if(state.out!==tasks[7][2])throw Error('CPU question');
}
console.log('PASS assessment variants and CPU agreement');`,{console});

runInNewContext(dashboard+`
for(const [i,[name,description,steps]] of studyTracks.entries()){
 const labs=steps.filter(x=>typeof x==='string');
 if(new Set(steps).size!==steps.length||labs.some(x=>!practiceTasks[x]))throw Error(name);
 const complete=new Set(steps.filter(x=>typeof x==='number'));
 if(pathSummary(i,complete,labs,[]).next!==undefined)throw Error('Completion');
 const last=labs.at(-1);
 if(pathSummary(i,new Set(),[],[last]).next!==last)throw Error('Review priority');
 if(pathSummary(i,new Set(),[last],[last]).next!==steps[0])throw Error('Practice flag');
}
if(examTasks(17).some(t=>!practiceTasks[t[4]]))throw Error('Missing review lab');
console.log('PASS learning paths, completion and assessment priority');`,{console});

runInNewContext(labs+`
let cases=0;
for(let byte=0;byte<256;byte++){
 const plain=protectByte(byte,0);
 if(plain.out!==byte||plain.fix||plain.s||plain.odd)throw Error('clean byte');
 cases++;
 for(let i=0;i<13;i++){
  const single=protectByte(byte,1<<i);
  if(single.out!==byte||single.fix!==i+1||!single.odd)throw Error('single fault');
  cases++;
  for(let j=i+1;j<13;j++){
   const pair=protectByte(byte,(1<<i)|(1<<j));
   if(!pair.blocked||pair.out!==null||pair.fix||pair.odd)throw Error('double fault');
   cases++;
  }
 }
}
for(let bin=0;bin<16;bin++){
 const gray=grayCode(bin),delta=gray^grayCode((bin+1)%16);
 if(!delta||(delta&(delta-1))||readGray(gray)!==bin)throw Error('Gray adjacency');
 for(let a=0;a<16;a++)for(let b=0;b<16;b++)
 for(const w of [false,true])for(const r of [false,true]){
  const n=pointerEdge({bin,gray,a,b},w,r);
  if(n.bin!==(bin+Number(w))%16||readGray(n.gray)!==n.bin||
     n.a!==(r?gray:a)||n.b!==(r?a:b))throw Error('synchronizer');
 }
}
console.log('PASS '+cases+' SECDED patterns and 16384 dual-clock transitions');`,{console});

runInNewContext(labs+`
for(let addr=0;addr<256;addr++)for(const ways of [1,2]){
 const trace=cacheTrace([addr,addr^3,addr^16,addr,addr^32,addr^16],ways);
 if(trace.map(x=>+x.hit).join('')!==(ways===1?'010000':'010100'))throw Error('Cache replacement');
 if(trace[0].tag*(4/ways)+trace[0].set!==(addr>>2))throw Error('Address partition');
}
let cases=0;
for(const [aw,w] of [[0,0],[0,2],[2,0]])for(let b=0;b<=4;b++)for(let r=0;r<=4;r++)
for(const addr of [0,4])for(let strobe=0;strobe<16;strobe++){
 const rows=liteTrace({aw,w,b,r,addr,strobe,data:0xaabbccdd});
 const expected=addr?0x11223344:parseInt(['11','22','33','44'].map((v,i)=>strobe&(8>>i)?['aa','bb','cc','dd'][i]:v).join(''),16);
 if(responseViolation(rows))throw Error('False positive on legal AXI trace');
 const first=Math.max(aw,w);
 const edges=[aw,w,first+1+b,first+2+b,first+3+b+r];
 if(rows.length!==edges[4]+1)throw Error('AXI timing');
 rows.forEach((x,t)=>{
  x.pairs.forEach(([v,q],i)=>{if((v&&q)!==(edges[i]===t))throw Error('AXI transfer')});
  if(x.word!==(t<first?0x11223344:expected)||x.resp!==(addr?'SLVERR':'OKAY'))throw Error('Masked write');
  if(t>edges[3]&&x.readData!==(addr?0:expected))throw Error('Read response');
 });
 cases++;
}
for(const [i,clock] of [5,3,0,6].entries()){
 if((responseViolation(responseExample(i))?.clock||0)!==clock)throw Error('AXI fault diagnosis');
}
console.log('PASS 512 cache replacement traces and '+cases+' AXI4-Lite transactions');`,{console});
