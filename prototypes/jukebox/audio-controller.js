// One supplied HTMLAudioElement. No source is assigned until a user action.
export function createAudioController(audio,tracks,{onChange=()=>{},onSelection=()=>{},initialState=null}={}){
 const restoredIndex=tracks.findIndex(t=>t.id===initialState?.trackId),restored=restoredIndex>=0;
 const abort=new AbortController();let index=restored?restoredIndex:0,status=restored?'ready':'idle',message=restored?'Your selection is restored. Press Resume to continue.':'Choose a title strip or press Play.',generation=0,destroyed=false,pendingPosition=restored?Math.max(0,Math.min(initialState.position||0,tracks[index].duration-.1)):0;
 audio.preload='none';
 audio.volume=Number.isFinite(initialState?.volume)?Math.max(0,Math.min(1,initialState.volume)):.65;audio.muted=initialState?.muted===true;
 const snapshot=()=>{const time=pendingPosition|| (Number.isFinite(audio.currentTime)?audio.currentTime:0);return {index,track:tracks[index],status,message,playing:status==='playing',resumeAvailable:status==='ready'||(status==='paused'&&time>0),time,duration:Number.isFinite(audio.duration)&&audio.duration>0?audio.duration:tracks[index]?.duration||0,volume:audio.volume,muted:audio.muted};};
 const emit=()=>{if(!destroyed)onChange(snapshot());};
 function update(next,text){status=next;message=text;emit();}
 async function play(){
  if(!tracks.length)return;const token=++generation;
  if(!audio.getAttribute('src')){audio.src=tracks[index].audioPath;audio.load();}
  else if(status==='error')audio.load();
  if(audio.ended)audio.currentTime=0;
  update('loading','Loading '+tracks[index].title+'…');
  try{await audio.play();}catch(error){if(token!==generation||destroyed)return;update('error',error.name==='NotAllowedError'?'Playback needs a deliberate press of Play.':'Audio could not play. Retry Play or choose another title.');}
 }
 function pause(){generation++;audio.pause();if(status!=='ended')update('paused','Paused. Press Play to resume.');}
 function select(next){if(!tracks.length)return;const selected=(next+tracks.length)%tracks.length;if(selected!==index){generation++;audio.pause();index=selected;pendingPosition=0;audio.removeAttribute('src');audio.load();onSelection(tracks[index]);}return play();}
 function listen(name,fn){audio.addEventListener(name,fn,{signal:abort.signal});}
 listen('playing',()=>update('playing','Playing '+tracks[index].title+'.'));
 listen('waiting',()=>{if(!audio.paused)update('buffering','Buffering audio…');});
 listen('stalled',()=>{if(!audio.paused)update('buffering','Waiting for audio data…');});
 listen('pause',()=>{if(audio.ended)return;if(status==='playing'||status==='buffering')update('paused','Paused. Press Play to resume.');});
 listen('ended',()=>{generation++;update('ended','Track complete. Choose another title or press Play.');});
 listen('error',()=>{generation++;update('error','Audio unavailable. Retry Play or choose another title.');});
 listen('loadedmetadata',()=>{if(pendingPosition&&Number.isFinite(audio.duration)&&audio.duration>0)audio.currentTime=Math.min(pendingPosition,Math.max(0,audio.duration-.1));emit();});
 for(const name of ['timeupdate','seeked'])listen(name,()=>{if(pendingPosition&&audio.currentTime>=pendingPosition-.25)pendingPosition=0;emit();});
 for(const name of ['durationchange','volumechange'])listen(name,emit);
 emit();
 return {play,pause,select,next:()=>select(index+1),previous:()=>select(index-1),getState:snapshot,
  seek(fraction){if(audio.getAttribute('src')&&Number.isFinite(audio.duration)&&audio.duration>0){pendingPosition=0;audio.currentTime=Math.max(0,Math.min(1,fraction))*audio.duration;}},
  volume(value){audio.volume=Math.max(0,Math.min(1,value));},mute(){audio.muted=!audio.muted;},
  suspend(){pause();},destroy(){destroyed=true;generation++;audio.pause();abort.abort();audio.removeAttribute('src');audio.load();}
 };
}
