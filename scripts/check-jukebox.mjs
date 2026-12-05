import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {validateCatalog} from '../prototypes/jukebox/catalog.js';
import {createAudioController} from '../prototypes/jukebox/audio-controller.js';
import {validateCatalogFiles,loadPrivateApprovals,requireClearance} from './jukebox-validation.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),demo=JSON.parse(fs.readFileSync(path.join(root,'prototypes/jukebox/catalog.demo.json'))),results=[];
const check=(name,fn)=>{fn();results.push(name);},copy=()=>structuredClone(demo);
check('Generated demo media and byte accounting',()=>assert.equal(validateCatalogFiles(demo,root).audioBytes,360174));
check('Production remains empty',()=>assert.equal(validateCatalogFiles(JSON.parse(fs.readFileSync(path.join(root,'prototypes/jukebox/catalog.production.json'))),root).tracks.length,0));
check('Both rights and all website permissions required',()=>{const track=demo.tracks[0],permission={trackIds:[track.id],soundRecording:true,composition:true,websitePlayback:true,reproduction:true,performance:true};assert.throws(()=>requireClearance(track,{}),/clearance/);for(const key of ['soundRecording','composition','websitePlayback','reproduction','performance'])assert.throws(()=>requireClearance(track,{[track.authorizationReference]:{...permission,[key]:false}}),/clearance/);requireClearance(track,{[track.authorizationReference]:permission});});
check('Track cap and total storage cap',()=>{let c=copy();c.tracks=Array.from({length:26},(_,i)=>({...c.tracks[0],id:'test-'+i}));assert.throws(()=>validateCatalog(c),/25/);c=copy();c.tracks[0].audioBytes=250000001;assert.throws(()=>validateCatalog(c),/250,000,000/);});
check('Unapproved, duplicate, private and unsafe metadata rejected',()=>{let c=copy();c.mode='production';assert.throws(()=>validateCatalog(c),/Unapproved/);c=copy();c.tracks[1].id=c.tracks[0].id;assert.throws(()=>validateCatalog(c),/duplicate/);c=copy();c.tracks[0].privateContract='private';assert.throws(()=>validateCatalog(c),/private/);c=copy();c.tracks[0].officialLinks=[{label:'bad',href:'javascript:alert(1)'}];assert.throws(()=>validateCatalog(c),/Unsafe/);assert.throws(()=>loadPrivateApprovals(path.join(root,'approvals.json'),root),/outside/);});
check('Missing media and wrong bytes rejected',()=>{let c=copy();c.tracks[0].audioPath='/prototypes/jukebox/demo-audio/missing.wav';assert.throws(()=>validateCatalogFiles(c,root),/Missing/);c=copy();c.tracks[0].artworkPath='/assets/missing-art.png';assert.throws(()=>validateCatalogFiles(c,root),/Missing/);c=copy();c.tracks[0].audioBytes++;assert.throws(()=>validateCatalogFiles(c,root),/byte/);});
class FakeAudio extends EventTarget{
 constructor(){super();this.attributes=new Map();this.paused=true;this.ended=false;this.currentTime=0;this.duration=12;this.volume=1;this.muted=false;this.loads=0;this.plays=0;this.fail=false;}
 getAttribute(k){return this.attributes.get(k)||null;}removeAttribute(k){this.attributes.delete(k);}set src(v){this.attributes.set('src',v);}load(){this.loads++;}async play(){this.plays++;if(this.fail)throw Error('Missing audio');this.paused=false;this.ended=false;this.dispatchEvent(new Event('playing'));}pause(){this.paused=true;this.dispatchEvent(new Event('pause'));}
}
const audio=new FakeAudio(),states=[],controller=createAudioController(audio,demo.tracks,{onChange:s=>states.push(s)});
check('No unsolicited audio source or load',()=>{assert.equal(audio.getAttribute('src'),null);assert.equal(audio.loads,0);assert.equal(audio.plays,0);});
await controller.play();check('Deliberate play uses one element',()=>{assert.equal(audio.getAttribute('src'),demo.tracks[0].audioPath);assert.equal(controller.getState().status,'playing');});
audio.currentTime=4;controller.pause();check('Pause preserves position',()=>{assert.equal(audio.currentTime,4);assert.equal(controller.getState().status,'paused');});await controller.play();check('Resume preserves position',()=>assert.equal(audio.currentTime,4));
await controller.next();check('Next changes source without adding players',()=>{assert.equal(controller.getState().index,1);assert.equal(audio.getAttribute('src'),demo.tracks[1].audioPath);});await controller.previous();check('Previous returns selection',()=>assert.equal(controller.getState().index,0));
controller.volume(.25);controller.mute();check('Volume, mute and seek',()=>{assert.equal(audio.volume,.25);assert(audio.muted);controller.seek(.5);assert.equal(audio.currentTime,6);controller.seek(2);assert.equal(audio.currentTime,12);});
audio.dispatchEvent(new Event('waiting'));check('Buffering stops playing visual state',()=>assert.equal(controller.getState().playing,false));audio.dispatchEvent(new Event('playing'));
audio.ended=true;audio.paused=true;const plays=audio.plays;audio.dispatchEvent(new Event('ended'));check('Completion stops without advancing or autoplay',()=>{assert.equal(controller.getState().status,'ended');assert.equal(controller.getState().index,0);assert.equal(audio.plays,plays);});
audio.fail=true;await controller.play();check('Playback failure gives error state',()=>assert.equal(controller.getState().status,'error'));audio.fail=false;await controller.play();controller.suspend();check('Page-level suspension requires deliberate resume',()=>assert.equal(controller.getState().status,'paused'));controller.destroy();check('Destroy removes source and stops playback',()=>{assert.equal(audio.getAttribute('src'),null);assert(audio.paused);});
console.log('PASS: '+results.length+' jukebox catalog/controller checks.\n'+results.join('\n'));
