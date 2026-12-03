// Production host integration test, using a local memory-backed storage and isolated test bank.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {Host} from '../../js/host.js';
import {bankHash} from '../../js/tasks.js';
import {validateConfig,current,resultFor} from './module.js';
const load=p=>readFile(new URL(p,import.meta.url),'utf8').then(JSON.parse);
const [bank,schema,registry]=await Promise.all([load('demo-lesson.json'),load('../../data/lesson.schema.json'),load('../../data/actions.json')]);
const hash=await bankHash(bank),storage={save:()=>true,unsaved:false};
let h=new Host({bank,schema,registry,hash,storage});
const action=id=>registry.actions.find(a=>a.actionId===id);
h.start();
for(const room of ['bayun','auka','solovey']){
 assert.equal(h.navigate(room).ok,true);
 for(const t of bank.locations.find(l=>l.id===room).tasks){assert.equal(h.submit(room,t.id,t.answer).status,'correct');assert.equal(h.commit(room,t.actionId,action(t.actionId).expectedPayload).ok,true);}
}
assert.equal(h.navigate('firebird').ok,true);let projection;
const bind=()=>{projection=h.projection('firebird');return h.bind('firebird',{request:async(t,submit)=>submit(t.answer),feedback:()=>{},render:x=>projection=x});};
let api=bind();validateConfig(h.moduleConfig('firebird'));
for(const t of bank.locations[3].tasks){const a=action(t.actionId);
 assert.equal((await api.requestTask(t.id)).status,'correct');
 assert.equal(projection.taskStates[t.id].status,'solved');
 assert.equal(api.saveSceneState({selectedRayId:'bad'}).ok,false);
 assert.equal(api.saveSceneState({selectedRayId:a.expectedPayload.rayId}).ok,true);
 assert.equal(api.commitAction(t.actionId,{...a.expectedPayload,targetId:'bad'}).ok,false);
 assert.equal(api.commitAction(t.actionId,a.expectedPayload).ok,true);
 assert.equal(api.commitAction(t.actionId,a.expectedPayload).reason,'alreadyCommitted');
}
assert.equal(api.completeLocation(resultFor(projection)).ok,true);assert.equal(h.derived.results.firebird.placedRays.length,5);
const snapshot=structuredClone(h.state);delete snapshot.completedActions.ray02;
h=new Host({bank,schema,registry,hash,storage,snapshot});const cfg=h.moduleConfig('firebird');validateConfig(cfg);
assert.equal(cfg.mode,'repair');assert.deepEqual(cfg.repairActionIds,['ray02']);
assert.equal(current(cfg,h.projection('firebird')).rayId,'ray02');
assert.equal(h.projection('firebird').taskStates['firebird-02'].status,'solved');
api=bind();assert.equal(api.saveSceneState({selectedRayId:'ray02'}).ok,true);
assert.equal(api.commitAction('ray02',action('ray02').expectedPayload).ok,true);
assert.equal(api.completeLocation(resultFor(projection)).ok,true);
for(const id of ['ray01','ray03','ray04','ray05'])assert.deepEqual(h.state.completedActions[id],snapshot.completedActions[id]);
console.log('PASS production Host API: normal, invalid payload, duplicate, repair ray02, unchanged subsequent commits.');
