import {Host,ROOMS} from './host.js';
import {verifyRelease} from './release.js';
import {renderFinal} from './final-inspection.js';
import {Storage,TeacherGate,verifyBank} from './storage.js';
import {validateLesson} from './tasks.js';
import {renderMath,hasFraction} from './math-display.js';
import {SceneAudio,withPresentationAudio} from './soundscape.js';
import {parseDialogue,portraitFor} from './dialogue.js';
import {inventoryEntries} from './inventory.js';
// Presentation release, independent of the lesson revision and saved progress.
// Version the dynamic room entry and stylesheet together to avoid stale cached UI.
const uiRevision=new URL(import.meta.url).searchParams.get('v')||'20261203-10';
function roomAsset(room,file){
 const url=new URL('../modules/'+room+'/'+file,import.meta.url);
 url.searchParams.set('v',uiRevision);
 return url.href;
}
const $=s=>document.querySelector(s),app=$('#app'),modal=$('#modal'),body=$('#modal-body'),toolbar=$('#toolbar'),status=$('#status');
const el=(tag,text,cls)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e};
const button=(text,fn,disabled=false)=>{const b=el('button',text);b.type='button';b.disabled=disabled;b.addEventListener('click',fn);return b};
const get=async(path,json=true)=>{const r=await fetch(path,{cache:'no-store'});if(!r.ok)throw Error(path+' — HTTP '+r.status);return json?r.json():r.text()};
let manifests,activeFinal=null;const audio=new SceneAudio({storage:(()=>{try{return localStorage}catch{return null}})()});let audioSession=null;let host,story,bank,registry,schema,hash,store,teacher,focus,activeMount=null,loadedScene=null,epoch=0,taskOpen=false;const missing=new Set();
// Detailed operational messages are not part of the student-facing scene.
const message=m=>console.info('[happynew]',String(m));
function adminMessage(text){
 let feedback=body.querySelector('.admin-feedback');
 if(!feedback){feedback=el('p',undefined,'admin-feedback');feedback.setAttribute('role','status');body.append(feedback)}
 feedback.textContent=text;
}
function image(path,alt,cls='prop'){const img=el('img',undefined,cls);img.alt=alt;img.addEventListener('error',()=>{missing.add(path);console.warn('Ресурс отсутствует:',path);const fallback=el('span',alt,cls+' missing');img.replaceWith(fallback)});img.src='./'+path;return img}
function show(title,...children){if(modal.open)throw Error('Модальное окно уже открыто');focus=document.activeElement;$('#modal-title').textContent=title;body.replaceChildren(...children);audio.stopScore();modal.showModal()}
$('#modal-close').onclick=()=>modal.close();modal.addEventListener('close',()=>{audio.setDucking(false);if(focus?.isConnected)focus.focus();else app.focus()});

