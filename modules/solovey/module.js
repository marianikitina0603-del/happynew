import {createMusic,MUSIC_PRESET_ID} from './music.js';
export const BAYS=Object.freeze([
 ['trumpet','Медная труба','melody','Мелодия','hit','Удар','Ведёт основную музыкальную тему.','♪ ♫ ♪','●'],
 ['smallbells','Маленькие колокольчики','highNotes','Высокие ноты','bass','Бас','Добавляют лёгкие звуки верхнего регистра.','▆ ▇ ▆','▁ ▂ ▁'],
 ['bigbell','Большой колокол','accent','Акцент','roll','Частая дробь','Отмечает начало такта отдельным сильным звуком.','● · · ·','●●●●'],
 ['drum','Деревянные ударные','rhythm','Ритм','sustain','Протяжная нота','Поддерживают равномерный пульс музыки.','● ● ● ●','━━━━'],
 ['resonator','Волшебный резонатор','harmony','Согласованное сопровождение','whistleBoost','Усиление свиста','Дополняет тему созвучиями, не повышая громкость свиста.','♪ + ♫','↗ ↗']
].map((r,i)=>Object.freeze({channelId:r[0],name:r[1],settingId:r[2],label:r[3],wrongId:r[4],wrongLabel:r[5],purpose:r[6],symbol:r[7],wrongSymbol:r[8],taskId:'solovey-0'+(i+1),actionId:'channel0'+(i+1)})));
const samePayload=(p,b)=>p&&Object.keys(p).length===3&&p.channelId===b.channelId&&p.settingId===b.settingId&&p.on===true;
export function validateConfig(c){
 if(c.id!=='solovey'||c.rewardId!=='license'||!['normal','repair','view'].includes(c.mode)||c.tasks?.length!==5||c.actions?.length!==5||!BAYS.every((b,i)=>c.tasks[i].id===b.taskId&&c.tasks[i].actionId===b.actionId&&c.actions[i].roomId==='solovey'&&c.actions[i].taskId===b.taskId&&c.actions[i].actionId===b.actionId&&samePayload(c.actions[i].expectedPayload,b)))throw Error('Некорректная конфигурация Соловья');
 if(c.mode==='repair'&&(!Array.isArray(c.repairActionIds)||!c.repairActionIds.length||!c.repairActionIds.every((id,i,a)=>BAYS.some(b=>b.actionId===id)&&(!i||a[i-1]<id))))throw Error('Некорректная очередь repair');
 if(c.musicPresetId!==undefined&&c.musicPresetId!==MUSIC_PRESET_ID)throw Error('Неизвестный музыкальный пресет');
}
export function committed(s,b){
 const c=s.completedActions?.[b.actionId],t=s.taskStates?.[b.taskId];
 return !!(c&&c.taskId===b.taskId&&c.actionId===b.actionId&&t?.status==='committed'&&Number.isInteger(t.revision)&&t.revision>0&&c.revision===t.revision&&samePayload(c.payload,b));
}
export function currentBay(c,s){
 if(c.mode==='view')return undefined;
 return BAYS.find(b=>!committed(s,b)&&(c.mode!=='repair'||c.repairActionIds.includes(b.actionId)));
}
export function resultFor(s){
 const done=BAYS.filter(b=>committed(s,b));
 return {activeChannels:done.map(b=>s.completedActions[b.actionId].payload.channelId),settingIds:done.map(b=>s.completedActions[b.actionId].payload.settingId),musicPresetId:MUSIC_PRESET_ID};
}
const rootURL=new URL('../../',import.meta.url);
const asset=(dir,name)=>'assets/'+dir+'/solovey_'+name+'.webp';
const el=(tag,cls,txt)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(txt!==undefined)n.textContent=txt;return n;};
const button=(txt,cls,fn)=>{const b=el('button',cls,txt);b.type='button';b.addEventListener('click',fn);return b;};
function layer(path,cls,fallback){
 const n=el('span','sv-layer '+cls),im=el('img');im.alt='';im.draggable=false;
 const fb=el('span','sv-fallback',fallback);fb.hidden=true;
 im.addEventListener('error',()=>{im.hidden=true;fb.hidden=false;n.title='Ресурс недоступен: '+path;console.warn('Соловей: ресурс недоступен',path);},{once:true});
 n.append(im,fb);im.src=new URL(path,rootURL).href;return n;
}
export function mount(root,config,savedState,api){
 validateConfig(config);
 let state=savedState,dead=false,busy=false,completeSent=false,notice='',selectedWrong=null;
 const shell=el('section','sv-game');shell.setAttribute('aria-label','Испытательная комната');
 const head=el('header','sv-head'),heading=el('h2','', 'Свистеть строго по лицензии'),count=el('strong','sv-count');
 head.append(heading,count);
 const stage=el('div','sv-stage');stage.append(layer(asset('bg','room'),'sv-bg','Испытательная комната'),layer(asset('characters','idle'),'sv-hero','Соловей-разбойник'),layer(asset('props','frame'),'sv-frame','Музыкальная установка'));
 const hat=layer(asset('props','hat'),'sv-hat','Шапка');stage.append(hat);
 const grid=el('div','sv-bays'),cards=[];
 const guide=el('section','sv-guide'),guideTitle=el('h3'),purpose=el('p'),options=el('div','sv-options');
 const mobileTask=button('Открыть задачу','',()=>{const b=currentBay(config,state);if(b)void request(b);});
 const mobileLever=button('Перевести рычаг','',()=>{const b=currentBay(config,state);if(b)lever(b);});
 guide.append(guideTitle,purpose,mobileTask,options,mobileLever);
 mobileTask.classList.add('sv-mobile-task');mobileLever.classList.add('sv-mobile-lever');
 const feedback=el('p','sv-feedback');feedback.setAttribute('role','status');feedback.setAttribute('aria-live','polite');
 const audioStatus=el('span','sv-audio-status','Без звука');audioStatus.setAttribute('role','status');
 const music=(config.createScore??createMusic)({onStatus:s=>{if(!dead){audioStatus.textContent=s;updateAudio();}}});
 const controls=el('div','sv-audio');
 const mute=button('Включить звук','',()=>{music.setMute(!music.muted);config.onMuteChange?.(music.muted);updateAudio();});
 const play=button('Слушать','',()=>{void music.play();});
 const stop=button('Стоп','',()=>music.stop());
 controls.append(mute,play,stop,audioStatus);
 music.setMute(config.muted??true);
 function updateAudio(){mute.textContent=music.muted?'Включить звук':'Выключить звук';mute.setAttribute('aria-pressed',String(!music.muted));play.disabled=music.muted||!resultFor(state).activeChannels.length;stop.disabled=!music.playing&&!music.starting;}
 function say(m){notice=m;feedback.textContent=m;api.feedback(m);}
 function wrong(m){api.sound?.('solovey.hat_wobble');selectedWrong=null;hat.classList.remove('sv-shake');void hat.offsetWidth;hat.classList.add('sv-shake');say(m);draw();}
 function selectSetting(b,id){
  if(dead||busy)return;
  if(currentBay(config,state)!==b||state.taskStates[b.taskId]?.status!=='solved')return wrong('Сначала пройдите проверку знаний для текущего элемента.');
  if(id!==b.settingId){selectedWrong=id;api.saveSceneState({pendingSettingId:null});wrong('Настройка не соответствует назначению. Верный ответ остаётся принятым.');selectedWrong=id;draw();return;}
  selectedWrong=null;const r=api.saveSceneState({pendingSettingId:id});
  say(r?.ok?'Настройка принята. Теперь переведите рычаг.':'Настройка не сохранена. Повторите выбор.');draw();
 }
 async function request(b){
  if(dead||busy||committed(state,b))return;
  if(currentBay(config,state)!==b)return wrong('Выберите текущий элемент испытаний.');
  if(state.taskStates[b.taskId]?.status==='solved')return;
  busy=true;draw();
  try{const r=await api.requestTask(b.taskId);if(dead)return;
   if(r.status==='correct')say('Ответ принят. Выберите подходящую настройку.');
   else if(r.status==='pendingTeacher')say('Ожидается подтверждение преподавателя.');
   else if(r.status==='incorrect')say('Проверьте ответ. Прогресс сохранён.');
   else say('Проверка закрыта. Можно продолжить позже.');
  }catch{if(!dead)say('Не удалось открыть задачу. Повторите попытку.');}
  finally{busy=false;if(!dead){draw();const first=options.querySelector('button');if(first)first.focus();else if(!mobileTask.disabled&&mobileTask.getClientRects().length)mobileTask.focus();else cards.find(x=>x.b===b)?.part.focus();}}
 }
 function lever(b){
  if(dead||busy||committed(state,b))return;
  if(currentBay(config,state)!==b||state.taskStates[b.taskId]?.status!=='solved'||state.sceneState?.pendingSettingId!==b.settingId)return wrong('Этот рычаг пока заблокирован. Сначала решите задачу и выберите настройку.');
  busy=true;draw();
  try{const r=api.commitAction(b.actionId,{channelId:b.channelId,settingId:state.sceneState.pendingSettingId,on:true});
   if(dead)return;
   if(r?.ok){selectedWrong=null;say('Канал включён. Настройка зафиксирована.');}
   else if(r?.reason!=='alreadyCommitted')wrong('Действие не принято. Верный ответ сохранён.');
  }catch{if(!dead)say('Действие не принято. Повторите попытку.');}
  finally{busy=false;if(!dead){draw();const next=currentBay(config,state);if(next!==b){if(next){if(!mobileTask.disabled&&mobileTask.getClientRects().length)mobileTask.focus();else cards.find(x=>x.b===next)?.part.focus();}else mute.focus();}}}
 }
 for(const b of BAYS){
  const card=el('article','sv-bay');card.dataset.channel=b.channelId;
  const title=el('h3','sv-bay-name',b.name),part=button('Проверка','sv-part',()=>void request(b));part.dataset.task=b.taskId;part.setAttribute('aria-label','Проверка: '+b.name);part.prepend(layer(asset('props',b.channelId),'sv-instrument',b.name));
  const lamp=el('span','sv-lamp'),label=el('span','sv-state');
  const handle=button('','sv-lever',()=>lever(b));handle.dataset.action=b.actionId;handle.setAttribute('aria-label','Рычаг '+b.name);handle.append(layer(asset('props','lever'),'sv-handle','Рычаг'),el('span','sv-lever-label','Рычаг'));
  handle.addEventListener('pointerdown',e=>{if(e.isPrimary)handle.classList.add('sv-pressed');});
  for(const ev of ['pointerup','pointercancel','pointerleave','lostpointercapture'])handle.addEventListener(ev,()=>handle.classList.remove('sv-pressed'));
  const indicator=el('div','sv-indicator');indicator.append(lamp,label);
  card.append(title,part,handle,indicator);grid.append(card);cards.push({b,card,part,handle,label});
 }
 stage.append(grid);shell.append(head,stage,guide,controls,feedback);root.replaceChildren(shell);
 let lastOptionKey='';
 function draw(){
  if(dead)return;
  const active=currentBay(config,state),done=resultFor(state);count.textContent=done.activeChannels.length+' / 5 каналов';
  music.setChannels(done.activeChannels);updateAudio();
  for(const {b,card,part,handle,label} of cards){
   const on=committed(state,b),is=active===b,status=state.taskStates?.[b.taskId]?.status,solved=status==='solved',ready=is&&solved&&state.sceneState?.pendingSettingId===b.settingId;
   card.classList.toggle('sv-on',on);card.classList.toggle('sv-current',is);
   part.disabled=busy||!is||on||solved||status==='locked';
   part.lastChild.textContent=on?'Принято':solved?'Ответ принят':status==='pendingTeacher'?'На проверке':'Проверка';
   handle.disabled=busy||on||config.mode==='view';
   handle.setAttribute('aria-disabled',String(!ready||busy||on));handle.setAttribute('aria-pressed',String(on));
   handle.title=ready?'Перевести в рабочее положение':'Рычаг заблокирован до правильной настройки';
   label.textContent=on?'Включён · '+b.label:ready?'Готов к включению':is&&solved?'Выберите настройку':status==='pendingTeacher'?'Ожидает учителя':is?'Ожидает ответа':'Заблокирован';
  }
  const solved=active&&state.taskStates?.[active.taskId]?.status==='solved';
  mobileTask.hidden=!active||!!solved;mobileTask.disabled=busy||!active||state.taskStates?.[active?.taskId]?.status==='locked';
  mobileLever.hidden=!active||!solved;mobileLever.disabled=busy||!active||!solved||state.sceneState?.pendingSettingId!==active.settingId;
  guideTitle.textContent=done.activeChannels.length===5?'Все пять каналов включены':active?'Карточка испытаний · '+active.name:'Ожидание указаний общего модуля';
  purpose.textContent=active?active.purpose:done.activeChannels.length===5?'Пять принятых партий готовы к прослушиванию.':'Восстановление завершено; ожидается обновление конфигурации host.';
  const key=active?.channelId+'|'+!!solved;
  if(key!==lastOptionKey){lastOptionKey=key;options.replaceChildren();
   if(solved){const pairs=[[active.settingId,active.label,active.symbol],[active.wrongId,active.wrongLabel,active.wrongSymbol]];if(BAYS.indexOf(active)%2===0)pairs.reverse();
    for(const [id,label,symbol] of pairs){const b=button(label,'sv-option',()=>selectSetting(active,id));b.dataset.setting=id;const diagram=el('span','sv-diagram',symbol);diagram.setAttribute('aria-hidden','true');b.prepend(diagram);options.append(b);}
   }
  }
  for(const b of options.children){b.disabled=busy;b.setAttribute('aria-pressed',String(state.sceneState?.pendingSettingId===b.dataset.setting));b.classList.toggle('sv-wrong',selectedWrong===b.dataset.setting);}
  feedback.textContent=notice;
  if(done.activeChannels.length===5&&!completeSent){completeSent=true;try{const r=api.completeLocation(done);if(r?.ok===false){completeSent=false;say('Общий модуль не подтвердил итог.');}}catch{completeSent=false;}}
  else if(done.activeChannels.length!==5)completeSent=false;
 }
 function render(next=state){if(dead)return;const previous=currentBay(config,state)?.actionId;state=next;if(previous!==currentBay(config,state)?.actionId)selectedWrong=null;draw();}
 function hidden(){if(document.hidden)music.stop();}
 document.addEventListener('visibilitychange',hidden);
 draw();
 return {render,destroy(){if(dead)return;dead=true;document.removeEventListener('visibilitychange',hidden);music.destroy();shell.remove();}};
}
