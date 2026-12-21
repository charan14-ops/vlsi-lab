import {study as s,catalog} from './strings.js'
import {searchRecord,match,normalize,glossary} from './study.js'
let index
export async function results(query,load){
 if(!index){
  index=Promise.all(catalog.map(async b=>searchRecord(b,(await load(b.id)).default)))
  index.catch(()=>{index=null})
 }
 const data=await index
 const terms=new Set(),q=normalize(query)
 const hits=data.map(record=>{
  if(!match(record,query))return null
  for(const term of record.terms)if(normalize(term).includes(q))terms.add(term)
  return record.pins.filter(n=>normalize(n).includes(q)).slice(0,3)
 })
 return {hits,terms:[...terms]}
}
export function display({hits,terms},tiles){
 const found=hits.filter(Boolean).length
 const info=document.querySelector('#searchInfo')
 info.textContent=found+' '+s.matches
 info.hidden=false
 const vocab=document.querySelector('#searchTerms')
 if(terms.length)glossary(vocab,terms)
 vocab.hidden=!terms.length
 tiles.forEach((tile,i)=>{
  tile.hidden=!hits[i]
  tile.querySelector('.pinMatches').textContent=hits[i]?.join(' · ')||''
 })
 document.querySelector('#empty').hidden=!!found
}
