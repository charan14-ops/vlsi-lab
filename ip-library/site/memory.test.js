import test from 'node:test'
import assert from 'node:assert/strict'
import {respond,modelContext} from './memory.js'
import {tutorText as q} from './strings.js'

const history={topic:'spi',turns:Array.from({length:12},(_,i)=>({
 question:'Q'+i,reply:{text:'A'+i,url:'source',measure:true}
}))}
const lookup=(text,block)=>({text,id:block?.id})
test('restored chat recalls first and previous questions without crossing chats',()=>{
 const chat=JSON.parse(JSON.stringify(history))
 assert.match(respond('What was my first question?',chat,lookup).text,/Q0/)
 assert.match(respond('What did I ask before?',chat,lookup).text,/Q11/)
 assert.equal(respond('What did I ask?',{turns:[]},lookup).text,q.empty)
 assert.equal(respond('Recap my questions',chat,lookup).text.split('\n').length,9)
})
test('a follow-up can carry the current topic or measure',()=>{
 assert.equal(respond('Give me an example',history,lookup).id,'spi')
 assert.match(respond('What about CRC?',history,lookup).text,/CRC.*tests/)
 assert.equal(respond('Repeat',history,lookup).text,'A11')
})
test('an older explanation cannot see later questions',()=>{
 const context=modelContext(history,history.turns[8])
 assert.deepEqual(context.history.map(t=>t.question),['Q2','Q3','Q4','Q5','Q6','Q7'])
 assert.equal(context.evidence,'A8')
 assert.equal(context.question,'Q8')
})
