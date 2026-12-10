export function awardContact(state,body,contact){
 if(state.mode!=='playing'||!body.points||contact.approach<75||state.armed.get(body.id)===false)return false;
 if(state.time-(state.lastAward.get(body.id)??-Infinity)<.2)return false;
 state.armed.set(body.id,false);state.lastAward.set(body.id,state.time);
 const points=body.points*state.scoreMultiplier;state.score+=points;state.flashes.set(body.id,state.time);
 state.events.push({type:body.kind,id:body.id,points});
 if(body.kind==='target')state.unlocked.add(body.id);
 return true;
}
