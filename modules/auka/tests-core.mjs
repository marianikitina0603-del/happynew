// Executable regression suite; node modules/auka/tests.mjs from project root.
// No browser needed for state tests. Browser checklist is separate.
export async function runTests({bank,schema,registry,validateLesson,checkAnswer,createDemoHost,empty,edges,validPayload,nextEdge,committedEdges,routeResult,validateConfig,hash}){
 const assert=(v,m='assertion')=>{if(!v)throw Error(m);};
 const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 const copy=structuredClone;
 const reports=[];
 const test=async(name,fn)=>{try{await fn();reports.push({name,ok:true});}catch(e){reports.push({name,ok:false,error:String(e)});}};
 const tasks=bank.locations.find(l=>l.id==='auka').tasks, actions=registry.actions.filter(a=>a.roomId==='auka');
 let answer, published, initial, host;
 const options={bank,schema,registry,hash,ask:async t=>answer??{status:'correct',raw:t.answer},publish:s=>published=s};
 const fresh=(s=empty(),extra={})=>createDemoHost({...options,initial:s,...extra});
 const answerStep=async(h,i)=>h.api.requestTask(tasks[i].id);
 const select=(h,i)=>h.api.saveSceneState({pendingFrom:edges[i].from,pendingTo:edges[i].to,pendingSignId:null});
 const commit=(h,i,p=actions[i].expectedPayload)=>h.api.commitAction(actions[i].actionId,p);
 const finish=async(h,i)=>{assert((await answerStep(h,i)).status==='correct');assert(select(h,i).ok);assert(commit(h,i).ok);};
 const full=async()=>{answer=undefined;const h=fresh();for(let i=0;i<5;i++)await finish(h,i);return h;};
 await test('25 задач и 25 ожидаемых ответов',()=>{assert(validateLesson(bank,schema,registry));const all=bank.locations.flatMap(l=>l.tasks);const expected=['24','12','55','10','6','2','9','9','0,75','4','1,9','7','3','32','7','5','12','5','3','72','12','90','3','12','30'];assert(all.length===25);all.forEach((t,i)=>assert(checkAnswer(t,expected[i]).status==='correct',t.id));});
 await test('Банк 24/26 задач и неверный ID отклоняются',()=>{for(const modify of [b=>b.locations[1].tasks.pop(),b=>b.locations[1].tasks.push(copy(b.locations[1].tasks[0])),b=>b.locations[1].tasks[0].id='auka-99']){const b=copy(bank);modify(b);let rejected=false;try{validateLesson(b,schema,registry);}catch{rejected=true;}assert(rejected);}});
 await test('Реестр и конфигурация точно совпадают',()=>{const h=fresh();validateConfig(h.config());assert(edges.every((e,i)=>validPayload(e,actions[i].expectedPayload)));assert(!validPayload(edges[0],{...actions[0].expectedPayload,extra:true}));});
 await test('До correct нет действия; будущая задача заблокирована',async()=>{const h=fresh();assert(!commit(h,0).ok);assert(!select(h,0).ok);assert((await answerStep(h,1)).status==='cancelled');});
 await test('Неверный ответ, отмена, pendingTeacher не дают solved',async()=>{const h=fresh();for(const r of [{status:'correct',raw:'999'},{status:'cancelled'},{status:'pendingTeacher'}]){answer=r;assert((await answerStep(h,0)).status!=='correct');assert(h.projection().taskStates['auka-01'].status==='ready');assert(!commit(h,0).ok);}answer=undefined;});
 await test('Correct не выполняет действие, решение восстановлено после reload',async()=>{host=fresh();assert((await answerStep(host,0)).status==='correct');assert(host.result().routeEdges.length===0);host=fresh(host.snapshot());assert(host.projection().taskStates['auka-01'].status==='solved');assert(nextEdge(host.projection()).actionId==='edge01');});
 await test('Неверная точка, обратное ребро и неверный знак отвергаются',()=>{for(const p of [{...actions[0].expectedPayload,to:'P3'},{...actions[0].expectedPayload,from:'P1',to:'P0'},{...actions[0].expectedPayload,signId:'sign02'},{...actions[0].expectedPayload,lightId:'light02'},{...actions[0].expectedPayload,from:'P9'}])assert(!commit(host,0,p).ok);assert(host.projection().taskStates['auka-01'].status==='solved');assert(host.result().routeEdges.length===0);});
 await test('Несвязанный участок и неподдерживаемый patch отвергаются',()=>{assert(!commit(host,2).ok);assert(!host.api.saveSceneState({pendingFrom:'P9'}).ok);assert(!host.api.saveSceneState({routeEdges:['edge01']}).ok);});
 await test('Pending selection восстанавливается после reload',()=>{assert(select(host,0).ok);host=fresh(host.snapshot());assert(host.projection().sceneState.pendingFrom==='P0');assert(host.projection().sceneState.pendingTo==='P1');});
 await test('Первый commit и дубликат, reload без награды',()=>{assert(commit(host,0).ok);const before=host.snapshot();assert(commit(host,0).reason==='alreadyCommitted');assert(same(before,host.snapshot()));host=fresh(before);assert(routeResult(host.projection()).routeEdges.length===1);assert(!host.api.completeLocation(host.result()).ok);});
 await test('Пять commits дают ровно пять знаков и фонарей',async()=>{for(let i=1;i<5;i++)await finish(host,i);const r=host.result();assert(same(r,routeResult(host.projection())));for(const v of Object.values(r))assert(v.length===5&&new Set(v).size===5);assert(host.api.completeLocation(r).ok);assert(host.api.completeLocation(r).ok);assert(!host.api.completeLocation({...r,routeLights:[]}).ok);assert(host.config().mode==='view');assert(!nextEdge(host.projection(),'view'));initial=host.snapshot();});
 await test('Пересчёт производных при reload без повторных жестов',()=>{const h=fresh(initial);assert(h.result().routeLights.length===5);assert(h.result().routeSigns.length===5);assert(h.result().routeEdges.length===5);assert(h.config().mode==='view');});
 await test('Repair только edge02 с сохранением edge03–05',()=>{const s=copy(initial);delete s.completedActions.edge02;const h=fresh(s);assert(h.config().mode==='repair');assert(same(h.config().repairActionIds,['edge02']));assert(nextEdge(h.projection(),'repair',h.config().repairActionIds).actionId==='edge02');assert(h.projection().taskStates['auka-02'].status==='solved');assert(h.result().routeEdges.length===4);assert(!commit(h,3).ok);assert(select(h,1).ok);assert(commit(h,1).ok);for(const id of ['edge01','edge03','edge04','edge05'])assert(same(h.snapshot().completedActions[id],initial.completedActions[id]));assert(h.result().routeEdges.length===5);});
 await test('Потерянный учебный ответ не засчитывается по флагу',async()=>{const s=copy(initial);delete s.taskStates['auka-02'];const h=fresh(s);assert(h.result().routeEdges.length===4);assert(!commit(h,1).ok);await finish(h,1);assert(h.result().routeEdges.length===5);});
 await test('Неверная ревизия commit не засчитывается',()=>{const s=copy(initial);s.completedActions.edge02.revision++;const h=fresh(s);assert(same(h.config().repairActionIds,['edge02']));assert(committedEdges(h.projection()).length===4);});
 await test('Отказ записи сохраняет память и сообщает об ошибке',async()=>{let warned=false;const h=fresh(empty(),{persist:()=>{throw Error('disk');},feedback:m=>warned=m.includes('не сохранены')});await finish(h,0);assert(warned);assert(h.snapshot().completedActions.edge01);});
 await test('Независимые demo-сессии и отзыв API',async()=>{const a=fresh(),b=fresh();await finish(a,0);assert(b.result().routeEdges.length===0);a.destroy();assert(!a.api.commitAction('edge01',actions[0].expectedPayload).ok);assert((await answerStep(a,1)).status==='cancelled');});
 return reports;
}
