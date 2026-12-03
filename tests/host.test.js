import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import{Host,ROOMS,CHECKS}from '../js/host.js';import{Storage,TeacherGate,verifyBank,keyFor}from '../js/storage.js';import{bankHash,canonical,validateLesson,checkAnswer}from '../js/tasks.js';
const read=p=>JSON.parse(fs.readFileSync(new URL('../'+p,import.meta.url)));const bank=read('dev/lesson.json'),schema=read('data/lesson.schema.json'),registry=read('data/actions.json');const hash=await bankHash(bank);const actions=registry.actions;const copy=structuredClone;const tasks=b=>b.locations.flatMap(l=>l.tasks);
class Disk{m=new Map();fail=false;get length(){return this.m.size}key(i){return [...this.m.keys()][i]}getItem(k){return this.m.get(k)??null}setItem(k,v){if(this.fail)throw Error('quota');this.m.set(k,v)}removeItem(k){this.m.delete(k)}}
async function make({b=bank,snapshot,disk=new Disk(),pin=false,config={}}={}){const storage=new Storage(disk),teacher=new TeacherGate(disk,'pin');if(pin&&!teacher.configured)await teacher.setup('2468');const h=new Host({bank:b,schema,registry,hash:await bankHash(b),storage,teacher,snapshot,config});return {h,disk,storage,teacher}}
function solve(h,a){const t=h.tasks.find(t=>t.id===a.taskId);return h.submit(a.roomId,a.taskId,t.answer)}
function doAction(h,a){assert.equal(solve(h,a).status,'correct');assert.equal(h.commit(a.roomId,a.actionId,a.expectedPayload).ok,true)}
function complete(h){h.start();for(const r of ROOMS){assert(h.navigate(r).ok);for(const a of actions.filter(a=>a.roomId===r))doAction(h,a)}assert(h.approve().ok);assert(h.navigate('final').ok);for(const c of CHECKS)assert(h.inspect(c).ok);assert(h.sign().ok)}
test('schema, canonical hash, fixed 25, all demonstration keys',async()=>{assert(validateLesson(bank,schema,registry));assert.equal(hash,fs.readFileSync(new URL('../dev/lesson.sha256',import.meta.url),'utf8').trim());assert.equal(canonical({z:2,a:1}),' {"a":1,"z":2}'.trim());assert.deepEqual(tasks(bank).map(t=>t.answer.replace(',','.')),['24','12','55','10','6','2','9','9','0.75','4','1.9','7','3','32','7','5','12','5','3','72','12','90','3','12','30']);for(const t of tasks(bank))assert.equal(checkAnswer(t,t.answer).status,'correct');for(const mut of [b=>b.locations[0].tasks.pop(),b=>b.locations[0].tasks.push(b.locations[0].tasks[0]),b=>b.locations[0].tasks[0].id='fake',b=>b.locations.push(b.locations[0]),b=>b.lessonRevision=0,b=>b.locations[0].tasks[0].answer='1/0',b=>b.extra=true]){const b=copy(bank);mut(b);assert.throws(()=>validateLesson(b,schema,registry))}await assert.rejects(verifyBank(bank,'0'.repeat(64)));});
const opts=[{id:'a',text:'А'},{id:'b',text:'Б'}];const pairs=[{leftId:'a',rightId:'b'},{leftId:'b',rightId:'a'}];const cases=[['integer',{answer:'-2'},'−4/2','-2,1'],['rational',{answer:'-3/2'},'1,5/-1','1/0'],['decimal',{answer:'0.3',tolerance:.1,unit:'м'},'0,4','0,40000000000001'],['unorderedSet',{answer:['-2','1/2']},['0,5','−2'],['1/2','0,5']],['singleChoice',{options:opts,answer:'a'},'a','А'],['multiChoice',{options:opts,answer:['a','b']},['b','a'],['a','a']],['sequence',{items:opts,answer:['b','a']},['b','a'],['a','b']],['matching',{left:opts,right:opts,answer:pairs},pairs.slice().reverse(),[pairs[0],pairs[0]]],['expressionWhitelist',{answer:['x + 2']},' x+2 ','2+x'],['teacherReview',{rubric:opts},'Доказательство','']];cases[1][2]='3/-2';
for(const [type,props,yes,no] of cases)test('тип '+type,()=>{const b=copy(bank),t=b.locations[0].tasks[0];delete t.answer;Object.assign(t,{type},props);assert(validateLesson(b,schema,registry));assert.equal(checkAnswer(t,yes).status,type==='teacherReview'?'pendingTeacher':'correct');assert.equal(checkAnswer(t,no).status,'incorrect')});
test('семантика: эквивалентные дубли, пустой набор, неизвестные ID, неполные пары, rubric',()=>{for(const [type,props] of [['unorderedSet',{answer:['1/2','0.5']}],['singleChoice',{options:opts,answer:'c'}],['sequence',{items:opts,answer:['a','c']}],['matching',{left:opts,right:opts,answer:[pairs[0]]}],['teacherReview',{}],['multiChoice',{options:[opts[0],opts[0]],answer:['a']}],['decimal',{answer:'1/0'}],['decimal',{answer:'1',tolerance:.1}]]){const b=copy(bank),t=b.locations[0].tasks[0];delete t.answer;Object.assign(t,{type},props);assert.throws(()=>validateLesson(b,schema,registry))}assert.equal(checkAnswer({type:'unorderedSet',answer:[]},[]).status,'incorrect');assert.equal(checkAnswer({type:'unorderedSet',answer:[]},{noSolutions:true}).status,'correct')});
test('маршрут 25 + неверный payload для каждого поля + повтор + 5 документов + 4 осмотра',async()=>{const {h}=await make();assert(!h.navigate('auka').ok);assert(!h.navigate('final').ok);h.start();for(const r of ROOMS){assert(h.navigate(r).ok);for(const a of actions.filter(a=>a.roomId===r)){assert.equal(h.submit(r,a.taskId,'').status,'incorrect');assert(!h.commit(r,a.actionId,a.expectedPayload).ok);assert.equal(solve(h,a).status,'correct');for(const field of Object.keys(a.expectedPayload)){const wrong={...a.expectedPayload,[field]:'WRONG'};assert(!h.commit(r,a.actionId,wrong).ok);const missing={...a.expectedPayload};delete missing[field];assert(!h.commit(r,a.actionId,missing).ok)}assert(!h.commit(r,a.actionId,{...a.expectedPayload,extra:true}).ok);assert.equal(h.state.taskStates[a.taskId].status,'solved');assert(h.commit(r,a.actionId,a.expectedPayload).ok);assert.equal(h.commit(r,a.actionId,a.expectedPayload).reason,'alreadyCommitted');}assert(h.complete(r,h.derived.results[r]).ok);assert(!h.complete(r,{}).ok)}assert.equal(h.derived.commits,25);assert.equal(h.derived.rewards.length,5);assert(!h.navigate('final').ok);assert(h.approve().ok);assert(h.navigate('final').ok);assert(!h.sign().ok);for(const c of CHECKS)assert(h.inspect(c).ok);assert(h.sign().ok);assert(h.state.finalActSigned)});
test('reload solved before commit and last commit',async()=>{const {h,disk}=await make();h.start();solve(h,actions[0]);let x=(await make({disk,snapshot:h.state})).h;assert.equal(x.state.taskStates['bayun-01'].status,'solved');assert(x.commit('bayun','doc01',actions[0].expectedPayload).ok);for(const a of actions.slice(1,5))doAction(x,a);x=(await make({disk,snapshot:x.state})).h;assert(x.available('auka'));assert.equal(x.derived.rewards.length,1)});
test('repair edge02 with later commits; only route check removed',async()=>{const {h}=await make();complete(h);const s=copy(h.state);delete s.completedActions.edge02;const x=(await make({snapshot:s})).h;assert.deepEqual(x.derived.repair,['edge02']);assert.equal(x.derived.commits,24);assert.equal(x.state.approvedCase,false);assert.equal(x.state.finalActSigned,false);assert.deepEqual(x.derived.checks,['music','star','gifts']);assert(x.navigate('auka').ok);assert(x.commit('auka','edge02',actions[6].expectedPayload).ok);assert.equal(x.derived.commits,25);assert(x.navigate('koschei').ok);assert(x.approve().ok);assert(x.navigate('final').ok);assert(x.inspect('route').ok);assert(x.sign().ok)});
test('derived routeLights recalculated; Bayun damage preserves all four checks',async()=>{const {h}=await make();complete(h);let s=copy(h.state);s.routeLights=[];let x=(await make({snapshot:s})).h;assert.equal(x.derived.results.auka.routeLights.length,5);assert(x.state.finalActSigned);delete s.completedActions.doc02;x=(await make({snapshot:s})).h;assert.equal(x.derived.checks.length,4);assert(!x.canExit());assert.deepEqual(x.derived.repair,['doc02'])});
test('lost confirmation can restore valid payload without gesture',async()=>{const {h}=await make();complete(h);const s=copy(h.state);delete s.taskStates['auka-02'];const x=(await make({snapshot:s})).h;assert.deepEqual(x.derived.repair,['edge02']);assert(x.navigate('auka').ok);assert.equal(solve(x,actions[6]).status,'correct');assert.equal(x.derived.commits,25)});
test('session isolation, import new UUID, reject wrong hash/revision, replace confirm, write failure',async()=>{const {h,disk,storage}=await make();h.start();solve(h,actions[0]);const old=h.state,raw=h.export();assert(!h.import(raw,{replace:true}).ok);assert.equal(h.state.sessionId,old.sessionId);assert(h.import(raw).ok);assert.notEqual(h.state.sessionId,old.sessionId);assert.equal(storage.list(h.id).length,2);assert.equal(h.state.taskStates['bayun-01'].status,'solved');assert(!h.import({...raw,lessonRevision:2}).ok);assert(!h.import({...raw,bankHash:'bad'}).ok);const diskBefore=disk.getItem(keyFor(h.state));disk.fail=true;assert(h.commit('bayun','doc01',actions[0].expectedPayload).ok);assert(h.unsaved);assert.equal(disk.getItem(keyFor(h.state)),diskBefore);assert.equal(h.export().completedActions.doc01.actionId,'doc01');assert(!h.import(raw).ok);assert.equal(h.derived.commits,1)});
test('teacher: PIN, pending reload, import repeat, recover unchanged, return to revision',async()=>{const b=copy(bank),t=b.locations[0].tasks[0];delete t.answer;Object.assign(t,{type:'teacherReview',rubric:opts});const {h,disk}=await make({b,pin:true});h.start();assert.equal(h.submit('bayun',t.id,'Доказательство').status,'pendingTeacher');let x=(await make({b,disk,snapshot:h.state})).h;assert.equal(x.state.taskStates[t.id].status,'pendingTeacher');assert(!(await x.review(t.id,'0000',true)).ok);assert(!(x.commit('bayun','doc01',actions[0].expectedPayload)).ok);assert((await x.review(t.id,'2468',true,'ok')).ok);assert(x.commit('bayun','doc01',actions[0].expectedPayload).ok);const exp=x.export();assert(!exp.taskStates[t.id].confirmation);assert(x.import(exp).ok);assert.equal(x.derived.commits,0);assert.equal(x.state.taskStates[t.id].status,'pendingTeacher');assert((await x.review(t.id,'2468',true)).ok);assert.equal(x.derived.commits,1);assert(x.import(exp).ok);assert((await x.review(t.id,'2468',false,'доработать')).ok);assert.equal(x.state.taskStates[t.id].status,'ready');assert.equal(x.submit('bayun',t.id,'Новое решение').status,'pendingTeacher');assert((await x.review(t.id,'2468',true)).ok);assert.equal(x.derived.commits,0);assert(x.commit('bayun','doc01',actions[0].expectedPayload).ok)});
test('dev bank cannot import into preview; stale module scope and arbitrary patches denied',async()=>{const {h}=await make();h.start();const api=h.bind('bayun',{request:async()=>({status:'cancelled'}),feedback(){},render(){}});assert(!api.saveSceneState({approvedCase:true}).ok);h.navigate('map');assert.equal(api.commitAction('doc01',actions[0].expectedPayload).reason,'inactive');const p=read('data/lessons/foundation-preview/r1/lesson.json'),x=(await make({b:p})).h;assert(!x.import(h.export()).ok)});
test('only approved scene patches; affected inspection invalidates independently',async()=>{const {h}=await make();h.start();const patches=[{fieldId:'field01'},{pendingFrom:'P0',pendingTo:'P1',pendingSignId:'sign01'},{pendingSettingId:'melody'},{selectedRayId:'ray01',placementErrors:2},{openedChestId:'chest01',pendingGiftId:'gift_apple'}];for(const [i,r] of ROOMS.entries()){h.navigate(r);const aa=actions.filter(a=>a.roomId===r);assert(!h.patch(r,patches[i]).ok);solve(h,aa[0]);assert(h.patch(r,patches[i]).ok);assert(!h.patch(r,{commits:5}).ok);assert.deepEqual(h.projection(r).sceneState,patches[i]);assert(h.commit(r,aa[0].actionId,aa[0].expectedPayload).ok);assert.deepEqual(h.projection(r).sceneState,{});for(const a of aa.slice(1))doAction(h,a)}h.approve();h.navigate('final');for(const c of CHECKS)h.inspect(c);h.sign();for(const [i,id] of ['edge01','channel01','ray01','case01'].entries()){const raw=copy(h.state);raw.completedActions[id].payload={};const x=(await make({snapshot:raw})).h;assert.deepEqual(x.derived.repair,[id]);assert.deepEqual(x.derived.checks,CHECKS.filter((_,j)=>j!==i))}});

