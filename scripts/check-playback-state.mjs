import assert from 'node:assert/strict';
import {normalizePlaybackState,createPlaybackStore,PLAYBACK_KEY} from '../playback-state.js';
import {createAudioController} from '../prototypes/jukebox/audio-controller.js';
let value=null;const store=createPlaybackStore({getItem:()=>value,setItem:(k,v)=>{assert.equal(k,PLAYBACK_KEY);value=v;}});
assert.equal(store.read(),null);value='bad JSON';assert.equal(store.read(),null);assert.equal(normalizePlaybackState({version:3}),null);
assert.deepEqual(normalizePlaybackState({version:1,trackId:'../bad',position:-7,volume:3,muted:'yes'}),{version:1,trackId:null,position:0,volume:1,muted:false});
store.save({track:{id:'bench-02'},time:8.25,volume:.3,muted:true,status:'playing'});assert.equal(store.read().position,8.25);assert.equal(store.read().trackId,'bench-02');assert.equal(store.read().volume,.3);assert.equal(store.read().muted,true);
store.save({track:{id:'bench-01'},time:0,volume:.2,muted:false,status:'idle'});assert.equal(store.read().trackId,null);
store.save({track:{id:'bench-01'},time:12,volume:.2,muted:false,status:'ended'});assert.equal(store.read().position,0);
assert.doesNotThrow(()=>createPlaybackStore({getItem(){throw Error('blocked');},setItem(){throw Error('blocked');}}).save({status:'idle'}));
class AudioHost extends EventTarget{constructor(){super();this.attrs=new Map();this.currentTime=0;this.duration=18;this.volume=1;this.paused=true;this.ended=false;this.loads=0;this.plays=0;}getAttribute(k){return this.attrs.get(k)||null;}set src(s){this.attrs.set('src',s);}removeAttribute(k){this.attrs.delete(k);}load(){this.loads++;}async play(){this.plays++;this.paused=false;this.dispatchEvent(new Event('playing'));}pause(){this.paused=true;this.dispatchEvent(new Event('pause'));}}
const tracks=[{id:'bench-01',title:'One',duration:18,audioPath:'/one.mp3'},{id:'bench-02',title:'Two',duration:18,audioPath:'/two.mp3'}],audio=new AudioHost();const controller=createAudioController(audio,tracks,{initialState:{trackId:'bench-02',position:8,volume:.3,muted:true}});
assert.equal(controller.getState().index,1);assert.equal(controller.getState().time,8);assert.equal(controller.getState().resumeAvailable,true);assert.equal(audio.loads,0);assert.equal(audio.plays,0);assert.equal(audio.getAttribute('src'),null);assert.equal(audio.volume,.3);assert(audio.muted);
await controller.play();assert.equal(audio.plays,1);audio.dispatchEvent(new Event('loadedmetadata'));assert.equal(audio.currentTime,8);audio.currentTime=0;controller.suspend();assert.equal(controller.getState().time,8,'Retain pending seek if navigation interrupts restoration');audio.currentTime=8;audio.dispatchEvent(new Event('seeked'));assert.equal(controller.getState().time,8);controller.seek(.5);assert.equal(audio.currentTime,9);controller.destroy();
console.log('PASS: session state serialization, sanitization, blocked-storage fallback, track/time/volume/mute restoration, explicit Resume, no initial source/load/play and interrupted-seek preservation.');
