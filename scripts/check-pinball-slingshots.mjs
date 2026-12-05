import assert from 'node:assert/strict';
import fs from 'node:fs';
import crypto from 'node:crypto';
import {createPersonalBest,PERSONAL_BEST_KEY} from '../prototypes/pinball/personal-best.js';
import {woodBlocks,drawWoodenSlingshots,drawPersonalBestEffect,BEST_EFFECT_SECONDS} from '../prototypes/pinball/wooden-slingshots.js';
let value=null,writes=0;const store={getItem:()=>value,setItem:(k,v)=>{assert.equal(k,PERSONAL_BEST_KEY);value=v;writes++;}};
let personal=createPersonalBest(store);assert.equal(personal.best,null);assert.equal(personal.observe(100,'playing'),false);assert.equal(writes,0);assert.equal(personal.observe(100,'over'),false);assert.equal(personal.best,100);
personal=createPersonalBest(store);assert.equal(personal.best,100);assert.equal(personal.observe(100,'playing'),false);assert.equal(personal.observe(125,'playing'),true);assert.equal(personal.observe(150,'playing'),false);assert.equal(personal.observe(150,'over'),false);assert.equal(personal.best,150);
personal.beginRun();assert.equal(personal.observe(151,'playing'),true);personal.beginRun();assert.equal(personal.observe(150,'over'),false);
assert.equal(createPersonalBest({getItem:()=>'{bad'}).best,null);assert.equal(createPersonalBest({getItem:()=>'{"version":1,"score":-1}'}).best,null);
const blocked=createPersonalBest({getItem(){throw Error('blocked');},setItem(){throw Error('blocked');}});assert.doesNotThrow(()=>blocked.observe(50,'over'));blocked.beginRun();assert(blocked.observe(51,'playing'));
function context(){const calls=[];const c=new Proxy({calls,createLinearGradient:()=>({addColorStop(){}})},{get(o,k){if(k in o)return o[k];return (...args)=>calls.push([k,...args]);},set(o,k,v){o[k]=v;return true;}});return c;}
assert.equal(woodBlocks.length,2);assert(woodBlocks.every(b=>b.screws.length===3));const a=context(),b=context();drawWoodenSlingshots(a);drawWoodenSlingshots(b);assert.deepEqual(a.calls,b.calls,'Stable grain and hardware');
const quiet=context();drawPersonalBestEffect(quiet,BEST_EFFECT_SECONDS);assert.equal(quiet.calls.length,0,'Effect expires');
const regular=context(),reduced=context();drawPersonalBestEffect(regular,.2);drawPersonalBestEffect(reduced,.2,true);assert(regular.calls.length>reduced.calls.length,'Reduced motion removes sparks');
// The historical A6.1 checkpoint is opt-in: subsequent approved layout work
// intentionally changes those files and must not invalidate behavioral tests.
if(process.argv.includes('--preservation'))for(const [p,h] of Object.entries(JSON.parse(fs.readFileSync('docs/arcade-a6-1/checkpoint/protected.json'))))assert.equal(crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex'),h,'Protected file changed: '+p);
console.log('PASS: completed-run baseline, persistence, strict record comparison, once per run, restart, blocked storage, deterministic wooden surfaces, six screw contacts and effect expiry/reduced motion.');
