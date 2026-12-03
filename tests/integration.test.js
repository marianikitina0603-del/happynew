import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {Host,ROOMS,CHECKS} from '../js/host.js';
import {Storage} from '../js/storage.js';
import {bankHash,validateLesson} from '../js/tasks.js';
import {verifyRelease} from '../js/release.js';
const read=p=>JSON.parse(fs.readFileSync(new URL('../'+p,import.meta.url),'utf8'));
const bank=read('data/lesson.json'),schema=read('data/lesson.schema.json'),registry=read('data/actions.json'),story=read('data/story.json'),hash=await bankHash(bank);
const get=async p=>read(p.replace(/^\.\//,''));
const answers=['24','2/9','1/2','10','6','second','7/10','11/25','15','1/8','3/8','1','24/35','15','8/3',['b','c','a'],'5/12','151/50','41/12','3/2','13/10','12/25','77/2','18','864'];
class Disk{m=new Map();get length(){return this.m.size}key(i){return [...this.m.keys()][i]}getItem(k){return this.m.get(k)??null}setItem(k,v){this.m.set(k,v)}removeItem(k){this.m.delete(k)}}
const disk=new Disk();const create=snapshot=>new Host({bank,schema,registry,hash,storage:new Storage(disk),snapshot});
test('production startup: exact five manifests, all paths, selected bank and hash',async()=>{
 assert(validateLesson(bank,schema,registry));assert.equal(bank.lessonId,'grade6-common-fractions-60');assert.equal(hash,fs.readFileSync(new URL('../data/lesson.sha256',import.meta.url),'utf8').trim());
 const manifests=await verifyRelease(story,registry,bank,get);assert.deepEqual([...manifests.keys()],ROOMS);
 for(const [id,m] of manifests){for(const p of [`modules/${id}/${m.entry}`,`modules/${id}/${m.stylesheet}`,...m.assets,...(m.dependencies??[])])assert(fs.existsSync(new URL('../'+p,import.meta.url)),p)}
 await assert.rejects(verifyRelease({...story,enabledModules:ROOMS.slice(0,4)},registry,bank,get));
 await assert.rejects(verifyRelease(story,registry,{...bank,lessonId:'foundation-preview'},get));
 await assert.rejects(verifyRelease(story,registry,bank,async p=>{const m=await get(p);return m.id==='auka'?{...m,actions:[...m.actions].reverse()}:m}));
});
test('real Host with production bank: all steps, wrong payload, reload, approval, final and read-only',async()=>{
 let h=create();h.start();assert(!h.navigate('auka').ok);
 for(const [i,a] of registry.actions.entries()){
  if(i%5===0)assert(h.navigate(a.roomId).ok);
  assert(!h.commit(a.roomId,a.actionId,a.expectedPayload).ok);
  assert.equal(h.submit(a.roomId,a.taskId,'').status,'incorrect');
  assert.equal(h.submit(a.roomId,a.taskId,answers[i]).status,'correct');h=create(h.state);
  for(const key of Object.keys(a.expectedPayload))assert(!h.commit(a.roomId,a.actionId,{...a.expectedPayload,[key]:'WRONG'}).ok);
  assert.equal(h.state.taskStates[a.taskId].status,'solved');assert(h.commit(a.roomId,a.actionId,a.expectedPayload).ok);
  assert.equal(h.commit(a.roomId,a.actionId,a.expectedPayload).reason,'alreadyCommitted');h=create(h.state);assert.equal(h.derived.commits,i+1);
 }
 assert.equal(h.derived.rewards.length,5);assert(!h.canExit());assert(h.approve().ok);assert(h.navigate('final').ok);assert(!h.sign().ok);
 for(const k of CHECKS){assert(h.inspect(k).ok);h=create(h.state)}assert(h.sign().ok);h=create(h.state);assert(h.state.finalActSigned);assert(h.navigate('bayun').ok);assert.equal(h.mode('bayun'),'view');assert.equal(h.derived.commits,25);assert.equal(h.derived.rewards.length,5);
 const raw=structuredClone(h.state);delete raw.completedActions.edge02;h=create(raw);assert.deepEqual(h.derived.repair,['edge02']);assert.deepEqual(h.derived.checks,['music','star','gifts']);assert(!h.canExit());assert(h.navigate('auka').ok);assert(h.commit('auka','edge02',registry.actions[6].expectedPayload).ok);assert(h.navigate('koschei').ok);assert(h.approve().ok);assert(h.navigate('final').ok);assert(h.inspect('route').ok);assert(h.sign().ok);
});
