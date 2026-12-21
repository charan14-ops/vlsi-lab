import {catalog} from './strings.js'
import {lessons,tutorText as t} from './strings.js?tutor'
const files=import.meta.glob('../docs/blocks/*.json',{eager:true,import:'default'})
const records=catalog.map(b=>({...b,info:files['../docs/blocks/'+b.id+'.json'],report:files['../docs/blocks/'+b.id+'.report.json']}))
const stop=new Set('a an and are at by can do does for from how i in is it me of on or please tell the this to what which why with you explain work use about'.split(' '))
const words=s=>(s.toLowerCase().replaceAll('²','2').match(/[a-z0-9_]+/g)||[]).filter(x=>!stop.has(x))
const urls='https://github.com/charan14-ops/vlsi-lab/tree/ip-library/ip-library/'
const examples=lessons.map(([id,q,answer])=>({id,answer,keys:words(q),lesson:true}))
for(const b of records){
 if(!b.info)continue
 for(const port of b.info.ports)examples.push({id:b.id,answer:b.title+' · '+port.name+' ('+port.direction+', '+port.width+' bit). '+port.description+'.',keys:[port.name]})
 for(const param of b.info.parameters)examples.push({id:b.id,answer:b.title+' · '+param.name+' = '+param.default+'. '+param.meaning+'.',keys:[param.name.toLowerCase()]})
}
// TF-IDF nearest-neighbour intent matching, using binary term frequencies.
const frequency=new Map()
for(const row of examples)for(const token of new Set(row.keys))frequency.set(token,1+(frequency.get(token)||0))
const weight=k=>1+Math.log((examples.length+1)/(1+(frequency.get(k)||0)))
function score(q,row){
 const keys=new Set(row.keys)
 const shared=[...q].filter(k=>keys.has(k))
 if(!shared.length)return 0
 const norm=set=>Math.sqrt([...set].reduce((n,k)=>n+weight(k)**2,0))
 return norm(shared)**2/(norm(q)*norm(keys))
}
export function answer(question,context){
 const q=new Set(words(question))
 const has=(...options)=>options.some(v=>q.has(v))
 const ids=records.filter(b=>has(b.id,...words(b.title).filter(x=>x.length>2))||(b.id==='async_fifo'&&has('fifo')))
 const current=ids[0]||context
 const record=records.find(b=>b.id===current?.id)
 const source=b=>urls+'blocks/'+b.id
 if(record?.info&&has('ideas','example','examples','mistakes','tips','parameters','ports')){
  const info=record.info
  const items=has('mistakes')?info.commonMistakes:has('ports')?info.ports.map(p=>p.name+' · '+p.description):
   has('parameters')?info.parameters.map(p=>p.name+' = '+p.default+' · '+p.meaning):
   has('example','examples')?[t.examples[record.id]]:info.keyIdeas
  if(items[0])return {text:record.title+'\n'+items.map(x=>'• '+x).join('\n'),url:source(record),id:record.id}
 }
 if(has('spi')&&has('i2c'))return {text:lessons[0][2],url:urls}
 if(has('test','tests','checks','passed','results','verified','cells','synthesis','proof')){
  if(!record){
   const valid=records.filter(b=>b.report&&!b.report.fixture)
   return {measure:true,text:valid.reduce((n,b)=>n+b.report.summary.pass,0)+' '+t.tests+' '+valid.length+' '+t.blocks+' · '+t.both+'.',url:urls}
  }
  const r=record.report
  if(!r||r.fixture)return {text:t.noData,url:urls}
  return {measure:true,text:record.title+' · '+r.summary.pass+'/'+r.tests.length+' '+t.passed+' ('+t.both+'). '+r.yosys.cells+' '+t.cells+'.',url:r.rtlRun||source(record),id:record.id}
 }
 if(ids.length&&!record.info)return {text:t.noData,url:urls}
 const terms=new Set([...q].filter(k=>!['spi','uart','i2c','pwm','timer','fifo','async','pwm_timer','async_fifo','crc','debounce','debouncer','alu','alu_rf'].includes(k)))
 let best=null,high=.10
 for(const row of examples){
  if(ids.length&&row.id!==record.id)continue
  let similarity=score(terms,row)*(row.id===record?.id?1.6:1)
  if(row.lesson&&!has('port','pin','signal','output','input','parameter','default'))similarity*=4
  if(row===examples[0])continue
  if(similarity>high){best=row;high=similarity}
 }
 if(best){
  const b=records.find(r=>r.id===best.id)
  return {text:best.answer,id:b.id,url:source(b)}
 }
 if(record?.info&&ids.length)return {text:record.info.problem,url:source(record),id:record.id}
 return {text:t.unknown}
}
