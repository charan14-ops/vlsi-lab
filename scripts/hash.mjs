// Run node scripts/hash.mjs after editing the inline application.
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
const path=new URL('../index.html',import.meta.url);
const html=readFileSync(path,'utf8');
const script=html.match(/<script>([\s\S]*?)<\/script>/)?.[1];
if(!script||!html.includes("script-src 'sha256-"))throw Error('Missing inline script or policy');
const digest=createHash('sha256').update(script.replace(/\r\n?/g,'\n')).digest('base64');
const next=html.replace(/script-src 'sha256-[^']+'/, "script-src 'sha256-"+digest+"'");
if(process.argv.includes('--check')){
 if(next!==html)throw Error('Stale policy. Run node scripts/hash.mjs');
 console.log('PASS: script hash matches the content security policy');
}else writeFileSync(path,next);
