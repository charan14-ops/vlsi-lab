import assert from 'node:assert/strict'
import test from 'node:test'
import {readFileSync} from 'node:fs'
import {catalog,definitions,lessonsById,internalNotes} from './strings.js'
import {searchRecord,match} from './study.js'
import {picks} from './traces.js'

const read=name=>JSON.parse(readFileSync(new URL('../docs/blocks/'+name+'.json',import.meta.url)))
const entries=catalog.map(b=>({id:b.id,...searchRecord(b,read(b.id))}))
const results=q=>entries.filter(e=>match(e,q)).map(e=>e.id)
test('search by port, glossary term, punctuation and alternate I2C spelling',()=>{
 assert.deepEqual(results('pslverr'),['soc'])
 assert.deepEqual(results('METASTABILITY'),['async_fifo','debounce'])
 assert.deepEqual(results('I2C'),results('I²C'))
 assert.deepEqual(results('spi slave_mosi'),['spi'])
 assert.deepEqual(results('setup hold'),['pwm_timer'])
 assert.deepEqual(results('no-such-design'),[])
})
for(const block of entries){
 test(block.id+' has definitions, trace labels, related blocks and measured proof',()=>{
  const data=read(block.id),r=read(block.id+'.report')
  assert.equal(lessonsById[block.id].length,5)
  for(const term of block.terms)assert.ok(definitions[term],term)
  for(const name of picks[block.id].split(' ')){
   assert.ok(internalNotes[name]||data.ports.find(p=>p.name===name)?.description,name)
   assert.ok(match(block,name))
  }
  for(const id of data.related)assert.ok(catalog.some(b=>b.id===id))
  assert.equal(r.fixture,false)
  assert.equal(r.id,block.id)
  assert.match(r.revision,/^[a-f0-9]{40}$/)
  assert.ok(r.tests.length>0)
  assert.ok(r.tests.every(t=>t.status==='pass'))
  assert.equal(r.summary.pass,r.tests.length)
  assert.equal(r.summary.fail,0)
  for(const result of [r.lint,r.verilator,r.yosys.status])assert.equal(result,'pass')
  assert.equal(Object.values(r.yosys.byType).reduce((a,b)=>a+b),r.yosys.cells)
 })
}
