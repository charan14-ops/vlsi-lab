import {t} from './strings.js'
export default function(body,b,data){
 if(!data||b.id!=='pwm_timer'){
  body.innerHTML='<h3>'+t.preview+'</h3><p>'+(data?t.plannedTry:t.planned)+'</p><a href="#/block/pwm_timer">'+t.sample+' →</a>'
  return
 }
 body.innerHTML=`<p>${t.demo}</p><h3>${t.model} <output></output></h3><div class="model"></div>
 <label>${t.period} <span></span><input type="range" min="0" max="24" value="4"></label>
 <label>${t.duty} <span></span><input type="range" min="0" max="24" value="2"></label>
 <button>${t.reset}</button>`
 const [p,d]=body.querySelectorAll('input')
 function update(){
  const n=+p.value,high=Math.min(n,+d.value)
  for(const input of [p,d])input.previousElementSibling.textContent=input.value+' '+t.cycles
  body.querySelector('output').textContent=(n?high/n*100:0).toFixed(1)+'%'
  let path='M0 65'
  for(let i=0;i<48;i++)path+='V'+(n&&i%n<high?14:65)+'H'+(i+1)*10
  body.querySelector('.model').innerHTML='<svg viewBox="0 0 480 80" aria-hidden="true"><path stroke="currentColor" stroke-width="2.5" fill="none" d="'+path+'"/></svg>'
 }
 body.querySelector('button').onclick=()=>{p.value=4;d.value=2;update()}
 p.oninput=d.oninput=update;update()
}
