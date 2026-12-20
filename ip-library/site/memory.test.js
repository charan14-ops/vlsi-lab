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


test('social replies are friendly and leave the technical topic intact',()=>{
 const blank={turns:[]}
 for(const text of ['hi','Hiii!','Hey 👋','Good morning','hello there'])assert.equal(respond(text,blank,lookup).kind,'hello')
 for(const text of ['bye','Thank you, bye!','Good night','see you later'])assert.equal(respond(text,history,lookup).kind,'end')
 assert.equal(respond('Hi',history,lookup).kind,'topic')
 assert.equal(respond('How are you?',blank,lookup).kind,'feeling')
 assert.equal(respond('Thanks!',blank,lookup).kind,'thanks')
 assert.equal(respond('I’m tired',blank,lookup).kind,'support')
 assert.equal(respond('I am feeling low',blank,lookup).kind,'support')
 assert.equal(respond('I don’t understand this',history,lookup).kind,'explain')
 assert.equal(respond('I’m stuck',blank,lookup).kind,'stuck')
})
test('technical questions survive greetings and overlapping words',()=>{
 assert.match(respond('Hi, what is UART?',history,lookup).text,/what is uart/i)
 assert.equal(respond('High clock level',history,lookup).text,'High clock level')
 assert.equal(respond('Why is the output low?',history,lookup).text,'Why is the output low?')
 assert.match(respond('Thanks, what about CRC?',history,lookup).text,/crc tests/i)
})
test('the small quiz only interprets numbers while a question is pending',()=>{
 const chat={turns:[]}
 const reply=respond('Quiz me',chat,lookup)
 assert.equal(reply.kind,'quiz')
 assert.equal(respond('50%',chat,lookup).kind,undefined)
 chat.turns.push({question:'Quiz me',reply})
 assert.match(respond('50%',chat,lookup).text,/Exactly/)
 assert.match(respond('25%',chat,lookup).text,/50%/)
})
