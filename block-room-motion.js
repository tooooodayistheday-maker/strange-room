(() => {
 'use strict';
 const data=globalThis.BlockRoomData;if(!data)return;
 const scenes=[...document.querySelectorAll('.scene')],button=document.querySelector('#block-motion');
 if(scenes.length!==2||!button)return;
 const source=document.createElement('canvas');source.width=1536;source.height=1024;
 const ctx=source.getContext('2d'),canvases=scenes.map(scene=>{const c=document.createElement('canvas');c.width=1536;c.height=1024;c.className='block-screen';c.setAttribute('aria-hidden','true');scene.insertBefore(c,scene.querySelector('.marks'));return c.getContext('2d')});
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');let paused=reduced.matches,elapsed=6,last=null,raf=null,visible=true;
 function label(){button.textContent=paused?'播放方塊動畫':'暫停方塊動畫';button.setAttribute('aria-pressed',String(paused))}
 function block(x,y,color){ctx.fillStyle=color;ctx.fillRect(data.boardX+x*20+1,data.boardY+y*20+1,18,18);ctx.fillStyle='rgba(255,255,255,.23)';ctx.fillRect(data.boardX+x*20+2,data.boardY+y*20+2,16,3)}
 function draw(t){
  const i=Math.floor(t/data.stepSeconds)%data.steps.length,s=data.steps[i],p=(t%data.stepSeconds)/data.stepSeconds;
  ctx.clearRect(0,0,1536,1024);ctx.fillStyle='#10191f';ctx.fillRect(...data.screen);
  ctx.save();ctx.beginPath();ctx.rect(data.boardX,data.boardY,200,360);ctx.clip();
  ctx.strokeStyle='#223038';ctx.lineWidth=1;
  for(let x=0;x<=10;x++){ctx.beginPath();ctx.moveTo(data.boardX+x*20,data.boardY);ctx.lineTo(data.boardX+x*20,data.boardY+360);ctx.stroke()}
  for(let y=0;y<=18;y++){ctx.beginPath();ctx.moveTo(data.boardX,data.boardY+y*20);ctx.lineTo(data.boardX+200,data.boardY+y*20);ctx.stroke()}
  s.board.forEach((r,y)=>r.forEach((c,x)=>{if(c)block(x,y,data.colors[c-1])}));
  const q=Math.min(1,p/.82),y=-4+(s.y+4)*q*q;
  s.cells.forEach(([x,yy])=>block(s.x+x,y+yy,data.colors[s.color-1]));ctx.restore();
  canvases.forEach(c=>{c.clearRect(0,0,1536,1024);c.drawImage(source,0,0)});
 }
 function running(){return !paused&&!document.hidden&&visible&&!document.querySelector('#completion')?.open}
 function tick(now){raf=null;if(running()){if(last!==null)elapsed+=Math.min(.1,(now-last)/1000);draw(elapsed);last=now;raf=requestAnimationFrame(tick)}else last=null}
 function resume(){last=null;if(raf===null&&running())raf=requestAnimationFrame(tick)}
 button.addEventListener('click',()=>{paused=!paused;label();resume()});
 document.addEventListener('visibilitychange',resume);
 reduced.addEventListener('change',e=>{if(e.matches){paused=true;label()}resume()});
 const observer=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;resume()});observer.observe(document.querySelector('.rooms'));
 document.querySelector('#completion')?.addEventListener('close',resume);
 label();draw(elapsed);resume();
 // Read-only diagnostics for functional checks; both canvases use one source frame.
 globalThis.BlockRoomMotion={get time(){return elapsed},get paused(){return paused},get frame(){return Math.floor(elapsed/data.stepSeconds)%data.steps.length}};
})();
