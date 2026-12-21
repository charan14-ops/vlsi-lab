import {catalog,t,study as s} from './strings.js'
import {lessonsById,internalNotes} from './strings.js?learn'
import {waveText as w} from './strings.js?wave'
import {selected,picks} from './traces.js'
import {glossary} from './study.js'
let advanced=false
export default function learn(root,b,data){
 const [stage,intro,detail,experiment,terms]=lessonsById[b.id]
 const pins=picks[b.id].split(' ')
 const port=name=>data.ports.find(p=>p.name===name)
 const column=(direction,title)=>{
  const group=pins.filter(n=>(port(n)?.direction||'internal')===direction)
  return '<div><b>'+title+'</b>'+group.map(n=>'<button data-pin="'+n+'">'+n+'</button>').join('')+'</div>'
 }
 root.innerHTML=`<div class="level" role="group" aria-label="${s.level}"><button>${s.beginner}</button><button>${s.advanced}</button></div>
 <p class="explanation"></p><h3>${s.path}</h3>
 <div class="diagram paths">${column('input',w.inputs)}<span>→</span>${column('internal',stage)}<span>→</span>${column('output',w.outputs)}</div>
 <div class="pinInfo"><div role="status"></div><button hidden>${s.inTrace} →</button></div>
 <h3>${s.words}</h3><div id="learnTerms"></div>
 <ul>${data.keyIdeas.map(x=>'<li>'+x+'</li>').join('')}</ul>
 <details><summary>${s.deep}</summary><p class="extra"></p><h4>${s.scope}</h4><p>${experiment}</p>
 ${data.parameters.map(p=>'<p><code>'+p.name+' = '+p.default+'</code> · '+p.meaning+'</p>').join('')}</details>
 <details><summary>${t.mistakes}</summary><ul>${data.commonMistakes.map(x=>'<li>'+x+'</li>').join('')}</ul></details>
 <details class="pinTable"><summary>${t.diagramTable}</summary>
 <table class="signalTable"><thead><tr><th>${t.port}</th><th>${t.role}</th></tr></thead><tbody>
 ${pins.map(name=>{const p=port(name)
  return '<tr><th scope="row">'+name+'</th><td>'+(p?p.direction+' ['+p.width+'] · '+p.description:stage+' · '+internalNotes[name])+'</td></tr>'
 }).join('')}</tbody></table></details>
 <h3>${s.related}</h3><div class="links">${data.related.map(id=>'<a href="#/block/'+id+'">'+catalog.find(x=>x.id===id).title+' →</a>').join('')}</div>`
 const $=sel=>root.querySelector(sel)
 const levels=[...root.querySelectorAll('.level button')]
 function paint(){
  levels.forEach((el,i)=>el.setAttribute('aria-pressed',String(advanced===!!i)))
  $('.explanation').textContent=advanced?detail:intro
  $('.extra').textContent=advanced?data.problem:detail
 }
 levels.forEach((el,i)=>el.onclick=()=>{advanced=!!i;paint()})
 paint()
 const buttons=[...root.querySelectorAll('[data-pin]')]
 function highlight(name){
  for(const btn of buttons){
   const chosen=btn.dataset.pin===name
   btn.setAttribute('aria-pressed',String(chosen))
   btn.innerHTML=chosen?'<mark>'+name+'</mark>':btn.dataset.pin
  }
  const p=port(name)
  $('.pinInfo div').textContent=name?name+' · '+(p?p.direction+' ['+p.width+'] · '+p.description:internalNotes[name]):s.choose
  $('.pinInfo button').hidden=!name
 }
 buttons.forEach(btn=>btn.onclick=()=>{selected.set(b.id,btn.dataset.pin);highlight(btn.dataset.pin)})
 $('.pinInfo button').onclick=()=>{const tab=document.querySelector('#tab2');tab.focus();tab.click()}
 highlight(selected.get(b.id))
 glossary($('#learnTerms'),terms.split('|'))
}
