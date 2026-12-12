const track=document.querySelector('#room-track'),cards=[...track.querySelectorAll('.room-card')],previous=document.querySelector('#previous'),next=document.querySelector('#next'),position=document.querySelector('#room-position'),autoplay=document.querySelector('#autoplay');
const motionPreference=matchMedia('(prefers-reduced-motion: reduce)'),reduced=()=>motionPreference.matches;
let down=null,dragged=false,navigating=false,pointerInside=false,interacting=false,keyboardInside=false,tourTimer=null,tourIndex=0,autoEnabled=!reduced();
try{if(localStorage.getItem('room-auto-tour')==='off')autoEnabled=false}catch{}
function selected(){if(track.scrollWidth>track.clientWidth&&track.scrollLeft+track.clientWidth>=track.scrollWidth-3)return cards.length-1;let best=0,distance=Infinity;cards.forEach((card,i)=>{const d=Math.abs(card.offsetLeft-track.scrollLeft-parseFloat(getComputedStyle(track).paddingLeft));if(d<distance){distance=d;best=i}});return best}
function nearest(){const center=track.scrollLeft+track.clientWidth/2;let best=0,distance=Infinity;cards.forEach((card,i)=>{const d=Math.abs(card.offsetLeft+card.offsetWidth/2-center);if(d<distance){distance=d;best=i}});return best}
function update(){const central=nearest();cards.forEach((card,i)=>card.classList.toggle('is-lit',i===central));const i=track.classList.contains('auto-touring')?tourIndex:selected();position.textContent=`${String(i+1).padStart(2,'0')} / ${String(cards.length).padStart(2,'0')}`;previous.disabled=track.scrollLeft<3;next.disabled=track.scrollLeft+track.clientWidth>=track.scrollWidth-3}
function step(direction){const stride=cards.length>1?cards[1].offsetLeft-cards[0].offsetLeft:track.clientWidth;track.scrollTo({left:track.scrollLeft+direction*stride,behavior:reduced()?'instant':'smooth'})}
function canTour(){return autoEnabled&&!reduced()&&!document.hidden&&!pointerInside&&!interacting&&!keyboardInside&&!navigating&&cards.length>1}
function stopTour(){if(tourTimer!==null)clearTimeout(tourTimer);tourTimer=null;track.classList.remove('auto-touring');cards.forEach(card=>card.classList.remove('is-auto-lit'))}
function lightRoom(){track.classList.add('auto-touring');cards.forEach((card,i)=>card.classList.toggle('is-auto-lit',i===tourIndex));update()}
function advanceTour(){tourTimer=null;if(!canTour()){stopTour();return}tourIndex=(tourIndex+1)%cards.length;lightRoom();track.scrollTo({left:cards[tourIndex].offsetLeft-parseFloat(getComputedStyle(track).paddingLeft),behavior:'smooth'});tourTimer=setTimeout(advanceTour,4000)}
function startTour(){tourTimer=null;if(!canTour())return;tourIndex=nearest();lightRoom();tourTimer=setTimeout(advanceTour,4000)}
function resumeLater(){stopTour();if(canTour())tourTimer=setTimeout(startTour,5000)}
function playbackLabel(){autoplay.textContent='自動巡房：'+(autoEnabled&&!reduced()?'開':'關');autoplay.setAttribute('aria-pressed',String(autoEnabled&&!reduced()));autoplay.disabled=reduced();autoplay.title=reduced()?'已依照減少動態效果偏好停用自動巡房':'沒有操作時，每四秒前往下一間房'}
autoplay.onclick=()=>{autoEnabled=!autoEnabled;try{localStorage.setItem('room-auto-tour',autoEnabled?'on':'off')}catch{}playbackLabel();stopTour();if(canTour())startTour()};
previous.onclick=()=>{stopTour();step(-1);resumeLater()};next.onclick=()=>{stopTour();step(1);resumeLater()};
track.addEventListener('scroll',update,{passive:true});window.addEventListener('resize',update);
track.addEventListener('wheel',resumeLater,{passive:true});
track.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'){pointerInside=true;stopTour()}});
track.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse'){pointerInside=false;resumeLater()}});
track.addEventListener('focusin',()=>{keyboardInside=true;stopTour()});track.addEventListener('focusout',e=>{if(track.contains(e.relatedTarget))return;keyboardInside=false;resumeLater()});
track.addEventListener('keydown',e=>{if(e.target!==track)return;if(['ArrowLeft','ArrowRight','Home','End'].includes(e.key)){e.preventDefault();stopTour();if(e.key==='Home')track.scrollTo({left:0,behavior:reduced()?'instant':'smooth'});else if(e.key==='End')track.scrollTo({left:track.scrollWidth,behavior:reduced()?'instant':'smooth'});else step(e.key==='ArrowRight'?1:-1);resumeLater()}});
track.addEventListener('pointerdown',e=>{interacting=true;stopTour();if(e.pointerType!=='mouse'||e.button!==0)return;down={x:e.clientX,left:track.scrollLeft};dragged=false});
window.addEventListener('pointermove',e=>{if(!down)return;const delta=e.clientX-down.x;if(Math.abs(delta)>7)dragged=true;if(dragged){track.classList.add('dragging');track.scrollLeft=down.left-delta;e.preventDefault()}},{passive:false});
window.addEventListener('pointerup',()=>{down=null;interacting=false;track.classList.remove('dragging');resumeLater()});window.addEventListener('pointercancel',()=>{down=null;dragged=false;interacting=false;track.classList.remove('dragging');resumeLater()});
track.addEventListener('click',e=>{const link=e.target.closest('.room-link');if(!link)return;if(dragged){e.preventDefault();dragged=false;return}if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||e.button!==0||reduced())return;e.preventDefault();if(navigating)return;navigating=true;stopTour();link.classList.add('opening');setTimeout(()=>document.body.classList.add('leaving'),90);setTimeout(()=>{location.href=link.href},430)});
track.addEventListener('dragstart',e=>e.preventDefault());
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopTour();else resumeLater()});
window.addEventListener('pagehide',stopTour);
window.addEventListener('pageshow',e=>{if(!e?.persisted)return;navigating=false;down=null;dragged=false;interacting=false;pointerInside=false;keyboardInside=track.contains(document.activeElement);document.body.classList.remove('leaving');track.querySelectorAll('.opening').forEach(el=>el.classList.remove('opening'));update();resumeLater()});
motionPreference.addEventListener?.('change',()=>{if(reduced()){autoEnabled=false;stopTour()}playbackLabel();resumeLater()});
playbackLabel();update();startTour();