const seenDialogue=new Set();
function dialogueKey(phase){return 'happynew:dialogue:'+hash+':'+host.state.sessionId+':'+phase}
function wasShown(phase){const key=dialogueKey(phase);if(seenDialogue.has(key))return true;try{return sessionStorage.getItem(key)==='1'}catch{return false}}
function showDialogue(title,blocks,phase){
 if(modal.open)return false;
 const turns=parseDialogue(blocks);if(!turns.length)return false;
 const key=dialogueKey(phase),close=$('#modal-close');
 const line=el('div',undefined,'story-line');line.setAttribute('aria-live','polite');line.setAttribute('aria-atomic','true');
 const controls=el('div',undefined,'story-controls'),counter=el('span',undefined,'story-counter');
 let index=0;
 const prev=button('Назад',()=>{if(index>0){index--;draw()}});
 const next=button('Далее',()=>{if(index===turns.length-1)modal.close();else{index++;draw()}});
 function draw(){
  const turn=turns[index],portrait=portraitFor(turn.speaker);
  const copy=el('div');
  copy.append(el('h3',turn.speaker||'Событие','story-speaker'),el('p',turn.text,'story-text'));
  line.className='story-line'+(portrait?'':' story-narration');
  line.replaceChildren();
  if(portrait)line.append(image(portrait,turn.speaker,'story-portrait'));
  line.append(copy);
  prev.disabled=index===0;next.textContent=index===turns.length-1?'Продолжить':'Далее';
  counter.textContent=(index+1)+' / '+turns.length;
 }
 controls.append(prev,counter,next);draw();
 modal.classList.add('story-dialog');close.textContent='Пропустить';
 modal.addEventListener('close',()=>{
  modal.classList.remove('story-dialog');close.textContent='Закрыть';
  seenDialogue.add(key);try{sessionStorage.setItem(key,'1')}catch{}
 },{once:true});
 show(title,line,controls);next.focus();return true;
}
const inspectionIntro=['Баюн: — Погоди. Нужен акт выхода на выездную проверку. (Смотрит на бумагу.) Ладно. Не будем доводить до абсурда. Поздно, конечно.'];
function autoDialogue(scene,token){
 const session=host.state.sessionId;
 setTimeout(()=>{
  if(epoch!==token||host.state.sessionId!==session||host.state.activeScene!==scene||modal.open)return;
  let phase,title,blocks;
  if(scene==='intro'){phase='intro';title='Письмо Яги';blocks=story.intro}
  else if(ROOMS.includes(scene)){
   const cfg=story.rooms.find(x=>x.id===scene),mode=host.mode(scene);
   if(mode==='repair')return;
   const after=mode==='view';
   if(!after&&host.derived.byRoom[scene].length>0)return;
   phase=scene+(after?':after':':before');title=cfg.title;blocks=after?cfg.after:cfg.before;
  }else if(scene==='final'){
   const signed=host.state.finalActSigned;
   phase=signed?'final:after':'final:before';title=signed?'Итоговый акт':'Новогодняя инспекция';blocks=signed?story.final:inspectionIntro;
  }
  if(phase&&!wasShown(phase))showDialogue(title,blocks,phase);
 },0);
}

function textList(lines){const div=el('div');for(const line of lines.flatMap(x=>x.split('\n')))div.append(el('p',line));return div}
function list(lines){const ul=el('ul');for(const line of lines)ul.append(el('li',line));return ul}
function sessionStatus(){const d=host.derived;
 const room=host.state.activeScene,caption=app.querySelector('.room-host[data-room="'+room+'"] .room-caption-progress'),cfg=story.rooms.find(r=>r.id===room);
 if(caption&&cfg)caption.textContent=cfg.hero+' · '+d.byRoom[room].length+'/5';
 status.textContent=`${host.state.pseudonym} · ${d.solved}/25 задач · ${d.commits}/25 действий · ${host.unsaved?'Изменения не сохранены':'Сохранено'}`}
