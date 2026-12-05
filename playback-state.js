export const PLAYBACK_KEY='rg-jukebox-state-v1';
export function normalizePlaybackState(value){
 if(!value||value.version!==1)return null;
 return {version:1,trackId:typeof value.trackId==='string'&&/^[a-z0-9-]+$/.test(value.trackId)?value.trackId:null,position:Number.isFinite(value.position)?Math.max(0,Math.min(86400,value.position)):0,volume:Number.isFinite(value.volume)?Math.max(0,Math.min(1,value.volume)):.65,muted:value.muted===true};
}
export function createPlaybackStore(storage){
 return {read(){try{return normalizePlaybackState(JSON.parse(storage.getItem(PLAYBACK_KEY)));}catch{return null;}},save(state){const value={version:1,trackId:state.status==='idle'?null:state.track?.id||null,position:state.status==='ended'?0:state.time||0,volume:state.volume,muted:state.muted};try{storage.setItem(PLAYBACK_KEY,JSON.stringify(normalizePlaybackState(value)));}catch{/* Storage can be disabled; playback must still work. */}}};
}
