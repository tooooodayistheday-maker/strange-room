const differences = globalThis.ROOM?.differences || [
 {id:'clock',x:25.3,y:20.7,w:14,h:23,location:'左上方的時鐘',hint:'有一個東西，走得比平常少了一步。',answer:'時鐘少了一根指針',clip:[285,108,204,211]},
 {id:'cat',x:14.8,y:58.5,w:14,h:16,location:'左側扶手椅',hint:'有位睡得很熟的房客，換了件外衣。',answer:'貓咪的毛色不同',clip:[128,535,193,128]},
 {id:'sock',x:43.4,y:81.5,w:9,h:20,location:'行李箱前方',hint:'有件還沒收進箱子的衣物。',answer:'行李箱前的襪子變色了',clip:[608,740,116,190]},
 {id:'mug',x:79,y:41.7,w:6,h:9,location:'右側書桌',hint:'熱飲還在冒煙，容器卻不太一樣。',answer:'桌上杯子的顏色不同',clip:[1177,398,76,58]},
 {id:'picture',x:85.4,y:18.1,w:9,h:16,location:'右上方的畫框',hint:'抬頭看看，今晚掛的是哪一片天空？',answer:'畫裡的月亮變成星星',clip:[1251,120,118,119]}
];
// Reuse the exact original pixels outside the five generated edit regions.
const svgNS='http://www.w3.org/2000/svg';const overlay=document.createElementNS(svgNS,'svg');overlay.setAttribute('viewBox',`0 0 ${globalThis.ROOM?.width||1536} ${globalThis.ROOM?.height||1024}`);overlay.setAttribute('aria-hidden','true');overlay.classList.add('edit-overlay');const defs=document.createElementNS(svgNS,'defs'),clip=document.createElementNS(svgNS,'clipPath');clip.id='verified-edits';for(const d of differences){const r=document.createElementNS(svgNS,'rect');['x','y','width','height'].forEach((key,i)=>r.setAttribute(key,d.clip[i]));clip.append(r)}defs.append(clip);overlay.append(defs);const edited=document.createElementNS(svgNS,'image');const editReady=new Promise((resolve,reject)=>{edited.addEventListener('load',resolve,{once:true});edited.addEventListener('error',()=>reject(new Error('Difference image failed to load')),{once:true})});edited.setAttribute('href',globalThis.ROOM?.edited || 'assets/room-edits.webp');edited.setAttribute('width',globalThis.ROOM?.width||1536);edited.setAttribute('height',globalThis.ROOM?.height||1024);edited.setAttribute('clip-path','url(#verified-edits)');overlay.append(edited);const second=document.querySelector('#scene-b');second.querySelector('img').src=globalThis.ROOM?.original || 'assets/room-a.webp';second.insertBefore(overlay,second.querySelector('.marks'));
const found=new Set();let hintIndex=0;const $=s=>document.querySelector(s);
let scenesReady=false;
const rooms=document.querySelector('.rooms'),instruction=document.querySelector('#message'),initialInstruction=instruction.textContent;
instruction.textContent='房間圖片準備中…';
function decodeSceneImage(img){return img.decode?img.decode():new Promise((resolve,reject)=>{if(img.complete){img.naturalWidth?resolve():reject(new Error('Room image failed to load'));return}img.addEventListener('load',resolve,{once:true});img.addEventListener('error',reject,{once:true})})}
Promise.all([...document.querySelectorAll('.scene>img')].map(decodeSceneImage).concat(editReady)).then(()=>{
 // Let the decoded SVG image reach the compositor before revealing either room.
 requestAnimationFrame(()=>requestAnimationFrame(()=>{scenesReady=true;rooms.removeAttribute('data-scenes-loading');rooms.setAttribute('aria-busy','false');document.querySelectorAll('#hint,#answers').forEach(b=>b.disabled=false);instruction.textContent=initialInstruction}));
}).catch(()=>{rooms.setAttribute('data-scenes-loading','error');rooms.setAttribute('aria-busy','false');instruction.textContent='圖片未能完整載入，請重新整理後再開始。';});

