import {storageKey} from './storage.js'
// Each local profile has one encrypted history. Serialize saves per session,
// then compare revisions in the same read-write transaction across tabs.
const bytes=new TextEncoder()
const random=n=>crypto.getRandomValues(new Uint8Array(n))
function database(){
 return new Promise((resolve,reject)=>{
  const request=indexedDB.open(storageKey('instrument-bench.chats.v1'),1)
  request.onupgradeneeded=()=>request.result.createObjectStore('profiles')
  request.onerror=()=>reject(request.error)
  request.onsuccess=()=>resolve(request.result)
 })
}
async function access(id,change){
 const db=await database()
 try{
  return await new Promise((resolve,reject)=>{
   const tx=db.transaction('profiles',change?'readwrite':'readonly')
   const store=tx.objectStore('profiles')
   const req=store.get(id)
   let result
   req.onsuccess=()=>{
    result=req.result
    if(!change)return
    try{
     result=change(result)
     if(result)store.put(result,id)
     else store.delete(id)
    }catch(error){tx.abort();reject(error)}
   }
   tx.oncomplete=()=>resolve(result)
   tx.onabort=()=>reject(tx.error)
  })
 }finally{db.close()}
}
export async function profile(alias,password,create,initial){
 const id=alias.trim().toLowerCase()
 if(!id||password.trim().length<12)throw Error('invalid')
 const current=await access(id)
 if(create&&current)throw Error('taken')
 if(!create&&!current)throw Error('unlock')
 const salt=current?.salt??random(16)
 const material=await crypto.subtle.importKey('raw',bytes.encode(password),'PBKDF2',false,['deriveKey'])
 const key=await crypto.subtle.deriveKey({name:'PBKDF2',salt,hash:'SHA-256',iterations:600000},
  material,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])
 const params=iv=>({name:'AES-GCM',iv,additionalData:bytes.encode(id)})
 let data=initial
 if(current){
  try{
   const decoded=await crypto.subtle.decrypt(params(current.iv),key,current.body)
   data=JSON.parse(new TextDecoder().decode(decoded))
  }catch{throw Error('unlock')}
 }
 let version=current?.version, queue=Promise.resolve()
 function write(history){
  const snapshot=history?bytes.encode(JSON.stringify(history)):null
  const pending=queue.then(async()=>{
   const iv=random(12)
   const body=snapshot&&await crypto.subtle.encrypt(params(iv),key,snapshot)
   const saved=await access(id,previous=>{
    if(previous?.version!==version)throw Error('conflict')
    if(body)return {salt,iv,body,version:crypto.randomUUID()}
   })
   version=saved?.version
  })
  queue=pending.catch(()=>{})
  return pending
 }
 if(create)await write(initial)
 return {id,data,write}
}
