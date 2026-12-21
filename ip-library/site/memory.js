import {converse} from './conversation.js'
import {catalog} from './strings.js'
import {tutorText as q} from './strings.js?tutor'
export function lastTopic(chat){
 return catalog.find(b=>b.id===chat.topic)
}
export function respond(question,chat,lookup){
 const turns=chat.turns, previous=turns.at(-1), topic=lastTopic(chat)
 return converse(question,topic,previous,text=>technical(text,turns,previous,topic,lookup))
}
function technical(question,turns,previous,topic,lookup){
 const query=question.toLowerCase().replace(/[?!.,]/g,'').trim()
 if(/^(what (did i ask|was my (last|previous|first) question)|repeat my (last|previous|first) question)/.test(query)){
  const entry=query.includes('first')?turns[0]:previous
  return {text:entry?q.youAsked+' “'+entry.question+'”':q.empty}
 }
 if(/^(recap|summari[sz]e|what (have we|did we) (cover|discuss)|what were my questions)/.test(query)){
  return {text:turns.length?q.recap+'\n'+turns.slice(-8).map(x=>'• '+x.question).join('\n'):q.empty}
 }
 const last=turns.findLast(x=>x.reply.url)
 if(last&&/^(repeat|say that again|show (me )?(the )?(previous|last) answer)$/.test(query))return last.reply
 if(last&&/^(explain (it|that)( again| more| further)?|tell me more|more details?|go on|why|how does (it|that) work)$/.test(query)){
  const more=lookup('key ideas',topic)
  if(more.url&&more.text!==last.reply.text)return more
  return last.reply
 }
 // Carry the requested measure across a change of subject.
 if(last?.reply.measure&&/^(what about|how about|and|same for) /.test(query))
  return lookup(question+' tests',topic)
 return lookup(question,topic)
}
export function modelContext(chat,turn){
 const end=chat.turns.indexOf(turn)
 return {history:chat.turns.slice(Math.max(0,end-6),end).map(t=>({
  question:t.question,answer:t.reply.text.slice(0,800)
 })),question:turn.question,evidence:turn.reply.text}
}
