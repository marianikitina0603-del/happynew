// Оригинальная партитура: 8 тактов, 4/4, C major, 100 BPM.
// Один общий транспорт, без записи AudioContext в сохранение.
export const MUSIC_PRESET_ID='newYearOriginal';
export const BEAT=.6, LOOP_BEATS=32;
const tune=[[72,76,79,76],[74,77,81,77],[76,79,84,79],[74,76,79,74],[72,76,79,81],[77,81,84,81],[76,74,71,74],[72,76,72,72]];
const chords=[[48,60,64,67],[50,62,65,69],[48,60,64,67],[55,59,62,67],[48,60,64,67],[53,60,65,69],[55,59,62,67],[48,60,64,67]];
export function notesForBeat(beat,channels){
 const b=((beat%32)+32)%32,m=Math.floor(b/4),q=b%4,ch=chords[m],out=[];
 const put=(id,n,kind,amp,len)=>{if(channels.includes(id))out.push({n,kind,amp,len});};
 put('trumpet',tune[m][q],'triangle',.043,.42);
 if(q===1||q===3)put('smallbells',tune[m][q]+12,'sine',.025,.23);
 if(q===0)put('bigbell',ch[0],'sine',.05,.48);
 put('drum',q%2===0?37:43,'triangle',.035,.10);
 if(q===0||q===2)for(const n of ch.slice(1))put('resonator',n,'sine',.014,.95);
 return out;
}
export function createMusic({Context=globalThis.AudioContext??globalThis.webkitAudioContext,onStatus=()=>{},clock=globalThis,volume=.65}={}){
 let level=Math.min(1,Math.max(0,Number.isFinite(volume)?volume:.65));let ctx=null,bus=null,limiter=null,timer=null,next=0,beat=0,channels=[],muted=true,playing=false,starting=false,disposed=false,token=0;
 const nodes=new Set();
 const report=s=>onStatus(s);
 function silence(){
  if(timer!==null){clock.clearInterval(timer);timer=null;}
  for(const item of nodes){try{item.o.stop();}catch{}try{item.o.disconnect();item.g.disconnect();}catch{}}
  nodes.clear();playing=false;starting=false;
 }
 function stop(){token++;silence();report('Остановлено');}
 function setChannels(ids){channels=[...new Set(ids)];if(!channels.length&&playing)stop();}
 function setMute(v){muted=!!v;if(muted){stop();report('Без звука');}else report('Звук разрешён — нажмите «Слушать»');}
 function tone(n,t){
  const o=ctx.createOscillator(),g=ctx.createGain(),item={o,g};nodes.add(item);
  o.type=n.kind;o.frequency.setValueAtTime(440*2**((n.n-69)/12),t);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(n.amp,t+.015);
  g.gain.exponentialRampToValueAtTime(.0001,t+n.len);o.connect(g);g.connect(bus);
  o.onended=()=>{nodes.delete(item);try{o.disconnect();g.disconnect();}catch{}};
  o.start(t);o.stop(t+n.len+.015);
 }
 function tick(){
  if(!playing||disposed||muted)return;
  try{
   if(ctx.state!=='running'){stop();report('Аудио недоступно; настройки сохранены');return;}
   if(next<ctx.currentTime-.1){const skipped=Math.ceil((ctx.currentTime-next)/BEAT);beat+=skipped;next+=skipped*BEAT;}
   while(next<ctx.currentTime+.16){for(const n of notesForBeat(beat,channels))tone(n,next);beat++;next+=BEAT;}
  }catch{stop();report('Аудио недоступно; настройки сохранены');}
 }
 async function play(){
  if(disposed||muted||!channels.length)return false;
  stop();const own=token;starting=true;report('Подготовка звука…');
  try{
   if(!Context)throw Error('Web Audio');
   if(!ctx){ctx=new Context();bus=ctx.createGain();bus.gain.value=level;limiter=ctx.createDynamicsCompressor();limiter.threshold.value=-16;limiter.knee.value=0;limiter.ratio.value=20;limiter.attack.value=.003;limiter.release.value=.15;bus.connect(limiter);limiter.connect(ctx.destination);}
   await ctx.resume();
   if(disposed||muted||own!==token)return false;
   if(ctx.state!=='running')throw Error('AudioContext suspended');
   starting=false;playing=true;beat=0;next=ctx.currentTime+.05;tick();if(!playing)return false;
   timer=clock.setInterval(tick,40);report('Воспроизведение · 8 тактов');return true;
  }catch{if(own===token&&!disposed){stop();report('Аудио недоступно; настройки сохранены');}return false;}
 }
 function destroy(){if(disposed)return;disposed=true;stop();try{bus?.disconnect();limiter?.disconnect();const closing=ctx?.close();closing?.catch(()=>{});}catch{}ctx=null;bus=null;limiter=null;}
 function setVolume(v){if(!Number.isFinite(v))return;level=Math.min(1,Math.max(0,v));if(bus){try{bus.gain.setTargetAtTime(level,ctx.currentTime,.065)}catch{bus.gain.value=level}}}
 return {play,stop,setMute,setChannels,setVolume,destroy,get muted(){return muted;},get playing(){return playing;},get starting(){return starting;}};
}
