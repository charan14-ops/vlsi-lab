import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
let routed=false,lookup='',generated=0,serve,quota='ok',key='',calls=0;
const env={SUPABASE_URL:'https://fixture.invalid',SUPABASE_SERVICE_ROLE_KEY:'server',SUPABASE_ANON_KEY:'anon'};
async function fetch(url,options){
 if(url.endsWith('/user'))return Response.json({id:'learner',email_confirmed_at:'today'});
 if(url.endsWith('reserve_vlsi_chat'))return Response.json(quota);
 if(url.endsWith('/chat/completions')){
  generated++;
  const {model,messages,tools}=JSON.parse(options.body);
  assert.equal(model,'openai/gpt-oss-120b');
  assert.equal(options.headers.Authorization,'Bearer chat-key');
  if(routed){
   if(tools){
    assert.equal(tools[0].function.name,'web_search');
    return Response.json({choices:[{message:{tool_calls:[{function:{name:'web_search',arguments:JSON.stringify({query:lookup})}}]}}]});
   }
   return Response.json({choices:[{message:{content:'Direct answer'}}]});
  }
  assert.deepEqual(messages.map(m=>m.role),['system','user','assistant','user']);
  assert.equal(messages[3].content,'one more');
  return Response.json({choices:[{message:{content:'New response',reasoning:'private'}}]});
 }
 if(url.endsWith('reserve_vlsi_search'))return Response.json(quota);
 assert.equal(url,'https://api.tavily.com/search');
 calls++;
 const query=JSON.parse(options.body);
 assert.equal(query.search_depth,'basic');
 assert.equal(query.include_answer,'advanced');
 assert.equal(query.query,lookup||'What is RTL?');
 return Response.json({answer:'Sample',results:[{url:'javascript:void(0)'},{url:'https://example.org/',title:'Example'}]});
}
runInNewContext(readFileSync('supabase/functions/vlsi-tutor/index.ts','utf8'),{
 Deno:{env:{get:name=>name==='TAVILY_API_KEY'?key:env[name]},serve:fn=>serve=fn},fetch,URL,Response,AbortSignal
});
const request=(question='What is RTL?',authorization='Bearer fixture')=>serve(new Request('https://fixture.invalid/',{
 method:'POST',headers:{origin:'https://charan14-ops.github.io',authorization,'Content-Type':'application/json'},body:JSON.stringify({question})
}));
assert.equal((await request('test','')).status,401);
assert.equal((await request('')).status,400);
assert.equal((await request('a'.repeat(381))).status,400);
assert.equal((await (await request()).json()).error,'setup');
key='fixture';
quota='monthly';
assert.equal((await request()).status,429);
assert.equal(calls,0);
quota='ok';
assert.deepEqual(await (await request()).json(),{answer:'Sample',sources:[{url:'https://example.org/',title:'Example'}]});
assert.equal(calls,1);
console.log('PASS tutor authentication, validation, missing key, quota, provider request and source filtering (simulated)');

const chat=(history=[{question:'a joke',answer:'last turn',role:'system'}])=>serve(new Request('https://fixture.invalid/',{
 method:'POST',headers:{origin:'https://charan14-ops.github.io',authorization:'Bearer fixture','Content-Type':'application/json'},
 body:JSON.stringify({mode:'chat',question:'one more',history})
}));
assert.equal((await (await chat()).json()).error,'chatSetup');
env.GROQ_API_KEY='chat-key';
assert.equal((await chat([{}])).status,400);
quota='shared';
assert.equal((await chat()).status,429);
quota='ok';
assert.deepEqual(await (await chat()).json(),{answer:'New response',sources:[]});
assert.equal(generated,1);
assert.equal(calls,1);
console.log('PASS generated chat context, provider isolation, quotas and output filtering (simulated)');

routed=true;
const auto=async(question,allowSearch=true,history=[])=>{
 const res=await serve(new Request('https://fixture.invalid/',{
  method:'POST',headers:{origin:'https://charan14-ops.github.io',authorization:'Bearer fixture','Content-Type':'application/json'},
  body:JSON.stringify({mode:'auto',question,history,allowSearch})
 }));
 return res.json();
};
assert.equal((await auto('hi tutor')).answer,'Direct answer');
assert.equal((await auto('Latest version of Verilator?',false)).answer,'Direct answer');
assert.equal((await auto('Do not search the web for the latest news')).answer,'Direct answer');
assert.equal(calls,1);
lookup='Latest version of Verilator?';
assert.equal((await auto(lookup)).sources.length,1);
assert.equal(generated,4);
lookup='Verilator release notes';
assert.equal((await auto('Can you find its release notes?',true,[{question:'What is Verilator?',answer:'A simulator'}])).sources.length,1);
assert.equal(calls,3);
lookup='mail@example.org';
assert.equal((await auto('Find contact information')).error,'private');
assert.equal(calls,3);
console.log('PASS automatic search, no-search controls, isolated greetings, contextual tool calls and private query filtering');
