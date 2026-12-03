import test from 'node:test';
import assert from 'node:assert/strict';
import {AudioManager} from '../js/audio.js';

function fakeAudio(t){
 const old=globalThis.AudioContext;
 const calls={created:0,nodes:[],pending:[]};
 globalThis.AudioContext=class{
  currentTime=0;destination={};
  constructor(){calls.created++}
  resume(){return new Promise((resolve,reject)=>calls.pending.push({resolve,reject}))}
  createOscillator(){const n={frequency:{},connect(){},disconnect(){},starts:0,stops:0,start(){this.starts++},stop(){this.stops++}};calls.nodes.push(n);return n}
  createGain(){return {gain:{setValueAtTime(){},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){}},connect(){},disconnect(){}}}
 };
 t.after(()=>{if(old===undefined)delete globalThis.AudioContext;else globalThis.AudioContext=old});
 return calls;
}
test('audio: no autoplay or context creation while muted; failure is a nonblocking fallback',async t=>{
 const c=fakeAudio(t),a=new AudioManager();
 assert.equal(await a.play(['trumpet']),false);assert.equal(c.created,0);
 a.setMute(false);assert.equal(c.created,0);
 const playing=a.play(['trumpet']);c.pending[0].reject(new Error('denied'));
 assert.equal(await playing,false);assert.equal(c.nodes.length,0);
});
test('audio: scene stop cancels pending resume; mute stops active nodes',async t=>{
 const c=fakeAudio(t),a=new AudioManager();a.setMute(false);
 const pending=a.play(['trumpet']);a.stop();c.pending[0].resolve();
 assert.equal(await pending,false);assert.equal(c.nodes.length,0);
 const active=a.play(['trumpet']);c.pending[1].resolve();
 assert.equal(await active,true);assert.equal(c.nodes.length,8);
 a.setMute(true);assert(c.nodes.every(n=>n.stops===2));
 assert.equal(await a.play(['trumpet']),false);
});
test('audio: subsequent playback supersedes pending playback',async t=>{
 const c=fakeAudio(t),a=new AudioManager();a.setMute(false);
 const old=a.play(['trumpet']),next=a.play(['smallbells']);
 c.pending[0].resolve();assert.equal(await old,false);
 c.pending[1].resolve();assert.equal(await next,true);assert.equal(c.nodes.length,8);
 a.stop();
});
