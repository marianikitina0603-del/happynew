// Demo adapter. Production never imports this file.
import {mount} from './module.js';
import {validateLesson,checkAnswer,bankHash} from '../../js/tasks.js';
import {createDemoHost,empty} from './demo-host.js';
const $=id=>document.getElementById(id);
let scene,host,bank,schema,registry,hash,prefix,key,sessionId,resolver,task,focus,tries,hints;
const dialog=$('task-dialog');
async function load(path){const r=await fetch(new URL(path,import.meta.url));if(!r.ok)throw Error('Не загружен '+path);return r.json();}
function close(r){const done=resolver;resolver=null;if(dialog.open)dialog.close();focus?.focus();done?.(r);}
function ask(t){task=t;focus=document.activeElement;tries=0;hints=0;$('statement').textContent=t.statement;$('answer').value='';$('task-feedback').textContent='';dialog.showModal();$('answer').focus();return new Promise(r=>resolver=r);}
$('task-form').addEventListener('submit',e=>{e.preventDefault();if(!resolver)return;const raw=$('answer').value,r=checkAnswer(task,raw);if(r.status==='correct')close({status:'correct',raw});else{$('task-feedback').textContent=++tries===1?'Ответ требует уточнения.':tries===2?task.hint1:task.hint2;$('answer').focus();}});
$('hint').onclick=()=>{if(resolver)$('task-feedback').textContent=++hints===1?task.hint1:task.hint2;};
$('solution').onclick=()=>{if(resolver)$('task-feedback').textContent=task.solution+' • Повторите ответ.';};
$('close').onclick=()=>close({status:'cancelled'});dialog.addEventListener('cancel',e=>{e.preventDefault();close({status:'cancelled'});});
function envelope(state){return {projectId:bank.projectId,lessonId:bank.lessonId,schemaVersion:bank.schemaVersion,lessonRevision:bank.lessonRevision,bankHash:hash,sessionId,state};}
function persist(s){try{localStorage.setItem(key,JSON.stringify(envelope(s)));$('demo-storage').textContent='Демо-сохранение активно';}catch{$('demo-storage').textContent='Изменения не сохранены. Экспорт снимка в памяти доступен.';throw Error('storage');}}
function info(){if(!host)return;const r=host.result(),done=r.placedRays.length===5;$('demo-result').textContent=done?'ДЕМО HOST: Сертификат новогодней звезды. '+JSON.stringify(r):'ДЕМО HOST: '+r.placedRays.length+' / 5 установленных лучей';$('repair').disabled=!done;}
function mountState(initial){if(resolver)close({status:'cancelled'});scene?.destroy();host?.destroy();scene=null;host=createDemoHost({bank,schema,registry,hash,initial,ask,persist,publish:s=>{scene?.render(s);info();},feedback:m=>{if(m.includes('не сохранены'))$('demo-storage').textContent=m;}});scene=mount($('root'),{...host.config(),showDiagnostics:true},host.projection(),host.api);info();}
function start(fresh=false){let initial=empty();try{sessionId=fresh?null:localStorage.getItem(prefix+':current');sessionId??=crypto.randomUUID();key=prefix+':'+sessionId;const raw=localStorage.getItem(key);if(raw){const e=JSON.parse(raw);if(e.projectId!==bank.projectId||e.lessonId!==bank.lessonId||e.schemaVersion!==1||e.lessonRevision!==bank.lessonRevision||e.bankHash!==hash||e.sessionId!==sessionId)throw Error('Несовместимый снимок');initial=e.state;}localStorage.setItem(prefix+':current',sessionId);}catch{sessionId=crypto.randomUUID();key=prefix+':'+sessionId;initial=empty();$('demo-storage').textContent='Снимок несовместим или хранилище недоступно. Новая демо-сессия.';}
 try{mountState(initial);}catch{sessionId=crypto.randomUUID();key=prefix+':'+sessionId;try{localStorage.setItem(prefix+':current',sessionId);}catch{}mountState(empty());$('demo-storage').textContent='Повреждённый снимок не использован; создана новая демо-сессия.';}
 try{persist(host.snapshot());}catch{}$('reset').disabled=false;$('export').disabled=false;
}
$('reset').onclick=()=>{if(confirm('Начать новую демо-сессию? Прежняя останется в хранилище.'))start(true);};
$('export').onclick=()=>{if(!host)return;const url=URL.createObjectURL(new Blob([JSON.stringify(envelope(host.snapshot()),null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='firebird-demo-snapshot.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};
$('repair').onclick=()=>{if(!host||host.result().placedRays.length!==5)return;if(!confirm('Демо-тест: удалить только commit ray02, оставить остальные и верный ответ?'))return;const s=host.snapshot();delete s.completedActions.ray02;mountState(s);try{persist(host.snapshot());}catch{}};
try{[bank,schema,registry]=await Promise.all([load('demo-lesson.json'),load('../../data/lesson.schema.json'),load('../../data/actions.json')]);validateLesson(bank,schema,registry);hash=await bankHash(bank);prefix=['demo-only',bank.projectId,bank.lessonId,bank.schemaVersion,bank.lessonRevision,hash].join(':');start();}catch(e){$('root').textContent='Демо не запущено: '+e.message;$('demo-storage').textContent='Ошибка проверки банка или загрузки.';}
