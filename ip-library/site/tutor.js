import {t} from './strings.js'
import {tutorText as q,conversation} from './strings.js?tutor'
import {answer} from './assistant.js'
import {lastTopic,respond,modelContext} from './memory.js'
import {profile} from './history.js'

let panel, native=false
const $=selector=>panel.querySelector(selector)
function button(text,action,cls=''){
 const b=document.createElement('button')
 b.type='button';b.textContent=text;b.onclick=action;b.className=cls
 return b
}
function element(tag,text){
 const el=document.createElement(tag);el.textContent=text
 return el
}
export function openTutor(block){
 if(panel?.open)return
 panel=document.createElement('dialog')
 panel.id='tutor';panel.setAttribute('aria-labelledby','tutorTitle')
 document.body.append(panel)
 const view=panel, alive=()=>view===panel&&view.open
 let account=null, chats=[], active, dirty=false, busy=false, saving=0, revision=0
 const blank=()=>({topic:block?.id,turns:[]})
 panel.innerHTML=`<div class="bar"><h2 id="tutorTitle">${q.title}</h2>
  <button class="history">${q.history}</button><button class="newChat">${q.newChat}</button>
  <button class="dismiss" aria-label="${t.close}">×</button></div>
  <div class="student"><span></span><button></button></div>
  <div role="status" class="notice"></div>
  <div class="chatView"><div class="intro"><strong></strong><p>${q.description}</p></div>
  <div class="conversation" role="log" aria-live="polite"></div>
  <div class="prompts"></div>
  <form><input required maxlength="280" aria-label="${q.placeholder}" placeholder="${q.placeholder}" autocomplete="off"><button>${q.send}</button></form></div>
  <div class="archive" hidden></div>`
 const entry=$('.chatView input'), archive=$('.archive'), feed=$('.conversation')
 function status(){
  $('.student span').textContent=account?account.id+' · '+(saving?q.saving:dirty?q.pending:q.saved):q.guest
  $('.student button').textContent=account?q.lock:q.save
  $('.student button').disabled=busy||saving>0
  $('.history').disabled=busy
  $('.newChat').disabled=busy
  $('.dismiss').disabled=busy||saving>0
 }
 function notice(message=''){$('.notice').textContent=message}
 function persist(){
  if(!account)return
  const owner=account,seq=++revision
  saving++;status()
  owner.write(chats.map(({draft,...chat})=>chat)).then(()=>{
   if(!alive()||account!==owner||seq!==revision)return
   dirty=false;notice()
  }).catch(error=>{
   if(!alive()||account!==owner||seq!==revision)return
   dirty=true;notice(q.errors[error?.message]||q.unsaved)
  }).finally(()=>{saving--;if(alive())status()})
 }
 function leave(){
  if(!busy&&!saving&&(!dirty||confirm(q.discard)))view.close()
 }
 function lock(){
  if(busy||saving||(dirty&&!confirm(q.discard)))return
  account=null;chats=[];dirty=false;notice();entry.value='';show(blank())
 }
 function turnLine(text,kind){
  const item=element('div',text)
  item.className='turn '+kind;feed.append(item)
  return item
 }
 async function explain(btn,chat,turn){
  let session
  btn.disabled=true;btn.textContent=q.thinking
  try{
   session=await globalThis.LanguageModel.create({initialPrompts:[{role:'system',content:q.prompt}]})
   if(!alive()||!chats.includes(chat))return
   const result=await session.prompt(JSON.stringify(modelContext(chat,turn)))
   if(!alive()||!chats.includes(chat))return
   turn.explanation=result
   if(chat===active&&archive.hidden)show(chat)
   persist()
  }catch{btn.textContent=q.unavailable}
  finally{session?.destroy()}
 }
 function renderTurn(chat,turn){
  turnLine(turn.question,'mine')
  const reply=turn.reply,bubble=turnLine(reply.text,'reply')
  if(reply.url){
   const link=element('a',q.evidence+' ↗')
   link.href=reply.url;link.target='_blank';link.rel='noopener noreferrer'
   bubble.append(document.createElement('br'),link)
   if(turn.explanation)bubble.append(element('p',q.native+' · '+turn.explanation))
   else if(native)bubble.append(button(q.expand,e=>explain(e.currentTarget,chat,turn)))
  }
 }
 function suggestions(){
  const topic=lastTopic(active)
  $('.intro strong').textContent=q.local+' · '+(topic?.title||t.brand)
  const kind=active.turns.at(-1)?.reply.kind
  const list=conversation.choices[kind]??(active.turns.length&&topic?q.follow:topic?[...(q.suggestions[topic.id]||[]),q.general[2]]:q.general)
  $('.prompts').replaceChildren(...list.map(question=>button(question,()=>send(question))))
 }
 function send(text){
  const question=text.trim()
  if(!question||busy)return
  entry.value='';delete active.draft
  const reply=respond(question,active,answer)
  if(reply.id)active.topic=reply.id
  const turn={question,reply}
  active.turns.push(turn);active.updated=Date.now()
  chats=[active,...chats.filter(chat=>chat!==active)]
  renderTurn(active,turn);suggestions();persist()
  feed.scrollTop=feed.scrollHeight;entry.focus({preventScroll:true})
 }
 function show(chat){
  active=chat
  archive.hidden=true;archive.replaceChildren()
  $('.chatView').hidden=false;$('.history').textContent=q.history
  entry.value=chat.draft||'';feed.replaceChildren()
  if(!chat.turns.length)turnLine(q.welcome,'reply')
  for(const turn of chat.turns)renderTurn(chat,turn)
  suggestions();status();feed.scrollTop=feed.scrollHeight;entry.focus({preventScroll:true})
 }
 function history(){
  if(busy)return
  active.draft=entry.value;$('.chatView').hidden=true;$('.history').textContent=q.back
  archive.hidden=false;archive.replaceChildren()
  if(!dirty)notice()
  if(!account){
   const form=element('form','')
   form.className='profile'
   form.innerHTML=`<h3>${q.profileTitle}</h3><p>${q.guestHint}</p>
   <label>${q.alias}<input name="alias" maxlength="32" required autocomplete="off"></label>
   <label>${q.password}<input name="secret" type="password" minlength="12" maxlength="256" required autocomplete="off"></label>
   <div><button value="unlock">${q.unlock}</button><button value="create">${q.create}</button></div>
   <p>${q.hint}</p><p>${q.privacy}</p>`
   form.onsubmit=async e=>{
    e.preventDefault()
    if(busy)return
    const create=e.submitter?.value==='create'
    if(!create&&chats.length&&!confirm(q.confirmUnlock))return
    busy=true;status();notice(q.working)
    const name=form.elements.alias.value,secret=form.elements.secret.value
    form.elements.secret.value=''
    for(const item of form.elements)item.disabled=true
    try{
     const result=await profile(name,secret,create,chats.map(({draft,...chat})=>chat))
     if(!alive())return
     account=result;chats=result.data;delete account.data
     notice();show(chats[0]||blank())
    }catch(error){
     if(alive())notice(q.errors[error?.message]||q.storage)
    }finally{
     busy=false
     for(const item of form.elements)item.disabled=false
     if(alive())status()
    }
   }
   archive.append(form)
  }
  archive.append(element('h3',q.history))
  const search=element('input',''),list=element('div','')
  search.type='search';search.placeholder=q.search;search.setAttribute('aria-label',q.search)
  function filter(){
   const term=search.value.toLowerCase().trim()
   list.replaceChildren()
   for(const chat of chats){
    if(!chat.turns.some(x=>[x.question,x.reply.text,x.explanation||''].some(s=>s.toLowerCase().includes(term))))continue
    const row=element('div','');row.className='chatRow'
    const title=(chat.turns.find(turn=>turn.reply.url)||chat.turns[0]).question
    const open=button('',()=>show(chat))
    open.append(element('span',title),element('small',new Date(chat.updated).toLocaleString()))
    const remove=button(q.remove,()=>{
     if(busy||!confirm(q.confirmDelete))return
     chats=chats.filter(c=>c!==chat)
     if(active===chat){active=blank();feed.replaceChildren();entry.value=''}
     persist();filter()
    })
    remove.setAttribute('aria-label',q.remove+' · '+title)
    row.append(open,remove);list.append(row)
   }
   if(!list.childElementCount)list.append(element('p',chats.length?q.none:q.emptyList))
  }
  search.oninput=filter;filter();archive.append(search,list)
  if(account){
   archive.append(element('p',q.privacy),button(q.removeAll,async()=>{
    if(saving||busy||!confirm(q.confirmAll))return
    busy=true;status();archive.inert=true
    try{
     await account.write(null)
     if(alive()){dirty=false;busy=false;lock()}
    }catch(error){if(alive())notice(q.errors[error?.message]||q.unsaved)}
    finally{busy=false;archive.inert=false;if(alive())status()}
   },'removeAll'))
  }
  archive.scrollTop=0;archive.querySelector('input').focus({preventScroll:true})
 }
 $('.dismiss').onclick=leave
 panel.oncancel=e=>{e.preventDefault();leave()}
 panel.onclick=e=>{if(e.target===view&&e.clientX<view.getBoundingClientRect().left)leave()}
 $('.history').onclick=()=>archive.hidden?history():show(active)
 $('.student button').onclick=()=>account?lock():history()
 $('.newChat').onclick=()=>show(blank())
 $('.chatView form').onsubmit=e=>{e.preventDefault();send(entry.value)}
 const hide=()=>view.close()
 window.addEventListener('pagehide',hide)
 panel.onclose=()=>{
  window.removeEventListener('pagehide',hide)
  account=null;chats=[];active=null;view.replaceChildren();view.remove()
 }
 panel.showModal();show(blank())
 Promise.resolve().then(()=>globalThis.LanguageModel?.availability?.()).then(state=>{
  native=state==='available'
 }).catch(()=>{native=false})
}
