// Production module. No lesson answers, storage, dialogue or reward authority here.
const labels=['Избушка','Поворот к поляне','Заснеженный ельник','Мостик через ручей','Перекрёсток к ёлке','Вход на поляну'];
export const nodes=Object.freeze([[.22,.74],[.32,.56],[.55,.59],[.66,.70],[.70,.43],[.81,.32]].map((xy,i)=>Object.freeze({id:'P'+i,x:xy[0],y:xy[1],label:labels[i]})));
const signLabels=['К поляне','Ельник','Мостик','К ёлке','Вход'];
const titles=['Тропа от избушки','Заснеженный ельник','Мостик через ручей','Перекрёсток','Вход на поляну'];
export const edges=Object.freeze(titles.map((title,i)=>Object.freeze({title,taskId:'auka-0'+(i+1),actionId:'edge0'+(i+1),from:'P'+i,to:'P'+(i+1),signId:'sign0'+(i+1),lightId:'light0'+(i+1)})));
const keys=['from','to','signId','lightId'];
export function validPayload(edge,p){return !!p&&typeof p==='object'&&!Array.isArray(p)&&Object.keys(p).length===4&&keys.every(k=>Object.hasOwn(p,k)&&p[k]===edge[k]);}
export function committedEdges(s){return edges.filter(e=>{const c=s?.completedActions?.[e.actionId],t=s?.taskStates?.[e.taskId];return t?.status==='committed'&&Number.isInteger(t.revision)&&t.revision>0&&c?.taskId===e.taskId&&c?.actionId===e.actionId&&c.revision===t.revision&&validPayload(e,c.payload);});}
export function routeResult(s){const done=committedEdges(s);return {routeEdges:done.map(e=>e.actionId),routeSigns:done.map(e=>s.completedActions[e.actionId].payload.signId),routeLights:done.map(e=>s.completedActions[e.actionId].payload.lightId)};}
export function nextEdge(s,mode='normal',repairIds=[]){if(mode==='view')return undefined;const done=committedEdges(s);return (mode==='repair'?repairIds.map(id=>edges.find(e=>e.actionId===id)).filter(Boolean):edges).find(e=>!done.includes(e));}
// Visibility is derived only from canonical commits. Repair keeps its endpoints available.
export function visibleNodeIds(s,mode='normal',repairIds=[]){
 const done=committedEdges(s);
 if(done.length===edges.length||mode==='view')return [];
 const passed=new Set(done.map(e=>e.from)),active=nextEdge(s,mode,repairIds);
 return nodes.filter(n=>!passed.has(n.id)||n.id===active?.from||n.id===active?.to).map(n=>n.id);
}
export function validateConfig(c){if(c.id!=='auka'||!['normal','repair','view'].includes(c.mode)||c.tasks?.length!==5||c.actions?.length!==5||edges.some((e,i)=>c.tasks[i].id!==e.taskId||c.tasks[i].actionId!==e.actionId||c.actions[i].roomId!=='auka'||c.actions[i].taskId!==e.taskId||c.actions[i].actionId!==e.actionId||!validPayload(e,c.actions[i].expectedPayload)))throw Error('Некорректная конфигурация Ауки');if(c.mode==='repair'&&(!Array.isArray(c.repairActionIds)||!c.repairActionIds.length||c.repairActionIds.some((id,i)=>!edges.some(e=>e.actionId===id)||(i>0&&id<=c.repairActionIds[i-1]))))throw Error('Некорректный список восстановления');}
const el=(tag,cls='',text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n};
const svgEl=(tag,attrs)=>{const n=document.createElementNS('http://www.w3.org/2000/svg',tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,v);return n};
const asset=p=>new URL('../../assets/'+p,import.meta.url).href;
function sprite(parent,path,cls,fallback){const wrap=el('span','au-sprite '+cls),img=el('img'),alt=el('span','au-fallback',fallback);alt.hidden=true;img.alt='';img.draggable=false;img.addEventListener('error',()=>{img.hidden=true;alt.hidden=false;wrap.classList.add('au-missing');},{once:true});wrap.append(img,alt);parent.append(wrap);img.src=asset(path);return wrap;}
function button(text,fn){const b=el('button','',text);b.type='button';b.addEventListener('click',fn);return b;}
function place(n,x,y){n.style.left=x*100+'%';n.style.top=y*100+'%';}
const getNode=id=>nodes.find(n=>n.id===id);
const signText=id=>signLabels[Number(id.slice(-2))-1];
const pathShape=(a,b)=>'M '+a.x*1600+' '+a.y*900+' L '+b.x*1600+' '+b.y*900;
export function mount(root,config,savedState,api){
 validateConfig(config);
 let s=structuredClone(savedState??{}),dead=false,busy=false,requested=false,errors=0,lastStep=null,gesture=null,suppress=false,preview=null;
 const repair=config.repairActionIds??[];
 const active=()=>nextEdge(s,config.mode,repair);
 const status=e=>s.taskStates?.[e?.taskId]?.status;
 const solved=e=>status(e)==='solved';
 const selection=()=>{const e=active(),p=s.sceneState??{};return e&&solved(e)&&p.pendingFrom===e.from?{from:p.pendingFrom,to:p.pendingTo===e.to?p.pendingTo:null}: {from:null,to:null};};
 const shell=el('section','au-room');shell.setAttribute('aria-label','Картографическая комната');root.append(shell);
 const stage=el('div','au-stage');shell.append(stage);sprite(stage,'bg/auka_room.webp','au-bg','Картографическая комната');
 const head=el('header','au-head');head.append(el('h2','','Куда ведёт согласованная тропа?'));const counter=el('p');head.append(counter);stage.append(head);
 const hero=sprite(stage,'characters/auka_idle.webp','au-hero','Аука');const peek=sprite(stage,'characters/auka_peek.webp','au-peek','Аука');const hint=sprite(stage,'characters/auka_hint.webp','au-hint','Аука');const proud=sprite(stage,'characters/auka_proud.webp','au-proud','Аука');
 const board=el('div','au-board');board.setAttribute('aria-label','Настольный макет леса');stage.append(board);
 const diorama=sprite(board,'props/auka_diorama.webp','au-diorama','Схематический макет леса');
 // Current approved diorama already contains the fixed bridge. A separate bridge is shown only in fallback mode.
 const bridge=sprite(board,'props/auka_bridge.webp','au-bridge','Мостик');place(bridge,.61,.645);
 const lines=svgEl('svg',{viewBox:'0 0 1600 900','aria-hidden':'true',class:'au-lines'});board.append(lines);
 const committedLayer=el('div','au-objects');board.append(committedLayer);
 const nodeButtons=nodes.map(n=>{const b=button(n.id,()=>chooseNode(n.id));b.className='au-node';b.dataset.node=n.id;b.setAttribute('aria-label',n.id+' — '+n.label);sprite(b,'props/auka_marker.webp','au-marker','');const lab=el('span','au-node-label',n.label);b.append(lab);place(b,n.x,n.y);board.append(b);return b;});
 const progress=el('div','au-progress');shell.append(progress);
 const cards=edges.map(e=>{const b=button(e.title,()=>void request(e));b.dataset.task=e.taskId;const st=el('small');b.append(st);progress.append(b);return {e,b,st};});
 const work=el('section','au-work');shell.append(work);const nodeList=el('div','au-node-list');nodeList.setAttribute('aria-label','Выбор точки маршрута без перетаскивания');shell.insertBefore(nodeList,work);nodeList.style.margin='.2rem .75rem .75rem';const refs=nodes.map(n=>{const b=button(n.id+' — '+n.label,()=>chooseNode(n.id));b.className='au-node-ref';b.dataset.refNode=n.id;nodeList.append(b);return b;});const live=el('p','au-live');live.setAttribute('role','status');live.setAttribute('aria-live','polite');shell.append(live);
 const tell=m=>{if(!dead){live.textContent=m;api.feedback(m);}};
 const locked=()=>dead||busy||!active()||!solved(active());
 function save(from,to){try{const r=api.saveSceneState({pendingFrom:from,pendingTo:to,pendingSignId:null});if(r?.ok===true)return true;}catch{}tell('Выбор не сохранён. Повторите попытку.');return false;}
 function wrong(m){api.sound?.('ui.action_wrong');errors++;save(null,null);paint();tell(m+(errors>=2?' Допустимая точка подсвечена.':''));}
 function chooseNode(id){if(locked())return;const e=active(),p=selection();if(!p.from){if(id!==e.from){wrong('Выберите исходную точку текущего участка.');return;}if(save(id,null))tell('Теперь выберите следующую точку.');return;}if(id!==e.to){wrong('Неверная точка. Подтверждённый маршрут сохранён.');return;}if(save(p.from,id)){tell('Участок выбран. Подберите указатель.');work.querySelector('[data-sign]')?.focus();}}
 function connect(from,to){if(locked())return;const e=active();if(from!==e.from||to!==e.to){wrong('Неверное соединение. Выберите точки по схеме.');return;}if(save(from,to)){tell('Участок выбран. Подберите указатель.');work.querySelector('[data-sign]')?.focus();}}
 async function request(e){if(dead||busy||active()!==e||solved(e)||status(e)==='pendingTeacher')return;busy=true;paint();try{const r=await api.requestTask(e.taskId);if(dead)return;if(r?.status==='correct')tell('Учебная проверка пройдена. Соедините точки и выберите знак.');else if(r?.status==='pendingTeacher')tell('Ожидается подтверждение преподавателя.');else if(r?.status==='incorrect')tell('Ответ требует уточнения.');else if(r?.status==='cancelled')tell('Проверка закрыта. Можно открыть её снова.');}catch{tell('Не удалось открыть задачу. Повторите попытку.');}finally{busy=false;if(!dead){paint();if(solved(active()))nodeButtons.find(b=>b.dataset.node===active().from)?.focus();else cards.find(c=>c.e===active())?.b.focus();finish();}}}
 function chooseSign(id){if(locked())return;const e=active(),p=selection();if(p.from!==e.from||p.to!==e.to)return;if(id!==e.signId){api.sound?.('ui.action_wrong');errors++;paint();tell('Неверный указатель. Ответ и выбранный участок сохранены.');work.querySelector('[data-sign]')?.focus();return;}
 // Payload reflects the actual selected nodes and sign; lamp belongs to the validated edge.
 const payload={from:p.from,to:p.to,signId:id,lightId:e.lightId};
 busy=true;paint();try{const r=api.commitAction(e.actionId,payload);if(r?.ok===true)tell('Участок принят: установлен знак и зажжён фонарь.');else tell(r?.reason==='alreadyCommitted'?'Участок уже принят.':'Действие не принято. Повторите выбор.');}catch{tell('Не удалось подтвердить действие.');}finally{busy=false;paint();cards.find(c=>c.e===active())?.b.focus();finish();}}
 function finish(){if(dead||busy||requested||config.mode==='view'||committedEdges(s).length!==5)return;requested=true;try{const r=api.completeLocation(routeResult(s));if(r?.ok!==true){requested=false;tell('Маршрут ожидает подтверждения ведомством.');}}catch{requested=false;tell('Не удалось передать маршрут.');}}
 function paint(){if(dead)return;const e=active(),done=committedEdges(s),p=selection();if(lastStep!==e?.actionId){errors=0;lastStep=e?.actionId;}counter.textContent='Участки: '+done.length+' / 5'+(config.mode==='repair'?' • Восстановление':'');hero.hidden=done.length===5||errors>=2||!!(e&&solved(e));peek.hidden=!(e&&solved(e)&&errors<2);hint.hidden=errors<2||done.length===5;proud.hidden=done.length!==5;
 for(const {e:d,b,st} of cards){const accepted=done.includes(d);b.disabled=busy||d!==e||solved(d)||status(d)==='pendingTeacher';b.classList.toggle('au-current',d===e);b.classList.toggle('au-done',accepted);st.textContent=accepted?'Принято':d!==e?'Ожидает':status(d)==='pendingTeacher'?'На проверке':solved(d)?'Выбор маршрута':'Открыть задачу';}
 const visible=new Set(visibleNodeIds(s,config.mode,repair));
 nodeList.hidden=!e||!solved(e);for(const b of [...nodeButtons,...refs]){const id=b.dataset.node??b.dataset.refNode;b.hidden=!visible.has(id);b.disabled=b.hidden||locked();b.classList.toggle('au-selected',id===p.from||id===p.to);b.classList.toggle('au-target-hint',!!e&&errors>=2&&id===(p.from?e.to:e.from));b.setAttribute('aria-pressed',String(id===p.from||id===p.to));}
 lines.replaceChildren();preview=null;committedLayer.replaceChildren();for(const d of done){const a=getNode(d.from),b=getNode(d.to);lines.append(svgEl('path',{d:pathShape(a,b),class:'au-route','data-edge':d.actionId}));const x=(a.x+b.x)/2,y=(a.y+b.y)/2;const sign=sprite(committedLayer,'props/auka_sign.webp','au-sign','');sign.dataset.signPlaced=d.signId;place(sign,x-.025,y-.07);sign.append(el('span','au-sign-text',signText(d.signId)));const lamp=sprite(committedLayer,'props/auka_lantern.webp','au-light','◆');lamp.dataset.light=d.lightId;place(lamp,x+.035,y+.025);}
 if(p.from&&p.to)lines.append(svgEl('path',{d:pathShape(getNode(p.from),getNode(p.to)),class:'au-pending'}));
 work.replaceChildren();if(!e){work.append(el('h3','',done.length===5?'Маршрут собран':'Ожидается решение ведомства'));if(done.length===5&&config.mode!=='view')work.append(button('Передать маршрут ведомству',()=>{requested=false;finish();}));return;}
 work.append(el('h3','',e.title));if(!solved(e)){work.append(el('p','',status(e)==='pendingTeacher'?'Дождитесь проверки преподавателем.':'Откройте задачу текущего участка.'));return;}
 work.append(el('p','','Откуда: '+getNode(e.from).label+'. Куда: '+getNode(e.to).label+'. Выберите начало и конец на макете или перетащите между точками.'));
 if(p.to){work.append(el('p','','Выберите подходящую надпись указателя.'));const choices=el('div','au-choices');const i=edges.indexOf(e);const wrongId=edges[(i+2)%5].signId;for(const id of i%2?[e.signId,wrongId]:[wrongId,e.signId]){const b=button(signText(id),()=>chooseSign(id));b.dataset.sign=id;b.disabled=busy;choices.append(b);}work.append(choices);}
 }
 const down=ev=>{suppress=false;const b=ev.target.closest('[data-node]');if(!b||locked()||ev.isPrimary===false||ev.button!==0)return;gesture={id:ev.pointerId,from:b.dataset.node,x:ev.clientX,y:ev.clientY,moved:false};try{board.setPointerCapture(ev.pointerId);}catch{}};
 const move=ev=>{if(gesture?.id!==ev.pointerId)return;if(Math.hypot(ev.clientX-gesture.x,ev.clientY-gesture.y)>7)gesture.moved=true;if(!gesture.moved)return;const r=board.getBoundingClientRect(),a=getNode(gesture.from);preview?.remove();preview=svgEl('path',{d:'M '+a.x*1600+' '+a.y*900+' L '+(ev.clientX-r.left)/r.width*1600+' '+(ev.clientY-r.top)/r.height*900,class:'au-pending'});lines.append(preview);};
 const cancel=()=>{gesture=null;preview?.remove();preview=null;};
 const up=ev=>{if(gesture?.id!==ev.pointerId)return;const g=gesture;cancel();if(!g.moved){const hit=document.elementFromPoint(ev.clientX,ev.clientY)?.closest('[data-node]');if(hit&&board.contains(hit)&&hit.dataset.node===g.from){suppress=true;chooseNode(g.from);}return;}suppress=true;const hit=document.elementFromPoint(ev.clientX,ev.clientY)?.closest('[data-node]');connect(g.from,hit&&board.contains(hit)?hit.dataset.node:null);};
 const click=ev=>{if(suppress&&ev.detail>0){suppress=false;ev.preventDefault();ev.stopImmediatePropagation();}};
 board.addEventListener('pointerdown',down);board.addEventListener('pointermove',move);board.addEventListener('pointerup',up);board.addEventListener('pointercancel',cancel);board.addEventListener('lostpointercapture',cancel);board.addEventListener('click',click,true);
 function render(next){if(dead)return;if(next!==undefined){const focused=document.activeElement?.dataset?.sign;s=structuredClone(next);if(committedEdges(s).length!==5)requested=false;paint();if(focused)work.querySelector('[data-sign="'+focused+'"]')?.focus();}else paint();finish();}
 paint();finish();return {render,destroy(){dead=true;cancel();board.removeEventListener('pointerdown',down);board.removeEventListener('pointermove',move);board.removeEventListener('pointerup',up);board.removeEventListener('pointercancel',cancel);board.removeEventListener('lostpointercapture',cancel);board.removeEventListener('click',click,true);shell.remove();}};
}
