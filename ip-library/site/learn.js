import {t} from './strings.js'
export default function(body,b,data){
 body.innerHTML=data?.problem?`<p>${data.problem}</p><ul>${data.keyIdeas.map(x=>'<li>'+x+'</li>').join('')}</ul><details><summary>${t.mistakes}</summary><ul>${data.commonMistakes.map(x=>'<li>'+x+'</li>').join('')}</ul></details>`:'<h3>'+t.preview+'</h3><p>'+(data?.note||b.second+' · '+b.third)+'</p>'
}
