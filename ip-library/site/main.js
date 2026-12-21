import {storageKey} from './storage.js'
import {t,catalog,study as ui} from './strings.js'
import './phase5.css'
import {scope,captureTable} from './scope.js'
const $=q=>document.querySelector(q)
const root='https://github.com/charan14-ops/vlsi-lab/tree/ip-library/ip-library/'
const icon=(d,size=24)=>'<svg aria-hidden="true" width="'+size+'" height="'+size+'" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="'+d+'"/></svg>'
const symbols=[
 'M2 9h26l-5-5m5 5-5 5M30 23H4l5-5m-5 5 5 5',
 'M2 24h4V9h7v15h7V9h7v15h3M9 4v3m15-3v3',
 'M3 9h26M3 23h26M9 9v14m14-14v14M6 6h6v6H6zM20 20h6v6h-6z',
 'M3 8h26v16H3zM9 8v16m7-16v16m7-16v16M2 16h3m22 0h3',
 'M1 24h4V8h5v16h6V8h10v16h5',
 'M5 8h22v16H5zM2 16h9m10 0h9M16 11a5 5 0 1 0 .01 0M13 16h6m-3-3v6',
 'M2 22h4V10h3v12h3V10h3v12h4V10h11',
 'M4 4l10 5v5h4V9l10-5v16l-12 8-12-8z',
 'M6 6h20v20H6zM12 12h8v8h-8zM11 2v4m10-4v4M11 26v4m10-4v4M2 11h4m-4 10h4m20-10h4m-4 10h4'
]
const mark=icon('M1 16h6V6h7v20h7V16h10',34)
const arrow=icon('M8 24 24 8M9 8h15v15',20)
const sun=icon('M16 10a6 6 0 1 0 .01 0M16 2v4m0 20v4M2 16h4m20 0h4M6 6l3 3m14 14 3 3M6 26l3-3M23 9l3-3')
const moon=icon('M26 21A12 12 0 0 1 11 5a12 12 0 1 0 15 16')
const reports=import.meta.glob('../docs/blocks/*.report.json')
const verified=id=>Boolean(reports['../docs/blocks/'+id+'.report.json'])
const total=String(catalog.length).padStart(2,'0')
const route=id=>'#/block/'+id
const num=b=>String(b.index+1).padStart(2,'0')
$('#app').innerHTML=`<a class="skip" href="#blocks">${t.skip}</a><header><nav><a class="brand" href="#/">${mark}${t.brand}</a>
<a href="#blocks">${t.nav}</a><a href="#/pack">${t.pack}</a><button id="theme" aria-label="${t.theme}" title="${t.theme}">${sun}${moon}</button></nav></header>
<main><section class="hero"><div><h1>${t.title}<br><span>${t.accent}</span></h1><p>${t.pitch}</p>
<div class="actions"><a class="primary" href="#blocks">${t.browse} ↓</a><a href="${route('pwm_timer')}">${t.sample} ${arrow}</a></div></div>
<div class="capture"><a class="screen" href="${route('pwm_timer')}"><div class="readout"><strong><i></i>${t.status}</strong><span>${t.scope}</span><span>${t.time}</span></div>${scope()}</a><details><summary>${t.capture}</summary><div tabindex="0"></div></details></div></section>
<section id="blocks" tabindex="-1"><div class="toolbar"><h2>${t.library}</h2><small>${total} ${t.count}</small><button id="tourStart">${ui.tour}</button><label>${icon('M13 4a9 9 0 1 0 .01 0M20 20l8 8',20)}<input type="search" placeholder="${ui.searchHint}" aria-label="${ui.searchHint}"><kbd>/</kbd></label></div>
<div id="tour" hidden></div><div id="searchInfo" role="status" hidden></div><div id="searchTerms" hidden></div>
<div class="tiles">${catalog.map(b=>`<a class="tile" href="${route(b.id)}" data-id="${b.id}">
<span class="head"><span class="symbol">${icon(symbols[b.index]||symbols.at(-1),31)}</span>${b.id==='pwm_timer'?'<svg class="micro" aria-hidden="true" viewBox="0 0 80 20"><path d="M0 17H12V3H28V17H44V3H60V17H76V3H80"/></svg>':''}<span class="num">${num(b)}</span>${arrow}</span>
<strong>${b.title}</strong><span class="desc">${b.summary}</span><span class="fact">${b.fact}${verified(b.id)?' · '+t.verified:''}</span>
<span class="pinMatches"></span><span class="peek">${b.second} · ${b.third}</span></a>`).join('')}</div>
<p id="empty" role="status" hidden><span>${t.noResults}</span> <button>${t.clear}</button></p></section>
<footer>${t.footer}<button id="again">${ui.tour}</button><a href="${root}">${t.source} ↗</a></footer></main>`
const capture=$('.capture details')
capture.ontoggle=()=>{
 if(capture.open&&!capture.querySelector('table'))capture.querySelector('div').innerHTML=captureTable()
}
let saved
try{saved=localStorage.getItem(storageKey('instrumentTheme'))}catch{}
const scheme=matchMedia('(prefers-color-scheme: dark)')
function paint(){
 const dark=(saved|| (scheme.matches?'dark':'light'))==='dark'
 document.documentElement.dataset.theme=dark?'dark':'light'
}
paint()
scheme.onchange=paint
$('#theme').onclick=()=>{
 saved=document.documentElement.dataset.theme==='dark'?'light':'dark'
 try{localStorage.setItem(storageKey('instrumentTheme'),saved)}catch{}
 paint()
}
const search=$('input'),modal=$('#panel')
const tiles=[...document.querySelectorAll('.tile')]
const fixtures=import.meta.glob('./fixtures/*.json')
const metadata=import.meta.glob(['../docs/blocks/*.json','!../docs/blocks/*.report.json'])
const load=async id=>{
 const get=metadata['../docs/blocks/'+id+'.json']||fixtures['./fixtures/'+id+'.json']
 if(!get)throw Error(t.err)
 return get()
}
const views=[()=>import('./try.js'),()=>import('./learn.js'),()=>import('./signals.js'),()=>import('./proof.js')]
const reduce=matchMedia('(prefers-reduced-motion: reduce)')
tiles.forEach((tile,i)=>{
 let frame
 const prefetch=()=>{if(navigator.connection?.saveData)return;load(catalog[i].id)?.catch(()=>{});views[0]().catch(()=>{})}
 for(const evt of ['focus','pointerenter','touchstart'])tile.addEventListener(evt,prefetch,{passive:true})
 tile.onpointermove=e=>{
  if(e.pointerType==='touch'||reduce.matches)return
  cancelAnimationFrame(frame)
  frame=requestAnimationFrame(()=>{
   const r=tile.getBoundingClientRect()
   tile.style.setProperty('--x',e.clientX-r.left+'px')
   tile.style.setProperty('--y',e.clientY-r.top+'px')
  })
 }
})
let queryVersion=0,readyVersion=0,openWhenReady=-1
search.oninput=async()=>{
 const seq=++queryVersion,query=search.value.trim()
 $('#searchTerms').hidden=true
 $('#empty span').textContent=t.noResults
 if(!query){
  tiles.forEach(tile=>{tile.hidden=false;tile.querySelector('.pinMatches').textContent=''})
  $('#searchInfo').hidden=$('#empty').hidden=true
  return
 }
 $('#searchInfo').hidden=false
 $('#searchInfo').textContent=ui.searchBusy
 try{
  const mod=await import('./discover.js')
  const matches=await mod.results(query,load)
  if(seq===queryVersion){
   mod.display(matches,tiles);readyVersion=seq
   if(openWhenReady===seq&&document.activeElement===search)tiles.find(el=>!el.hidden)?.click()
  }
 }catch{if(seq===queryVersion)$('#searchInfo').textContent=t.err}
}
search.onkeydown=e=>{
 if(e.key==='Escape'){e.preventDefault();search.value='';search.oninput()}
 if(e.key==='Enter'&&search.value.trim()){
  if(readyVersion===queryVersion)tiles.find(el=>!el.hidden)?.click()
  else openWhenReady=queryVersion
 }
}
function dismissDefinition(){
 const terms=modal.open?modal.querySelector('.vocab'):$('#searchTerms:not([hidden]) .vocab')
 return terms?.parentElement.dismiss?.()
}
document.addEventListener('keydown',e=>{
 if(e.key!=='Escape'||$('#tutor[open]'))return
 if(dismissDefinition()){e.preventDefault();e.stopPropagation()}
 else if(!modal.open&&!$('#tour').hidden){e.preventDefault();finishTour()}
},true)
const tour=$('#tour'),start=$('#tourStart')
try{start.hidden=localStorage.getItem(storageKey('benchTour'))==='done'}catch{}
function finishTour(){
 tour.hidden=true;start.hidden=true
 try{localStorage.setItem(storageKey('benchTour'),'done')}catch{}
 search.focus({preventScroll:true})
}
function tourStep(i){
 const [title,text]=ui.tourSteps[i]
 tour.hidden=false
 tour.innerHTML=`<div role="status"><small>0${i+1} / 03</small><strong>${title}</strong><p>${text}</p></div>
 <div class="links"><button id="skip">${ui.skip}</button>${i?'<button id="tourBack">'+ui.back+'</button>':''}
 <button id="tourNext">${i===2?ui.done:t.next+' →'}</button></div>`
 $('#skip').onclick=finishTour
 if(i)$('#tourBack').onclick=()=>tourStep(i-1)
 $('#tourNext').onclick=()=>i===2?finishTour():tourStep(i+1)
 $('#tourNext').focus({preventScroll:true});tour.scrollIntoView({block:'nearest'})
}
start.onclick=$('#again').onclick=()=>tourStep(0)
$('#empty button').onclick=()=>{search.value='';search.oninput();search.focus()}
document.addEventListener('keydown',e=>{
 if(!document.querySelector('#tutor[open]')&&!modal.open&&((e.key==='/'&&e.target!==search)||((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'))){
  e.preventDefault();search.focus();search.select()
 }
})
new IntersectionObserver(([entry])=>$('.screen').classList.toggle('visible',entry.isIntersecting)).observe($('.screen'))
const launch=document.createElement('button')
launch.className='ask floating'
launch.setAttribute('aria-haspopup','dialog')
launch.setAttribute('aria-label',t.ask)
launch.innerHTML=icon('M4 5H28V23H15L8 29V23H4ZM8 14H12L14 10L18 18L20 14H24')+'<span>'+t.ask+'</span>'
$('nav').append(launch)
async function ask(event){
 const btn=event.currentTarget
 try{
  const {openTutor}=await import('./tutor.js')
  openTutor(catalog.find(b=>location.hash===route(b.id)))
 }catch{btn.textContent=t.retry}
}
launch.onclick=ask
let previous,version=0
function close(){
 if(history.state?.panel)history.back()
 else {history.replaceState(null,'','#/');render()}
}
modal.oncancel=e=>{e.preventDefault();close()}
modal.onclick=e=>{if(e.target===modal&&e.clientX<modal.getBoundingClientRect().left)close()}
function openPanel(hash,replace=false){
 if(replace)history.replaceState(history.state,'',hash)
 else history.pushState({panel:true},'',hash)
 render()
}
document.addEventListener('click',e=>{
 const a=e.target.closest('a[href^="#/"]')
 if(a&&a.hash!=='#/'&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey){
  e.preventDefault();if(!modal.open)previous=a;openPanel(a.hash,modal.open)
 }
})
async function activate(b,i){
 const stamp=++version
 const tabs=[...modal.querySelectorAll('[role=tab]')]
 tabs.forEach((tab,k)=>{tab.setAttribute('aria-selected',k===i);tab.tabIndex=k===i?0:-1})
 $('.viewer, .bench')?.cleanup?.()
 const body=$('#content')
 body.setAttribute('aria-labelledby','tab'+i)
 body.setAttribute('aria-busy','true')
 body.innerHTML='<div class="skeleton" role="status">'+t.loading+'</div>'
 try{
  const [view,data]=await Promise.all([views[i](),load(b.id)])
  if(stamp!==version)return
  const section=document.createElement('div')
  section.className='reveal'
  body.replaceChildren(section)
  await view.default(section,b,data?.default)
  if(stamp!==version)section.querySelector('.viewer')?.cleanup?.()
 }catch{
  if(stamp!==version)return
  body.innerHTML='<p role="alert">'+t.err+'</p><button>'+t.retry+'</button>'
  body.querySelector('button').onclick=()=>{tabs[i].focus();activate(b,i)}
 }finally{if(stamp===version)body.removeAttribute('aria-busy')}
}
function render(){
 $('.viewer, .bench')?.cleanup?.()
 if(document.querySelector('#tutor[open]'))$('#tutor').close()
 const b=catalog.find(x=>location.hash===route(x.id))
 const pack=location.hash==='#/pack'
 ++version
 if(!b&&!pack){
  if(modal.open){
   modal.close()
   const trigger=previous?.isConnected?previous:search
   if(trigger.closest('.tile')&&search.value)search.focus({preventScroll:true})
   else trigger.focus({preventScroll:true})
   previous=null
  }
  if(location.hash.startsWith('#/block/')){$('#empty span').textContent=t.unknown;$('#empty').hidden=false;$('#blocks').scrollIntoView()}
  return
 }
 modal.innerHTML=`<div class="handle" aria-hidden="true"></div><div class="bar"><span>${b?num(b)+' / '+total:t.brand}</span><button class="ask inline" type="button" aria-haspopup="dialog">${t.ask}</button><button id="close" autofocus aria-label="${t.close}">×</button></div>
 <h2 id="title">${b?.title||ui.pack}</h2>
 ${b?`<p>${b.summary}</p><div role="tablist" aria-label="${t.tablist}">${t.tabs.map((name,i)=>`<button role="tab" id="tab${i}" aria-controls="content">${name}</button>`).join('')}</div>
 <div class="panelBody" id="content" role="tabpanel" tabindex="0"></div><div class="pager"><button id="prev">← ${t.prev}</button><button id="next">${t.next} →</button></div>`:
 `<article class="panelBody" id="packContent">${t.loading}</article>`}`
 modal.querySelector('.ask').onclick=ask
 // Prepare the loading state and tab semantics before the browser lays out
 // the dialog to focus its close button.
 if(b)activate(b,0)
 if(!modal.open)modal.showModal()
 else modal.scrollTop=0
 $('#close').onclick=close
 if(document.activeElement!==$('#close'))$('#close').focus({preventScroll:true})
 const grip=$('.handle')
 let start
 grip.onpointerdown=e=>{grip.setPointerCapture(e.pointerId);start=e.clientY}
 grip.onpointerup=e=>{if(e.clientY-start>65)close()}
 if(!b){
  const node=$('#packContent')
  const showPack=()=>import('./pack.js').then(m=>m.pack(node,root)).catch(()=>{
   node.innerHTML='<p role="alert">'+t.err+'</p><button>'+t.retry+'</button>'
   node.querySelector('button').onclick=showPack
  })
  showPack()
  return
 }
 const tabs=[...modal.querySelectorAll('[role=tab]')]
 tabs.forEach((tab,i)=>{
  tab.onclick=()=>activate(b,i)
  tab.onkeydown=e=>{
   const k={ArrowRight:(i+1)%4,ArrowLeft:(i+3)%4,Home:0,End:3}[e.key]
   if(k!==undefined){e.preventDefault();tabs[k].focus();activate(b,k)}
  }
 })
 for(const [id,n] of [['prev',-1],['next',1]])$('#'+id).onclick=()=>openPanel(route(catalog[(b.index+n+catalog.length)%catalog.length].id),true)
}
window.addEventListener('hashchange',render)
render()
