const escape=value=>String(value).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;');
export function validatePaymentPorts(ports){
 if(!Array.isArray(ports)||ports.length!==3)throw Error('Three configured payment destinations required');
 const names=['PayPal','Venmo','Cash App'];
 for(const name of names){const port=ports.find(p=>p.label===name);if(!port||new URL(port.href).protocol!=='https:'||!/^assets\/social\/[a-z-]+\.svg$/.test(port.icon))throw Error('Invalid configured payment destination');}
 return names.map(name=>ports.find(port=>port.label===name));
}
export function billChangerMarkup(ports,id='rg-changer'){
 const payments=validatePaymentPorts(ports);if(!/^[a-z][a-z0-9-]*$/.test(id))throw Error('Invalid component ID');
 return `<section class="change-station" aria-label="Resistance and Ground voluntary support machine">
 <div class="change-cabinet">
  <span class="change-screw screw-tl" aria-hidden="true"></span><span class="change-screw screw-tr" aria-hidden="true"></span>
  <div class="change-marquee" aria-hidden="true">CHANGE<span>DOLLAR BILL CHANGER</span></div>
  <div class="change-acceptor-mount"><button class="change-acceptor" type="button" aria-haspopup="dialog" aria-controls="${id}-dialog" aria-label="Open voluntary support options: PayPal, Venmo or Cash App"><span class="acceptor-label">INSERT BILL <span class="acceptor-lamp" aria-hidden="true"></span></span><span class="acceptor-arrow" aria-hidden="true">↓</span><span class="acceptor-slot" aria-hidden="true"></span><span class="acceptor-purpose">CHOOSE SUPPORT OPTIONS</span></button></div>
  <div class="change-instruction"><strong>PLAY FREE.<br>KEEP IT INDEPENDENT.</strong><span>Pay what you want.<br>Help us build more.</span></div>
  <div class="change-tray" aria-hidden="true"><span>COIN RETURN</span><div class="tray-mouth"></div><div class="tray-lip"></div></div>
  <div class="change-service" aria-hidden="true"><span class="service-lock"></span><span class="service-tag">SERVICE ACCESS<br>R&amp;G · 001</span><img class="change-decal" src="/assets/logo.jpg" width="960" height="960" alt=""><span class="service-footnote">NO CREDITS REQUIRED</span></div>
  <span class="change-screw screw-bl" aria-hidden="true"></span><span class="change-screw screw-br" aria-hidden="true"></span>
 </div>
 <dialog class="change-dialog" id="${id}-dialog" aria-labelledby="${id}-title" aria-describedby="${id}-copy">
  <div class="change-dialog-heading"><span>R&amp;G / VOLUNTARY SUPPORT</span><button class="change-close" type="button" aria-label="Close support options">Close <span aria-hidden="true">×</span></button></div>
  <h2 id="${id}-title" tabindex="-1">Play free. Keep it independent.</h2>
  <div id="${id}-copy"><p>Resistance &amp; Ground does more than build games. We create accessible resources, develop independent projects and dedicate time to helping independent artists and creators thrive. Your support helps us keep doing that.</p><p>Can't contribute? Keep playing. Share a game with a friend. That's support, too.</p></div>
  <p class="change-suggestions"><strong>A little change, your choice.</strong><span>$1 · $3 · $5 · $10 · Your choice</span><small>Suggestions only. Choose your amount on the provider's page.</small></p>
  <nav class="change-providers" aria-label="Choose a voluntary support provider">${payments.map(port=>`<a href="${escape(port.href)}" target="_blank" rel="noopener noreferrer" aria-label="Support Resistance and Ground with ${escape(port.label)} (opens in a new tab)"><img src="/${escape(port.icon)}" width="24" height="24" alt=""><span>${escape(port.label)}</span><span aria-hidden="true">↗</span></a>`).join('')}</nav>
  <p class="change-payment-note">You choose the provider and amount. No payment is made here. Contributions never change access, balls, scores or gameplay.</p>
  <button class="change-keep-playing" type="button">Keep playing — close</button>
 </dialog></section>`;
}
export function mountBillChanger(host,ports,{id='rg-changer'}={}){
 host.innerHTML=billChangerMarkup(ports,id);
 const root=host.querySelector('.change-station'),opener=root.querySelector('.change-acceptor'),dialog=root.querySelector('dialog'),heading=dialog.querySelector('h2'),abort=new AbortController();
 let previousOverflow='';
 const close=()=>dialog.close();
 opener.addEventListener('click',()=>{if(dialog.open)return;previousOverflow=document.body.style.overflow;dialog.showModal();document.body.style.overflow='hidden';root.classList.add('is-operating');heading.focus();},{signal:abort.signal});
 for(const button of dialog.querySelectorAll('button'))button.addEventListener('click',close,{signal:abort.signal});
 dialog.addEventListener('keydown',event=>{if(event.key!=='Tab')return;const items=[...dialog.querySelectorAll('button:not(:disabled),a[href]')],first=items[0],last=items.at(-1);if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus();}else if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus();}},{signal:abort.signal});
 dialog.addEventListener('close',()=>{document.body.style.overflow=previousOverflow;root.classList.remove('is-operating');opener.focus({preventScroll:true});},{signal:abort.signal});
 dialog.addEventListener('click',event=>{if(event.target!==dialog)return;const r=dialog.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)close();},{signal:abort.signal});
 return {close,destroy(){if(dialog.open){close();document.body.style.overflow=previousOverflow;}abort.abort();root.remove();}};
}
