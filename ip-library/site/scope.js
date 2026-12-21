import data from '../waves/pwm_timer.json'
import {t} from './strings.js'
export const lines=['clk','pwm','tick'].map(name=>data.signals.find(s=>s.name.endsWith('.'+name)).changes)
export function scope(){
 const paths=lines.map((row,i)=>{
  const y=v=>30+52*i+(v==='1'?0:24)
  const changes=row.filter(([time])=>time>=10000&&time<106000)
  let value=row.filter(([time])=>time<=10000).at(-1)[1]
  let d='M60 '+y(value)
  for(const [time,v] of changes){
    d+='H'+(60+(time-10000)/250)+'V'+y(v)
  }
  return '<text x="0" y="'+(46+i*52)+'">'+t.traces[i]+'</text><path class="trace tr'+i+'" d="'+d+'H440"/>'
 }).join('')
 return '<svg class="scope" viewBox="0 0 450 190" role="img" aria-label="'+t.waveAlt+'">'+
 Array.from({length:10},(_,i)=>'<path class="gridline" d="M'+(60+40*i)+' 10v155"/><text x="'+(60+40*i)+'" text-anchor="middle" y="185">'+(10+i*10)+'</text>').join('')+paths+'<path class="scan" d="M60 10v156"/></svg>'
}


// One row per transition across the three lines, clipped to the same window as the SVG.
export function captureTable(){
 const times=new Set([10000])
 for(const changes of lines)for(const [time] of changes)if(time>=10000&&time<106000)times.add(time)
 const body=[...times].sort((a,b)=>a-b).map(time=>'<tr><th scope="row">'+time/1000+'</th>'+
  lines.map(row=>'<td>'+row.findLast(([at])=>at<=time)[1]+'</td>').join('')+'</tr>').join('')
 return '<table><thead><tr><th>ns</th>'+t.traces.map(label=>'<th>'+label+'</th>').join('')+'</tr></thead><tbody>'+body+'</tbody></table>'
}
