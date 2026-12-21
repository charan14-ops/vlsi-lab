import test from 'node:test'
import assert from 'node:assert/strict'
import {storageKey} from './storage.js'

test('production preferences and student profiles have distinct keys',()=>{
 for(const key of ['instrumentTheme','benchTour','instrument-bench.chats.v1']){
  for(const path of ['/instrument-bench','/instrument-bench/','/instrument-bench/index.html']){
   assert.equal(storageKey(key,path),'production.'+key)
  }
  for(const path of ['/','/vlsi-lab-staging/','/instrument-bench-dev/','/tmp/Instrument-Bench.html']){
   assert.equal(storageKey(key,path),key)
  }
 }
})
