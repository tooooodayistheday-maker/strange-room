import * as T from './vendor/three.module.min.js';

import {CanvasVillageRenderer} from './canvas-renderer.js';

const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const stage=$('#stage'), status=$('#status'), reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const snowfolk=[
 {name:'莓莓',hint:'從起始視角找最靠近你的雪邊。牠戴著莓果紅圍巾。',pos:[.7,.16,8.64],color:0xb34a56,size:.62},
 {name:'石頭',hint:'轉到小鎮左後側，看看外圈雪堆旁露出來的小藍帽。',pos:[-8.23,.16,-1.35],color:0x5579a0,size:.52},
 {name:'松松',hint:'不在房子旁。轉到大樹後面，看看樹根旁的禮物。',pos:[-.64,.17,-2.69],color:0x5e9673,size:.53},
 {name:'小鈴',hint:'別只盯著地面。有一隻從屋頂後坡探出頭來。',pos:[-1.44,2.27,-7.21],color:0xd49b4e,size:.49},
 {name:'茶茶',hint:'看看起始視角前方的藍灰小屋。點亮「薄荷花房」，雪人會在旁邊出現。',pos:[2.53,.17,7.38],unlock:2,color:0xb978ba,size:.58},
 {name:'豆豆',hint:'轉到小鎮另一面，點亮「山坡鐘樓」。在鐘樓外側的雪堆找一找。',pos:[-6.52,.17,-5.31],unlock:6,color:0x6485b7,size:.56}
];
const collected=new Set(),folkMeshes=[];
let timeEnd=0,finished=false,timedOut=false,timerLeft=60,mistakes=0;
const challenge=createRoomTimeLimit($('#timer'),{onExpire:()=>{timedOut=true;setLens(false);announce('時間到了！再挑戰一次，把雪人找回來。')},onRetry:()=>resetHunt()});
function begin(){return !finished&&!timedOut&&challenge.start()}
function chances(){$('#attempts').textContent=`剩餘機會 ${5-mistakes} / 5`}
let lensOn=false,lensCanvas=null,lensMark=null,lensPoint=null;
function objective(){return '拖曳旋轉、雙指縮放；有兩隻要先點燈才會出現。'}
function updateFolk(){
 for(let i=0;i<snowfolk.length;i++){
  const s=snowfolk[i];const visible=!collected.has(i)&&(s.unlock===undefined||progress.has(s.unlock));
  if(folkMeshes[i])folkMeshes[i].visible=visible;
  const f=stage.querySelector(`[data-folk="${i}"]`);if(f)f.hidden=!visible;
 }
}
function setLens(v){
 lensOn=v&&!!renderer;
 $('#magnify').setAttribute('aria-pressed',String(lensOn));
 $('#magnify').textContent=lensOn?'⌕ 收起鏡子':'⌕ 放大鏡';
 for(const e of [lensCanvas,lensMark])e?.classList.toggle('on',lensOn);
 if(lensOn&&!lensPoint)lensMove(stage.clientWidth*.50,stage.clientHeight*.47);
 if(lensOn)announce('拖動放大鏡看細節，對準雪人點一下。');
}
function lensMove(x,y){
 if(!lensOn)return;
 lensPoint=[x,y];
 if(lensCanvas&&lensMark){
  const off=y>152?-83:83;const lx=T.MathUtils.clamp(x,65,stage.clientWidth-65),ly=T.MathUtils.clamp(y+off,65,stage.clientHeight-65);
  lensCanvas.style.left=lx+'px';lensCanvas.style.top=ly+'px';
  lensMark.style.left=x+'px';lensMark.style.top=y+'px';
 }
}
function paintLens(){
 if(!lensOn||!lensCanvas||!lensPoint||!renderer)return;
 const w=stage.clientWidth,h=stage.clientHeight, src=renderer.domElement;
 const sx=src.width/w,sy=src.height/h;
 if(!sx||!sy)return;
 const [x,y]=lensPoint, pad=27,ctx=lensCanvas.getContext('2d');
 ctx.clearRect(0,0,240,240);
 ctx.drawImage(src,(x-pad)*sx,(y-pad)*sy,pad*2*sx,pad*2*sy,0,0,240,240);
 ctx.strokeStyle='#fff0b2';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(120,120,9,0,Math.PI*2);ctx.stroke();
}
function catchFolk(i){
 if(finished||timedOut||collected.has(i)||!begin())return;
 const s=snowfolk[i];if(s.unlock!==undefined&&!progress.has(s.unlock))return;
 collected.add(i);updateFolk();renderCount();foundSound(i,collected.size===snowfolk.length);
 if(collected.size===snowfolk.length){
  challenge.stop();finished=true;renderCount();const timed=true;const used=Math.floor(challenge.elapsed/1000);
  timeEnd=0;
  const title=$('#result-title');title.textContent='六隻都回來了！';
  $('#result-copy').textContent=timed?`你在 ${used} 秒內找齊了六隻雪人。牠們趕上了今晚的熱可可！`:'你找齊六隻雪人了。夜色降下來以前，牠們都趕上了今晚的熱可可！';

  setLens(false);announce('6 / 6！六隻雪人都回來了。');open($('#wish'));
 }else{
  announce(`找到 ${s.name}！還有 ${snowfolk.length-collected.size} 隻。`);
 }
}
function showEntry(){for(const key of doorKeys)key.visible=false}
function enterHouse(){announce('這一關只需要找齊六隻雪人。')}
function tickTimer(){}
function resetHunt(){
 challenge.reset();collected.clear();finished=false;timedOut=false;mistakes=0;chances();
 for(const d of $$('dialog[open]'))d.close();$('#hint').textContent='';
 setLens(false);reset();updateFolk();showEntry();announce(objective());
}
$('#magnify').onclick=()=>setLens(!lensOn);
$('#challenge').hidden=true;
$('#reset').onclick=()=>resetHunt();$('#recenter').onclick=resetView;

