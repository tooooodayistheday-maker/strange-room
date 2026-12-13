// Reuse the established timer/sound/five-miss game, promote its result to a modal.
const resultDialog=document.querySelector('#completion');
const resultObserver=new MutationObserver(()=>{
 if(!resultDialog.hidden&&!solutionShown&&!resultDialog.open)resultDialog.showModal();
 if(resultDialog.hidden&&resultDialog.open)resultDialog.close();
});
resultObserver.observe(resultDialog,{attributes:true,attributeFilter:['hidden']});
document.querySelectorAll('.scene').forEach((scene,i)=>{
 scene.tabIndex=0;scene.setAttribute('role','group');scene.setAttribute('aria-label',`${document.body.dataset.roomLabel||'影子房間'} ${i?'B':'A'}，用方向鍵移動準星，Enter 選擇`);
 let x=50,y=45;const cursor=document.createElement('span');cursor.className='mark';cursor.style.cssText='left:50%;top:45%;width:4%;pointer-events:none;display:none';cursor.textContent='＋';scene.append(cursor);
 scene.addEventListener('focus',()=>cursor.style.display='block');scene.addEventListener('blur',()=>cursor.style.display='none');
 scene.addEventListener('keydown',e=>{if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Enter'].includes(e.key))return;e.preventDefault();if(e.key==='ArrowLeft')x=Math.max(2,x-2);if(e.key==='ArrowRight')x=Math.min(98,x+2);if(e.key==='ArrowUp')y=Math.max(2,y-2);if(e.key==='ArrowDown')y=Math.min(98,y+2);cursor.style.left=x+'%';cursor.style.top=y+'%';if(e.key==='Enter'){const r=scene.getBoundingClientRect();scene.dispatchEvent(new MouseEvent('click',{clientX:r.left+r.width*x/100,clientY:r.top+r.height*y/100,bubbles:true}))}});
});
