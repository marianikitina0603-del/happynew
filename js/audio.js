// Explicit gesture only; stop() also cancels a pending AudioContext.resume().
export class AudioManager {
 #nodes=new Set(); #ctx=null; #generation=0;
 muted=true;
 setMute(v){this.muted=!!v;if(v)this.stop()}
 async play(channels){
  if(this.muted)return false;
  this.stop();
  const generation=this.#generation;
  try {
   const c=this.#ctx??=new AudioContext();
   await c.resume();
   if(this.muted||generation!==this.#generation)return false;
   const notes=[261.63,329.63,392,329.63,293.66,349.23,440,392];
   const start=c.currentTime+.03;
   for(let i=0;i<notes.length;i++)for(let j=0;j<channels.length;j++){
    const o=c.createOscillator(),g=c.createGain();
    o.type=j===3?'triangle':'sine';
    o.frequency.value=notes[i]*(j===1?2:j===2?.5:j===4?1.5:1);
    const t=start+i*.3;
    g.gain.setValueAtTime(0,t);
    g.gain.linearRampToValueAtTime(.025,t+.02);
    g.gain.exponentialRampToValueAtTime(.001,t+.22);
    o.connect(g);g.connect(c.destination);this.#nodes.add(o);
    o.onended=()=>{this.#nodes.delete(o);o.disconnect();g.disconnect()};
    o.start(t);o.stop(t+.25);
   }
   return true;
  }catch{
   if(generation===this.#generation)this.stop();
   return false;
  }
 }
 stop(){this.#generation++;for(const n of this.#nodes)try{n.stop()}catch{}this.#nodes.clear()}
}
