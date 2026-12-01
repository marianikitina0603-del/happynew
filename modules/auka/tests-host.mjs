// Production host integration; no demo state or storage is connected to the game.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {Host} from '../../js/host.js';
import {bankHash} from '../../js/tasks.js';
import {validateConfig,nextEdge,routeResult} from './module.js';
const load=p=>readFile(new URL(p,import.meta.url),'utf8').then(JSON.parse);
const [bank,schema,registry]=await Promise.all([load('demo-lesson.json'),load('../../data/lesson.schema.json'),load('../../data/actions.json')]);
const hash=await bankHash(bank),storage={save:()=>true,unsaved:false};
let h=new Host({bank,schema,registry,hash,storage});
const action=id=>registry.actions.find(a=>a.actionId===id);
h.start();
for(const t of bank.locations[0].tasks){assert.equal(h.submit('bayun',t.id,t.answer).status,'correct');assert(h.commit('bayun',t.actionId,action(t.actionId).expectedPayload).ok);}
assert(h.navigate('auka').ok);
let projection;
const bind=()=>{projection=h.projection('auka');return h.bind('auka',{request:async(t,submit)=>submit(t.answer),feedback:()=>{},render:x=>projection=x});};
let api=bind();validateConfig(h.moduleConfig('auka'));
for(const t of bank.locations[1].tasks){const a=action(t.actionId);assert.equal((await api.requestTask(t.id)).status,'correct');assert.equal(projection.taskStates[t.id].status,'solved');assert(api.saveSceneState({pendingFrom:a.expectedPayload.from,pendingTo:a.expectedPayload.to,pendingSignId:null}).ok);assert(!api.commitAction(t.actionId,{...a.expectedPayload,signId:'bad'}).ok);assert(api.commitAction(t.actionId,a.expectedPayload).ok);}
assert(api.completeLocation(routeResult(projection)).ok);
assert.equal(h.derived.results.auka.routeLights.length,5);
const snapshot=structuredClone(h.state);delete snapshot.completedActions.edge02;
h=new Host({bank,schema,registry,hash,storage,snapshot});const cfg=h.moduleConfig('auka');validateConfig(cfg);assert.equal(cfg.mode,'repair');assert.deepEqual(cfg.repairActionIds,['edge02']);assert.equal(nextEdge(h.projection('auka'),cfg.mode,cfg.repairActionIds).actionId,'edge02');assert.equal(h.projection('auka').taskStates['auka-02'].status,'solved');api=bind();assert(api.saveSceneState({pendingFrom:'P1',pendingTo:'P2',pendingSignId:null}).ok);assert(api.commitAction('edge02',action('edge02').expectedPayload).ok);assert(api.completeLocation(routeResult(projection)).ok);
for(const id of ['edge01','edge03','edge04','edge05'])assert.deepEqual(h.state.completedActions[id],snapshot.completedActions[id]);
console.log('PASS production Host API: normal, payload, five commits, repair edge02.');
