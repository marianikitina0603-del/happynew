// Koschei v1.4. Host owns all confirmations, commits, rewards and approval.
export const ROWS=Object.freeze([{"chestId":"chest01","giftId":"gift_apple","caseId":"case01","actionId":"case01","taskId":"koschei-01","name":"Молодильное яблоко","symbol":"🍎"},{"chestId":"chest02","giftId":"gift_mirror","caseId":"case02","actionId":"case02","taskId":"koschei-02","name":"Волшебное зеркало","symbol":"🪞"},{"chestId":"chest03","giftId":"gift_tablecloth","caseId":"case03","actionId":"case03","taskId":"koschei-03","name":"Скатерть-самобранка","symbol":"▧"},{"chestId":"chest04","giftId":"gift_boots","caseId":"case04","actionId":"case04","taskId":"koschei-04","name":"Сапоги-скороходы","symbol":"🥾"},{"chestId":"chest05","giftId":"gift_yarn","caseId":"case05","actionId":"case05","taskId":"koschei-05","name":"Клубок-путеводитель","symbol":"🧶"}].map(Object.freeze));
export function samePayload(a,b){return !!a&&Object.keys(a).length===3&&a.chestId===b.chestId&&a.giftId===b.giftId&&a.caseId===b.caseId}
export function committed(p,b){const c=p.completedActions?.[b.actionId];return !!c&&c.taskId===b.taskId&&c.actionId===b.actionId&&samePayload(c.payload,b)}
export function current(config,p){if(config.mode==='view')return null;const allowed=config.mode==='repair'?new Set(config.repairActionIds):null;const order=config.actionOrder?config.actionOrder.map(id=>ROWS.find(b=>b.actionId===id)):ROWS;return order.find(b=>(!allowed||allowed.has(b.actionId))&&!committed(p,b))??null}
export function resultFor(p){const inventoryRows=ROWS.filter(b=>committed(p,b)).map(b=>{const {chestId,giftId,caseId}=p.completedActions[b.actionId].payload;return {chestId,giftId,caseId}});return {placedGiftIds:inventoryRows.map(b=>b.giftId),inventoryRows}}
export function validateConfig(config){if(config.actionOrder!==undefined&&(!Array.isArray(config.actionOrder)||config.actionOrder.length!==ROWS.length||new Set(config.actionOrder).size!==ROWS.length||config.actionOrder.some(id=>!ROWS.some(b=>b.actionId===id))))throw Error('Неверный порядок сундуков');if(config.id!=='koschei'||!['normal','repair','view'].includes(config.mode)||config.tasks?.length!==5||config.actions?.length!==5||!Array.isArray(config.repairActionIds)||config.repairActionIds.some(id=>!ROWS.some(b=>b.actionId===id))||new Set(config.repairActionIds).size!==config.repairActionIds.length)throw Error('Несовместимая конфигурация сокровищницы');ROWS.forEach((b,i)=>{const t=config.tasks[i],a=config.actions[i];if(t.id!==b.taskId||t.actionId!==b.actionId||a.taskId!==b.taskId||a.actionId!==b.actionId||a.roomId!=='koschei'||!samePayload(a.expectedPayload,b))throw Error('Несовместимый реестр действий')})}
export function placement(config,p,giftId,caseId){const b=current(config,p);if(!b||p.taskStates?.[b.taskId]?.status!=='solved'||p.sceneState?.openedChestId!==b.chestId||p.sceneState?.pendingGiftId!==giftId||giftId!==b.giftId)return {ok:false,reason:'Сначала откройте текущий сундук и выберите подарок.'};if(ROWS.some(x=>x.caseId===caseId&&committed(p,x)))return {ok:false,reason:'Витрина уже занята. Подарок остался в лотке.'};if(caseId!==b.caseId)return {ok:false,reason:'Неверная витрина. Подарок остался в лотке.'};return {ok:true,actionId:b.actionId,payload:{chestId:p.sceneState.openedChestId,giftId,caseId}}}
const asset=path=>new URL('../../'+path,import.meta.url).href;
const el=(tag,cls='',text='')=>{const e=document.createElement(tag);e.className=cls;if(text)e.textContent=text;return e};
function art(path,fallback,cls=''){const wrap=el('span','ko-art '+cls),img=el('img'),alt=el('span','ko-fallback',fallback);alt.hidden=true;img.alt='';img.draggable=false;img.addEventListener('error',()=>{img.hidden=true;alt.hidden=false},{once:true});wrap.append(img,alt);img.src=asset(path);return wrap}
export function mount(root,config,savedState,api){
 validateConfig(config);
 let p=savedState,dead=false,busy=false,selected=null,drag=null,suppress=false,completed=false,message='';
 const controller=new AbortController(),signal=controller.signal;
 const scene=el('section','ko-module');scene.setAttribute('aria-label','Временная сокровищница');
 const board=el('div','ko-board'),bg=art('assets/bg/koschei_room.webp','Временная сокровищница','ko-bg'),hero=art('assets/characters/koschei_idle.webp','Кощей','ko-hero');
 const panel=el('div','ko-panel'),title=el('h2','','Временная сокровищница'),count=el('span','ko-count'),instruction=el('p','ko-instruction'),status=el('p','ko-status');
 status.setAttribute('role','status');status.setAttribute('aria-live','polite');
 const chests=el('div','ko-chests'),cases=el('div','ko-cases'),tray=el('div','ko-tray'),trayLabel=el('span','ko-tray-label','Лоток подарков');
 tray.append(trayLabel);board.append(bg,hero,chests,cases,tray);panel.append(title,count,instruction,status);scene.append(panel,board);root.replaceChildren(scene);
 const buttons=new Map(),caseButtons=new Map();
 function feedback(m){message=m;status.textContent=m;api.feedback(m)}
 const button=(key,cls)=>{const b=el('button',cls);b.type='button';b.dataset.focus=key;return b};
 const chestArt=(opened)=>art('assets/props/koschei_chest_'+(opened?'open':'closed')+'.webp',opened?'Открыт':'Сундук');
 const giftArt=b=>art('assets/props/'+b.giftId+'.webp',b.symbol,'ko-gift-art');
 const caseArt=()=>art('assets/props/koschei_case.webp','Витрина','ko-case-art');
 function setBusy(v){busy=v;draw()}
 async function chestClick(b){
  if(dead||busy)return;
  if(committed(p,b)){feedback('Этот сундук уже учтён.');return}
  if(current(config,p)!==b){feedback('Сначала завершите текущий этап.');return}
  const st=p.taskStates?.[b.taskId]?.status;
  if(st==='pendingTeacher'){feedback('Ожидается подтверждение преподавателя.');return}
  if(st==='ready'){
   setBusy(true);
   try{const r=await api.requestTask(b.taskId);if(dead)return;if(r.status==='correct')feedback('Ответ принят. Теперь откройте сундук.');else if(r.status==='pendingTeacher')feedback('Ожидается подтверждение преподавателя.');else if(r.status==='incorrect')feedback('Ответ требует уточнения.');}
   catch{if(!dead)feedback('Не удалось открыть задачу. Повторите попытку.')}
   finally{if(!dead){setBusy(false);if(current(config,p)===b&&p.taskStates?.[b.taskId]?.status!=='pendingTeacher')buttons.get(b.chestId)?.focus({preventScroll:true})}}return;
  }
  if(st!=='solved')return;
  if(p.sceneState?.openedChestId===b.chestId&&p.sceneState?.pendingGiftId===b.giftId){feedback('Сундук уже открыт. Подарок находится в лотке.');return}
  setBusy(true);
  try{const r=api.saveSceneState({openedChestId:b.chestId,pendingGiftId:b.giftId});if(r.ok)feedback('Подарок в лотке. Выберите его и подходящую витрину.');else feedback('Не удалось открыть сундук. Повторите попытку.')}
  finally{if(!dead){setBusy(false);if(p.sceneState?.pendingGiftId===b.giftId)item.focus({preventScroll:true})}}
 }
 function choose(giftId){if(dead||busy||p.sceneState?.pendingGiftId!==giftId)return;selected=giftId;feedback('Подарок выбран. Укажите витрину.');draw()}
 function drop(caseId,giftId=selected){
  if(dead||busy)return;const r=placement(config,p,giftId,caseId);
  if(!r.ok){api.sound?.('ui.action_wrong');feedback(r.reason);draw();return}
  setBusy(true);
  try{const outcome=api.commitAction(r.actionId,r.payload);if(outcome.ok||outcome.reason==='alreadyCommitted'){selected=null;feedback('Предмет учтён.');}else feedback('Действие не принято. Подарок остался в лотке.')}
  finally{if(!dead){setBusy(false);const next=current(config,p);if(next&&p.sceneState?.pendingGiftId) item.focus({preventScroll:true});else if(next)buttons.get(next.chestId)?.focus({preventScroll:true});}}
 }
 for(const [i,b] of ROWS.entries()){
  const c=button(b.chestId,'ko-chest');c.id=b.chestId;c.dataset.task=b.taskId;c.addEventListener('click',()=>chestClick(b),{signal});chests.append(c);buttons.set(b.chestId,c);
  const d=button(b.caseId,'ko-case');d.id=b.caseId;d.dataset.case=b.caseId;d.addEventListener('click',()=>drop(b.caseId),{signal});cases.append(d);caseButtons.set(b.caseId,d);
 }
 const item=button('gift','ko-item');item.hidden=true;tray.append(item);
 item.addEventListener('click',e=>{if(suppress&&e.detail!==0){suppress=false;return}choose(p.sceneState?.pendingGiftId)},{signal});
 function cancelDrag(){if(!drag)return;drag.ghost?.remove();const id=drag.id;drag=null;if(item.hasPointerCapture?.(id))item.releasePointerCapture(id)}
 item.addEventListener('pointerdown',e=>{if(dead||busy||!e.isPrimary||e.button!==0||!p.sceneState?.pendingGiftId)return;suppress=false;drag={id:e.pointerId,x:e.clientX,y:e.clientY,giftId:p.sceneState.pendingGiftId,ghost:null};item.setPointerCapture(e.pointerId)},{signal});
 item.addEventListener('pointermove',e=>{if(!drag||drag.id!==e.pointerId)return;if(!drag.ghost&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>6){drag.ghost=item.cloneNode(true);drag.ghost.removeAttribute('id');drag.ghost.removeAttribute('data-focus');drag.ghost.classList.add('ko-ghost');drag.ghost.setAttribute('aria-hidden','true');drag.ghost.tabIndex=-1;scene.append(drag.ghost)}if(drag.ghost){drag.ghost.style.left=e.clientX+'px';drag.ghost.style.top=e.clientY+'px'}},{signal});
 item.addEventListener('pointerup',e=>{if(!drag||drag.id!==e.pointerId)return;const moved=!!drag.ghost,gift=drag.giftId;cancelDrag();if(!moved)return;suppress=true;e.preventDefault();selected=gift;const target=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-case]');if(target&&scene.contains(target))drop(target.dataset.case,gift);else{feedback('Подарок возвращён в лоток.');draw()}},{signal});
 item.addEventListener('pointercancel',()=>{cancelDrag();suppress=false},{signal});item.addEventListener('lostpointercapture',()=>{if(drag){cancelDrag();suppress=false}},{signal});
 scene.addEventListener('keydown',e=>{if(e.key==='Escape'){cancelDrag();selected=null;draw()}},{signal});
 function draw(){
  if(dead)return;const active=current(config,p),done=resultFor(p).inventoryRows.length;
  count.textContent=done+' / 5 подарков учтено';
  const st=active&&p.taskStates?.[active.taskId]?.status,open=!!active&&p.sceneState?.openedChestId===active.chestId&&p.sceneState?.pendingGiftId===active.giftId;
  if(!open||selected!==active?.giftId)selected=null;
  instruction.textContent=done===5?'Все пять подарков размещены. Опись и утверждение дела проверяет Министерство.':!active?'Режим просмотра.':config.mode==='repair'?'Восстановление: '+(open?'выберите витрину для подарка.':st==='solved'?'откройте сундук.':'повторите служебную проверку.'):open?'Выберите подарок и витрину или перетащите подарок.':st==='solved'?'Ответ принят. Нажмите на сундук, чтобы открыть его.':st==='pendingTeacher'?'Ожидается подтверждение преподавателя.':'Выберите доступный сундук и решите задачу.';
  for(const [i,b] of ROWS.entries()){
   const c=buttons.get(b.chestId),d=caseButtons.get(b.caseId),done=committed(p,b),isOpen=done||(open&&active===b),state=done?'Учтён':isOpen?'Открыт':active===b?st==='solved'?'Открыть':st==='pendingTeacher'?'На проверке':'Решить задачу':'Закрыт';
   const key=String(isOpen);if(c.dataset.art!==key){c.replaceChildren(chestArt(isOpen),el('span','ko-chest-label'));c.dataset.art=key}c.lastChild.textContent='Сундук '+(i+1)+' · '+state;
   c.setAttribute('aria-label',c.lastChild.textContent);c.disabled=busy||done||active!==b||st==='pendingTeacher'||!['ready','solved'].includes(st);c.classList.toggle('ko-active',active===b);
   if(d.dataset.placed!==String(done)){d.replaceChildren(caseArt(),...(done?[giftArt(b)]:[]),el('span','ko-case-label',b.name));d.dataset.placed=String(done)}
   d.setAttribute('aria-label',b.name+(done?', занято':', свободно'));d.disabled=busy||!open;d.classList.toggle('ko-filled',done);
  }
  if(item.dataset.gift!== (open?active.giftId:'')){item.replaceChildren();if(open)item.append(giftArt(active),el('span','ko-item-label',active.name));item.dataset.gift=open?active.giftId:''}
  item.hidden=!open;item.disabled=busy||!open;item.setAttribute('aria-pressed',String(!!selected));item.classList.toggle('ko-selected',!!selected);trayLabel.textContent=open?'Подарок в лотке':'Лоток подарков';
  status.textContent=message;
  if(done===5&&!completed){completed=true;const r=api.completeLocation(resultFor(p));if(!r.ok){completed=false;feedback('Опись пока не подтверждена. Попробуйте ещё раз.');}}else if(done<5)completed=false;
 }
 function render(nextProjection){if(dead)return;if(nextProjection)p=nextProjection;if(drag&&p.sceneState?.pendingGiftId!==drag.giftId)cancelDrag();draw()}
 draw();return {render,destroy(){if(dead)return;dead=true;cancelDrag();controller.abort();scene.remove()}}
}
