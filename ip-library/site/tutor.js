import {t,tutorText as q,catalog} from './strings.js'
import {answer} from './assistant.js'
let panel,topic,native=false
function line(text,kind){
 const item=document.createElement('div')
 item.className='turn '+kind
 item.textContent=text
 panel.querySelector('.conversation').append(item)
 item.scrollIntoView({block:'nearest'})
 return item
}
async function explain(button,question,reply){
 let session
 button.disabled=true;button.textContent=q.thinking
 try{
  session=await globalThis.LanguageModel.create({initialPrompts:[{role:'system',content:q.prompt}]})
  const result=await session.prompt(JSON.stringify({question,evidence:reply.text}))
  const note=document.createElement('p')
  note.textContent=q.native+' · '+result
  button.replaceWith(note)
  note.scrollIntoView({block:'nearest'})
 }catch{button.textContent=q.unavailable}
 finally{session?.destroy()}
}
function send(text){
 const question=text.trim()
 if(!question)return
 const input=panel.querySelector('input')
 input.value=''
 line(question,'mine')
 const reply=answer(question,topic)
 if(reply.id)topic=catalog.find(b=>b.id===reply.id)
 const bubble=line(reply.text,'reply')
 if(reply.url){
  const source=document.createElement('a')
  source.href=reply.url;source.target='_blank';source.rel='noopener noreferrer'
  source.textContent=q.evidence+' ↗'
  bubble.append(document.createElement('br'),source)
  if(native){
   const button=document.createElement('button')
   button.textContent=q.expand;button.onclick=()=>explain(button,question,reply)
   bubble.append(button)
  }
 }
 bubble.scrollIntoView({block:'nearest'})
 input.focus({preventScroll:true})
}
export function openTutor(block){
 if(!panel){
  panel=document.createElement('dialog')
  panel.id='tutor';panel.setAttribute('aria-labelledby','tutorTitle')
  document.body.append(panel)
  panel.innerHTML=`<div class="bar"><h2 id="tutorTitle">${q.title}</h2><button class="clear">${q.clear}</button><button class="dismiss" aria-label="${t.close}">×</button></div>
   <div class="intro"><strong></strong><p>${q.description}</p></div>
   <div class="conversation" role="log" aria-live="polite"></div>
   <div class="prompts"></div>
   <form><input required maxlength="280" aria-label="${q.placeholder}" placeholder="${q.placeholder}" autocomplete="off"><button>${q.send}</button></form>`
  panel.querySelector('.dismiss').onclick=()=>panel.close()
  panel.onclick=e=>{if(e.target===panel&&e.clientX<panel.getBoundingClientRect().left)panel.close()}
  panel.querySelector('form').onsubmit=e=>{e.preventDefault();send(panel.querySelector('input').value)}
  globalThis.LanguageModel?.availability?.().then(s=>{native=s==='available'}).catch(()=>{})
 }
 topic=block
 panel.querySelector('.clear').onclick=()=>{
  panel.querySelector('.conversation').replaceChildren();topic=block;line(q.welcome,'reply')
 }
 panel.querySelector('strong').textContent=q.local+' · '+(block?.title||t.brand)
 panel.showModal()
 const prompts=panel.querySelector('.prompts')
 prompts.replaceChildren()
 for(const question of [...(q.suggestions[block?.id]||q.general),...(block?[q.general[2]]:[])]){
  const btn=document.createElement('button')
  btn.textContent=question;btn.onclick=()=>send(question);prompts.append(btn)
 }
 if(!panel.querySelector('.turn'))line(q.welcome,'reply')
 panel.querySelector('input').focus()
}
