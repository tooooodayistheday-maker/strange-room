import * as T from '../vendor/three.module.min.js';
import {build,stops} from './scenes.mjs';
import {renderer,prepare,visible} from './render.mjs';
import {walkable,pose,project,pick} from './navigation.mjs';
import {backdrop} from './sky.mjs';

const $=id=>document.getElementById(id);
const canvas=$('view'),cam=new T.PerspectiveCamera(66,1,.06,95),screen=renderer(canvas),sky=backdrop($('sky'),$('fx'));
const keys=new Set(),found=new Map(),cleared=new Set(),stick=$('stick'),flip=$('flip');
const walks=new Map();
const clock=window.createRoomTimeLimit($('clock'),{onExpire(){locked=true;halt();dismiss()},onRetry:reset});
let stage,k,meshes=[],list,yaw,pitch,w,h,b=false,locked=false,timed=false,miss=0,drag=null,joy=null;
let dx=0,dy=0,notice,frame,last,dirty=false;
let letter=0;
const tasks=[[4.65,-2.02,'撿起信封','雪橇上的信沒貼郵票。帶它去郵局右邊的櫃檯。'],[2.45,-1.23,'蓋上星星郵戳','信封亮了起來。帶到觀測台的望遠鏡旁吧。'],[0,0,'寄往星空','送達了！抬頭看，有人用流星回信。']];
function action(){
 const [x,z,label]=tasks[stage];
 $('action').hidden=letter!==stage||Math.hypot(cam.position.x-x,cam.position.z-z)>2.58;
 if(!$('action').hidden)$('action').textContent=label
}
$('action').onclick=()=>{
 if(!active()||letter!==stage)return;
 letter++;action();say(tasks[stage][3],4200);
 if(stage===2){
  cam.position.set(0,1.72,4.7);yaw=0;pitch=.62;render();
  if(!matchMedia('(prefers-reduced-motion:reduce)').matches){
   for(let i=0;i<14;i++){
    const el=document.createElement('i');
    el.style.cssText='position:absolute;background:linear-gradient(90deg,white,transparent);height:2px;width:14%;border-radius:50%;pointer-events:none;left:'+Math.random()*110+'%;top:'+Math.random()*38+'%';
    $('marks').append(el);
    el.animate([{opacity:0,transform:'rotate(-35deg)'},{opacity:1,offset:.25},{opacity:0,transform:'translate(-30vw,21vw) rotate(-35deg)'}],{duration:850,delay:i*180,fill:'both'}).onfinish=()=>el.remove()
   }
  }
 }
};
const stageHash=()=>['#village','#post','#stars'].indexOf(location.hash);
const touch=matchMedia('(pointer:coarse)').matches;
function say(s,ms=2600){
 clearTimeout(notice);$('toast').textContent=s;
 if(s)notice=setTimeout(()=>$('toast').textContent='',ms)
}
function dismiss(){
 for(const dialog of document.querySelectorAll('dialog[open]:not(.time-up-dialog)'))dialog.close()
}
function halt(){
 keys.clear();joy=null;drag=null;dx=dy=0;stick.querySelector('i').style.transform=''
}
function score(){
 $('count').textContent=found.size+' / 5';$('lives').textContent='機會 '+(5-miss)
}
function render(){
 if(!k||!h)return;
 cam.rotation.set(pitch,yaw,0,'YXZ');cam.updateMatrixWorld();
 list=visible(meshes,b);
 screen.draw(list,cam);sky.draw(cam,k.lights,stage,yaw,pitch);
 const [ex,ez]=k.exit;
 $('door').hidden=Math.hypot(cam.position.x-ex,cam.position.z-ez)>2.35;
 action();
 for(const [p,m] of found){
  const q=project(cam,p.pos,w,h);
  m.hidden=!q||q.x<0||q.y<0||q.x>w||q.y>h||pick(cam,list,k,q.x,q.y,w,h)!==p;
  if(!m.hidden){m.style.left=q.x+'px';m.style.top=q.y+'px'}
 }
}
function resize(){
 w=canvas.clientWidth;h=canvas.clientHeight;
 if(!w||!h)return;
 cam.aspect=w/h;cam.fov=Math.min(92,Math.max(62,82-25*(cam.aspect-.65)));cam.updateProjectionMatrix();
 screen.resize(w,h);sky.resize(w,h,h*cam.projectionMatrix.elements[5]/2);render()
}
function teleport(index){
 halt();const p=pose(k,stage,index);
 cam.position.copy(p.eye);yaw=p.yaw;pitch=p.pitch;render()
}
function reset(){
 dismiss();clock.reset();locked=false;miss=0;found.clear();$('marks').replaceChildren();
 b=false;flip.classList.remove('b');flip.setAttribute('aria-label','目前 A，切換到 B');
 $('target').hidden=true;$('clock').hidden=!timed;$('mode').textContent=timed?'改為漫遊':'挑戰 60 秒';
 score();teleport();say(timed?'第一次操作開始倒數，點錯五次重來。':'自由漫遊 · 切換 A / B，點出 5 處不同',3600)
}
function enter(index){
 if(k&&!timed&&!locked){
  walks.set(stage,{ids:[...found.keys()].map(p=>k.puzzles.indexOf(p)),miss});
 }
 if(k)$('world').classList.add('travel');
 stage=index;
 history.replaceState(null,'',['#village','#post','#stars'][stage]);
 for(const obj of meshes){obj.geometry.dispose();obj.material.dispose()}
 k=build(stage);meshes=prepare(k,stage);
 $('place').textContent=stops[stage][0];$('stop').textContent='LAPLAND   /   0'+(stage+1)+' — 03';
 $('door').textContent='推門去'+stops[(stage+1)%3][0]+' →';
 $('tips').textContent=touch||innerWidth<760?'搖桿走路，拖曳轉頭。切換 A / B 找不同。':stops[stage][1]+'　·　拖曳轉頭，WASD 行走，空白鍵切換 A / B';
 reset();$('load').hidden=true;
 if(!timed&&walks.has(stage)){
  const saved=walks.get(stage);
  walks.delete(stage);
  miss=saved.miss;
  for(const id of saved.ids){
   const mark=document.createElement('span');
   $('marks').append(mark);found.set(k.puzzles[id],mark);mark.textContent=found.size
  }
  score();render()
 }
 if(letter===stage)say(['到雪橇旁，撿起一封信。','靠近右邊櫃檯蓋郵戳。','走到望遠鏡旁，把信寄出去。'][stage],3200)
}
$('world').onanimationend=()=>$('world').classList.remove('travel');
function active(){
 return !locked&&!document.querySelector('dialog[open]')&&(!timed||clock.start())
}
function toggle(){
 if(!active())return;
 b=!b;flip.classList.toggle('b',b);flip.setAttribute('aria-label',b?'目前 B，切換到 A':'目前 A，切換到 B');render()
}
function finish(){
 if(timed){clock.stop();if(clock.expired)return}
 halt();locked=true;cleared.add(stage);
 $('seal').textContent='LAPLAND   /   '+cleared.size+' 站完成';
 $('result').textContent=stops[stage][0]+'，找齊了！';
 $('story').textContent=(timed?'用了 '+(clock.elapsed/1000).toFixed(1)+' 秒。':'')+stops[stage][2];
 $('next').textContent=stage===2?'再去雪地廣場':'下一站 · '+stops[stage+1][0];
 $('finish').showModal()
}
function mark(x,y){
 if(!active())return;
 const p=pick(cam,list,k,x,y,w,h);
 if(p&&found.has(p)){say('這一處已經找到了');return}
 const el=document.createElement('span');$('marks').append(el);
 if(!p){
  el.textContent='×';el.className='miss';el.style.left=x+'px';el.style.top=y+'px';setTimeout(()=>el.remove(),560);
  if(++miss===5){reset();say('點錯五次，這一站重新開始。');return}
  say('再比對一下，還有 '+(5-miss)+' 次機會。',1200)
 }else{
  found.set(p,el);el.textContent=found.size;say('找到 '+p.label);render()
 }
 score();if(found.size===5)finish()
}
function route(){
 halt();$('stops').replaceChildren();
 stops.forEach(([name],i)=>{
  const item=document.createElement('button');
  const n=stage===i?found.size:walks.get(i)?.ids.length;
  item.textContent='0'+(i+1)+'　'+name+(cleared.has(i)?'　✓':n&&!timed?'　'+n+'/5':'')+(stage===i?'　目前位置':'');
  item.setAttribute('aria-current',String(stage===i));
  item.onclick=()=>stage===i?dismiss():enter(i);$('stops').append(item)
 });
 $('map').showModal()
}
$('route').onclick=route;
$('help').onclick=()=>{halt();$('guide').showModal()};
$('again').onclick=$('retry').onclick=reset;
$('next').onclick=$('door').onclick=()=>enter((stage+1)%3);
$('mode').onclick=()=>{walks.delete(stage);timed=!timed;reset()};
$('home').onclick=()=>{if(active()){teleport();say(stops[stage][1])}};
$('hint').onclick=()=>{
 if(!active())return;
 const i=k.puzzles.findIndex(p=>!found.has(p));
 if(i>=0){teleport(i);say(k.puzzles[i].hint,4000)}
};
flip.onclick=toggle;
for(const el of [$('finish'),document.querySelector('.time-up-dialog')])el.oncancel=e=>e.preventDefault();
function look(ax,ay){
 yaw+=ax;pitch=Math.max(-1.1,Math.min(1.24,pitch+ay))
}
function request(){
 if(!frame){last=performance.now();frame=requestAnimationFrame(step)}
}
function step(time){
 frame=0;const dt=Math.max(0,Math.min(.08,(time-last)/1000));last=time;
 if(locked)return;
 if(keys.size||joy){
  if(!active()){halt();return}
  const down=c=>+keys.has(c);
  look((down('ArrowLeft')-down('ArrowRight'))*dt*1.65,(down('ArrowUp')-down('ArrowDown'))*dt*1.24);
  const f=down('KeyW')-down('KeyS')-dy,r=down('KeyD')-down('KeyA')+dx;
  const s=Math.sin(yaw),c=Math.cos(yaw),speed=dt*3.95/Math.max(1,Math.hypot(f,r));
  const to=cam.position,x=to.x+(r*c-f*s)*speed,z=to.z-(f*c+r*s)*speed;
  if(walkable(k,x,to.z))to.x=x;
  if(walkable(k,to.x,z))to.z=z;
  dirty=true;frame=requestAnimationFrame(step)
 }
 if(dirty){dirty=false;render()}
}
canvas.onpointerdown=e=>{
 if(e.button||drag||!active())return;
 $('target').hidden=true;canvas.setPointerCapture(e.pointerId);
 drag={id:e.pointerId,x:e.clientX,y:e.clientY,a:yaw,p:pitch,moved:false}
};
canvas.onpointermove=e=>{
 if(!drag||drag.id!==e.pointerId)return;
 const x=e.clientX-drag.x,y=e.clientY-drag.y;
 if(!drag.moved&&Math.hypot(x,y)<6)return;
 drag.moved=true;yaw=drag.a;pitch=drag.p;look(x*3.15/Math.min(w,850),y*1.95/h);dirty=true;request()
};
canvas.onpointerup=e=>{
 if(drag?.id!==e.pointerId)return;
 const tap=!drag.moved&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<7;drag=null;
 if(tap){const rect=canvas.getBoundingClientRect();mark(e.clientX-rect.left,e.clientY-rect.top)}
};
canvas.onlostpointercapture=e=>{if(drag?.id===e.pointerId)drag=null};
stick.onpointerdown=e=>{
 if(joy||!active())return;
 joy={id:e.pointerId};stick.setPointerCapture(e.pointerId);stick.onpointermove(e);request()
};
stick.onpointermove=e=>{
 if(joy?.id!==e.pointerId)return;
 const rect=stick.getBoundingClientRect(),x=e.clientX-rect.left-rect.width/2,y=e.clientY-rect.top-rect.height/2;
 const d=Math.max(rect.width*.31,Math.hypot(x,y));dx=x/d;dy=y/d;
 stick.querySelector('i').style.transform='translate('+dx*65+'%,'+dy*65+'%)'
};
stick.onlostpointercapture=stick.onpointerup=stick.onpointercancel=e=>{if(joy?.id===e.pointerId){joy=null;dx=dy=0;stick.querySelector('i').style.transform=''}};
window.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.altKey||e.metaKey||document.querySelector('dialog[open]'))return;
 if(['Space','Enter'].includes(e.code)&&e.target.closest('button,a')&&e.target.matches(':focus-visible'))return;
 if(!['KeyW','KeyA','KeyS','KeyD','ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Space','Enter'].includes(e.code))return;
 e.preventDefault();if(e.repeat||!active())return;
 canvas.focus({preventScroll:true});$('target').hidden=false;
 if(e.code==='Space')toggle();
 else if(e.code==='Enter')mark(w/2,h/2);
 else{keys.add(e.code);request()}
});
window.addEventListener('keyup',e=>keys.delete(e.code));
window.addEventListener('blur',halt);document.addEventListener('visibilitychange',halt);
window.addEventListener('hashchange',()=>enter(Math.max(0,stageHash())));
new ResizeObserver(resize).observe($('world'));
resize();enter(Math.max(0,stageHash()));
