import {t} from './strings.js'
export default async function(body,b){
 const reports=import.meta.glob('../docs/blocks/*.report.json')
 const get=reports['../docs/blocks/'+b.id+'.report.json']
 if(!get){body.innerHTML='<p>'+t.noProof+'</p><a href="#/block/pwm_timer">'+t.sample+' →</a>';return}
 const {default:r}=await get()
 if(r.fixture)throw Error()
 const m=r.openlane
 if(!m){
  body.innerHTML=`<h3>${t.summary}</h3><dl><dt>${t.checks}</dt><dd>${r.summary.pass} / ${r.tests.length}</dd><dt>${t.cells}</dt><dd>${r.yosys.cells}</dd></dl><a href="${r.rtlRun}">${t.rtl} ↗</a>`
  return
 }
 const layout=new URL('../docs/blocks/pwm_timer.layout.png',import.meta.url)
 body.innerHTML=`<h3>${t.summary}</h3><dl>${[[t.checks,r.summary.pass+' / '+r.tests.length],[t.cells,r.yosys.cells],[t.setup,m.setupSlackNs.toFixed(3)+' ns'],[t.hold,m.holdSlackNs.toFixed(3)+' ns'],[t.corners,m.drc],[t.lvs,m.lvs==='pass'?t.yes:t.no]].map(([k,v])=>'<dt>'+k+'</dt><dd>'+v+'</dd>').join('')}</dl>
 <div class="actions"><a href="${r.rtlRun}">${t.rtl} ↗</a><a href="${m.flowRun}">${t.physical} ↗</a></div><h3>${t.layout}</h3><a href="${layout}"><img width="1080" height="1180" src="${layout}" alt="${t.layout}"></a>`
}
