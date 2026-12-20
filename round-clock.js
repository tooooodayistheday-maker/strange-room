/* Shared one-minute challenge. Absolute deadlines also cover background tabs. */
(function(root){
 'use strict';
 class RoundClock{
  constructor({now=()=>Date.now(),onTick=()=>{},onExpire=()=>{}}={}){this.now=now;this.onTick=onTick;this.onExpire=onExpire;this.reset()}
  reset(){this.started=null;this.finished=null;this.expired=false;this.onTick(this)}
  get elapsed(){return this.started===null?0:Math.min(60000,Math.max(0,(this.finished??this.now())-this.started))}
  get remaining(){return Math.max(0,60000-this.elapsed)}
  start(){if(this.finished!==null||this.expired)return false;if(this.started===null)this.started=this.now();return this.check()}
  check(){if(this.started!==null&&this.finished===null&&this.remaining<=0){this.expired=true;this.finished=this.started+60000;this.onTick(this);this.onExpire();return false}this.onTick(this);return !this.expired}
  stop(){this.check();if(this.started!==null&&this.finished===null)this.finished=this.now();this.onTick(this)}
 }
 const format=ms=>{const s=Math.ceil(ms/1000);return `${String(Math.floor(s/60)).padStart(2,'0')}:${String(s%60).padStart(2,'0')}`};
 function createRoomTimeLimit(timer,{onExpire=()=>{},onRetry=()=>{}}={}){
  const warning=document.createElement('span');warning.className='time-warning-text';warning.setAttribute('role','status');warning.hidden=true;timer.after(warning);
  const dialog=document.createElement('dialog');dialog.className='time-up-dialog';dialog.setAttribute('aria-labelledby','time-up-title');
  dialog.innerHTML='<h2 id="time-up-title">一分鐘到了。</h2><p>差一點就找到了嗎？再挑戰一次吧。</p><div><button type="button">再挑戰一次</button><a href="index.html">回到走廊</a></div>';
  document.body.append(dialog);let previousFocus=null,announced=false,interval=null;
  timer.setAttribute('aria-label','剩餘時間');
  const clock=new RoundClock({onTick:c=>{
   timer.textContent=format(c.remaining);timer.setAttribute('aria-label',`剩餘時間 ${Math.ceil(c.remaining/1000)} 秒`);
   const urgent=c.started!==null&&c.finished===null&&c.remaining<=15000;
   document.body.classList.toggle('time-warning',urgent);document.body.classList.toggle('time-expired',c.expired);
   warning.hidden=!urgent;if(urgent&&!announced){warning.textContent='剩下 15 秒！';announced=true}
  },onExpire:()=>{
   clearInterval(interval);interval=null;onExpire();previousFocus=document.activeElement;
   if(!dialog.open)dialog.showModal();dialog.querySelector('button').focus({preventScroll:true});
  }});
  dialog.querySelector('button').onclick=()=>{api.reset();onRetry();(previousFocus?.isConnected?previousFocus:timer).focus?.({preventScroll:true})};
  const api={
   start(){const ok=clock.start();if(ok&&clock.finished===null&&interval===null)interval=setInterval(()=>clock.check(),100);return ok},
   check:()=>clock.check(),
   stop(){clock.stop();clearInterval(interval);interval=null},
   reset(){clearInterval(interval);interval=null;if(dialog.open)dialog.close();announced=false;warning.textContent='';clock.reset()},
   get elapsed(){return clock.elapsed},get expired(){return clock.expired},get remaining(){return clock.remaining}
  };
  document.addEventListener('visibilitychange',()=>clock.check());window.addEventListener('pageshow',()=>clock.check());return api;
 }
 if(typeof module!=='undefined')module.exports={RoundClock,format};else Object.assign(root,{RoundClock,createRoomTimeLimit});
})(globalThis);
