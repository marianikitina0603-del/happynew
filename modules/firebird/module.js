// Firebird v1.4 — production module; no demo imports.
export const MASTER='assets/props/firebird_star_master.webp';
export const RAYS=Object.freeze(['верхний','верхний правый','нижний правый','нижний левый','верхний левый'].map((name,i)=>Object.freeze({name,rayId:'ray0'+(i+1),targetId:'slot0'+(i+1),taskId:'firebird-0'+(i+1)})));
const TITLES=['Добровольное предоставление пера','Подлинность сияния','Отсутствие возгорания','Декоративный огонь','Соответствие верхушке'];
const ROOT=new URL('../../',import.meta.url);
const url=p=>new URL(p,ROOT).href;
const CENTER=[.5,.523], RADIUS=.129;
// Measured visual anchors on the existing 1254x1254 master; masks use pixel centers.
// Every source pixel belongs to exactly one layer, including the original transparent padding.
export const ANCHORS=[[.5,.23],[.79,.445],[.70,.79],[.30,.79],[.21,.445]];
export function owner(x,y,w,h){
 const dx=(x+.5)/w-CENTER[0],dy=(y+.5)/h-CENTER[1];
 if(Math.hypot(dx,dy)<=RADIUS)return 0;
 const a=(Math.atan2(dx,-dy)*180/Math.PI+360+36)%360;
 return 1+Math.floor(a/72);
}
export function splitPixels(data,w,h){
 if(data.length!==w*h*4||w!==h||w<=0)throw Error('Мастер звезды должен быть квадратным');
 const layers=Array.from({length:6},()=>new Uint8ClampedArray(data.length));
 const bounds=Array.from({length:6},()=>[w,h,0,0]);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const k=owner(x,y,w,h),i=(y*w+x)*4,d=layers[k];d.set(data.subarray(i,i+4),i);
  if(data[i+3]){const b=bounds[k];b[0]=Math.min(b[0],x);b[1]=Math.min(b[1],y);b[2]=Math.max(b[2],x+1);b[3]=Math.max(b[3],y+1);}
 }
 if(bounds.some(b=>b[2]<=b[0]||b[3]<=b[1]))throw Error('Не все шесть частей имеют видимые пиксели');
 const boxes=bounds.map(b=>[b[0]/w,b[1]/h,(b[2]-b[0])/w,(b[3]-b[1])/h]);
 return {layers,boxes};
}
export function hitSlot(x,y,zone=.11){
 if(!Number.isFinite(x)||!Number.isFinite(y)||x<0||x>1||y<0||y>1)return null;
 let best=-1,d=Infinity;ANCHORS.forEach(([a,b],i)=>{const n=Math.hypot(x-a,y-b);if(n<d){best=i;d=n;}});
 return d<=zone?RAYS[best].targetId:null;
}
export function validPayload(p,b){return !!p&&Object.keys(p).length===2&&p.rayId===b.rayId&&p.targetId===b.targetId;}
export function committed(s,b){const c=s.completedActions?.[b.rayId],t=s.taskStates?.[b.taskId];return !!(c&&c.taskId===b.taskId&&c.actionId===b.rayId&&t?.status==='committed'&&Number.isInteger(t.revision)&&t.revision>0&&c.revision===t.revision&&validPayload(c.payload,b));}
export function current(c,s){return c.mode==='view'?undefined:RAYS.find(b=>!committed(s,b)&&(c.mode!=='repair'||c.repairActionIds.includes(b.rayId)));}
export function resultFor(s){return {placedRays:RAYS.filter(b=>committed(s,b)).map(b=>b.rayId),starMasterAsset:MASTER};}
export function validateConfig(c){
 if(c.id!=='firebird'||c.rewardId!=='starCertificate'||!['normal','repair','view'].includes(c.mode)||c.tasks?.length!==5||c.actions?.length!==5||!RAYS.every((b,i)=>c.tasks[i].id===b.taskId&&c.tasks[i].actionId===b.rayId&&c.actions[i].roomId==='firebird'&&c.actions[i].taskId===b.taskId&&c.actions[i].actionId===b.rayId&&validPayload(c.actions[i].expectedPayload,b)))throw Error('Некорректная конфигурация Жар-птицы');
 if(c.mode==='repair'&&(!Array.isArray(c.repairActionIds)||!c.repairActionIds.length||!c.repairActionIds.every((id,i,a)=>RAYS.some(b=>b.rayId===id)&&(!i||a[i-1]<id))))throw Error('Некорректная очередь repair');
 if(c.starMasterAsset!==undefined&&c.starMasterAsset!==MASTER)throw Error('Неизвестный мастер звезды');
 if(c.snapZone!==undefined&&(!Number.isFinite(c.snapZone)||c.snapZone<.04||c.snapZone>.16))throw Error('Зона притяжения должна быть 0,04–0,16');
}
const el=(tag,cls,txt)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(txt!==undefined)n.textContent=txt;return n;};
const btn=(txt,cls,fn)=>{const n=el('button',cls,txt);n.type='button';n.onclick=fn;return n;};
function image(path,cls){const i=el('img',cls);i.alt='';i.draggable=false;i.onerror=()=>{i.hidden=true;i.classList.add('fb-missing');};i.src=url(path);return i;}
function makeCanvas(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c;}
export async function loadParts(){
 const im=new Image();im.src=url(MASTER);await im.decode();
 const w=im.naturalWidth,h=im.naturalHeight,c=makeCanvas(w,h),ctx=c.getContext('2d',{willReadFrequently:true});ctx.drawImage(im,0,0);
 const src=ctx.getImageData(0,0,w,h),{layers,boxes}=splitPixels(src.data,w,h);
 // Full-size lossless PNG layers in memory; no crop or rotation. Verify visible pixels before use.
 const parts=layers.map(d=>{const a=makeCanvas(w,h);a.getContext('2d').putImageData(new ImageData(d,w,h),0,0);return a;});
 const joined=makeCanvas(w,h),j=joined.getContext('2d',{willReadFrequently:true});parts.forEach(p=>j.drawImage(p,0,0));
 const out=j.getImageData(0,0,w,h).data;let difference=0;
 for(let i=0;i<out.length;i+=4){if(out[i+3]!==src.data[i+3]||out[i+3]&&[0,1,2].some(k=>out[i+k]!==src.data[i+k]))difference++;}
 // Canvas premultiplied-alpha roundtrip can introduce rounding on semitransparent edge pixels.
 // Keep diagnostic data for QA; offline WebP export is the authoritative straight-RGBA test.
 const names=['center',...RAYS.map(r=>r.rayId)];
 const sources=await Promise.all(parts.map(async(p,k)=>{
  const path='assets/props/firebird/'+names[k]+'.webp',candidate=new Image();
  candidate.src=url(path);
  try{await candidate.decode();if(candidate.naturalWidth!==w||candidate.naturalHeight!==h)throw Error('Размер');
   const q=makeCanvas(w,h),qc=q.getContext('2d',{willReadFrequently:true});qc.drawImage(candidate,0,0);
   const v=qc.getImageData(0,0,w,h).data,expected=p.getContext('2d').getImageData(0,0,w,h).data;
   for(let i=0;i<v.length;i+=4)if(v[i+3]!==expected[i+3]||v[i+3]&&[0,1,2].some(j=>v[i+j]!==expected[i+j]))throw Error('Пиксели');
   return url(path);
  }catch{return p.toDataURL('image/png');}
 }));
 return {sources,boxes,width:w,height:h,difference,exported:sources.filter(s=>!s.startsWith('data:')).length};
}
export function mount(root,config,savedState,api){
 validateConfig(config);
 let state=savedState,dead=false,busy=false,completeSent=false,drag=null,parts=null,notice='',selected=null,errors=0,masterFailed=false,clickTimer=null;
 const zone=config.snapZone??.11;
 const shell=el('section','fb-game'),heading=el('h2','','Перья строгой отчётности'),count=el('strong','fb-count'),head=el('header','fb-head');head.append(heading,count);
 const stage=el('div','fb-stage'),bg=image('assets/bg/firebird_room.webp','fb-bg'),hero=image('assets/characters/firebird_idle.webp','fb-hero');
 stage.append(bg,hero);
 const board=el('div','fb-board');board.setAttribute('aria-label','Основа новогодней звезды');
 const glow=image('assets/fx/firebird_star_glow.webp','fb-glow');board.append(glow);
 const center=el('div','fb-center fb-layer');center.append(el('span','fb-center-fallback','◆'));board.append(center);
 const master=image(MASTER,'fb-master fb-layer');master.hidden=true;board.append(master);
 const slots=RAYS.map((b,i)=>{
  const layer=el('div','fb-layer fb-ray');layer.hidden=true;board.append(layer);
  const target=btn(String(i+1),'fb-target',()=>place(b.targetId));target.dataset.slot=b.targetId;target.setAttribute('aria-label','Место '+(i+1)+': '+b.name);
  target.style.left=ANCHORS[i][0]*100+'%';target.style.top=ANCHORS[i][1]*100+'%';target.style.width=zone*200+'%';target.style.height=zone*200+'%';
  const arrow=el('span','fb-arrow','↓');arrow.setAttribute('aria-hidden','true');target.append(arrow);board.append(target);return {layer,target,arrow};
 });
 stage.append(board);
 const tray=el('div','fb-tray'),piece=btn('','fb-piece',()=>{if(suppressClick){suppressClick=false;return;}choose();});piece.setAttribute('aria-label','Выбрать разблокированный луч');piece.setAttribute('aria-pressed','false');
 const preview=el('div','fb-preview');piece.append(preview);const trayLabel=el('span','fb-tray-label','Лоток лучей');tray.append(trayLabel,piece);stage.append(tray);
 const cards=el('div','fb-cards'),buttons=RAYS.map((b,i)=>{const n=btn('','fb-card',()=>request(b));n.dataset.task=b.taskId;cards.append(n);return n;});
 const alt=el('div','fb-alt');const altSelect=btn('Выбрать луч','',choose);alt.append(altSelect);
 const altTargets=RAYS.map((b,i)=>{const n=btn('Место '+(i+1)+': '+b.name,'',()=>place(b.targetId));alt.append(n);return n;});
 const status=el('p','fb-status');status.setAttribute('role','status');status.setAttribute('aria-live','polite');
 const diagnostic=el('p','fb-diagnostic','Загрузка графики…');diagnostic.hidden=config.showDiagnostics!==true;if(!diagnostic.hidden)diagnostic.setAttribute('role','status');
 shell.append(head,stage,cards,alt,status,diagnostic);root.replaceChildren(shell);
 const say=m=>{if(!dead){notice=m;status.textContent=m;api.feedback(m);}};
 function sync(){const b=current(config,state),solved=b&&state.taskStates[b.taskId]?.status==='solved';selected=solved&&state.sceneState?.selectedRayId===b.rayId?b.rayId:null;errors=solved&&Number.isSafeInteger(state.sceneState?.placementErrors)?Math.max(0,state.sceneState.placementErrors):0;}
 function patch(p){const r=api.saveSceneState(p);if(!r?.ok){say('Не удалось сохранить выбор. Повторите действие.');return false;}return true;}
 function choose(){const b=current(config,state);if(dead||busy||!b||state.taskStates[b.taskId]?.status!=='solved')return false;if(selected!==b.rayId&&!patch({selectedRayId:b.rayId}))return false;say('Луч выбран. Укажите подходящее место.');return true;}
 function wrong(){const b=current(config,state);if(!b||selected!==b.rayId)return;patch({selectedRayId:b.rayId,placementErrors:Math.min(Number.MAX_SAFE_INTEGER,errors+1)});say('Сияние требует дополнительного согласования. Луч остался в лотке.');draw();}
 function place(targetId){const b=current(config,state);if(dead||busy||!b||selected!==b.rayId||state.taskStates[b.taskId]?.status!=='solved')return;
  const occupied=RAYS.some(r=>r.targetId===targetId&&committed(state,r));
  if(occupied||targetId!==b.targetId){wrong();return;}
  busy=true;try{const r=api.commitAction(b.rayId,{rayId:selected,targetId});if(r?.ok){say('Луч установлен.');}else if(r?.reason!=='alreadyCommitted'){say('Действие не подтверждено. Повторите установку.');}}catch{say('Не удалось подтвердить действие.');}finally{busy=false;draw();}
 }
 async function request(b){if(dead||busy||current(config,state)!==b)return;
  const st=state.taskStates[b.taskId]?.status;if(st!=='ready'&&st!=='pendingTeacher')return;
  busy=true;draw();try{const r=await api.requestTask(b.taskId);if(dead)return;if(r.status==='correct')say('Проверка пройдена. Выберите луч и установите его.');else if(r.status==='pendingTeacher')say('Ожидается подтверждение преподавателя.');else if(r.status==='incorrect')say('Ответ требует уточнения.');}catch{say('Не удалось открыть задачу.');}finally{busy=false;if(!dead)draw();}
 }
 let suppressClick=false;
 function dragStart(e){if(e.button!==0||!e.isPrimary||drag||!choose())return;
  const rect=preview.getBoundingClientRect();drag={id:e.pointerId,x:e.clientX,y:e.clientY,moved:false,fx:(e.clientX-rect.left)/rect.width,fy:(e.clientY-rect.top)/rect.height,ghost:null};
  piece.setPointerCapture(e.pointerId);
 }
 function move(e){if(!drag||drag.id!==e.pointerId)return;const d=drag;if(!d.moved&&Math.hypot(e.clientX-d.x,e.clientY-d.y)<6)return;d.moved=true;
  if(!d.ghost){d.ghost=preview.cloneNode(true);d.ghost.className='fb-preview fb-ghost';shell.append(d.ghost);}
  const rect=board.getBoundingClientRect(),size=rect.width;Object.assign(d.ghost.style,{width:size+'px',height:size+'px',left:e.clientX-size*d.fx+'px',top:e.clientY-size*d.fy+'px'});
 }
 function end(e,cancel=false){if(!drag||drag.id!==e.pointerId)return;const d=drag;drag=null;d.ghost?.remove();if(piece.hasPointerCapture(e.pointerId))piece.releasePointerCapture(e.pointerId);if(cancel)return;
  if(d.moved){suppressClick=true;clearTimeout(clickTimer);clickTimer=setTimeout(()=>{suppressClick=false;clickTimer=null;},0);const r=board.getBoundingClientRect(),b=current(config,state);if(!b)return;
   // Dragged anchor (not just pointer) is measured in current board coordinates; no scale-dependent pixels.
   const a=ANCHORS[RAYS.indexOf(b)],x=(e.clientX-r.left)/r.width+a[0]-d.fx,y=(e.clientY-r.top)/r.height+a[1]-d.fy;
   place(hitSlot(x,y,zone));}
 }
 const abort=new AbortController(),opt={signal:abort.signal};
 piece.addEventListener('pointerdown',dragStart,opt);piece.addEventListener('pointermove',move,opt);piece.addEventListener('pointerup',e=>end(e),opt);piece.addEventListener('pointercancel',e=>end(e,true),opt);piece.addEventListener('lostpointercapture',e=>end(e,true),opt);
 shell.addEventListener('keydown',e=>{if(e.key==='Escape'&&selected&&!busy){if(drag){drag.ghost?.remove();const id=drag.id;drag=null;if(piece.hasPointerCapture(id))piece.releasePointerCapture(id);}patch({selectedRayId:null});say('Выбор снят.');}},opt);
 function fill(n,index){const source=parts?.sources[index];if(n.dataset.part===String(index)&&n.dataset.real===String(!!source))return;n.dataset.part=String(index);n.dataset.real=String(!!source);n.replaceChildren();if(source){const im=el('img','fb-part');im.alt='';im.draggable=false;im.src=source;n.append(im);}else if(index===0)n.append(el('span','fb-center-fallback','◆'));else {const f=el('span','fb-ray-fallback','');const a=ANCHORS[index-1];f.style.left=a[0]*100+'%';f.style.top=a[1]*100+'%';f.style.transform='translate(-50%,-50%) rotate('+((index-1)*72)+'deg)';n.append(f);}}
 function draw(){if(dead)return;const b=current(config,state),done=resultFor(state).placedRays,solved=!!b&&state.taskStates[b.taskId]?.status==='solved',all=done.length===5;
  count.textContent=done.length+' / 5 лучей';glow.style.opacity=String(done.length*.18);board.style.setProperty('--fb-light',String(done.length/5));fill(center,0);
  master.hidden=!all||masterFailed;center.hidden=all&&!masterFailed;
  RAYS.forEach((r,i)=>{const p=slots[i],placed=done.includes(r.rayId),hint=selected===r.rayId;fill(p.layer,i+1);p.layer.hidden=!placed||(all&&!masterFailed);p.target.hidden=all;p.target.classList.toggle('fb-occupied',placed);p.target.classList.toggle('fb-hint',hint);p.target.classList.toggle('fb-strong',hint&&errors>=2);p.arrow.hidden=!(hint&&errors>=2);p.target.disabled=!selected||busy;p.target.setAttribute('aria-label','Место '+(i+1)+': '+r.name+(placed?', занято':'')+(hint&&errors>=2?', усиленная подсказка':''));
   const st=state.taskStates[r.taskId]?.status;buttons[i].textContent='ВП-0'+(i+1)+' · '+TITLES[i]+' — '+(placed?'установлен':st==='solved'?'луч доступен':st==='pendingTeacher'?'ожидает учителя':b===r?'открыть задачу':'закрыто');buttons[i].disabled=busy||b!==r||!['ready','pendingTeacher'].includes(st);altTargets[i].disabled=!selected||busy;});
  piece.disabled=!solved||busy;piece.hidden=!solved;piece.setAttribute('aria-pressed',String(!!selected));altSelect.disabled=!solved||busy;alt.hidden=all;trayLabel.textContent=all?'Звезда собрана':solved?'Лоток: луч '+b.name:'Луч пока заблокирован';if(solved)fill(preview,RAYS.indexOf(b)+1);
  if(!notice)status.textContent=all?'Пять лучей подтверждены.':solved?'Выберите луч и его место.':'Откройте очередную карточку сертификации.';
  if(all&&!completeSent){completeSent=true;try{const r=api.completeLocation(resultFor(state));if(!r?.ok){completeSent=false;say('Итог пока не подтверждён host.');}}catch{completeSent=false;say('Итог пока не подтверждён host.');}}
 }
 master.addEventListener('error',()=>{masterFailed=true;draw();},opt);
 function render(next){if(dead)return;state=next;sync();draw();}
 sync();draw();
 loadParts().then(p=>{if(dead)return;parts=p;diagnostic.textContent=p.difference?'Слои из мастера; обнаружено отличий при Canvas-композиции: '+p.difference+'. Требуется проверка экспорта.':'Слои исходной звезды совпали при Canvas-композиции. Проверено отдельных WebP: '+p.exported+'/6.';diagnostic.dataset.boxes=JSON.stringify(p.boxes);if(p.difference||p.exported!==6)console.warn('[firebird]',diagnostic.textContent);draw();}).catch(()=>{if(!dead){diagnostic.textContent='Графика звезды недоступна: включена условная схема. Требуется проверка ресурсов перед выпуском.';console.warn('[firebird]',diagnostic.textContent);draw();}});
 return {render,destroy(){dead=true;abort.abort();clearTimeout(clickTimer);drag?.ghost?.remove();if(drag&&piece.hasPointerCapture(drag.id))piece.releasePointerCapture(drag.id);drag=null;shell.remove();}};
}
