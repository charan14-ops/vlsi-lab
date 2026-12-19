// Supabase verifies the JWT at the gateway. Verify the live user again before spending credits.
const allowed='https://charan14-ops.github.io';
const headers={'Access-Control-Allow-Origin':allowed,'Access-Control-Allow-Methods':'POST, OPTIONS',
 'Access-Control-Allow-Headers':'authorization, apikey, content-type','Cache-Control':'no-store','Vary':'Origin'};
const reply=(status,body)=>Response.json(body,{status,headers});
Deno.serve(async req=>{
 if(req.headers.get('origin')!==allowed)return reply(403,{error:'origin'});
 if(req.method==='OPTIONS')return new Response(null,{status:204,headers});
 if(req.method!=='POST')return reply(405,{error:'method'});
 const authorization=req.headers.get('authorization');
 if(!authorization?.startsWith('Bearer '))return reply(401,{error:'signin'});
 if(!req.headers.get('content-type')?.startsWith('application/json')||Number(req.headers.get('content-length'))>3000)
  return reply(400,{error:'question'});
 const body=await req.json().catch(()=>null);
 const question=typeof body?.question==='string'?body.question.trim():'';
 if(!question||question.length>380)return reply(400,{error:'question'});
 const base=Deno.env.get('SUPABASE_URL');
 const key=Deno.env.get('TAVILY_API_KEY')?.trim();
 const role=Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
 try{
  const auth=await fetch(base+'/auth/v1/user',{headers:{apikey:Deno.env.get('SUPABASE_ANON_KEY'),authorization},signal:AbortSignal.timeout(5000)});
  if(!auth.ok)return reply(401,{error:'signin'});
  const user=await auth.json();
  if(!user.id||user.is_anonymous||!user.email_confirmed_at)return reply(401,{error:'signin'});
  if(!key)return reply(503,{error:'setup'});
  const quota=await fetch(base+'/rest/v1/rpc/reserve_vlsi_search',{
   method:'POST',headers:{apikey:role,authorization:'Bearer '+role,'Content-Type':'application/json'},
   body:JSON.stringify({student:user.id}),signal:AbortSignal.timeout(5000)
  });
  if(!quota.ok)return reply(503,{error:'unavailable'});
  const result=await quota.json();
  if(result!=='ok')return reply(429,{error:result==='daily'?'daily':'monthly'});
  const response=await fetch('https://api.tavily.com/search',{
   method:'POST',headers:{Authorization:'Bearer '+key,'Content-Type':'application/json'},
   body:JSON.stringify({query:question,search_depth:'basic',include_answer:'advanced',max_results:5,auto_parameters:false}),
   signal:AbortSignal.timeout(25000)
  });
  if(!response.ok)return reply(503,{error:[429,432,433].includes(response.status)?'limit':'unavailable'});
  const data=await response.json(),sources=[];
  for(const item of (data.results||[]).slice(0,5)){
   try{
    const url=new URL(item.url);
    if(url.protocol!=='https:'||url.username||url.password)continue;
    sources.push({title:String(item.title||url.hostname).slice(0,145),url:url.href});
   }catch{/* Ignore malformed links. */}
  }
  if(!sources.length)return reply(404,{error:'empty'});
  return reply(200,{answer:typeof data.answer==='string'?data.answer.trim().slice(0,6500):'',sources});
 }catch{return reply(503,{error:'unavailable'})}
});
