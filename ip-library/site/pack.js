import {study as s} from './strings.js'
export function pack(root,base){
 const {price,payment,contact}=s.offer
 const hasPrice=price&&price!=='[PRICE]'
 const enabled=hasPrice&&payment?.startsWith('https://')
 root.innerHTML=`<p>${s.pitch}</p>
 <details><summary>${s.contents}</summary><ul>${s.items.map(item=>'<li>'+item+'</li>').join('')}</ul></details>
 <div class="sampleBox"><h3>${s.sample}</h3><p>${s.sampleIntro}</p>
 <div class="pulses" aria-hidden="true">${[1,1,0,0,1,1,0,0].map(v=>'<span class="v'+v+'">'+v+'</span>').join('')}</div>
 <p>${s.exercise}</p><details><summary>${s.answer}</summary><p>${s.solution}</p></details>
 <div class="links"><a href="#/block/pwm_timer">${s.trySample} →</a><a href="${base}labs/pwm_timer.md" target="_blank" rel="noopener">${s.readSample} ↗</a></div></div>
 ${hasPrice?'<h3>'+s.price+' · '+price+'</h3>':''}
 <div class="links">${enabled?'<a href="'+payment+'">'+s.buy+' ↗</a>':'<button disabled>'+s.buy+'</button>'}
 <a href="${contact}" target="_blank" rel="noopener">${s.contact} ↗</a></div>
 ${enabled?'':'<p>'+s.pending+'</p>'}`
}
