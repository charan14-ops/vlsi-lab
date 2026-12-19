import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {format, picks, prepare, valueAt} from './traces.js'

test('cursor includes transitions at the selected tick',()=>{
 const signal={width:2,changes:[[10,'01'],[15,'10'],[15,'zz']]}
 assert.deepEqual([9,10,14,15,16].map(t=>valueAt(signal,t)),['xx','01','01','zz','zz'])
})
test('radix changes preserve unknowns, high impedance and wide values',()=>{
 assert.equal(format('101x',10),'101x')
 assert.equal(format('z',16),'z')
 assert.equal(format('00001111',16),'0x0F')
 assert.equal(format('1'.repeat(64),10),'18446744073709551615')
})
for(const [id,signals] of Object.entries(picks)){
 test(id+' capture has ordered samples and a usable clock',()=>{
  const data=JSON.parse(readFileSync(new URL('../waves/'+id+'.json',import.meta.url),'utf8'))
  const {rows,cycles,scale,end}=prepare(data,id)
  assert.equal(rows.map(r=>r.name).join(' '),signals)
  assert.ok(scale>0 && end>0 && cycles.length>1)
  for(const row of rows){
   let previous=-1
   for(const [tick,bits] of row.changes){
    assert.ok(tick>=previous && tick<=end)
    assert.match(bits,/^[01xz]+$/i)
    assert.equal(bits.length,row.width)
    previous=tick
   }
  }
 })
}
