import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
let serve,quota='ok',key='',calls=0;
const env={SUPABASE_URL:'https://fixture.invalid',SUPABASE_SERVICE_ROLE_KEY:'server',SUPABASE_ANON_KEY:'anon'};
async function fetch(url,options){
 if(url.endsWith('/user'))return Response.json({id:'learner',email_confirmed_at:'today'});
 if(url.endsWith('reserve_vlsi_search'))return Response.json(quota);
 assert.equal(url,'https://api.tavily.com/search');
 calls++;
 const query=JSON.parse(options.body);
 assert.equal(query.search_depth,'basic');
 assert.equal(query.include_answer,'advanced');
 assert.equal(query.query,'What is RTL?');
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
