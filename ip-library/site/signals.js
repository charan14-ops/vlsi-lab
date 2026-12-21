import {t} from './strings.js'
import {waveText as w} from './strings.js?wave'
import {prepare} from './traces.js'
import {viewer} from './viewer.js'
const sources=import.meta.glob('../waves/*.json')
export default async function(root,b,data){
 if(!data?.parameters){root.innerHTML='<h3>'+t.preview+'</h3><p>'+(data?.ports.join(' · ')||t.planned)+'</p>';return}
 const source=sources['../waves/'+b.id+'.json']
 const capture=source?prepare((await source()).default,b.id):null
 root.innerHTML=`<div class="viewer"></div><h3>${t.pins}</h3>
 <table><thead><tr><th>${t.port}</th><th>${t.role}</th></tr></thead><tbody>${data.ports.map(p=>`<tr><th><code>${p.name}</code><br>${p.direction} [${p.width}]</th><td>${p.description}</td></tr>`).join('')}</tbody></table>
 <h3>${t.param}</h3>${data.parameters.map(p=>'<p><code>'+p.name+' = '+p.default+'</code> '+p.meaning+'</p>').join('')}`
 if(capture?.rows.length)viewer(root.firstChild,b.id,capture)
 else root.firstChild.textContent=t.planned
}