const MAX_MISTAKES=5;let mistakes=0;
const attemptsEl=document.createElement('span');attemptsEl.className='attempts';attemptsEl.setAttribute('aria-live','polite');document.querySelector('.toolbar>div').append(attemptsEl);
function updateAttempts(){attemptsEl.textContent=`剩餘機會 ${MAX_MISTAKES-mistakes} / ${MAX_MISTAKES}`;attemptsEl.setAttribute('data-warning',String(mistakes>=MAX_MISTAKES-1))}
updateAttempts();
function wrongPick(){playSound(false);mistakes++;updateAttempts();if(mistakes>=MAX_MISTAKES){reset();$('#message').textContent='已點錯 5 次，本關重新開始。計時、已找到的位置與機會已重設，下一次點圖開始計時。'}else $('#message').textContent=`這裡看起來一樣。還有 ${MAX_MISTAKES-mistakes} 次機會，仔細看再點。`}
const timerEl=document.createElement('span');timerEl.className='timer';timerEl.setAttribute('role','timer');timerEl.setAttribute('aria-label','本關用時');timerEl.textContent='00:00';document.querySelector('.toolbar>div').append(timerEl);
let startedAt=null,elapsed=0,timerInterval=null,solutionShown=false;
function timeText(ms){const seconds=Math.floor(ms/1000);return `${String(Math.floor(seconds/60)).padStart(2,'0')}:${String(seconds%60).padStart(2,'0')}`}
function updateTimer(){timerEl.textContent=timeText(startedAt===null?elapsed:Date.now()-startedAt)}
function startTimer(){if(!scenesReady)return;if(startedAt!==null||found.size===differences.length||solutionShown)return;startedAt=Date.now()-elapsed;timerInterval=setInterval(updateTimer,250)}
function stopTimer(){if(startedAt!==null)elapsed=Date.now()-startedAt;startedAt=null;if(timerInterval!==null)clearInterval(timerInterval);timerInterval=null;updateTimer()}
const resultEl=document.createElement('p');resultEl.className='time-result';document.querySelector('#completion').append(resultEl);
// Use the browser's top layer so the result stays visible even below the fold.
const completion=$('#completion');
completion.setAttribute('aria-labelledby','completion-title');
completion.querySelector('h2').id='completion-title';
const completionClose=document.createElement('button');completionClose.className='completion-dismiss';completionClose.type='button';completionClose.textContent='×';completionClose.setAttribute('aria-label','關閉過關視窗，繼續查看房間');completion.prepend(completionClose);
const completionActions=document.createElement('div');completionActions.className='finish-actions';
const nextRoom=completion.querySelector('.next-level');if(nextRoom){nextRoom.textContent='下一個房間 →';completionActions.append(nextRoom)}
completionActions.append($('#again'));
const hallway=document.createElement('a');hallway.href='index.html';hallway.textContent='回到走廊';completionActions.append(hallway);
completion.querySelectorAll('a[href="index.html"]').forEach(a=>a.remove());completion.append(completionActions);
let completionReturnFocus=null;
function closeCompletion(){if(completion.open)completion.close();completion.hidden=true}
function showCompletion(){completionReturnFocus=document.activeElement;completion.hidden=false;completion.querySelector('h2').textContent=solutionShown?'五處不同，已為你圈出。':'5 個不同，都找到了。';if(!completion.open)completion.showModal();(nextRoom||$('#again')).focus({preventScroll:true})}
completionClose.onclick=closeCompletion;
completion.addEventListener('close',()=>{completion.hidden=true;const target=completionReturnFocus?.isConnected&&completionReturnFocus!==document.body?completionReturnFocus:$('#scene-a');if(!target.hasAttribute('tabindex')&&target.matches('.scene'))target.tabIndex=-1;target.focus({preventScroll:true})});
let soundOn=true,audio;
try{soundOn=localStorage.getItem('strange-room-sound')!=='off'}catch{}
function soundLabel(){const b=$('#sound');b.textContent='音效：'+(soundOn?'開':'關');b.setAttribute('aria-pressed',String(soundOn));b.setAttribute('aria-label',soundOn?'關閉音效':'開啟音效')}
soundLabel();
$('#sound').onclick=()=>{soundOn=!soundOn;try{localStorage.setItem('strange-room-sound',soundOn?'on':'off')}catch{}soundLabel();if(soundOn)playSound(true)};
async function playSound(correct){
 if(!soundOn)return;
 try{
  const Audio=globalThis.AudioContext||globalThis.webkitAudioContext;if(!Audio)return;
  audio??=new Audio();if(audio.state==='suspended')await audio.resume();
  const start=audio.currentTime;
  const notes=correct?[[660,0,.13],[880,.10,.18]]:[[180,0,.15],[130,.10,.17]];
  for(const [hz,offset,duration] of notes){const o=audio.createOscillator(),g=audio.createGain();o.type=correct?'sine':'triangle';o.frequency.setValueAtTime(hz,start+offset);g.gain.setValueAtTime(0,start+offset);g.gain.linearRampToValueAtTime(.065,start+offset+.012);g.gain.exponentialRampToValueAtTime(.001,start+offset+duration);o.connect(g);g.connect(audio.destination);o.start(start+offset);o.stop(start+offset+duration+.01)}
 }catch{/* Sound is optional; browser audio restrictions must never stop the game. */}
}
function find(id,revealed=false){if(found.has(id))return;if(!revealed)startTimer();const d=differences.find(d=>d.id===id);found.add(id);if(!revealed)playSound(true);document.querySelectorAll('.marks').forEach(layer=>{const mark=document.createElement('span');mark.className='mark';mark.style.cssText=`left:${d.x}%;top:${d.y}%;width:${d.w}%;aspect-ratio:1`;mark.textContent=found.size;layer.append(mark)});const tag=document.createElement('span');tag.className='found-tag';tag.textContent=`${found.size.toString().padStart(2,'0')} / ${d.answer}`;$('#found-list').append(tag);$('#progress').textContent=`找到 ${found.size} / ${differences.length}`;$('#message').textContent=revealed?'答案已圈出。你可以重玩，再自己找一次。':'找到了！'+d.answer;if(found.size===differences.length){stopTimer();resultEl.textContent=solutionShown?'已查看答案 · 本次不計完成成績':'完成用時 '+timeText(elapsed);showCompletion()}}
document.querySelectorAll('.scene').forEach(scene=>scene.addEventListener('click',e=>{if(!scenesReady||solutionShown||found.size===differences.length)return;startTimer();const r=scene.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*100,y=(e.clientY-r.top)/r.height*100;const d=differences.find(d=>Math.abs(x-d.x)<d.w/2&&Math.abs(y-d.y)<d.h/2);if(d){if(found.has(d.id))$('#message').textContent='這個地方已經找過了。';else find(d.id)}else {wrongPick()}}));
$('#hint').onclick=()=>{const remaining=differences.filter(d=>!found.has(d.id));if(!remaining.length)return;$('#message').textContent='線索：'+remaining[hintIndex++%remaining.length].hint};$('#answers').onclick=()=>{if(found.size===differences.length)return;solutionShown=true;stopTimer();differences.forEach(d=>find(d.id,true))};
function reset(){closeCompletion();stopTimer();mistakes=0;updateAttempts();elapsed=0;solutionShown=false;updateTimer();resultEl.textContent='';found.clear();hintIndex=0;document.querySelectorAll('.marks').forEach(e=>e.replaceChildren());$('#found-list').replaceChildren();$('#progress').textContent='找到 0 / 5';$('#message').textContent='點選任一張圖中不同的地方。手機可用雙指放大畫面。'}$('#reset').onclick=reset;$('#again').onclick=closeCompletion;
