export class HeldControls {
 constructor(change){this.sources=new Map();this.change=change;this.value={left:false,right:false,plunger:false};}
 set(source,action,down,cancelled=false){
  if(down)this.sources.set(source,action);else this.sources.delete(source);
  for(const name of Object.keys(this.value)){const next=[...this.sources.values()].includes(name);if(next!==this.value[name]){this.value[name]=next;this.change(name,next,cancelled);}}
 }
 clear(){this.sources.clear();for(const name of Object.keys(this.value))if(this.value[name]){this.value[name]=false;this.change(name,false,true);}}
}
export function bindInput(root,callbacks,environment={window,document}){
 const {window:windowHost,document:documentHost}=environment;
 const abort=new AbortController(),options={signal:abort.signal},held=new HeldControls(callbacks.change);
 const keys={ArrowLeft:'left',ArrowRight:'right',' ':'plunger'};
 const listen=(host,type,fn)=>host.addEventListener(type,fn,options);
 for(const button of root.querySelectorAll('[data-hold]')){
  const action=button.dataset.hold;
  listen(button,'pointerdown',event=>{if(event.button!==0)return;event.preventDefault();button.focus({preventScroll:true});button.setPointerCapture(event.pointerId);held.set('pointer:'+event.pointerId,action,true);});
  const release=event=>held.set('pointer:'+event.pointerId,action,false,event.type!=='pointerup');
  for(const type of ['pointerup','pointercancel','lostpointercapture'])listen(button,type,release);
  listen(button,'keydown',event=>{if(![' ','Enter'].includes(event.key))return;event.preventDefault();event.stopPropagation();if(!event.repeat)held.set('button:'+action+event.key,action,true);});
  listen(button,'keyup',event=>{if(![' ','Enter'].includes(event.key))return;event.preventDefault();event.stopPropagation();held.set('button:'+action+event.key,action,false);});
  // Assistive technologies can activate a button without a pointer or held key.
  listen(button,'click',event=>{if(event.detail!==0)return;held.set('assistive:'+action,action,true);setTimeout(()=>held.set('assistive:'+action,action,false),120);});
 }
 listen(root,'pointerdown',event=>{if(!event.target.closest('button,a,summary'))root.focus({preventScroll:true});});
 listen(windowHost,'keydown',event=>{
  if(!root.contains(documentHost.activeElement)||event.target.closest('input,textarea,select,a,summary'))return;
  if(['p','P','Escape'].includes(event.key)){event.preventDefault();if(!event.repeat)callbacks.pause();return;}
  if(event.target.closest('button')&&[' ','Enter'].includes(event.key))return;
  const action=event.code==='ShiftLeft'?'left':event.code==='ShiftRight'?'right':keys[event.key];if(!action)return;event.preventDefault();if(!event.repeat)held.set('key:'+event.code,action,true);
 });
 listen(windowHost,'keyup',event=>{const source='key:'+event.code,action=held.sources.get(source);if(action){event.preventDefault();held.set(source,action,false);}});
 listen(root,'focusout',event=>{if(!root.contains(event.relatedTarget)){held.clear();callbacks.interrupted('focus');}});
 listen(windowHost,'blur',()=>{held.clear();callbacks.interrupted('window');});
 return {held,clear:()=>held.clear(),destroy(){held.clear();abort.abort();}};
}

export function bindVisibility(documentHost,onHidden,signal){documentHost.addEventListener('visibilitychange',()=>{if(documentHost.hidden)onHidden();},{signal});}
