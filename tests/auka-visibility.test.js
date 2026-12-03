import test from 'node:test';
import assert from 'node:assert/strict';
import {edges,visibleNodeIds,routeResult} from '../modules/auka/module.js';
const snapshot=indices=>{
 const s={taskStates:{},completedActions:{}};
 for(const i of indices){
  const e=edges[i],revision=1;
  s.taskStates[e.taskId]={status:'committed',revision};
  s.completedActions[e.actionId]={taskId:e.taskId,actionId:e.actionId,revision,payload:{from:e.from,to:e.to,signId:e.signId,lightId:e.lightId}};
 }
 return s;
};
test('Auka hides used origins progressively and all nodes at completion',()=>{
 for(let n=0;n<=5;n++){
  const s=snapshot(Array.from({length:n},(_,i)=>i));
  assert.deepEqual(visibleNodeIds(s),n===5?[]:Array.from({length:6-n},(_,i)=>'P'+(n+i)));
  assert.equal(routeResult(s).routeSigns.length,n);
  assert.equal(routeResult(s).routeLights.length,n);
  assert.deepEqual(visibleNodeIds(structuredClone(s)),visibleNodeIds(s));
 }
});
test('Auka repair restores required endpoints without discarding other commits',()=>{
 const s=snapshot([0,2,3,4]);
 const visible=visibleNodeIds(s,'repair',['edge02']);
 assert.ok(visible.includes('P1')&&visible.includes('P2'));
 assert.ok(!visible.includes('P0')&&!visible.includes('P3')&&!visible.includes('P4'));
 assert.equal(routeResult(s).routeEdges.length,4);
 assert.deepEqual(visibleNodeIds(snapshot([0,1,2,3,4]),'view'),[]);
});
test('Auka rejects invalid commit as source of hidden markers',()=>{
 const s=snapshot([0]);s.completedActions.edge01.payload.signId='wrong';
 assert.deepEqual(visibleNodeIds(s),['P0','P1','P2','P3','P4','P5']);
});