// Технические режимы: ни импорт, ни повторное открытие, ни API не выдают зачёт.
test('preview and dev gate reject commits, imported progress and reopening simulated sessions',async()=>{
 const preview=read('data/lessons/foundation-preview/r1/lesson.json'),a=actions[0];
 const {h:p}=await make({b:preview});p.start();
 assert.equal(solve(p,a).status,'cancelled');
 const previewApi=p.bind('bayun',{request(){throw Error('preview must not open a task')},feedback(){},render(){}});assert.equal((await previewApi.requestTask(a.taskId)).status,'cancelled');
 assert.equal(p.commit('bayun',a.actionId,a.expectedPayload).reason,'preview');
 assert(!p.canExit());assert(!p.approve().ok);assert(!p.navigate('auka').ok);
 const {h:d,disk}=await make({config:{allowProgress:false,allowTasks:true}});d.start();
 assert.equal(solve(d,a).status,'correct');assert.equal(d.derived.solved,1);
 const api=d.bind('bayun',{request:async()=>({status:'cancelled'}),feedback(){},render(){}});
 const before=d.state;assert.equal(api.commitAction(a.actionId,a.expectedPayload).reason,'preview');
 assert.deepEqual(d.state,before);assert.equal(d.derived.commits,0);assert(!d.navigate('final').ok);
 const reload=(await make({disk,snapshot:d.state,config:{allowProgress:false,allowTasks:true}})).h;
 assert.equal(reload.derived.solved,1);assert.equal(reload.derived.commits,0);
 const {h:sim}=await make();complete(sim);
 const raw=sim.export(),prev=d.state;assert(!d.import(raw).ok);assert.deepEqual(d.state,prev);
 await assert.rejects(make({snapshot:raw,config:{allowProgress:false,allowTasks:true}}),/Технический режим не принимает зачёт/);
 const {h:fakePreview}=await make({b:preview,config:{allowProgress:true,allowTasks:true}});complete(fakePreview);
 const fake=fakePreview.export();assert(!p.import(fake).ok);
 await assert.rejects(make({b:preview,snapshot:fake}),/Технический режим не принимает зачёт/);
 const empty=(await make({b:preview,snapshot:p.state})).h;assert.equal(empty.derived.commits,0);assert(!empty.canExit());
});

