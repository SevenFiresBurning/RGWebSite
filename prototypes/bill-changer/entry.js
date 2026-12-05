import {mountBillChanger} from './bill-changer.js';
const host=document.querySelector('#bill-changer-host'),status=document.querySelector('#load-status');
try{
 const response=await fetch('/site.config.json');if(!response.ok)throw Error('Configuration unavailable');
 const config=await response.json(),ports=config.connections.find(group=>group.id==='pay')?.ports;
 mountBillChanger(host,ports);
}catch{status.textContent='Support options could not load. Please refresh to try again. All games remain free.';}
