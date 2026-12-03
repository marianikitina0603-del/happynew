import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {Host, ROOMS, CHECKS} from '../js/host.js';
import {Storage} from '../js/storage.js';
import {bankHash, validateLesson, checkAnswer} from '../js/tasks.js';
const read=p=>JSON.parse(fs.readFileSync(new URL('../'+p,import.meta.url),'utf8'));
const base='data/lessons/grade6-common-fractions-60/r1/';
const bank=read(base+'lesson.json'),schema=read('data/lesson.schema.json'),registry=read('data/actions.json');
const hash=await bankHash(bank),tasks=bank.locations.flatMap(l=>l.tasks),actions=registry.actions;
const expected=['24','2/9','1/2','10','6','second','7/10','11/25','15','1/8','3/8','1','24/35','15','8/3',['b','c','a'],'5/12','151/50','41/12','3/2','13/10','12/25','77/2','18','864'];
class Disk { m=new Map(); get length(){return this.m.size} key(i){return [...this.m.keys()][i]} getItem(k){return this.m.get(k)??null} setItem(k,v){this.m.set(k,v)} removeItem(k){this.m.delete(k)} }
function make({snapshot,disk=new Disk(),b=bank,h=hash}={}){return new Host({bank:b,schema,registry,hash:h,storage:new Storage(disk),snapshot})}
function pass(h,a){assert.equal(h.submit(a.roomId,a.taskId,expected[actions.indexOf(a)]).status,'correct');assert(h.commit(a.roomId,a.actionId,a.expectedPayload).ok)}
function finish(h){h.start();for(const room of ROOMS){assert(h.navigate(room).ok);for(const a of actions.filter(a=>a.roomId===room))pass(h,a)}assert(h.approve().ok);assert(h.navigate('final').ok);for(const c of CHECKS)assert(h.inspect(c).ok);assert(h.sign().ok)}
test('fractions r1: real schema, canonical SHA256, fixed keys and budget',()=>{
 assert(validateLesson(bank,schema,registry));assert.equal(hash,fs.readFileSync(new URL('../'+base+'lesson.sha256',import.meta.url),'utf8').trim());
 assert.equal(hash,'3a4cf4e6d5739fecf39229e5168dfde316d93b1b4ce2f86b99bbdeb0991c5cd9');
 assert.equal(tasks.length,25);assert.deepEqual(tasks.map(t=>t.answer),expected);
 assert.equal(Math.round(tasks.reduce((s,t)=>s+t.estimatedMinutes,0)*10),295);
 for(const [i,t] of tasks.entries()){assert.equal(checkAnswer(t,expected[i]).status,'correct');assert.equal(checkAnswer(t,'').status,'incorrect');assert.equal(checkAnswer(t,t.type==='sequence'?['a','b','c']:t.type==='singleChoice'?'first':'0').status,'incorrect')}
 for(const [id,value] of [['bayun-02','4/18'],['bayun-03','0,5'],['solovey-05','16/6']])assert.equal(checkAnswer(tasks.find(t=>t.id===id),value).status,'correct');
 assert.equal(checkAnswer(tasks[1],'1/0').status,'incorrect');assert.equal(checkAnswer(tasks[15],['b','b','a']).status,'incorrect');
});
test('fractions r1: all 25 answers, payload rejection, duplicate commits, final',()=>{
 const h=make();assert(!h.navigate('auka').ok);h.start();
 for(const room of ROOMS){assert(h.navigate(room).ok);for(const a of actions.filter(a=>a.roomId===room)){
  assert(!h.commit(room,a.actionId,a.expectedPayload).ok);assert.equal(h.submit(room,a.taskId,'').status,'incorrect');
  assert.equal(h.submit(room,a.taskId,expected[actions.indexOf(a)]).status,'correct');
  for(const key of Object.keys(a.expectedPayload)){const missing={...a.expectedPayload};delete missing[key];assert(!h.commit(room,a.actionId,missing).ok);assert(!h.commit(room,a.actionId,{...a.expectedPayload,[key]:'WRONG'}).ok)}
  assert(!h.commit(room,a.actionId,{...a.expectedPayload,extra:true}).ok);
  assert.equal(h.state.taskStates[a.taskId].status,'solved');assert(h.commit(room,a.actionId,a.expectedPayload).ok);
  assert.equal(h.commit(room,a.actionId,a.expectedPayload).reason,'alreadyCommitted')
 }}
 assert.equal(h.derived.solved,25);assert.equal(h.derived.commits,25);assert.equal(h.derived.rewards.length,5);assert(!h.navigate('final').ok);
 assert(h.approve().ok);assert(h.navigate('final').ok);assert(!h.sign().ok);for(const c of CHECKS)assert(h.inspect(c).ok);assert(h.sign().ok);assert(h.state.finalActSigned);
});
test('fractions r1: reload, repair, import and cross-bank isolation',async()=>{
 const disk=new Disk(),h=make({disk});h.start();assert.equal(h.submit('bayun','bayun-01','24').status,'correct');
 const x=make({disk,snapshot:h.state});assert.equal(x.state.taskStates['bayun-01'].status,'solved');assert(x.commit('bayun','doc01',actions[0].expectedPayload).ok);
 const full=make();finish(full);const saved=structuredClone(full.state);delete saved.completedActions.edge02;
 const repaired=make({snapshot:saved});assert.deepEqual(repaired.derived.repair,['edge02']);assert.equal(repaired.derived.commits,24);assert.deepEqual(repaired.derived.checks,['music','star','gifts']);assert(!repaired.state.finalActSigned);
 assert(repaired.navigate('auka').ok);assert(repaired.commit('auka','edge02',actions[6].expectedPayload).ok);assert.equal(repaired.derived.commits,25);
 const raw=full.export(),old=full.state.sessionId;assert(full.import(raw).ok);assert.notEqual(full.state.sessionId,old);assert.equal(full.derived.commits,25);
 assert(!full.import({...raw,lessonRevision:2}).ok);assert(!full.import({...raw,bankHash:'0'.repeat(64)}).ok);
 const preview=read('data/lessons/foundation-preview/r1/lesson.json'),p=make({b:preview,h:await bankHash(preview)});assert.equal(preview.lessonId,'foundation-preview');assert(!p.import(raw).ok);assert(!full.import(p.export()).ok);
});
