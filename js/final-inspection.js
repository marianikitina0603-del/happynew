// Four inspections of the same clearing; visual playback never manufactures a commit.
import {CHECKS,ROOMS} from './host.js';
import {createMusic,notesForBeat,BEAT,LOOP_BEATS,MUSIC_PRESET_ID} from '../modules/solovey/music.js';
const labels={route:'Указатель',music:'Музыкальная беседка',star:'Ёлка',gifts:'Витрины'};
const giftNames={gift_apple:'Молодильное яблоко',gift_mirror:'Волшебное зеркало',gift_tablecloth:'Скатерть-самобранка',gift_boots:'Сапоги-скороходы',gift_yarn:'Клубок-путеводитель'};
const instrumentNames={trumpet:'Мелодия',smallbells:'Высокие ноты',bigbell:'Акцент',drum:'Ритм',resonator:'Согласованное сопровождение'};
// Coordinates measured against the approved 1671 × 941 clearing, normalized to the stage.
const pos=[[4.6,88,26],[11.3,73,21],[17.2,65.6,18],[23.2,59.1,15],[29.1,54.1,13]];
const giftPos=[[65.9,63.1],[71.9,63.5],[77.9,64.1],[84.3,64.4],[91.3,64.5]];
const path='assets/props/';
const make=(tag,cls,text)=>{const x=document.createElement(tag);if(cls)x.className=cls;if(text!==undefined)x.textContent=text;return x};
function sprite(src,alt,cls='fi-sprite'){const x=make('img',cls);x.alt=alt;x.draggable=false;x.src='./'+src;return x}
function loaded(img){return new Promise((resolve,reject)=>{if(img.complete){img.naturalWidth?resolve():reject(Error('Не загружен ресурс: '+img.getAttribute('src')));return}const ok=()=>{img.removeEventListener('error',bad);resolve()};const bad=()=>{img.removeEventListener('load',ok);reject(Error('Не загружен ресурс: '+img.getAttribute('src')))};img.addEventListener('load',ok,{once:true});img.addEventListener('error',bad,{once:true})})}
function delay(ms,signal){return new Promise((resolve,reject)=>{if(signal.aborted)return reject(Error('Осмотр прерван'));const end=()=>{clearTimeout(timer);signal.removeEventListener('abort',cancel);resolve()};const cancel=()=>{clearTimeout(timer);reject(Error('Осмотр прерван'))};const timer=setTimeout(end,ms);signal.addEventListener('abort',cancel,{once:true})})}
function visualFrame(signal){return new Promise((resolve,reject)=>{if(signal.aborted)return reject(Error('Осмотр прерван'));let id2;const cancel=()=>{cancelAnimationFrame(id);if(id2!==undefined)cancelAnimationFrame(id2);reject(Error('Осмотр прерван'))};const id=requestAnimationFrame(()=>{id2=requestAnimationFrame(()=>{signal.removeEventListener('abort',cancel);resolve()})});signal.addEventListener('abort',cancel,{once:true})})}
export function renderFinal(root,{host,story,registry,muted,createScore=createMusic,sound=()=>{},refresh,goMap,message,dialogue,certificate}){
 const ctrl=new AbortController(),signal=ctrl.signal,music=createScore();let busy=false,disposed=false;
 const scene=make('section','fi-page');root.replaceChildren(scene);const heading=make('h2','', 'Новогодняя инспекция');scene.append(heading);
 const stage=make('div','fi-stage');const bg=sprite('assets/bg/final_clearing.webp','Праздничная поляна','fi-bg');stage.append(bg);scene.append(stage);
 const live=make('p','fi-live','Выберите объект для осмотра.');live.setAttribute('role','status');live.setAttribute('aria-live','polite');
 const actions=make('div','fi-controls'),groups={},d=host.derived;const buttons={};
 const add=(name,fn,disabled=false)=>{const b=make('button','',name);b.type='button';b.disabled=disabled;b.addEventListener('click',fn,{signal});actions.append(b);return b};
 function group(k){const g=make('div','fi-group fi-'+k);g.setAttribute('aria-label',labels[k]);stage.append(g);groups[k]=g;return g}
 const r=group('route'),routeNodes=[];const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox','0 0 100 100');svg.setAttribute('preserveAspectRatio','none');svg.setAttribute('class','fi-trail');svg.setAttribute('aria-hidden','true');r.append(svg);
 // The five route segments, signs and lanterns come only from canonical host records.
 const route=d.byRoom.auka;const start=[4,97];route.forEach((c,i)=>{const [x,y,h]=pos[i],prev=i?pos[i-1]:start;const line=document.createElementNS(svg.namespaceURI,'line');for(const [k,v] of Object.entries({x1:prev[0],y1:prev[1],x2:x,y2:y}))line.setAttribute(k,v);line.dataset.edge=c.actionId;line.setAttribute('class','fi-edge');svg.append(line);const n=make('div','fi-lantern');n.style.left=x+'%';n.style.top=y+'%';n.style.height=h+'%';n.style.width=(h*0.5625)+'%';n.dataset.light=c.payload.lightId;n.dataset.sign=c.payload.signId;const sign=make('span','fi-signboard');sign.append(sprite(path+'blank_sign.webp','Указатель','fi-sign'),make('span','fi-label',registry.signLabels[c.payload.signId]));n.append(sprite(path+'final_lantern.webp','Фонарь '+(i+1)),sign);if(d.checks.includes('route')){n.classList.add('fi-on');line.classList.add('fi-on')}r.append(n);routeNodes.push({n,line})});
 const m=group('music'),musicNodes=[];m.append(sprite(path+'final_music_base.webp','Музыкальная беседка','fi-music-base'));for(const c of d.byRoom.solovey){const id=c.payload.channelId;const n=make('div','fi-instrument');n.dataset.channel=id;n.dataset.setting=c.payload.settingId;n.append(sprite(path+'solovey_'+id+'.webp',instrumentNames[id]),make('span','fi-label',instrumentNames[id]));if(d.checks.includes('music'))n.classList.add('fi-on');m.append(n);musicNodes.push({id,n})}
 const st=group('star');const star=sprite(d.results.firebird.starMasterAsset,'Точная звезда из пяти лучей','fi-master');st.dataset.rays=d.results.firebird.placedRays.join(',');st.append(sprite('assets/fx/firebird_star_glow.webp','Сияние','fi-glow'),star);if(d.checks.includes('star'))st.classList.add('fi-on');
 const g=group('gifts'),giftNodes=[];for(const [i,c] of d.byRoom.koschei.entries()){const id=c.payload.giftId,n=make('div','fi-case'),[x,y]=giftPos[i];n.style.left=x+'%';n.style.top=y+'%';n.dataset.case=c.payload.caseId;n.dataset.gift=id;n.setAttribute('aria-label',giftNames[id]);n.append(sprite(path+id+'.webp',giftNames[id],'fi-gift'),make('span','fi-label',giftNames[id]));if(d.checks.includes('gifts'))n.classList.add('fi-on');g.append(n);giftNodes.push(n)}
 const keyOf=k=>JSON.stringify(host.derived.byRoom[ROOMS[CHECKS.indexOf(k)+1]]);
 const canInspect=k=>{const current=host.derived;return host.state.activeScene==='final'&&host.canExit()&&current.byRoom[ROOMS[CHECKS.indexOf(k)+1]].length===5&&current.commits===25&&current.solved===25};
 const updateButtons=()=>{for(const k of CHECKS)buttons[k].disabled=busy||host.derived.checks.includes(k);sign.disabled=busy||host.derived.checks.length!==4||host.state.finalActSigned;map.disabled=busy;talk.disabled=busy};
 async function inspect(k){if(busy||disposed||!canInspect(k))return;busy=true;updateButtons();const before=keyOf(k);live.textContent='Осмотр: '+labels[k];const short=matchMedia('(prefers-reduced-motion: reduce)').matches;
  try{
   await Promise.all([bg,...groups[k].querySelectorAll('img')].map(loaded));if(signal.aborted)throw Error('Осмотр прерван');
   if(k==='route'){for(const [i,{n,line}] of routeNodes.entries()){n.classList.add('fi-on');line.classList.add('fi-on');live.textContent=`Маршрут: ${i+1}/5 · ${registry.signLabels[n.dataset.sign]}`;await visualFrame(signal);await delay(short?100:350,signal)}}
   if(k==='music'){const result=host.derived.results.solovey;if(result.musicPresetId!==MUSIC_PRESET_ID)throw Error('Неверная партитура');music.setChannels(result.activeChannels);music.setMute(muted());if(!music.muted)void music.play();for(let i=0;i<LOOP_BEATS;i++){const notes=notesForBeat(i,result.activeChannels); // per-channel visual rhythm uses the original score's beat schedule
     for(const {id,n} of musicNodes){const q=i%4;const pulse=id==='trumpet'||id==='drum'||id==='smallbells'&&(q===1||q===3)||id==='bigbell'&&q===0||id==='resonator'&&(q===0||q===2);n.classList.toggle('fi-playing',pulse);n.classList.add('fi-on')}
     live.textContent=`Партитура: такт ${Math.floor(i/4)+1}/8, доля ${i%4+1}/4 · ${notes.length} нот`;await visualFrame(signal);await delay(BEAT*1000,signal)}music.stop();for(const {n} of musicNodes)n.classList.remove('fi-playing')}
   if(k==='star'){if(host.derived.results.firebird.placedRays.length!==5)throw Error('Не хватает лучей');st.classList.add('fi-on');live.textContent='Звезда установлена: 5/5 лучей';await visualFrame(signal);await delay(short?150:700,signal)}
   if(k==='gifts'){for(const [i,n] of giftNodes.entries()){n.classList.add('fi-on');live.textContent=`Опись: ${i+1}/5 · ${giftNames[n.dataset.gift]}`;await visualFrame(signal);await delay(short?100:300,signal)}}
   if(document.hidden||document.querySelector('dialog[open]'))throw Error('Осмотр прерван: вернитесь к поляне и повторите.');
   if(!canInspect(k)||keyOf(k)!==before)throw Error('Результат изменился. Повторите проверку.');
   const already=host.derived.checks.includes(k);const result=host.inspect(k);if(!result.ok)throw Error('Ведомство не подтвердило осмотр');message(host.unsaved?'Осмотр выполнен. Изменения не сохранены.':story.inspection[CHECKS.indexOf(k)][1]);refresh(true);if(!already&&k!=='music')sound('finale.'+k+'_check');
  }catch(e){if(!signal.aborted){live.textContent=String(e.message);message('Осмотр не зачтён: '+e.message);if(!host.canExit())goMap()}}
  finally{music.stop();busy=false;if(!disposed)updateButtons()}
 }
 for(const k of CHECKS)buttons[k]=add(labels[k]+(d.checks.includes(k)?' ✓':''),()=>void inspect(k),d.checks.includes(k));
 const sign=add('Подписать итоговый акт',()=>{if(!host.state.finalActSigned&&host.sign().ok){refresh(true);sound('ui.seal_final','finale.celebration');dialogue(true)}},d.checks.length!==4||host.state.finalActSigned);
 const talk=add('Диалог',()=>dialogue(host.state.finalActSigned));const map=add('К плану',goMap);
 if(host.state.finalActSigned){stage.classList.add('fi-festive');scene.append(make('p','fi-act','Веселиться разрешается. Дополнительному согласованию не подлежит. Праздничное настроение присутствует.'),make('p','fi-act','Министерство закрыто. Чудеса происходят без предварительной записи'));add('Музыка праздника',()=>{music.setChannels(host.derived.results.solovey.activeChannels);music.setMute(muted());if(!music.muted)void music.play();else message('Звук отключён. Праздник продолжается.')});add('Почётный мастер новогодних чудес',()=>{music.stop();certificate()})}
 // Full labels stay readable outside the scaled image (especially at 390px). No extra tasks or clicks.
 const contents=make('div','fi-contents');contents.setAttribute('aria-label','Состав осмотра');
 const summaries=[['Маршрут',route.map(c=>registry.signLabels[c.payload.signId]).join(' · ')],['Музыка',d.byRoom.solovey.map(c=>instrumentNames[c.payload.channelId]).join(' · ')],['Звезда',d.results.firebird.placedRays.length+' из 5 лучей'],['Подарки',d.byRoom.koschei.map(c=>giftNames[c.payload.giftId]).join(' · ')]];
 for(const [name,value] of summaries){const row=make('p','fi-content');row.append(make('strong','',name+': '),document.createTextNode(value));contents.append(row)}
 scene.append(live,actions,contents);function hidden(){if(document.hidden)music.stop()}document.addEventListener('visibilitychange',hidden,{signal});
 return {destroy(){disposed=true;ctrl.abort();music.destroy();scene.remove()}};
}
