// Isolated demo host. Never imported by production.
import {validateSchema,validateLesson,checkAnswer,eq} from '../../js/tasks.js';
const copy=structuredClone;
export const empty=()=>({taskStates:{},completedActions:{},sceneState:{},everCommitted:[]});
const bad=reason=>({ok:false,reason}),ok=()=>({ok:true});
const isObj=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
export function createDemoHost({bank,schema,registry,hash,initial=empty(),ask,persist=()=>{},publish=()=>{},feedback=()=>{}}){
 validateLesson(bank,schema,registry);
 if(bank.lessonId!=='auka-demo'||typeof hash!=='string'||!/^[a-f0-9]{64}$/.test(hash))throw Error('Неверный демонстрационный банк');
 const tasks=bank.locations.find(l=>l.id==='auka').tasks,actions=registry.actions.filter(a=>a.roomId==='auka');
 const task=id=>tasks.find(t=>t.id===id);
 let s=empty(),running=false,dead=false;
 const checked=(a,t)=>Number.isInteger(t?.revision)&&t.revision>0&&checkAnswer(task(a.taskId),t.raw).status==='correct'&&eq(checkAnswer(task(a.taskId),t.raw).normalizedAnswer,t.normalizedAnswer);
 function valid(a,state=s){const c=state.completedActions[a.actionId],t=state.taskStates[a.taskId];if(!checked(a,t)||!isObj(c)||c.taskId!==a.taskId||c.actionId!==a.actionId||c.revision!==t.revision||c.lessonRevision!==bank.lessonRevision||c.bankHash!==hash)return false;try{return validateSchema(c.payload,a.payloadSchema)&&eq(c.payload,a.expectedPayload);}catch{return false;}}
 if(!isObj(initial)||!isObj(initial.taskStates)||!isObj(initial.completedActions)||!isObj(initial.sceneState)||!Array.isArray(initial.everCommitted))throw Error('Неверный демонстрационный снимок');
 if(Object.keys(initial.taskStates).some(id=>!task(id))||[...Object.keys(initial.completedActions),...initial.everCommitted].some(id=>!actions.some(a=>a.actionId===id)))throw Error('Неизвестный ID демонстрационного снимка');
 s.everCommitted=[...new Set(initial.everCommitted)];
 for(const a of actions){const t=initial.taskStates[a.taskId],c=initial.completedActions[a.actionId];if(checked(a,t)){s.taskStates[a.taskId]={status:'solved',revision:t.revision,raw:copy(t.raw),normalizedAnswer:copy(t.normalizedAnswer)};if(valid(a,initial)){s.taskStates[a.taskId].status='committed';s.completedActions[a.actionId]=copy(c);}}if(c&&!s.everCommitted.includes(a.actionId))s.everCommitted.push(a.actionId);}
 const repair=()=>{const last=Math.max(-1,...actions.map((a,i)=>s.everCommitted.includes(a.actionId)||valid(a)?i:-1));return actions.filter((a,i)=>i<=last&&!valid(a)).map(a=>a.actionId);};
 const active=()=>{const ids=repair();return ids.length?actions.find(a=>a.actionId===ids[0]):actions.find(a=>!valid(a));};
 const config=()=>({id:'auka',tasks:copy(tasks),actions:copy(actions),rewardId:'route',mode:actions.every(a=>valid(a))?'view':repair().length?'repair':'normal',repairActionIds:repair()});
 const projection=()=>({taskStates:Object.fromEntries(tasks.map(t=>[t.id,{status:s.taskStates[t.id]?.status??(active()?.taskId===t.id?'ready':'locked'),revision:s.taskStates[t.id]?.revision??0,normalizedAnswer:s.taskStates[t.id]?.normalizedAnswer??null}])),completedActions:copy(s.completedActions),sceneState:copy(s.sceneState)});
 const result=()=>{const done=actions.filter(a=>valid(a));return {routeEdges:done.map(a=>a.actionId),routeSigns:done.map(a=>s.completedActions[a.actionId].payload.signId),routeLights:done.map(a=>s.completedActions[a.actionId].payload.lightId)};};
 const patchValid=(p,a)=>isObj(p)&&Object.keys(p).length>0&&Object.entries(p).every(([k,v])=>['pendingFrom','pendingTo','pendingSignId'].includes(k)&&(v===null||(typeof v==='string'&&(k==='pendingSignId'?/^sign0[1-5]$/.test(v):/^P[0-5]$/.test(v)))));
 if(active()&&s.taskStates[active().taskId]?.status==='solved'&&patchValid(initial.sceneState,active()))s.sceneState=copy(initial.sceneState);
 function update(next){s=next;try{persist(copy(s));}catch{feedback('Изменения не сохранены. Экспорт снимка в памяти доступен.');}publish(projection());}
 const api={feedback,async requestTask(id){const a=active();if(dead||running||!a||a.taskId!==id)return {status:'cancelled'};const prev=s.taskStates[id];if(prev?.status==='solved')return {status:'correct',normalizedAnswer:copy(prev.normalizedAnswer)};running=true;try{const r=await ask(task(id));if(dead||active()?.taskId!==id)return {status:'cancelled'};if(r?.status!=='correct')return {status:r?.status??'cancelled'};const verified=checkAnswer(task(id),r.raw);if(verified.status!=='correct')return verified;const next=copy(s);next.taskStates[id]={status:'solved',revision:(prev?.revision??0)+1,raw:copy(r.raw),normalizedAnswer:copy(verified.normalizedAnswer)};update(next);return verified;}finally{running=false;}},
 saveSceneState(p){const a=active();if(dead||!a||s.taskStates[a.taskId]?.status!=='solved'||!patchValid(p,a))return bad('patch');const next=copy(s);next.sceneState={...next.sceneState,...copy(p)};update(next);return ok();},
 commitAction(id,p){const a=actions.find(a=>a.actionId===id);if(dead||!a)return bad('unknown');try{if(!validateSchema(p,a.payloadSchema)||!eq(p,a.expectedPayload))return bad('payload');}catch{return bad('payload');}if(valid(a))return bad('alreadyCommitted');const t=s.taskStates[a.taskId];if(active()!==a||t?.status!=='solved'||!checked(a,t))return bad('unsolvedOrLocked');if(s.sceneState.pendingFrom!==p.from||s.sceneState.pendingTo!==p.to)return bad('selection');const next=copy(s);next.taskStates[a.taskId].status='committed';next.completedActions[id]={taskId:a.taskId,actionId:id,revision:t.revision,lessonRevision:bank.lessonRevision,bankHash:hash,payload:copy(p)};if(!next.everCommitted.includes(id))next.everCommitted.push(id);next.sceneState={};update(next);return ok();},
 completeLocation(p){return !dead&&result().routeEdges.length===5&&eq(p,result())?ok():bad('incompleteOrMismatch');}};
 return {api,config,projection,result,snapshot:()=>copy(s),destroy(){dead=true;}};
}
