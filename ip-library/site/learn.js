import {t,waveText as w} from './strings.js'
import {selected,picks} from './traces.js'
export default function(body,b,data){
 if(!data?.problem){body.innerHTML='<h3>'+t.preview+'</h3><p>'+(data?.note||b.second+' · '+b.third)+'</p>';return}
 const signal=selected.get(b.id)
 const groups=[['input',w.inputs],['internal',w.inside],['output',w.outputs]]
 const columns=groups.map(([key,name])=>{
  const names=(picks[b.id]||'').split(' ').filter(n=>(data.ports.find(p=>p.name===n)?.direction||'internal')===key)
  return '<div><b>'+name+'</b>'+names.map(n=>n===signal?'<mark>› '+n+'</mark>':'<code>'+n+'</code>').join('')+'</div>'
 })
 body.innerHTML=`<p>${data.problem}</p><h3>${w.diagram}</h3><div class="diagram">${columns.join('<span>→</span>')}</div>
 <p>${signal?w.focus+' · '+signal:w.select}</p>
 <ul>${data.keyIdeas.map(x=>'<li>'+x+'</li>').join('')}</ul><details><summary>${t.mistakes}</summary><ul>${data.commonMistakes.map(x=>'<li>'+x+'</li>').join('')}</ul></details>`
}
