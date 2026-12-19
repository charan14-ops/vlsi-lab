import {t} from './strings.js'
import {scope,lines} from './scope.js'
export default function(body,b,data){
 if(!data?.parameters){body.innerHTML='<h3>'+t.preview+'</h3><p>'+(data?.ports.join(' · ')||t.planned)+'</p>';return}
 const trace=`<div class="screen">${scope()}</div><p>${t.waveAlt}</p>
 <details><summary>${t.table}</summary><table><thead><tr><th>ns</th>${t.traces.map(x=>'<th>'+x+'</th>').join('')}</tr></thead><tbody>${Array.from({length:19},(_,i)=>10000+5000*i).map(time=>'<tr><td>'+time/1000+'</td>'+lines.map(l=>'<td>'+l.filter(([tick])=>tick<=time).at(-1)[1]+'</td>').join('')+'</tr>').join('')}</tbody></table></details>
 `
 body.innerHTML=(b.id==='pwm_timer'?trace:'<a href="https://github.com/charan14-ops/vlsi-lab/blob/ip-library/ip-library/waves/'+b.id+'.json">'+t.raw+' ↗</a>')+`<h3>${t.pins}</h3><table><thead><tr><th>${t.port}</th><th>${t.role}</th></tr></thead><tbody>${data.ports.map(p=>`<tr><th><code>${p.name}</code><br>${p.direction} [${p.width}]</th><td>${p.description}</td></tr>`).join('')}</tbody></table>
 <h3>${t.param}</h3>${data.parameters.map(p=>'<p><code>'+p.name+' = '+p.default+'</code> '+p.meaning+'</p>').join('')}`
}
