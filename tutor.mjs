// Keep inference off the UI thread. Only the question and public excerpts enter this worker.

let generator;
self.onmessage=async({data:{question,context}})=>{
 try{
  if(!generator){
   const {env,pipeline}=await import('https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.8.1/dist/transformers.min.js');
   env.allowLocalModels=false;
   env.backends.onnx.wasm.numThreads=1;
   const loaded=new Map();
   generator=await pipeline('text2text-generation','Xenova/flan-t5-small',{
    revision:'311454e83bc784267fd7eef5940ee854144abbec',dtype:'q8',device:'wasm',
    progress_callback:event=>{
     if(event.status!=='progress'||!event.file.endsWith('.onnx'))return;
     const mb=Math.floor(event.loaded/1000000);
     if(loaded.get(event.file)===mb)return;
     loaded.set(event.file,mb);
     postMessage({status:'Loading AI · '+Array.from(loaded.values()).reduce((a,b)=>a+b,0)+' MB of model weights'});
    }
   });
  }
  postMessage({status:'Generating on this device…'});
  // Try different instruction formats before falling back to an excerpt.
  // Reject echoes of the question and require a verbatim span in the evidence.
  for(const prompt of [
   'question: '+question+' context: '+context
  ]){
   const [result]=await generator(prompt,{max_new_tokens:64,do_sample:false,no_repeat_ngram_size:4});
   const answer=result.generated_text.trim();
   const span=answer.toLowerCase().replace(/[.!?]+$/,'');
   if(span.length>=4&&!question.toLowerCase().includes(span)&&context.toLowerCase().includes(span)){
    postMessage({answer});return;
   }
  }
  // Constrained decoding keeps the model on a complete source sentence.
  // Each next token must extend a valid prefix of a relevant sentence.
  const words=question.toLowerCase().match(/[a-z0-9]+/g)||[];
  const candidates=context.split(/(?<=[.!?])\s+/).filter(s=>s.length>12&&/[.!?]$/.test(s));
  const scores=candidates.map(s=>words.filter(w=>w.length>2&&!['when','the','what','does','how','why','are'].includes(w)&&s.toLowerCase().includes(w)).length);
  const choices=candidates.filter((_,i)=>scores[i]===Math.max(...scores));
  const paths=choices.map(s=>generator.tokenizer.encode(s,{add_special_tokens:false}).concat(generator.tokenizer.eos_token_id)).filter(ids=>ids.length<90);
  if(!paths.length){postMessage({unsupported:true});return}
  function constrain(ids,logits){
   const prefix=Array.from(ids[0],Number).slice(1); // Skip T5 decoder start.
   const allowed=paths.filter(path=>prefix.every((id,i)=>path[i]===id)).map(path=>path[prefix.length]);
   if(!allowed.length)throw Error('Invalid prefix');
   const saved=allowed.map(id=>logits.data[id]);
   logits.data.fill(-Infinity);
   allowed.forEach((id,i)=>{logits.data[id]=saved[i]});
   return logits;
  }
  const [result]=await generator('Select the sentence that answers this question: '+question+'\n'+context,{
   logits_processor:[constrain],do_sample:false,max_new_tokens:90
  });
  postMessage({answer:result.generated_text.trim(),constrained:true});
 }catch{postMessage({error:true})}
};
