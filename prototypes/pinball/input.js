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
 const abort=new AbortController(),options={signal:abort.signal},held=new HeldControls(callbacks.change),timers=new Set();
 const keys={ArrowLeft:'left',ArrowRight:'right',z:'left',Z:'left','/':'right',' ':'plunger'};
 const listen=(host,type,fn,capture=false)=>host.addEventListener(type,fn,{...options,capture});
 for(const button of root.querySelectorAll('[data-hold]')){
  const action=button.dataset.hold;let keyboardClick=false,pull=null;
  if(button.dataset.swipe==='true'){
   listen(button,'pointerdown',event=>{if(event.button!==0||button.disabled)return;event.preventDefault();button.focus({preventScroll:true});button.setPointerCapture(event.pointerId);pull={id:event.pointerId,y:event.clientY,value:0};callbacks.pull?.(0);});
   listen(button,'pointermove',event=>{if(!pull||pull.id!==event.pointerId)return;pull.value=Math.max(0,Math.min(1,Math.abs(event.clientY-pull.y)/64));callbacks.pull?.(pull.value);});
   for(const type of ['pointerup','pointercancel','lostpointercapture'])listen(button,type,event=>{if(!pull||pull.id!==event.pointerId)return;const value=pull.value;pull=null;if(type==='pointerup'&&value>=.1){callbacks.pull?.(value);callbacks.change(action,false,false);}else callbacks.change(action,false,true);callbacks.pull?.(null);});
  }
  listen(button,'pointerdown',event=>{if(button.dataset.swipe==='true'||event.button!==0)return;event.preventDefault();button.focus({preventScroll:true});button.setPointerCapture(event.pointerId);held.set('pointer:'+event.pointerId,action,true);});
  const release=event=>held.set('pointer:'+event.pointerId,action,false,event.type!=='pointerup');
  for(const type of ['pointerup','pointercancel','lostpointercapture'])listen(button,type,release);
  listen(button,'keydown',event=>{if(![' ','Enter'].includes(event.key))return;event.preventDefault();event.stopPropagation();keyboardClick=true;if(!event.repeat)held.set('button:'+action+event.key,action,true);});
  listen(button,'keyup',event=>{if(![' ','Enter'].includes(event.key))return;event.preventDefault();event.stopPropagation();held.set('button:'+action+event.key,action,false);});
  // Assistive technologies can activate a button without a pointer or held key.
  listen(button,'click',event=>{if(event.detail!==0)return;if(keyboardClick){keyboardClick=false;return;}held.set('assistive:'+action,action,true);const timer=setTimeout(()=>{timers.delete(timer);held.set('assistive:'+action,action,false);},120);timers.add(timer);});
 }
 listen(root,'pointerdown',event=>{if(!event.target.closest('button,a,summary'))root.focus({preventScroll:true});});
 listen(windowHost,'keydown',event=>{
  if(!root.contains(documentHost.activeElement)||event.target.closest('input,textarea,select,a,summary'))return;
  if(['p','P','Escape'].includes(event.key)){event.preventDefault();if(!event.repeat)callbacks.pause();return;}
  if(event.target.closest('button')&&[' ','Enter'].includes(event.key))return;
  const action=['KeyZ','ShiftLeft'].includes(event.code)?'left':['Slash','ShiftRight'].includes(event.code)?'right':keys[event.key];if(!action)return;event.preventDefault();if(!event.repeat)held.set('key:'+event.code,action,true);
 });
 listen(windowHost,'keyup',event=>{
  const source='key:'+event.code,action=held.sources.get(source);if(action){event.preventDefault();held.set(source,action,false);}
  // Some platforms omit the first Shift keyup when both Shift keys overlap.
  // A false modifier state means neither Shift remains physically pressed.
  if(event.shiftKey===false)for(const code of ['ShiftLeft','ShiftRight']){const id='key:'+code,action=held.sources.get(id);if(action)held.set(id,action,false);}
  // Key-up may reach a different focused control; release keyboard button sources too.
  if([' ','Enter'].includes(event.key))for(const [id,value]of [...held.sources])if(id.startsWith('button:')&&id.endsWith(event.key))held.set(id,value,false);
 },true);
 for(const type of ['pointerup','pointercancel'])listen(windowHost,type,event=>{const id='pointer:'+event.pointerId,action=held.sources.get(id);if(action)held.set(id,action,false,type!=='pointerup');});
 // Mouse button recovery must not cancel a held finger/pen: mobile browsers can
 // report buttons=0 during contact. Their pointerup/cancel is authoritative.
 listen(windowHost,'pointermove',event=>{if(event.pointerType&&event.pointerType!=='mouse'||event.buttons!==0)return;const id='pointer:'+event.pointerId,action=held.sources.get(id);if(action)held.set(id,action,false,true);});
 listen(root,'focusout',event=>{if(!root.contains(event.relatedTarget)){held.clear();callbacks.interrupted('focus');}});
 listen(windowHost,'blur',()=>{held.clear();callbacks.interrupted('window');});
 return {held,clear:()=>held.clear(),destroy(){for(const timer of timers)clearTimeout(timer);timers.clear();held.clear();callbacks.pull?.(null);abort.abort();}};
}

export function bindVisibility(documentHost,onHidden,signal){documentHost.addEventListener('visibilitychange',()=>{if(documentHost.hidden)onHidden();},{signal});}