const names=['莓果麵包店','松針郵局','薄荷花房','雪地望遠站','餅乾工房','纖線書店','山坡鐘樓','月光旅館','栗子雜貨店','晚安茶屋'];
const colors=[0xa34f6b,0x508d81,0x577591,0xb8756a,0x826c9a,0x518c77,0x9b526e,0x6684a1,0xc88a61,0x756591];
const progress=new Set(), houseButtons=[], dots=[];
const houses=[], cloudGroups=[], giftList=[], doorKeys=[];
const stats = { gifts:0, snowBursts:0 };
function announce(value){status.textContent=value}
function open(dialog){if(dialog.open)return;const prior=$$('dialog[open]');for(const d of prior)d.close();dialog.showModal()}
for(const button of $$('[data-close]'))button.addEventListener('click',()=>document.getElementById(button.dataset.close).close());
const liHost=$('#indicators'), btnHost=$('#house-list');
for(let i=0;i<snowfolk.length;i++){
 const li=document.createElement('li');liHost.append(li);dots.push(li);
 const button=document.createElement('button');button.type='button';button.textContent=snowfolk[i].name;button.setAttribute('aria-pressed','false');
 button.addEventListener('click',()=>{for(const b of houseButtons)b.setAttribute('aria-pressed',String(b===button));$('#hint').textContent=collected.has(i)?snowfolk[i].name+'已經回來了。':snowfolk[i].hint;});
 btnHost.append(button);houseButtons.push(button);
}
function renderCount(){
 $('#count').textContent=String(collected.size);
 for(let i=0;i<snowfolk.length;i++){
  dots[i].classList.toggle('on',i<collected.size);
  houseButtons[i].classList.toggle('done',collected.has(i));
  houseButtons[i].textContent=(collected.has(i)?'✓ ':'')+snowfolk[i].name;
 }
 $('#read').hidden=!finished;
}
function lightHouse(i){
 if(!begin())return;
 if(progress.has(i)){announce(names[i]+'已經亮著燈了。');return}
 progress.add(i);
 if(houses[i]){
  houses[i].window.color.setHex(0xffca78);
  houses[i].window.emissive.setHex(0xff9528);
  houses[i].window.emissiveIntensity=1.23;
  houses[i].halo.visible=true;
 }
 const snowfolkUnlocked=snowfolk.some(s=>s.unlock===i);
 updateFolk();
 stage.querySelector(`[data-house="${i}"]`)?.classList.add('lit');
 chime(65,.45,.04);
 announce(names[i]+(snowfolkUnlocked?'亮燈了！附近好像有什麼動了一下。':'亮燈了。再看看雪堆和屋子後面。'));

}
function reset(){
 progress.clear();stats.gifts=0;stats.snowBursts=0;stormUntil=0;
 for(const h of houses){h.window.color.setHex(0x212439);h.window.emissiveIntensity=0;h.halo.visible=false;}
 for(const g of giftList)g.obj.removeFromParent();
 giftList.length=0;stage.querySelectorAll('.gift').forEach(e=>e.remove());stage.querySelectorAll('.fallback .lit').forEach(e=>e.classList.remove('lit'));resetView();renderCount();announce('拖曳小鎮，找找還沒亮的屋子。');
}
$('#map').onclick=()=>open($('#houses'));$('#read').onclick=()=>open($('#wish'));

