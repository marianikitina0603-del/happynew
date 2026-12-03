// Production scene only. Host owns all task states and commits.
const titles = ['Намерение встретить Новый год','Серьёзность намерений','Программа веселья','Список приглашённых','Разрешение получать разрешения'];
const rules = ['Открытие нового дела','Проверка представленных сведений','Утверждение программы мероприятий','Внесение гостей в учётный список','Предоставление полномочий'];
const stamps = {registered:'Зарегистрировано',verified:'Проверено',agreed:'Согласовано',recorded:'Учтено',permitted:'Разрешено',joke:'Почти одобрено'};
const stampIds = Object.keys(stamps);
const docs = titles.map((title,i)=>({title, rule:rules[i], article:[1,1,1,8,11][i],taskId:`bayun-0${i+1}`,actionId:`doc0${i+1}`,documentId:`NG-0${i+1}`,fieldId:`field0${i+1}`,stampId:stampIds[i]}));
const assets = '../../assets/';
const url = p=>new URL(assets+p,import.meta.url).href;
const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
function image(path,cls){const n=el('img',cls);n.alt='';n.draggable=false;n.addEventListener('error',()=>{n.hidden=true;n.parentElement?.classList.add('by-fallback');},{once:true});n.src=url(path);return n;}
function button(text,fn,cls){const n=el('button',cls,text);n.type='button';n.addEventListener('click',fn);return n;}
function valid(d,p){return p && Object.keys(p).length===3 && p.documentId===d.documentId && p.fieldId===d.fieldId && p.stampId===d.stampId;}
function answerText(x){if(x===undefined||x===null)return 'Проверка пройдена';if(typeof x==='object')return Array.isArray(x)?x.map(answerText).join('; '):JSON.stringify(x);return String(x);}
export function mount(root,config,savedState,api){
  if(!Array.isArray(config.tasks)||config.tasks.length!==5||docs.some((d,i)=>config.tasks[i].id!==d.taskId||config.tasks[i].actionId!==d.actionId))throw Error('Неверные ID заданий канцелярии');
  const repair = config.mode==='repair' ? (config.repairActionIds??[]).slice() : null;
  const readOnly=config.mode==='view'||config.mode==='readonly';
  if(!Array.isArray(config.actions)||config.actions.length!==5||docs.some((d,i)=>config.actions[i].taskId!==d.taskId||config.actions[i].actionId!==d.actionId||config.actions[i].roomId!=='bayun'||!valid(d,config.actions[i].expectedPayload)))throw Error('Неверный реестр действий канцелярии');
  if(repair && (new Set(repair).size!==repair.length||repair.some((id,i)=>!docs.some(d=>d.actionId===id)||(i&&id<=repair[i-1]))))throw Error('Неверный список repair');
  let snapshot=structuredClone(savedState??{}),busy=false,dead=false,selected=null,drag=null,flash=null,completionRequested=false;
  const shell=el('section','by-room');shell.setAttribute('aria-label','Канцелярия Бабы-яги');root.append(shell);
  const bg=el('div','by-stage');bg.append(image('bg/bayun_room.webp','by-bg'));
  const cat=image('characters/bayun_idle.webp','by-cat');bg.append(cat);
  const folder=image('props/bayun_folder.webp','by-folder');bg.append(folder);
  const head=el('header','by-head');head.append(el('div','by-kicker','МИНИСТЕРСТВО СКАЗОЧНЫХ ДЕЛ'),el('h2','', 'Канцелярия Бабы-яги'));
  const counter=el('p','by-counter');head.append(counter);bg.append(head);
  const list=el('div','by-docs');shell.append(bg,list);
  const work=el('section','by-work');shell.append(work);
  const memo=el('details','by-memo');memo.append(el('summary','','Лесной устав • служебная памятка'),el('p','','Ст. 1. Наступление Нового года не освобождает от заполнения документов.'),el('p','','Ст. 8. Бессмертие не освобождает от ежегодной отчётности.'),el('p','','Ст. 11. Для справки об отсутствии необходимости в справке требуется заявление.'),el('p','','Регистрация — открытие дела; проверка — проверка сведений; согласование — программа; учёт — список; разрешение — полномочия.'));shell.append(memo);
  const live=el('p','by-live');live.setAttribute('role','status');live.setAttribute('aria-live','polite');shell.append(live);
  const tell=msg=>{if(dead)return;live.textContent=msg;api.feedback(msg);};
  const state=d=>snapshot.taskStates?.[d.taskId]??{};
  const committed=d=>{const c=snapshot.completedActions?.[d.actionId];return !!c && c.taskId===d.taskId && c.actionId===d.actionId && c.revision===state(d).revision && state(d).status==='committed' && valid(d,c.payload);};
  const active=()=> readOnly?undefined:(repair?repair.map(id=>docs.find(d=>d.actionId===id)):docs).find(d=>!committed(d));
  const pending=()=>snapshot.sceneState?.fieldId??null;
  const solved=d=>state(d).status==='solved';
  const cards=docs.map(d=>{const card=el('article','by-card');card.id=d.taskId;card.dataset.actionId=d.actionId;card.append(image('props/bayun_paper.webp','by-paper'));const b=button('',()=>request(d),'by-open');b.append(el('strong','',`НГ-${d.documentId.slice(-2)}`),el('span','',d.title));const status=el('span','by-status');b.append(status);card.append(b);const other=button('Поле',()=>{const a=active();if(a&&selected&&a!==d)void apply(a,selected,d.fieldId);},'by-other-field');other.dataset.otherField=d.fieldId;other.setAttribute('aria-label',`Поле документа НГ-${d.documentId.slice(-2)}`);other.hidden=true;card.append(other);const seal=el('div','by-seal');seal.append(image('props/bayun_seal.webp',''),el('span','',stamps[d.stampId]));card.append(seal);list.append(card);return {d,card,b,status,seal,other};});
  async function finish(){if(dead||readOnly||completionRequested||busy||!docs.every(committed))return;completionRequested=true;try{const r=await api.completeLocation({verifiedDocs:docs.map(d=>d.documentId)});if(r?.ok===false){completionRequested=false;tell('Папка ожидает подтверждения ведомством.');}}catch{completionRequested=false;tell('Не удалось передать папку. Повторите попытку.');}}
  function update(next){if(next!==undefined){snapshot=structuredClone(next);selected=null;drag=null;if(!docs.every(committed))completionRequested=false;} paint();}
  async function request(d){if(dead||busy||active()!==d||committed(d)||solved(d))return;busy=true;paint();try{const r=await api.requestTask(d.taskId);if(dead)return;if(r.status==='correct'){// Host render supplies the authoritative confirmation.
      tell('Проверка пройдена. Заполните поле и выберите печать.');
    }else if(r.status==='pendingTeacher'){tell('Ожидается проверка преподавателем.');}else if(r.status==='incorrect')tell('Ответ требует уточнения.');
    }catch{tell('Не удалось открыть проверку. Повторите попытку.');}finally{busy=false;if(!dead){paint();work.querySelector('button:not(:disabled)')?.focus();}}}
  async function fill(d,fieldId){if(dead||busy||active()!==d||!solved(d))return;if(fieldId!==d.fieldId){api.sound?.('ui.action_wrong');tell('Требуется уточнение: выберите поле текущего документа.');return;}busy=true;try{const r=await api.saveSceneState({fieldId});if(dead)return;if(r?.ok===false){tell('Изменения не сохранены. Повторите заполнение.');return;}tell('Поле заполнено. Выберите печать и приложите её к рамке.');}catch{tell('Изменения не сохранены.');}finally{busy=false;if(!dead){paint();work.querySelector('[data-stamp]')?.focus();}}}
  async function apply(d,stampId,fieldId){if(dead||busy||!d||active()!==d||!solved(d)||committed(d))return;const payload={documentId:d.documentId,fieldId,stampId};if(pending()!==d.fieldId||!valid(d,payload)){api.sound?.('ui.action_wrong');selected=null;tell('Требуется уточнение: проверьте поле и назначение печати.');paint();return;}busy=true;paint();try{const r=await api.commitAction(d.actionId,payload);if(dead)return;if(r?.ok===true){ // Host render supplies the authoritative commit.
      flash=d.actionId;selected=null;tell('Документ заверен.');
    }else tell(r?.reason==='alreadyCommitted'?'Документ уже заверен. Ожидается обновление данных.':'Требуется уточнение: действие не принято ведомством.');
  }catch{tell('Действие не подтверждено. Повторите попытку.');}finally{busy=false;if(!dead){paint();const a=active();if(a)cards.find(c=>c.d===a)?.b.focus();else work.querySelector('button')?.focus();void finish();}}}
  function paint(){if(dead)return;const d=active(),count=docs.filter(committed).length;counter.textContent=`Документы: ${count} / 5${repair?' • Восстановление':''}`;
    for(const c of cards){const done=committed(c.d);c.card.classList.toggle('by-active',c.d===d);c.card.classList.toggle('by-done',done);c.b.disabled=busy||c.d!==d||solved(c.d);c.status.textContent=done?'В папке':c.d===d?(solved(c.d)?'К заверению':state(c.d).status==='pendingTeacher'?'На проверке':'Открыть задачу'):'Ожидает';c.other.hidden=!(selected&&d&&c.d!==d);c.other.disabled=busy;c.seal.hidden=!done;c.seal.classList.toggle('by-impact',flash===c.d.actionId);}
    work.replaceChildren();if(!d){work.append(el('h3','','Папка НГ-001'),el('p','',count===5?'Пять документов готовы к проверке ведомством.':'Нет доступных действий. Ожидается решение ведомства.'));if(count===5&&!readOnly)work.append(button('Передать папку ведомству',()=>{completionRequested=false;void finish();}));return;}
    const task=config.tasks[docs.indexOf(d)];work.append(el('h3','',`НГ-${d.documentId.slice(-2)}. ${d.title}`),el('p','',`Ст. ${d.article}. Назначение: ${d.rule}.`));
    if(!solved(d)){work.append(el('p','',state(d).status==='pendingTeacher'?'Дождитесь подтверждения преподавателя.':'Откройте активный бланк, чтобы пройти служебную проверку.'));return;}
    const label=task.fieldLabel??'Результат служебной проверки';const fields=el('div','by-fields');const filled=pending()===d.fieldId;
    const fillBtn=button(filled?`${label}: ${task.fieldLabel?answerText(state(d).normalizedAnswer):'Проверка пройдена'}`:`Заполнить: ${label}`,()=>fill(d,d.fieldId));fillBtn.dataset.field=d.fieldId;fillBtn.disabled=busy||filled;fields.append(fillBtn);
    // Other fields are actual document targets, not alternative invented task fields.
    work.append(fields);if(!filled){work.append(el('p','','Сначала внесите подтверждённый результат в поле.'));return;}
    const palette=el('div','by-stamps');for(const id of ['agreed','permitted','joke','recorded','registered','verified']){const b=button(stamps[id],()=>{selected=id;paint();work.querySelector('[data-target]')?.focus();},'by-stamp');b.dataset.stamp=id;b.disabled=busy;b.setAttribute('aria-pressed',String(selected===id));b.prepend(image('props/bayun_stamp.webp',''));palette.append(b);}work.append(palette);
    const target=button('Приложить печать к рамке',()=>{if(!selected){tell('Сначала выберите печать.');return;}void apply(d,selected,d.fieldId);},'by-target');target.dataset.target=d.fieldId;target.disabled=busy;work.append(target,el('p','by-instruction','Выберите печать, затем рамку. Можно также перетащить печать мышью или пальцем.'));
  }
  // Pointer capture + hit testing on release; positions use DOM targets, never cached pixels.
  const down=e=>{const b=e.target.closest('[data-stamp]');if(!b||busy||!e.isPrimary||e.button!==0)return;drag={id:b.dataset.stamp,pointer:e.pointerId,x:e.clientX,y:e.clientY,node:b,moved:false};b.setPointerCapture?.(e.pointerId);};
  const move=e=>{if(drag?.pointer===e.pointerId&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>8){drag.moved=true;drag.node.classList.add('by-dragging');}};
  let suppressClick=false;
  const up=e=>{if(drag?.pointer!==e.pointerId)return;const g=drag;drag=null;g.node.classList.remove('by-dragging');if(!g.moved)return;suppressClick=true;setTimeout(()=>{suppressClick=false;},0);const hit=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-target],.by-card');const d=active();if(hit&&shell.contains(hit)&&d){const field=hit.dataset.target??(hit.id!==d.taskId?docs.find(x=>x.taskId===hit.id)?.fieldId:null);void apply(d,g.id,field);}else tell('Печать возвращена на стол.');};
  const cancel=()=>{drag?.node.classList.remove('by-dragging');drag=null;};
  const click=e=>{if(suppressClick){e.preventDefault();e.stopImmediatePropagation();}};
  shell.addEventListener('pointerdown',down);shell.addEventListener('pointermove',move);shell.addEventListener('pointerup',up);shell.addEventListener('pointercancel',cancel);shell.addEventListener('click',click,true);
  paint();void finish();return {render:next=>{if(!dead){update(next);void finish();}},destroy(){dead=true;cancel();shell.remove();}};
}
