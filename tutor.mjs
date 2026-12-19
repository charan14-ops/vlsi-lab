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
   context+'\n\nBased on the paragraph above, '+question,
   'Read the text and answer the question.\n'+context+'\nQuestion: '+question+'\nAnswer:',
   'question: '+question+' context: '+context
  ]){
   const [result]=await generator(prompt,{max_new_tokens:64,do_sample:false,no_repeat_ngram_size:4});
   const answer=result.generated_text.trim();
   const span=answer.toLowerCase().replace(/[.!?]+$/,'');
   if(span.length>=4&&!question.toLowerCase().includes(span)&&context.toLowerCase().includes(span)){
    postMessage({answer});return;
   }
  }
  postMessage({unsupported:true});
 }catch{postMessage({error:true})}
};