let audio=null,muted=false;
try{muted=localStorage.getItem('snowfolk-muted')==='true'}catch{}
function reflectSound(){
 const button=$('#sound');button.setAttribute('aria-pressed',String(!muted));button.textContent=muted?'靜音':'♪ 音效';button.setAttribute('aria-label',muted?'開啟音效':'關閉音效');
}
reflectSound();
$('#sound').onclick=()=>{muted=!muted;try{localStorage.setItem('snowfolk-muted',String(muted))}catch{}reflectSound();if(!muted)armAudio()?.then(()=>chime(76,.38,.042));};
function armAudio(){if(muted)return;try{const A=window.AudioContext||window.webkitAudioContext;if(A){audio??=new A();return audio.state==='suspended'?audio.resume().catch(()=>{}):Promise.resolve()}}catch{}}
// Two soft, rising bubble pops, then a short rounded mallet note.
function foundSound(i,final){
 armAudio()?.then(()=>{
  if(muted||audio?.state!=='running')return;
  const now=audio.currentTime;
  const base=[392,440,392,349,440,392][i]??392;
  const note=(t,from,to,dur,volume,kind='sine')=>{
   const osc=audio.createOscillator(),env=audio.createGain();
   osc.type=kind;osc.frequency.setValueAtTime(from,t);
   osc.frequency.exponentialRampToValueAtTime(to,t+dur*.38);
   env.gain.setValueAtTime(.0002,t);
   env.gain.exponentialRampToValueAtTime(volume,t+.010);
   env.gain.exponentialRampToValueAtTime(.0002,t+dur);
   osc.connect(env).connect(audio.destination);osc.start(t);osc.stop(t+dur+.015);
  };
  note(now,base*.48,base,.094,.071);
  note(now+.076,base*.70,base*1.26,.102,.059);
  note(now+.166,base*1.46,base*1.50,.18,.039);
  note(now+.166,base*3,base*2.96,.076,.008);
  if(final){note(now+.31,659,659,.20,.035);note(now+.424,784,784,.24,.041);}
 });
}
function chime(note,dur=.7,vol=.037,delay=0){if(muted||!audio||audio.state!=='running')return;const now=audio.currentTime+delay;
 for(const [ratio,weight] of [[1,1],[2,.21],[3,.075]]){const o=audio.createOscillator(),g=audio.createGain();o.type='sine';o.frequency.value=440*(2**((note-69)/12))*ratio;g.gain.setValueAtTime(.001,now);g.gain.exponentialRampToValueAtTime(vol*weight,now+.025);g.gain.exponentialRampToValueAtTime(.001,now+dur);o.connect(g).connect(audio.destination);o.start(now);o.stop(now+dur+.02);}
}
let seed=170121;
function rnd(){seed=(1664525*seed+1013904223)>>>0;return seed/4294967296}
const geo={
 box:new T.BoxGeometry(1,1,1), sphere:new T.SphereGeometry(1,14,10),
 cone:new T.ConeGeometry(1,1,10), cyl:new T.CylinderGeometry(1,1,1,40),
 tube:new T.CylinderGeometry(1,1,1,10), bulb:new T.SphereGeometry(1,8,6)
};
let renderer,scene,camera,world,snow,snowData,ray,px,clock,starMat;
let angle=.41,targetAngle=.41,pitch=.66,targetPitch=.66,zoom=1,targetZoom=1,stormUntil=0;
const initial={angle:.41,pitch:.66};
const snowColors=[0xbfc5e0,0xe4e1f0,0xf2e4df];
let celRamp, edgeInk, edgeBox;
function createCelRamp(){
 const texture=new T.DataTexture(new Uint8Array([105,168,232,255]),4,1,T.RedFormat);
 texture.minFilter=T.NearestFilter;texture.magFilter=T.NearestFilter;texture.generateMipmaps=false;texture.needsUpdate=true;return texture;
}
function wool(color){return new T.MeshToonMaterial({color,gradientMap:celRamp});}
function matte(color){return new T.MeshToonMaterial({color,gradientMap:celRamp});}
function obj(parent,g,m,x,y,z,sx=1,sy=1,sz=1){const n=new T.Mesh(g,m);n.position.set(x,y,z);n.scale.set(sx,sy,sz);parent.add(n);return n}
function block(parent,m,x,y,z,sx,sy,sz){
 const shape=obj(parent,geo.box,m,x,y,z,sx,sy,sz);
 if(!renderer.software&&m.isMeshToonMaterial&&Math.max(sx,sy,sz)>.40&&Math.min(sx,sy,sz)>.07&&Math.max(sx,sy,sz)<6){
  const line=new T.LineSegments(edgeBox,edgeInk);line.raycast=()=>{};shape.add(line);
 }
 return shape;
}
function ball(parent,m,x,y,z,sx,sy=sx,sz=sx){return obj(parent,geo.sphere,m,x,y,z,sx,sy,sz)}
function cylinder(parent,m,x,y,z,sx,sy,sz=sx){return obj(parent,geo.cyl,m,x,y,z,sx,sy,sz)}
function target(parent,kind,i){parent.userData.target={kind,i};return parent}
function meshHouse(i,angleAt,r){
 const grp=target(new T.Group(),'house',i), rScale=.87+(i%3)*.07;grp.position.set(Math.cos(angleAt)*r,.16,Math.sin(angleAt)*r);
 grp.rotation.y=Math.atan2(grp.position.x,grp.position.z)+.14*(i%2?1:-1);
 grp.scale.setScalar(rScale);world.add(grp);
 const wall=wool(colors[i]),shade=wool([0x394053,0x633c49,0x33495c][i%3]),snowMat=wool(snowColors[(i+1)%3]),trim=matte(0xe8bd95),floor=wool(0x7d879b),window=matte(0x212439);
 const wide=1.48+(i%3)*.18,deep=1.36+(i%2)*.17,h=1.15+(i%3)*.23;
 block(grp,floor,0,.07,0,wide+ .2,.14,deep+.2);
 block(grp,wall,0,h/2+.10,0,wide,h,deep);
 let rise=.63+(i%4)*.105, top=h+.1;
 let roofLen=(wide/2+.13)*1.1;
 const tilt=Math.atan2(rise,wide/2+.13);
 roofLen=Math.hypot(wide/2+.16,rise);
 // Triangular gable, extruded through the entire depth.
 const sh=new T.Shape();sh.moveTo(-wide/2,0);sh.lineTo(wide/2,0);sh.lineTo(0,rise);sh.closePath();
 const gable=new T.ExtrudeGeometry(sh,{depth:deep,bevelEnabled:false});const g=obj(grp,gable,wall,0,top,-deep/2);g.rotation.set(0,0,0);
 for(const side of [-1,1]){
  const x=side*(wide/4+.05);
  const roof=block(grp,shade,x,top+rise/2,0,roofLen,.15,deep+.29);roof.rotation.z=-side*tilt;
  const cap=block(grp,snowMat,x,top+rise/2+.11,0,roofLen+.035,.15,deep+.32);cap.rotation.z=-side*tilt;
  ball(grp,snowMat,side*(wide/2+.13),top+.095,0,.145,.11,(deep+.28)/2);
 }
 ball(grp,snowMat,0,top+rise+.08,0,.10,.10,(deep+.29)/2);
 if(i%3!==2){block(grp,shade,wide*.24,top+.56,-.27,.23,.66,.25);block(grp,snowMat,wide*.24,top+.92,-.27,.28,.10,.29)}
 const z=deep/2+.026;
 // All facades have visible windows from the outside and the inside of the village.
 for(const side of [-1,1]){
  for(const x of [-wide*.30,wide*.30]){
   block(grp,trim,x,.71,side*z,.37,.45,.075);
   block(grp,window,x,.71,side*(z+.04),.28,.34,.04);
   block(grp,trim,x,.71,side*(z+.067),.035,.34,.035);
   block(grp,trim,x,.71,side*(z+.067),.28,.026,.035);
  }
  block(grp,trim,0,.42,side*z,.38,.67,.08);
  const front=block(grp,shade,0,.43,side*(z+.05),.35,.68,.075);
  if(i===2){
   target(front,'door',i);
   const star=new T.Shape();
   for(let j=0;j<10;j++){const a=Math.PI*.5+j*Math.PI*.2,r=j%2?.045:.115;const x=Math.cos(a)*r,y=Math.sin(a)*r;if(j)star.lineTo(x,y);else star.moveTo(x,y)}star.closePath();
   const key=obj(grp,new T.ExtrudeGeometry(star,{depth:.013,bevelEnabled:false}),new T.MeshStandardMaterial({color:0xffd581,emissive:0xf6a846,emissiveIntensity:.75}),.110,.48,side*(z+.145));
   if(side===-1)key.rotation.y=Math.PI;
   target(key,'door',i);key.visible=false;doorKeys.push(key);
  }
  obj(grp,geo.bulb,trim,.095,.42,side*(z+.097),.042,.042,.042);
 }
 const halo=new T.Group();const glow=new T.MeshBasicMaterial({color:0xf5b766,transparent:true,opacity:.19,depthWrite:false});
 cylinder(halo,glow,0,.03,0,1.12,.04,1.08);halo.visible=false;grp.add(halo);
 houses.push({group:grp,window,halo});
}
function fir(parent,x,z,h,shade){
 const branch=wool(shade), snowMat=wool(0xe3eaf1),wood=wool(0x6c453c);
 obj(parent,geo.tube,wood,x,h*.22,z,h*.10,h*.48,h*.10);
 for(let i=0;i<3;i++){
  const width=h*(.32-i*.071), top=h*(.49+i*.21);
  obj(parent,geo.cone,branch,x,top,z,width,h*.56,width);
  obj(parent,geo.cone,snowMat,x,top+h*.13,z,width*.53,h*.30,width*.53);
 }
}
function buildSnowfolk(){
 const white=wool(0xe7eaf4), coal=matte(0x252b38), carrot=matte(0xd88655), trim=wool(0xf7d6a9);
 const hitMaterial=new T.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false});
 hitMaterial.colorWrite=false;
 for(let i=0;i<snowfolk.length;i++){
  const s=snowfolk[i],g=target(new T.Group(),'folk',i);g.position.set(...s.pos);g.scale.setScalar(s.size);
  // Faces toward the nearest outside edge, so orbiting reveals their expressions.
  g.rotation.y=Math.atan2(s.pos[0],s.pos[2]);
  world.add(g);folkMeshes.push(g);
  const cap=wool(s.color);
  ball(g,white,0,.29,0,.35,.31,.31);
  ball(g,white,0,.66,0,.25,.24,.23);
  obj(g,geo.tube,cap,0,.53,0,.24,.12,.23);
  block(g,cap,.17,.37,.21,.12,.24,.08).rotation.z=.30;
  obj(g,geo.tube,cap,0,.85,0,.228,.075,.22);
  if(i%2===0){ball(g,cap,0,.93,0,.19,.16,.17);ball(g,trim,0,1.06,0,.075)}
  else{obj(g,geo.tube,cap,0,.99,0,.135,.23,.13);obj(g,geo.tube,trim,0,.925,0,.139,.038,.135)}
  for(const x of [-.09,.09])obj(g,geo.bulb,coal,x,.72,.212,.035,.033,.023);
  const nose=obj(g,geo.cone,carrot,0,.657,.264,.049,.12,.046);nose.rotation.x=Math.PI/2;
  obj(g,geo.bulb,coal,0,.32,.295,.038,.037,.022);
  obj(g,geo.bulb,coal,0,.18,.272,.032,.032,.021);
  // Forgiving hit area without a visible icon or an oversized target halo.
  ball(g,hitMaterial,0,.51,0,.43,.68,.41);
 }
}

