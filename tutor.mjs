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
  const [answer]=await generator('question: '+question+' context: '+context,{
   max_new_tokens:64,do_sample:false,no_repeat_ngram_size:4
  });
  postMessage({answer:answer.generated_text.trim()});
 }catch{postMessage({error:true})}
};
