// Isolated adapter around the same Host engine; never imported by production.
import {Host} from '../../js/host.js';
import {validateLesson,checkAnswer} from '../../js/tasks.js';
export function createDemoHost({bank,schema,registry,hash,snapshot,ask,persist=()=>{},publish=()=>{},feedback=()=>{}}){
 validateLesson(bank,schema,registry);
 if(bank.projectId!=='happynew-demo'||bank.lessonId!=='koschei-demo')throw Error('Требуется отдельный демо-банк');
 const storage={unsaved:false,save(s){try{persist(structuredClone(s));this.unsaved=false;return true}catch{this.unsaved=true;feedback('Изменения не сохранены. Доступен экспорт снимка в памяти.');return false}}};
 const h=new Host({bank,schema,registry,hash,storage,snapshot,pseudonym:'Демо сокровищницы'});
 if(!snapshot){h.start();for(const room of bank.locations.slice(0,4)){if(!h.navigate(room.id).ok)throw Error('Не удалось подготовить тестовые условия');for(const t of room.tasks){const a=registry.actions.find(a=>a.taskId===t.id);if(h.submit(room.id,t.id,t.answer).status!=='correct'||!h.commit(room.id,t.actionId,a.expectedPayload).ok)throw Error('Ошибка тестовых условий')}}if(!h.navigate('koschei').ok)throw Error('Сокровищница недоступна')}
 if(h.state.activeScene!=='koschei'&&!h.navigate('koschei').ok)throw Error('Снимок не относится к доступной сокровищнице');
 let busy=false;
 const raw=h.bind('koschei',{request:async(t,submit)=>{const r=await ask(t);if(r?.status!=='correct')return {status:r?.status??'cancelled'};return submit(r.raw)},feedback,render:publish});
 const api={...raw,async requestTask(id){if(busy)return {status:'cancelled'};busy=true;try{return await raw.requestTask(id)}finally{busy=false}}};
 return {api,config:()=>h.moduleConfig('koschei'),projection:()=>h.projection('koschei'),result:()=>h.derived.results.koschei,summary:()=>({commits:h.derived.commits,rewards:h.derived.rewards,canApprove:h.derived.canApprove,approved:h.state.approvedCase}),approve:()=>h.approve(),snapshot:()=>structuredClone(h.state),destroy:()=>h.revoke()};
}