function buildTree(){
 const tree=target(new T.Group(),'tree');world.add(tree);
 const green=[wool(0x23685b),wool(0x337c66),wool(0x245855)];
 const gold=matte(0xf7c079),orn=[matte(0xe9a465),matte(0xbb6482),matte(0xd2d6ee)];
 obj(tree,geo.tube,wool(0x72513e),0,.46,0,.43,.94,.43);
 for(let j=0;j<5;j++){
  const y=1.10+j*.80, r=2.35-j*.415;
  ball(tree,green[j%3],0,y+.30,0,r*.95,.83,r*.95);
  for(let k=0;k<13-j;k++){
   const a=k/(13-j)*Math.PI*2+j*.38, rr=r*.79,b=.49-j*.050;
   ball(tree,green[(k+j)%3],Math.cos(a)*rr,y+(rnd()-.5)*.14,Math.sin(a)*rr,b,b*.86,b);
   if(k%2===0)ball(tree,orn[(k+j)%3],Math.cos(a)*(r*.99),y+.09,Math.sin(a)*(r*.99),.087+j*.002);
  }
 }
 const points=[];for(let k=0;k<=115;k++){const t=k/115,a=t*Math.PI*8.2, r=2.25-t*1.77;points.push(new T.Vector3(Math.cos(a)*r,1.45+t*3.18,Math.sin(a)*r))}
 const curve=new T.CatmullRomCurve3(points);
 obj(tree,new T.TubeGeometry(curve,120,.025,5,false),gold,0,0,0);
 starMat=new T.MeshStandardMaterial({color:0xffd592,emissive:0xf4a443,emissiveIntensity:.36,roughness:.66});
 const shape=new T.Shape();for(let i=0;i<10;i++){const a=Math.PI*.5+i*Math.PI/5,r=i%2?.24:.53;const x=Math.cos(a)*r,y=Math.sin(a)*r;if(!i)shape.moveTo(x,y);else shape.lineTo(x,y)}shape.closePath();
 const star=obj(tree,new T.ExtrudeGeometry(shape,{depth:.14,bevelEnabled:true,bevelThickness:.05,bevelSize:.034,bevelSegments:1}),starMat,0,5.45,0);star.rotation.y=.34;
 // Still-life gift parcels independently clickable through their tree ancestor.
 for(let i=0;i<8;i++){const a=i/8*Math.PI*2;makeGift(tree,Math.cos(a)*2.61,.18,Math.sin(a)*2.61,.30+rnd()*.20)}
}
const giftMats=[0xbd6573,0x6e85ac,0x568d78,0xbe8558,0x8a739e];
function makeGift(parent,x,y,z,s){
 const g=new T.Group();g.position.set(x,y,z);g.rotation.y=rnd()*Math.PI;parent.add(g);
 const wrapping=wool(giftMats[Math.floor(rnd()*giftMats.length)]),ribbon=matte(0xf4d0a2);
 block(g,wrapping,0,s*.48,0,s,s*.94,s);block(g,wrapping,0,s*.95,0,s*1.07,s*.16,s*1.07);
 block(g,ribbon,0,s*.53,0,s*.15,s*1.03,s*1.08);block(g,ribbon,0,s*.53,0,s*1.08,s*1.03,s*.15);
 ball(g,ribbon,.085,s*1.10,0,s*.24,s*.10,s*.10);ball(g,ribbon,-.085,s*1.10,0,s*.24,s*.10,s*.10);
 return g;
}
function addGifts(){
 stats.gifts++;announce('聖誕樹掉下了禮物！');chime(76,.64,.065);
 if(!renderer){const e=document.createElement('span');e.className='gift';e.textContent='🎁';stage.querySelector('.fallback')?.append(e);setTimeout(()=>e.remove(),1300);return}
 for(let i=0;i<4;i++){
  if(giftList.length>=36)giftList.shift().obj.removeFromParent();
  const a=rnd()*Math.PI*2,r=2.4+rnd()*1.9,x=Math.cos(a)*r,z=Math.sin(a)*r;
  const g=makeGift(world,x,reduced?.20:3+rnd()*1.25,z,.32+rnd()*.18);giftList.push({obj:g,v:.02+rnd()*.04});
 }
}
function startSnow(cloud){stormUntil=performance.now()+8200;stats.snowBursts++;announce('下雪了！暖暖的小屋更亮了。');chime(81,.8,.03);
 if(!renderer){const f=stage.querySelector('.fallback');f?.classList.add('flurry');setTimeout(()=>f?.classList.remove('flurry'),1400)}
 else if(cloud!==undefined&&cloudGroups[cloud])cloudGroups[cloud].rub=performance.now();
}