test('random Koschei queue preserves canonical triples, reload, import and single-action repair',async()=>{
 const config={randomKoscheiOrder:true}, {h}=await make({config});
 const order=h.state.koscheiOrder;
 assert.deepEqual([...order].sort(),['case01','case02','case03','case04','case05']);
 assert.notDeepEqual(order,[...order].sort());
 h.start();
 for(const r of ROOMS.slice(0,4)){assert(h.navigate(r).ok);for(const a of actions.filter(a=>a.roomId===r))doAction(h,a)}
 assert(h.navigate('koschei').ok);
 assert.deepEqual(h.moduleConfig('koschei').actionOrder,order);
 const first=actions.find(a=>a.actionId===order[0]),second=actions.find(a=>a.actionId===order[1]);
 assert.equal(solve(h,second).status,'cancelled');
 assert.equal(solve(h,first).status,'correct');
 assert(h.patch('koschei',{openedChestId:first.expectedPayload.chestId,pendingGiftId:first.expectedPayload.giftId}).ok);
 let x=(await make({config,snapshot:h.state})).h;
 assert.deepEqual(x.state.koscheiOrder,order);
 assert.equal(x.projection('koschei').sceneState.pendingGiftId,first.expectedPayload.giftId);
 assert(!x.commit('koschei',first.actionId,{...first.expectedPayload,giftId:second.expectedPayload.giftId}).ok);
 assert(x.commit('koschei',first.actionId,first.expectedPayload).ok);
 assert.deepEqual(x.derived.repair,[]);
 assert(x.import(x.export()).ok);
 assert.deepEqual(x.state.koscheiOrder,order);
 for(const id of order.slice(1))doAction(x,actions.find(a=>a.actionId===id));
 assert.equal(x.derived.commits,25);assert.equal(new Set(x.derived.results.koschei.placedGiftIds).size,5);
 assert(x.complete('koschei',x.derived.results.koschei).ok);assert(x.approve().ok);
 const damaged=copy(x.state);delete damaged.completedActions[order[1]];
 x=(await make({config,snapshot:damaged})).h;
 assert.deepEqual(x.derived.repair,[order[1]]);
 assert(x.commit('koschei',second.actionId,second.expectedPayload).ok);
 assert.equal(x.derived.commits,25);
 const invalid=copy(x.state);invalid.koscheiOrder=Array(5).fill('case01');
 assert(!x.import(invalid).ok);
});
test('legacy treasure sessions keep existing and started stages, shuffle only remaining unopened gifts',async()=>{
 const {h}=await make();h.start();
 for(const r of ROOMS.slice(0,4)){assert(h.navigate(r).ok);for(const a of actions.filter(a=>a.roomId===r))doAction(h,a)}
 assert(h.navigate('koschei').ok);doAction(h,actions[20]);doAction(h,actions[21]);
 assert.equal(solve(h,actions[22]).status,'correct');
 assert(h.patch('koschei',{openedChestId:'chest03',pendingGiftId:'gift_tablecloth'}).ok);
 const x=(await make({config:{randomKoscheiOrder:true},snapshot:h.state})).h;
 assert.deepEqual(x.state.koscheiOrder,['case01','case02','case03','case05','case04']);
 assert.equal(x.derived.commits,22);assert.equal(x.projection('koschei').sceneState.pendingGiftId,'gift_tablecloth');
 assert(x.commit('koschei','case03',actions[22].expectedPayload).ok);
 assert.equal(solve(x,actions[23]).status,'cancelled');doAction(x,actions[24]);doAction(x,actions[23]);
 assert.equal(x.derived.commits,25);
});