function showLaw(){const r=host.state.activeScene, relevant={bayun:[1,11,12],auka:[3,4],solovey:[5],firebird:[6,7],koschei:[8,9],final:[10]}[r]??[];const ol=el('ol');story.law.forEach((v,i)=>ol.append(el('li',v,relevant.includes(i+1)?'relevant':'')));show('Лесной устав',ol,el('p','Служебная памятка: регистрация — открытие дела, проверка — проверка сведений, согласование — программа, учёт — список, разрешение — полномочия.'));ol.querySelector('.relevant')?.scrollIntoView({block:'nearest'})}
function smForm(){const f=el('article',undefined,'paper');f.append(el('h3','СМ-01 · Заявление Баюна о сметане'));for(const r of story.rooms)f.append(el('p',host.derived.complete.includes(r.id)?'✓ '+r.mark:'— '+r.mark+' (отметки нет)'));if(host.state.finalActSigned)f.append(el('strong','Дело закрыто'));return f}
function folder(){return list(story.rooms.map(r=>(host.derived.complete.includes(r.id)?'✓ ':'○ ')+r.reward))}
function showFolder(){show('Дело №001',folder(),el('p',host.state.approvedCase?'Утверждено':'Ожидает утверждения'),smForm())}
function showJournal(){show('Журнал',list(story.rooms.map(r=>`${r.title}: ${host.derived.byRoom[r.id].length}/5`)),el('p',`Попытки: ${Object.values(host.state.taskStates).reduce((a,t)=>a+t.attempts,0)} · Помощь: ${Object.values(host.state.taskStates).reduce((a,t)=>a+t.hints,0)}`),el('p',`Осмотры: ${host.derived.checks.length}/4`))}
function showInventory(){
 const grid=el('ul',undefined,'inventory-grid');
 for(const item of inventoryEntries(story,host.derived)){
  const card=el('li',undefined,'inventory-card');card.dataset.inventoryId=item.id;
  const art=el('div',undefined,'inventory-art');art.setAttribute('aria-hidden','true');
  art.append(image(item.asset,item.title,'inventory-picture'));
  if(item.badge)art.append(image(item.badge,'','inventory-badge'));
  card.append(art,el('span',item.title,'inventory-name'));grid.append(card);
 }
 show('Инвентарь',grid);
}
function download(){const url=URL.createObjectURL(new Blob([JSON.stringify(host.export(),null,2)],{type:'application/json'}));const a=el('a');a.href=url;a.download='happynew-session-'+host.state.sessionId+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),500)}
function createHost(snapshot,pseudonym){return new Host({bank,schema,registry,hash,storage:store,teacher,config:{allowProgress:true,allowTasks:true,randomKoscheiOrder:true,musicPresetId:story.musicPresetId,starMasterAsset:story.starMasterAsset},snapshot,pseudonym});}
function audioSettings(){const div=el('fieldset');div.append(el('legend','Звук'));const mute=el('input');mute.type='checkbox';mute.checked=audio.muted;const ml=el('label','Выключить все звуки');ml.prepend(mute);mute.onchange=()=>{audio.setMute(mute.checked);refresh()};div.append(ml);const controls={};for(const [key,name] of [['music','Музыка'],['effects','Эффекты'],['ambient','Окружение']]){const l=el('label',name+' · ');const i=el('input');i.type='range';i.min='0';i.max='100';i.step='5';i.value=String(audio.levels[key]);i.setAttribute('aria-label',name);const output=el('span',i.value+'%');i.oninput=()=>{audio.setLevels({[key]:Number(i.value)});output.textContent=i.value+'%'};l.append(i,output);div.append(l);controls[key]={i,output}}div.append(button('Тихий режим для урока',()=>{audio.setLevels({music:0,effects:30,ambient:0});for(const [k,{i,output}] of Object.entries(controls)){i.value=String(audio.levels[k]);output.textContent=i.value+'%'}}));return div}
function settings(){const wrap=el('div');const name=el('input');name.placeholder='Псевдоним';const label=el('label','Новая сессия');label.append(name);const select=el('select');select.setAttribute('aria-label','Выбор сохранённой сессии');for(const s of store.list(host.id)){const o=el('option',s.pseudonym+' · '+s.sessionId.slice(0,8));o.value=s.sessionId;o.selected=s.sessionId===host.state.sessionId;select.append(o)}const file=el('input');file.type='file';file.accept='.json,application/json';file.setAttribute('aria-label','Импорт снимка JSON');const replace=el('input');replace.type='checkbox';const replaceLabel=el('label','Заменить текущую сессию');replaceLabel.prepend(replace);const imp=button('Импортировать',async()=>{if(!file.files[0])return adminMessage('Выберите файл');const confirmed=!replace.checked||confirm('Заменить текущую сессию?');if(!confirmed)return;try{const raw=JSON.parse(await file.files[0].text());const r=host.import(raw,{replace:replace.checked,confirmed});if(!r.ok)throw Error(r.reason);audio.suspend();modal.close();refresh(true)}catch(e){console.warn('[happynew] Импорт отклонён',e);adminMessage('Не удалось открыть сохранение. Проверьте файл и попробуйте снова.')}});wrap.append(label,button('Создать',()=>{if(!name.value.trim())return adminMessage('Введите псевдоним');host=createHost(null,name.value);modal.close();refresh(true)}),el('hr'),select,button('Открыть сессию',()=>{if(host.unsaved&&!confirm('Переключиться без сохранения? Экспортируйте снимок при необходимости.'))return;const s=store.list(host.id).find(x=>x.sessionId===select.value);if(s){host=createHost(s);modal.close();refresh(true)}}),el('hr'),button('Экспорт снимка в памяти',download),file,replaceLabel,imp,el('hr'),button('Сбросить текущую сессию',()=>{if(host.reset(confirm('Сбросить текущую сессию?')).ok){audio.suspend();modal.close();refresh(true)}else sessionStatus()}),audioSettings());show('Настройки и сессии',wrap)}
function teacherPanel(){const div=el('div');const pin=el('input');pin.type='password';pin.autocomplete='off';pin.inputMode='numeric';const lab=el('label',teacher.configured?'PIN преподавателя':'Установите локальный PIN (4–12 цифр)');lab.append(pin);div.append(lab,el('p','Локальный PIN разделяет режимы работы, но не обеспечивает защищённую авторизацию. Ответы доступны клиенту.'));const pending=host.tasks.filter(t=>host.state.taskStates[t.id].status==='pendingTeacher');const unlock=button(teacher.configured?'Открыть панель':'Установить PIN',async()=>{if(!teacher.configured){if(!await teacher.setup(pin.value))return adminMessage('Введите PIN из 4–12 цифр.');pin.value='';lab.firstChild.textContent='PIN преподавателя';unlock.textContent='Открыть панель';adminMessage('PIN установлен. Введите его для входа.');return}if(!await teacher.verify(pin.value))return adminMessage('Неверный PIN');const entered=pin.value;pin.value='';body.querySelector('.admin-feedback')?.remove();div.replaceChildren(el('p',host.state.pseudonym));for(const t of pending){const ts=host.state.taskStates[t.id],card=el('article',undefined,'paper');const comment=el('textarea');comment.setAttribute('aria-label','Комментарий преподавателя');comment.value=ts.comment??'';card.append(el('h3',t.id),el('p',t.statement),el('p',ts.submission),list(t.rubric.map(x=>x.text)),comment);for(const [label,accept] of [['Подтвердить',true],['На доработку',false]])card.append(button(label,async()=>{const r=await host.review(t.id,entered,accept,comment.value);if(!r.ok){adminMessage('Не удалось подтвердить решение. Попробуйте снова.');return}modal.close();refresh(true)}));div.append(card)}if(!pending.length)div.append(el('p','Нет решений на проверке'))});div.append(unlock);show('Панель преподавателя',div)}
function answerControl(t){const wrapper=el('div');let read;const field=(label,control)=>{const l=renderMath(el('label'),label);l.append(control);wrapper.append(l);return control};if(['singleChoice','multiChoice'].includes(t.type)){const inputs=t.options.map(o=>{const i=el('input');i.type=t.type==='singleChoice'?'radio':'checkbox';i.name='choice';i.value=o.id;field(o.text,i);return i});read=()=>t.type==='singleChoice'?inputs.find(x=>x.checked)?.value??'':inputs.filter(x=>x.checked).map(x=>x.value)}else if(t.type==='sequence'||t.type==='matching'){const src=t.type==='sequence'?t.items:t.left;const choices=t.type==='sequence'?t.items:t.right;const rich=choices.some(o=>hasFraction(o.text));const labels=new Map(choices.map((o,i)=>[o.id,`Вариант ${i+1}`]));if(rich){const key=el('div',undefined,'math-choice-key');key.append(el('p','Варианты для выбора:'));for(const o of choices){const row=el('p',undefined,'math-choice-row');row.append(el('span',labels.get(o.id)+': '),renderMath(el('span'),o.text));key.append(row)}wrapper.append(key)}const selects=src.map((x,i)=>{const sel=el('select');const opt=el('option','— выберите —');opt.value='';sel.append(opt);for(const o of choices){const op=el('option',rich?labels.get(o.id):o.text);op.value=o.id;sel.append(op)}field(t.type==='sequence'?`Позиция ${i+1}`:x.text,sel);if(rich){const preview=el('p',undefined,'math-choice-preview');preview.setAttribute('aria-live','polite');sel.addEventListener('change',()=>renderMath(preview,choices.find(o=>o.id===sel.value)?.text??''));wrapper.append(preview)}return sel});read=()=>t.type==='sequence'?selects.map(x=>x.value):selects.map((x,i)=>({leftId:src[i].id,rightId:x.value}))}else{const input=t.type==='teacherReview'?el('textarea'):el('input');input.autocomplete='off';field(t.type==='unorderedSet'?'Корни через точку с запятой (например −2; 1,5)':t.type==='teacherReview'?'Решение':'Ответ'+(t.unit?' · '+t.unit:''),input);if(t.type==='rational'){input.placeholder='Например: 2/3';const help=el('p','Введите дробь через /, смешанное число — через пробел (например, 1 2/3).','math-input-help');wrapper.append(help)}if(t.type==='unorderedSet'){const no=el('input');no.type='checkbox';field('Нет решений',no);read=()=>no.checked&&!input.value.trim()?{noSolutions:true}:input.value.trim()?input.value.split(';').map(x=>x.trim()):[]}else read=()=>input.value}return {wrapper,read}}
function request(t,submit){if(taskOpen||modal.open)return Promise.resolve({status:'cancelled'});taskOpen=true;return new Promise(resolve=>{let final={status:'cancelled'};const form=el('form');const {wrapper,read}=answerControl(t);const feedback=el('p');feedback.setAttribute('role','status');const hint=button('Подсказка',()=>{const n=host.state.taskStates[t.id].hints;host.hint(t.id);void audio.cue('ui.hint');renderMath(feedback,n?t.hint2:t.hint1);sessionStatus()});const solution=button('Показать решение',()=>{host.hint(t.id);void audio.cue('ui.hint');renderMath(feedback,t.solution);sessionStatus()});const submitBtn=el('button','Проверить');submitBtn.type='submit';form.append(renderMath(el('p',undefined,'math-statement'),t.statement));if(t.image)form.append(image(t.image,t.imageAlt,'task-image'));form.append(wrapper,submitBtn,hint,solution,feedback);form.onsubmit=e=>{e.preventDefault();const input=read(),attempts=host.state.taskStates[t.id].attempts;const result=submit(input);const attempted=host.state.taskStates[t.id].attempts>attempts;sessionStatus();if(attempted&&result.status==='correct')void audio.cue('ui.correct',...(host.state.activeScene==='firebird'?['firebird.ray_release']:[]));else if(attempted&&result.status==='incorrect'&&(Array.isArray(input)?input.length>0:typeof input==='string'?input.trim()!=='' : input!=null))void audio.cue('ui.incorrect');if(result.status==='incorrect'){const n=host.state.taskStates[t.id].attempts;renderMath(feedback,n>=3?t.hint2:n===2?t.hint1:'Проверьте ответ и попробуйте ещё раз.');if(n===2||n===3)host.hint(t.id);final=result}else{final=result;modal.close();message(result.status==='pendingTeacher'?'Ожидает преподавателя':'Ответ принят')}};modal.addEventListener('close',()=>{taskOpen=false;if(final.status==='cancelled')void audio.cue('ui.cancel');resolve(final)},{once:true});form.dataset.taskId=t.id;show('Служебная проверка знаний',form);audio.setDucking(true);void audio.cue('ui.scroll_open')})}
function navTo(s){const from=host.state.activeScene;const r=host.navigate(s);if(!r.ok)return message('Дверь закрыта');refresh(true);if(s==='final'&&from!=='final')void audio.cue('finale.exit_door','finale.snow_steps');else if(from!==s)void audio.cue('ui.click')}
function makeScene(bg,title){const scene=el('section',undefined,'scene');scene.append(image(bg,'Фон: '+title,'bg'),el('h2',title));app.replaceChildren(scene);return scene}
function decor(scene){const items=el('div',undefined,'items');for(const r of story.rooms.filter(x=>host.derived.complete.includes(x.id)))items.append(image(r.decor,r.title+' — украшение'));scene.append(items)}
function intro(){const s=makeScene('assets/bg/intro_hut.webp','Вестибюль');const p=el('div',undefined,'panel');p.append(el('p','Нежить — тоже по очереди'),el('p',story.goal));const items=el('div',undefined,'items');for(const [path,label,fn] of [['letter','Письмо Яги',()=>showDialogue('Письмо Яги',story.intro,'intro')],['hut_key','Ключ',()=>show('Ключ',el('p','Ключ от внутренних дверей. Наружная дверь закрыта до утверждения дела.'))],['rulebook','Устав',showLaw]]){const b=button(label,fn);b.prepend(image('assets/props/'+path+'.webp',label));items.append(b)}p.append(items,button('Приступить к обязанностям',()=>{host.start();refresh(true)}),button('Выйти на поляну',()=>navTo('final'),!host.canExit()));s.append(p,image('assets/characters/bayun_idle.webp','Кот Баюн','hero'))}
function map(){
 const wrapper=el('section',undefined,'hut-map'),s=el('div',undefined,'scene hut-map-stage');
 const heading=el('h2','План избушки');wrapper.append(heading,s);
 s.append(image('assets/bg/hut_plan.webp','Фон: План избушки','bg'));
 const grid=el('div',undefined,'room-grid');
 for(const [i,r] of story.rooms.entries()){
  const available=host.available(r.id);
  const state=host.derived.complete.includes(r.id)?'завершена':available?host.mode(r.id)==='repair'?'восстановление':'доступна':'закрыта';
  const b=button('',()=>navTo(r.id),!available);
  b.dataset.room=r.id;
  b.dataset.state=state;
  b.setAttribute('aria-label',`${i+1}. ${r.title} · ${state}`);
  b.append(el('span',`${i+1}. ${r.title}`,'map-room-title'),el('span',state,'map-room-state'));
  grid.append(b);
 }
 s.append(grid);decor(s);
 const exit=button('Наружная дверь — праздничная поляна',()=>navTo('final'),!host.canExit());
 exit.classList.add('map-exit');wrapper.append(exit);app.replaceChildren(wrapper);
}
function room(r){
 const cfg=story.rooms.find(x=>x.id===r),s=el('section',undefined,'room-host'),controls=el('div',undefined,'room-controls');
 s.dataset.room=r;
 const caption=el('div',undefined,'room-caption');
 caption.append(el('h2',cfg.title),el('p',cfg.hero+' · '+host.derived.byRoom[r].length+'/5','room-caption-progress'));
 s.append(caption);
 const slot=el('div',undefined,'module-slot');slot.id='module-root';slot.append(el('p','Загрузка комнаты…'));s.append(slot);
 controls.append(button('Диалог',()=>{const after=host.derived.complete.includes(r);showDialogue(cfg.title,after?cfg.after:cfg.before,r+(after?':after':':before'))}),button('Устав',showLaw));
 const jokes={bayun:['Миска с инвентарным номером','Срочно с прошлого века','Часы с ещё не начавшимся обедом'],auka:['Книга жалоб избушки на нехватку прогулок'],solovey:['Просьба не колдовать в очереди'],firebird:['Отражение на рассмотрении'],koschei:['Объект праздничного назначения']}[r];
 for(const joke of jokes)controls.append(button(joke,()=>show('Служебная пометка',el('p',joke))));
 if(r==='koschei'&&host.derived.canApprove){controls.append(button(host.state.approvedCase?'Утверждено':'Утвердить дело',()=>show('Сверка пяти документов',folder(),button('Поставить печать «Утверждено»',()=>{if(host.approve().ok){modal.close();refresh(true);void audio.cue('ui.seal_final','ui.door_unlock')}})),host.state.approvedCase));}
 controls.append(button('Вернуться к плану',()=>navTo('map')));s.append(controls);decor(s);app.replaceChildren(s);void mountReal(slot,r,epoch);
}
async function mountReal(slot,r,token){
 let link,instance;try{
 const manifest=manifests.get(r);if(!manifest)throw Error('Manifest не прошёл проверку');
 const loaded=await import(roomAsset(r,manifest.entry));
 if(epoch!==token||host.state.activeScene!==r||!slot.isConnected)return;if(typeof loaded.mount!=='function')throw Error('Нет mount');
 link=document.createElement('link');link.rel='stylesheet';link.href=roomAsset(r,manifest.stylesheet);
 const styleReady=new Promise((resolve,reject)=>{link.onload=resolve;link.onerror=()=>reject(Error('Не загружен CSS '+r));});document.head.append(link);await styleReady;
 if(epoch!==token||host.state.activeScene!==r||!slot.isConnected){link.remove();return;}
 slot.replaceChildren();const initialMode=host.mode(r);let queued=false;
 const update=projection=>{instance?.render(projection);sessionStatus();if(instance&&host.mode(r)!==initialMode&&!queued){queued=true;queueMicrotask(()=>{if(epoch===token&&!modal.open)refresh(true)})}};
 const api=withPresentationAudio(host.bind(r,{request,feedback:message,render:update}),{host,room:r,audio,live:()=>epoch===token&&host.state.activeScene===r});
 const config={...host.moduleConfig(r,manifest.assets),muted:audio.muted,onMuteChange:v=>{audio.setMute(v);refresh()},createScore:options=>audio.createScore(options)};
 instance=loaded.mount(slot,config,host.projection(r),api);
 if(typeof instance?.render!=='function'||typeof instance?.destroy!=='function')throw Error('Неверный контракт mount');
 activeMount={render:instance.render.bind(instance),destroy(){instance.destroy();link.remove()}};
 }catch(e){try{instance?.destroy?.()}catch{}link?.remove();if(epoch===token&&slot.isConnected){host.revoke();console.error('[happynew] Ошибка подключения',r,e);slot.replaceChildren(el('p','Не удалось открыть комнату. Обновите страницу.'))}}
}
function final(){
 if(!host.canExit())return navTo('map');
 const current=host;activeFinal=renderFinal(app,{host,story,registry,muted:()=>audio.muted,createScore:options=>audio.createScore(options),sound:(...ids)=>void audio.cue(...ids),refresh,goMap:()=>navTo('map'),message,
 dialogue:signed=>showDialogue(signed?'Итоговый акт':'Новогодняя инспекция',signed?['Веселиться разрешается. Дополнительному согласованию не подлежит. Праздничное настроение присутствует.',...story.final]:inspectionIntro,signed?'final:after':'final:before'),
 certificate:()=>{if(host!==current||!host.state.finalActSigned||host.derived.checks.length!==4||!host.canExit())return message('Акт ещё не подтверждён');const d=host.derived;show('Почётный мастер новогодних чудес',el('p',host.state.pseudonym),el('p',`${d.complete.length}/5 комнат · ${d.solved}/25 заданий · ${d.commits}/25 действий · ${d.checks.length}/4 осмотров`),folder(),el('p','Итоговый акт подписан'),el('p','Помощь: '+Object.values(host.state.taskStates).reduce((a,t)=>a+t.hints,0)),button('Печать / PDF',()=>print()))}});
}
function refresh(force=false){
 store.select(host.id,host.state.sessionId);sessionStatus();const scene=host.state.activeScene;
 if(audioSession!==host.state.sessionId){if(audioSession!==null)audio.suspend();audioSession=host.state.sessionId}audio.enter(scene);
 if(force||scene!==loadedScene){epoch++;host.revoke();activeMount?.destroy();activeMount=null;activeFinal?.destroy();activeFinal=null;audio.stopScore();loadedScene=scene;if(scene==='intro')intro();else if(scene==='map')map();else if(scene==='final')final();else room(scene);autoDialogue(scene,epoch)}
 else if(activeMount)activeMount.render(host.projection(scene));
 toolbar.replaceChildren(button('План',()=>navTo('map'),!host.state.started),button('Журнал',showJournal),button('Устав',showLaw),button('Папка документов',showFolder),button('Инвентарь',showInventory),button('СМ-01',()=>show('Сметанное дело',smForm())),button('Настройки',settings),button('Преподаватель',teacherPanel),soundToggle());
}
function soundToggle(){const b=button(audio.muted?'Включить звук':'Выключить звук',()=>{audio.setMute(!audio.muted);b.textContent=audio.muted?'Включить звук':'Выключить звук';b.setAttribute('aria-pressed',String(!audio.muted))});b.setAttribute('aria-pressed',String(!audio.muted));return b}
document.addEventListener('click',()=>audio.gesture(),true);document.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' ')audio.gesture()},true);document.addEventListener('visibilitychange',()=>{if(document.hidden)audio.suspend()});window.addEventListener('pagehide',()=>audio.suspend());
async function main(){try{
 [bank,schema,registry,story]=await Promise.all([get('./data/lesson.json'),get('./data/lesson.schema.json'),get('./data/actions.json'),get('./data/story.json')]);
 validateLesson(bank,schema,registry);hash=await verifyBank(bank,(await get('./data/lesson.sha256',false)).trim());manifests=await verifyRelease(story,registry,bank,get);
 let disk;try{disk=localStorage}catch{disk={getItem(){throw Error('storage')},setItem(){throw Error('storage')},length:0}}store=new Storage(disk);teacher=new TeacherGate(disk,'happynew:teacherPIN');
 const id={projectId:bank.projectId,lessonId:bank.lessonId,schemaVersion:bank.schemaVersion,lessonRevision:bank.lessonRevision,bankHash:hash};const sessions=store.list(id),selected=store.selected(id),old=sessions.find(x=>x.sessionId===selected)??sessions[0];host=createHost(old);refresh(true);
 }catch(e){app.replaceChildren(el('h2','Не удалось открыть игру'),el('p','Обновите страницу и попробуйте снова.'));console.error(e)}}

main();