function build(){
 const snowMat=wool(0xdce5f0),edge=wool(0x4e5f87),base=wool(0x304264),path=wool(0xb0bcd2);
 cylinder(world,base,0,-.66,0,9.1,.86).userData.canvasLayer=-1;
 cylinder(world,edge,0,-.35,0,9.28,.22).userData.canvasLayer=-1;
 cylinder(world,snowMat,0,-.10,0,9.23,.39).userData.canvasLayer=-1;
 for(let i=0;i<33;i++){
  const a=i/33*Math.PI*2+.09*aJitter();
  const r=5.7+(rnd()-.5)*.21;
  const stone=ball(world,path,Math.cos(a)*r,.108,Math.sin(a)*r,.50,.045,.30);
  stone.rotation.y=-a+Math.PI/2;
 }
 const a0=.10;
 for(let i=0;i<10;i++){let a=a0+i*.628;meshHouse(i,a,7.05+(i%2)*.26)}
 for(let i=0;i<22;i++){
  const a=a0+i*Math.PI*2/22+(rnd()-.5)*.095;
  let r=i%2?8.65:4.35;
  fir(world,Math.cos(a)*r,Math.sin(a)*r,.65+rnd()*.71,[0x3c736b,0x35676b,0x52757a][i%3]);
 }
 for(let i=0;i<15;i++){
  const a=(i+.12)*Math.PI*2/15,r=8.83-rnd()*.27;
  ball(world,snowMat,Math.cos(a)*r,.12,Math.sin(a)*r,.36+rnd()*.49,.13,.23+rnd()*.29)
 }
 const pole=matte(0x343b55), amber=new T.MeshStandardMaterial({color:0xffd6a0,emissive:0xffb95e,emissiveIntensity:.48});
 for(let i=0;i<7;i++){const a=(i+.40)*Math.PI*2/7,r=5.32,x=Math.cos(a)*r,z=Math.sin(a)*r;obj(world,geo.tube,pole,x,.49,z,.053,.76,.053);block(world,amber,x,.93,z,.19,.20,.19);obj(world,geo.cone,pole,x,1.09,z,.16,.16,.16)}
 buildTree();
 buildSnowfolk();
 const c1=wool(0xe3dce9),c2=wool(0xc8d1e4);
 for(const [x,y,z,r] of [[-5.3,5.1,-3.2,.91],[3.67,5.48,-5.0,1.04],[6.6,4.83,.6,.76],[-6.2,4.45,4.2,.72]]){
  const f=target(new T.Group(),'cloud',cloudGroups.length);f.position.set(x,y,z);world.add(f);
  for(const [dx,dy,s] of [[-.81,0,.74],[-.12,.35,1],[.64,.04,.83],[.05,-.07,1.14]])ball(f,dy>.1?c1:c2,dx*r,dy*r,0,s*.89*r,s*.59*r,s*.60*r);
  cloudGroups.push({obj:f,y,phase:rnd()*6,rub:0});
 }
 let stars=[];for(let i=0;i<220;i++){const a=rnd()*Math.PI*2,rad=13+rnd()*25;stars.push(Math.cos(a)*rad,1+rnd()*21,Math.sin(a)*rad);}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(stars,3));
 scene.add(new T.Points(g,new T.PointsMaterial({size:.095,color:0xcfdbf5,transparent:true,opacity:.61,depthWrite:false})));
 const data=new Float32Array(650*3);for(let i=0;i<650;i++)resetFlake(data,i,rnd()*13);
 const snowGeo=new T.BufferGeometry();snowGeo.setAttribute('position',new T.BufferAttribute(data,3));snowGeo.setDrawRange(0,95);
 const c=document.createElement('canvas');c.width=c.height=32;const ctx=c.getContext('2d');const grad=ctx.createRadialGradient(16,16,0,16,16,15);grad.addColorStop(0,'#fff');grad.addColorStop(.52,'#fff');grad.addColorStop(1,'#ffffff00');ctx.fillStyle=grad;ctx.fillRect(0,0,32,32);
 const m=new T.PointsMaterial({size:.117,color:0xf1f5ff,map:new T.CanvasTexture(c),transparent:true,opacity:.9,depthWrite:false,alphaTest:.03});
 snow=new T.Points(snowGeo,m);snow.frustumCulled=false;snowData=data;world.add(snow);
}
const aJitter=()=>rnd()-.5;
function resetFlake(a,i,y=12){const k=i*3;a[k]=(rnd()-.5)*23;a[k+1]=y;a[k+2]=(rnd()-.5)*23}
function recalc(){
 if(!renderer)return;
 const w=stage.clientWidth,h=stage.clientHeight,aspect=w/Math.max(1,h);
 const span=Math.max(20,19.8/Math.max(.28,aspect));
 const halfH=span/(2*zoom),halfW=halfH*aspect;
 camera.left=-halfW;camera.right=halfW;camera.top=halfH;camera.bottom=-halfH;camera.updateProjectionMatrix();
}
function cameraPose(){
 const r=26,c=Math.cos(pitch);
 camera.position.set(Math.sin(angle)*r*c,2.6+Math.sin(pitch)*r,Math.cos(angle)*r*c);
 camera.lookAt(0,2.6,0);camera.updateMatrixWorld();
}
function resize(){if(!renderer)return;renderer.setSize(stage.clientWidth,stage.clientHeight,false);recalc()}
function zoomTo(v){targetZoom=T.MathUtils.clamp(v,.70,1.72);if(reduced){zoom=targetZoom;recalc()}}
function resetView(){targetAngle=initial.angle;targetPitch=initial.pitch;zoomTo(1)}
$('#zoomin').onclick=()=>{if(begin())zoomTo(targetZoom*1.17)};$('#zoomout').onclick=()=>{if(begin())zoomTo(targetZoom/1.17)};
function pick(x,y){
 const r=renderer.domElement.getBoundingClientRect();px.set((x-r.left)/r.width*2-1,-(y-r.top)/r.height*2+1);ray.setFromCamera(px,camera);
 for(const hit of ray.intersectObjects([...houses.map(h=>h.group),...cloudGroups.map(c=>c.obj),...folkMeshes.filter(n=>n.visible),...world.children.filter(n=>n.userData.target?.kind==='tree')],true)){let n=hit.object;while(n&&n!==world){if(!n.visible)break;if(n.userData.target)return n.userData.target;n=n.parent}}
 return null;
}
function hitAction(h){if(!begin())return;if(!h){mistakes++;chances();if(mistakes>=5){resetHunt();announce('點錯五次，重新開始。下一次操作開始倒數。')}else announce(`這裡沒有雪人，還有 ${5-mistakes} 次機會。`);return;}if(h.kind==='folk')catchFolk(h.i);else if(h.kind==='door')enterHouse();else if(h.kind==='house')lightHouse(h.i);else if(h.kind==='tree')addGifts();else if(h.kind==='cloud')startSnow(h.i)}
function setInput(canvas){
 const pointers=new Map();let pinch=0,baseZoom=1,multi=false,cloudTime=0;let aimX=.5,aimY=.5;const reticle=document.createElement('span');reticle.className='keyboard-aim';reticle.textContent='＋';reticle.setAttribute('aria-hidden','true');stage.append(reticle);
 const distance=()=>{const [a,b]=[...pointers.values()];return Math.hypot(a.x-b.x,a.y-b.y)};
 canvas.addEventListener('pointerdown',e=>{
  if(e.pointerType==='mouse'&&e.button!==0)return;
  if(!begin())return;armAudio();lensMove(e.clientX,e.clientY);
  if(pointers.size===0)multi=false;
  canvas.setPointerCapture(e.pointerId);
  pointers.set(e.pointerId,{x:e.clientX,y:e.clientY,sx:e.clientX,sy:e.clientY,hit:pick(e.clientX,e.clientY),moved:false});
  if(pointers.size===2){pinch=distance();baseZoom=targetZoom;multi=true;}
 });
 canvas.addEventListener('pointermove',e=>{
  lensMove(e.clientX,e.clientY);
  const p=pointers.get(e.pointerId);if(!p){
   if(e.pointerType==='mouse'){const h=pick(e.clientX,e.clientY);stage.style.cursor=h?'pointer':'grab'}
   return;
  }
  let dx=e.clientX-p.x,dy=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY;
  if(pointers.size>=2){if(pinch>0)zoomTo(baseZoom*distance()/pinch);return}
  if(multi)return;
  if(Math.hypot(p.x-p.sx,p.y-p.sy)>6)p.moved=true;
  if(p.moved&&p.hit?.kind==='cloud'){if(performance.now()-cloudTime>550){startSnow(p.hit.i);cloudTime=performance.now()}return}
  if(p.moved){targetAngle-=dx*.009;targetPitch=T.MathUtils.clamp(targetPitch+dy*.006,.27,1.18)}
 });
 const up=e=>{const p=pointers.get(e.pointerId);if(p&&!multi&&!p.moved&&e.type==='pointerup'){armAudio();hitAction(p.hit)};pointers.delete(e.pointerId)};
 canvas.addEventListener('pointerup',up);canvas.addEventListener('pointercancel',up);
 canvas.addEventListener('wheel',e=>{e.preventDefault();if(!begin())return;zoomTo(targetZoom*Math.exp(-e.deltaY*.0011))},{passive:false});
 canvas.addEventListener('keydown',e=>{
 if(['w','a','s','d',' '].includes(e.key.toLowerCase())){e.preventDefault();if(!begin())return;const k=e.key.toLowerCase();if(k==='w')aimY=Math.max(.02,aimY-.03);if(k==='s')aimY=Math.min(.98,aimY+.03);if(k==='a')aimX=Math.max(.02,aimX-.03);if(k==='d')aimX=Math.min(.98,aimX+.03);reticle.style.display='block';reticle.style.left=aimX*100+'%';reticle.style.top=aimY*100+'%';if(k===' '){const r=canvas.getBoundingClientRect();hitAction(pick(r.left+r.width*aimX,r.top+r.height*aimY))}return;}

  if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','+','=','-','Home','Enter'].includes(e.key)){e.preventDefault();if(!begin())return;}
  if(e.key==='ArrowLeft')targetAngle+=.22;if(e.key==='ArrowRight')targetAngle-=.22;
  if(e.key==='ArrowUp')targetPitch=Math.min(1.18,targetPitch+.12);if(e.key==='ArrowDown')targetPitch=Math.max(.27,targetPitch-.12);
  if(e.key==='+'||e.key==='=')zoomTo(targetZoom*1.17);if(e.key==='-')zoomTo(targetZoom/1.17);if(e.key==='Home')resetView();if(e.key==='Enter')open($('#houses'));
 });
}
function run(now){
 if(!renderer||document.hidden)return;
 const dt=Math.min((now-(clock??now))/16.667,2);clock=now;
 const smoothing=reduced?1:.16;
 angle+=(targetAngle-angle)*smoothing;pitch+=(targetPitch-pitch)*smoothing;
 if(Math.abs(targetZoom-zoom)>.001){zoom+=(targetZoom-zoom)*smoothing;recalc()}
 cameraPose();
 for(const c of cloudGroups){c.obj.position.y=c.y+(reduced?0:Math.sin(now*.001+c.phase)*.11);if(c.rub&&now-c.rub<570&&!reduced)c.obj.scale.setScalar(1+Math.sin((now-c.rub)/90)*.045);else c.obj.scale.setScalar(1)}
 starMat.emissiveIntensity=reduced?.36:.36+Math.sin(now*.0017)*.14;
 const pouring=now<stormUntil, n=reduced?(pouring?130:55):pouring?650:95;
 if(!reduced){for(let i=0;i<n;i++){
  const k=i*3;snowData[k]+=.011*Math.sin(i*.19+now*.0014)*dt;snowData[k+1]-=(pouring?.026:.012)*dt*(1+(i%9)*.13);
  if(snowData[k+1]<.19)resetFlake(snowData,i);
 }
 snow.geometry.attributes.position.needsUpdate=true;}
 snow.geometry.setDrawRange(0,n);
 for(const g of giftList){if(!reduced&&g.obj.position.y>.19){g.obj.position.y=Math.max(.19,g.obj.position.y-g.v*dt);g.obj.rotation.y+=.029*dt;g.v+=.006*dt}}
 renderer.render(scene,camera);paintLens();
 requestAnimationFrame(run);
}
function fallback(){
 renderer=null;stage.replaceChildren();const g=document.createElement('div');g.className='fallback';g.setAttribute('aria-label','小鎮平面模式');stage.append(g);
 const tree=document.createElement('button');tree.className='treebtn';tree.textContent='🎄';tree.setAttribute('aria-label','聖誕樹');tree.onclick=addGifts;g.append(tree);
 for(let i=0;i<10;i++){const a=i*Math.PI*2/10,b=document.createElement('button');b.dataset.house=String(i);b.style.left=(50+37*Math.cos(a))+'%';b.style.top=(50+37*Math.sin(a))+'%';b.textContent='⌂';b.setAttribute('aria-label',names[i]);b.onclick=()=>lightHouse(i);g.append(b);}
 for(let i=0;i<snowfolk.length;i++){const s=snowfolk[i],b=document.createElement('button');b.dataset.folk=String(i);b.type='button';b.className='flatmarker';b.textContent='⛄';b.style.left=(50+s.pos[0]*4.4)+'%';b.style.top=(50+s.pos[2]*4.25)+'%';b.setAttribute('aria-label','收集'+s.name);b.onclick=()=>{armAudio();catchFolk(i)};g.append(b);}
 const entry=document.createElement('button');entry.type='button';entry.dataset.entry='1';entry.textContent='🚪';entry.style.left='65%';entry.style.top='78%';entry.setAttribute('aria-label','薄荷花房的星星門');entry.onclick=enterHouse;g.append(entry);showEntry();
 $('.view-tools').style.display='none';$('#magnify').hidden=true;
 announce('已開啟平面模式。點選雪人，部分要先點亮附近房屋。');renderCount();updateFolk();
}
try{
 const probe=document.createElement('canvas');
 const context=probe.getContext('webgl2',{antialias:true,alpha:true,powerPreference:'low-power'});
 if(context)renderer=new T.WebGLRenderer({canvas:probe,context,antialias:true,alpha:true,powerPreference:'low-power'});
 else{ renderer=new CanvasVillageRenderer(); geo.sphere=new T.SphereGeometry(1,11,7);geo.box=new T.BoxGeometry(1,1,1,2,2,2); }
 renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.6));renderer.setClearColor?.(0x000000,0);
 renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.08;
 scene=new T.Scene();camera=new T.OrthographicCamera(-10,10,10,-10,.1,110);world=new T.Group();scene.add(world);
 const hemi=new T.HemisphereLight(0xf8f4ff,0x6c5276,1.45);scene.add(hemi);
 const key=new T.DirectionalLight(0xffdab3,2.05);key.position.set(-7,12,6);scene.add(key);
 const rim=new T.DirectionalLight(0xa9a4ff,.60);rim.position.set(7,9,-6);scene.add(rim);
 celRamp=createCelRamp();edgeBox=new T.EdgesGeometry(geo.box);edgeInk=new T.LineBasicMaterial({color:0x443047,transparent:true,opacity:.82});ray=new T.Raycaster();px=new T.Vector2();build();
 const canvas=renderer.domElement;canvas.tabIndex=0;canvas.setAttribute('aria-label','旋轉小鎮。拖曳或用方向鍵，WASD移動準星，空白鍵點選，Enter開啟線索。');stage.append(canvas);
 lensCanvas=document.createElement('canvas');lensCanvas.width=lensCanvas.height=240;lensCanvas.className='lens';lensCanvas.setAttribute('aria-hidden','true');stage.append(lensCanvas);
 lensMark=document.createElement('span');lensMark.className='lens-target';lensMark.setAttribute('aria-hidden','true');stage.append(lensMark);
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();setLens(false);stage.dataset.mode='flat';fallback()},{once:true});
 addEventListener('resize',resize);setInput(canvas);resize();requestAnimationFrame(run);
 stage.dataset.mode=renderer.software?'3d-canvas':'3d-webgl';updateFolk();
}catch(e){console.warn('3D unavailable',e);stage.dataset.mode='flat';fallback()}


document.addEventListener("visibilitychange",()=>{if(!document.hidden){clock=null;requestAnimationFrame(run)}});
chances();

$("#win-retry").onclick=()=>resetHunt();$("#turn-left").onclick=()=>{if(begin())targetAngle+=.4};$("#turn-right").onclick=()=>{if(begin())targetAngle-=.4};
