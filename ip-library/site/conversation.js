import {conversation as c} from './strings.js?tutor'

// Match whole social turns. Keep the original technical question for retrieval.
export function converse(question,topic,previous,lookup){
 const normal=question.toLowerCase().replace(/[’']/g,'').replace(/[^\p{L}\p{N}_%/]+/gu,' ').trim()
 const greeting=/^(?:hi+|hey+|hello+|hai+|hiya|howdy|hlo|good (?:morning|afternoon|evening))\b(?: (?:there|ask lab|bot|buddy|friend|bro|sir))?/
 const thanks=/^(?:thank ?(?:you|u)|thanks+|thx|ty)(?: (?:so much|a lot|for your help))?\b/
 const hello=greeting.test(normal)
 const message=normal.replace(greeting,'').trim()
 const rest=message.replace(thanks,'').trim()
 const feeling=message.replace(/^(?:(?:im|i am) (?:feeling )?|i feel |feeling )/,'')
                      .replace(/^(?:really|so|a bit|very|still) /,'')
 const reply=(text,kind)=>({text,kind})
 if(/^(?:(?:ok(?:ay)?|alright) )?(?:bye+(?: bye+)?|goodbye|good bye|see (?:you|ya)(?: later| tomorrow)?|take care|good ?night|gn)(?: (?:for now|thanks|thank you|buddy|bot))?$/.test(rest))
  return reply((rest!==message?c.thanks+' ':'')+(/night|^gn$/.test(rest)?c.night:c.bye),'end')
 if((hello&&(!message||/^my name is [a-z]+$/.test(message)))||(!normal&&question.includes('👋'))){
  if(topic)return reply(c.resume+topic.title+'?','topic')
  return reply(previous?c.again:c.hello,'hello')
 }
 if((!rest&&message)||(!normal&&/[🙏👍❤]/u.test(question)))return reply(c.gratitude,'thanks')
 if(previous?.reply.kind==='thanks'&&/^(yes|yeah|sure|ok|okay|yes please)$/.test(message))return reply(c.start,'quiz')
 if(previous?.reply.kind==='thanks'&&/^(no|no thanks|not now|call it a day)$/.test(message))return reply(c.bye,'end')
 if(/^(how (are (you|u)|r (u|you)|are you doing|is it going)|hru|whats up|sup)( today)?$/.test(message))
  return reply(c.checkIn,'feeling')
 if(/^(?:sad|low|down|lonely|upset|anxious|nervous|stressed(?: out)?|overwhelmed|not (?:good|okay|ok|fine)|having a bad day|bad)(?: today| about (?:my )?exams?)?$/.test(feeling)||(!normal&&/😢|😭|😔/.test(question)))
  return reply(c.low,'support')
 if(/^(?:tired|exhausted|sleepy|burnt out)$/.test(feeling))return reply(c.tired,'support')
 if(/^(take a break|i need a break|lets pause|pause)$/.test(message))return reply(c.pause,'end')
 if(/^(encourage me|motivate me|i need motivation|i cant do (it|this)|im bad at this|i give up)$/.test(message))return reply(c.encourage,'stuck')
 if(/^(?:confused|stuck|lost|frustrated|struggling|i dont (?:understand(?: this| it)?|get it)|this is hard|i need help)$/.test(feeling))
  return topic?reply(c.topicStuck+topic.title+c.topicEnd,'explain'):reply(c.stuck,'stuck')
 if(/^(?:doing )?(?:good|fine|great|well|happy|okay|ok|awesome)(?: thanks)?$/.test(feeling))
  return reply(c.positive,topic?'topic':'guide')
 if(/^(i (?:got|did|solved) it|it worked|i understand now|finally got it|yay)$/.test(message))return reply(c.happy,topic?'topic':'guide')
 if(/^(?:help|can you help me|what can you do|where do i start)$/.test(message))return reply(c.help,topic?'topic':'guide')
 if(/^(?:try a quick question|quiz me|ask me a question)$/.test(message))return reply(c.start,'quiz')
 if(previous?.reply.kind==='quiz'&&/^(?:\d+%?|half|1\/2|one half|50 percent|i dont know)$/.test(message))
  return reply(/^(?:50%?|half|1\/2|one half|50 percent)$/.test(message)?c.correct:c.retry,'solved')
 const result=lookup(hello||thanks.test(message)?rest:question)
 if(hello||thanks.test(message))return {...result,text:(hello?c.prefix:c.thanks+' ')+result.text}
 return result
}
