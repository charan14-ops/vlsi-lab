import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const source=readFileSync(new URL('./index.html',import.meta.url),'utf8').split('<script>')[1].split('const $=')[0];
runInNewContext(source+`\nconst expect=(condition,label)=>{if(!condition)throw Error(label)};
const cases={AND:'0001',OR:'0111',XOR:'0110',NOT:'1100',NAND:'1110',NOR:'1000',XNOR:'1001'};
const bits=f=>[0,1,2,3].map(n=>f(n>>1,n%2)).join('');
for(const [name,expected] of Object.entries(cases))expect(bits((a,b)=>gateValue(name,a,b))===expected,name);
for(const [expr,expected] of [['a ^ b','0110'],['~(a & b)','1110'],['a | b & 0','0011'],['~a','1100'],['a & b | ~a & ~b','1001']])expect(bits(compile('assign y = '+expr+';'))===expected,expr);
for(const bad of ['a; alert(1)','a b','(a','a && b','a |','2','a)']){let rejected=false;try{compile('assign y = '+bad+';')(0,0)}catch{rejected=true}expect(rejected,bad)}
calculators.forEach(([, ,values,fn],i)=>expect(Math.abs(fn(...values)-[10/3,47,10,500][i])<1e-8,'calculator '+i));
console.log('PASS: 28 gate vectors, 20 expression vectors, 7 invalid expressions, 4 calculators');`,{console});

