// Production host integration test, using a local memory-backed storage and isolated test bank.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {Host} from '../../js/host.js';
import {bankHash} from '../../js/tasks.js';
import {validateConfig,currentBay,resultFor} from './module.js';
const load=p=>readFile(new URL(p,import.meta.url),'utf8').then(JSON.parse);
const [bank,schema,registry]=await Promise.all([load('demo-lesson.json'),load('../../data/lesson.schema.json'),load('../../data/actions.json')]);
const hash=await bankHash(bank),storage={save:()=>true,unsaved:false};
let h=new Host({bank,schema,registry,hash,storage});
const action=id=>registry.actions.find(a=>a.actionId===id);
h.start();
for(const room of ['bayun','auka']){
 assert.equal(h.navigate(room).ok,true);
 for(const t of bank.locations.find(l=>l.id===room).tasks){assert.equal(h.submit(room,t.id,t.answer).status,'correct');assert.equal(h.commit(room,t.actionId,action(t.actionId).expectedPayload).ok,true);}
}
assert.equal(h.navigate('solovey').ok,true);let projection;
const bind=()=>{projection=h.projection('solovey');return h.bind('solovey',{request:async(t,submit)=>submit(t.answer),feedback:()=>{},render:x=>projection=x});};
let api=bind();validateConfig(h.moduleConfig('solovey'));
for(const t of bank.locations[2].tasks){const a=action(t.actionId);
 assert.equal((await api.requestTask(t.id)).status,'correct');
 assert.equal(projection.taskStates[t.id].status,'solved');
 assert.equal(api.saveSceneState({pendingSettingId:'bad'}).ok,false);
 assert.equal(api.saveSceneState({pendingSettingId:a.expectedPayload.settingId}).ok,true);
 assert.equal(api.commitAction(t.actionId,{...a.expectedPayload,settingId:'bad'}).ok,false);
 assert.equal(api.commitAction(t.actionId,a.expectedPayload).ok,true);
 assert.equal(api.commitAction(t.actionId,a.expectedPayload).reason,'alreadyCommitted');
}
assert.equal(api.completeLocation(resultFor(projection)).ok,true);assert.equal(h.derived.results.solovey.activeChannels.length,5);
const snapshot=structuredClone(h.state);delete snapshot.completedActions.channel02;
h=new Host({bank,schema,registry,hash,storage,snapshot});const cfg=h.moduleConfig('solovey');validateConfig(cfg);
assert.equal(cfg.mode,'repair');assert.deepEqual(cfg.repairActionIds,['channel02']);
assert.equal(currentBay(cfg,h.projection('solovey')).actionId,'channel02');
assert.equal(h.projection('solovey').taskStates['solovey-02'].status,'solved');
api=bind();assert.equal(api.saveSceneState({pendingSettingId:'highNotes'}).ok,true);
assert.equal(api.commitAction('channel02',action('channel02').expectedPayload).ok,true);
assert.equal(api.completeLocation(resultFor(projection)).ok,true);
for(const id of ['channel01','channel03','channel04','channel05'])assert.deepEqual(h.state.completedActions[id],snapshot.completedActions[id]);
console.log('PASS production Host API: normal, invalid payload, duplicate, repair channel02, unchanged subsequent commits.');
