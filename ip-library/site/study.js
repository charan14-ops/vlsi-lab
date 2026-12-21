import {definitions,lessonsById} from './strings.js?learn'
import {picks} from './traces.js'
export function glossary(root,terms){
 const box=document.createElement('div'),note=document.createElement('div')
 box.className='vocab';note.className='meaning';note.hidden=true
 note.id='definition-'+root.id
 note.setAttribute('role','tooltip')
 let pinned=null
 function show(btn){
  note.hidden=!btn
  for(const button of box.children){
   button.setAttribute('aria-expanded',String(btn===button))
   if(btn===button)button.setAttribute('aria-describedby',note.id)
   else button.removeAttribute('aria-describedby')
  }
  if(btn)note.textContent=btn.textContent+' · '+definitions[btn.textContent]
 }
 for(const term of terms){
  const btn=document.createElement('button')
  btn.type='button';btn.textContent=term
  btn.setAttribute('aria-controls',note.id)
  btn.onpointerenter=e=>{if(e.pointerType!=='touch')show(btn)}
  btn.onpointerleave=e=>{if(e.pointerType!=='touch')show(pinned||(document.activeElement===btn?btn:null))}
  btn.onfocus=()=>{if(btn.matches(':focus-visible'))show(btn)}
  btn.onblur=()=>{pinned=null;show(null)}
  btn.onclick=()=>{pinned=pinned===btn?null:btn;show(pinned)}
  box.append(btn)
 }
 root.replaceChildren(box,note);show(null)
 root.dismiss=()=>{if(note.hidden)return false;pinned=null;show(null);return true}
}
export const normalize=s=>s.toLowerCase().replaceAll('²','2').replace(/[^a-z0-9]+/g,' ').trim()
export function searchRecord(block,data){
 const terms=lessonsById[block.id][4].split('|')
 terms.push('RTL','Lint','Synthesis')
 if(block.id==='pwm_timer')terms.push('DRC','LVS','Slack','GDS')
 const pins=[...new Set([...data.ports.map(p=>p.name),...picks[block.id].split(' '),...data.parameters.map(p=>p.name)])]
 const fields=[block.id,block.title,block.summary,block.terms,data.difficulty,...terms,...pins]
 return {terms,pins,text:normalize(fields.join(' '))}
}
export function match(record,query){
 const q=normalize(query)
 return q.split(' ').every(word=>record.text.includes(word))
}
