export function backdrop(canvas,fx){
 const sky=canvas.getContext('2d'),light=fx.getContext('2d');
 let w,h,f,stars=[],snow=[],stage;
 for(let i=0;i<370;i++)stars.push([Math.random(),Math.random(),Math.random()**3]);
 for(let i=0;i<108;i++)snow.push([Math.random(),Math.random(),Math.random()+.3]);
 const mod=(n,m)=>((n%m)+m)%m;
 function dot(ctx,x,y,r,color){
  ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill()
 }
 return {
  resize(x,y,focus){
   w=x;h=y;f=focus;
   for(let ctx of [sky,light]){ctx.canvas.width=w;ctx.canvas.height=h}
  },
  draw(cam,lights,index,yaw,pitch){
   stage=index;
   const top=h/2+Math.tan(pitch)*f,offset=yaw*f;
   let bg=sky.createLinearGradient(0,top-f,0,top);
   bg.addColorStop(0,'#071330');bg.addColorStop(.57,'#183467');bg.addColorStop(.89,'#7768a6');bg.addColorStop(1,'#ffa899');
   sky.fillStyle=bg;sky.fillRect(0,0,w,h);
   if(index!==1){
    for(let i=0;i<w;i+=3){
     const t=i/f-yaw,d=(.42+.12*Math.sin(t*4)+.041*Math.sin(t*8.5))*f;
     const g=sky.createLinearGradient(0,top-d-.55*f,0,top-d+.14*f);
     g.addColorStop(0,'#73e8cb00');g.addColorStop(.66,'#59edc352');g.addColorStop(.78,'#81ffce9e');g.addColorStop(1,'#69cabe00');
     sky.globalAlpha=(.7+.14*Math.cos(i*.7)+.13*Math.sin(t*12))*(index===2?1:.72);
     sky.fillStyle=g;sky.fillRect(i,0,3,h)
    }
    sky.globalAlpha=1;
    for(let [x,y,r] of stars)dot(sky,mod(x*w+offset,w),top-y*(f+h),r*1.6+.45,'#fff6e6');
    const x=w/2+f*(.53+mod(yaw+Math.PI,Math.PI*2)-Math.PI),y=top-.42*f;
    dot(sky,x,y,f*.075,'#fff7cf');dot(sky,x,y,f*.095,'#fff7cf20');dot(sky,x,y,f*.125,'#fff7cf12')
   }
   light.clearRect(0,0,w,h);
   light.globalCompositeOperation='lighter';
   for(let {p,size,color} of lights){
    const q=p.position.clone().setFromMatrixPosition(p.matrixWorld).applyMatrix4(cam.matrixWorldInverse);
    if(q.z>-.45)continue;
    let r=Math.min(h*.3,size*f/-q.z);
    q.applyMatrix4(cam.projectionMatrix);
    if(Math.abs(q.x)>1.2||Math.abs(q.y)>1.2)continue;
    const x=(1+q.x)*w/2,y=(1-q.y)*h/2;
    const g=light.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,'rgba('+color+',.31)');g.addColorStop(.34,'rgba('+color+',.1)');g.addColorStop(1,'rgba('+color+',0)');
    light.fillStyle=g;light.fillRect(x-r,y-r,r*2,r*2)
   }
   light.globalCompositeOperation='source-over';
   if(stage===0)for(let [x,y,r] of snow)dot(light,mod(x*w+offset*r,w),mod(y*h+top,h),r*1.7,'#fff9');
   const v=light.createRadialGradient(w/2,h/2,h*.23,w/2,h/2,Math.hypot(w,h)*.56);
   v.addColorStop(0,'#0e102200');v.addColorStop(1,'#0e102248');light.fillStyle=v;light.fillRect(0,0,w,h)
  }
 }
}
