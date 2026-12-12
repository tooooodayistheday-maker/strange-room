export const DIFFERENCES=[
 {id:'lamp',answer:'書桌檯燈的燈罩顏色不同',hint:'轉到書桌前，看看替書本照明的那一盞燈。'},
 {id:'plant',answer:'床邊植物的葉片數量不同',hint:'有一盆植物，比另一個房間少了一片葉子。'},
 {id:'bear',answer:'床上小熊的圍巾顏色不同',hint:'床上有位小房客，換了保暖的配件。'},
 {id:'picture',answer:'畫框裡的月亮變成星星',hint:'抬高一點視角，看看牆上的那片夜空。'},
 {id:'book',answer:'桌子底下的書本顏色不同',hint:'從側面繞到書桌旁，別忘了看看桌子底下。'}
];
export class RoomRound{
 constructor(){this.reset()}
 reset(){this.found=new Set();this.mistakes=0;this.started=null;this.finished=null;this.revealed=false;this.hints=0}
 start(now){if(this.started===null&&this.finished===null&&!this.revealed)this.started=now}
 elapsed(now){return this.started===null?0:Math.max(0,(this.finished??now)-this.started)}
 pick(id,now){
  if(this.finished!==null||this.revealed)return {kind:'ignored'};
  this.start(now);
  if(DIFFERENCES.some(d=>d.id===id)){
   if(this.found.has(id))return {kind:'duplicate'};
   this.found.add(id);if(this.found.size===DIFFERENCES.length)this.finished=now;
   return {kind:this.finished===null?'correct':'complete',id};
  }
  this.mistakes++;if(this.mistakes===5){this.reset();return {kind:'restarted'}}
  return {kind:'miss'};
 }
 reveal(now){if(this.finished!==null)return false;this.revealed=true;this.finished=now;DIFFERENCES.forEach(d=>this.found.add(d.id));return true}
 hint(){const remaining=DIFFERENCES.filter(d=>!this.found.has(d.id));if(!remaining.length)return null;return remaining[this.hints++%remaining.length]}
}
export function formatTime(ms){const seconds=Math.floor(ms/1000);return `${String(Math.floor(seconds/60)).padStart(2,'0')}:${String(seconds%60).padStart(2,'0')}`}
export function fitCameraSpan(width,height,zoom,pitch){const vertical=2*(2.6*Math.cos(pitch)+5.5*Math.sin(pitch))*1.06;return Math.max(9.8,vertical,11.8/(Math.max(1,width)/Math.max(1,height)))/zoom}
