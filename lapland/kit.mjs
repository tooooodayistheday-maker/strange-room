import * as T from '../vendor/three.module.min.js';
export const V=(...args)=>new T.Vector3(...args), pi=Math.PI;
export const gold='#f7ad44',red='#c93338',cream='#ffeaba',wood='#814133',dark='#402636',pine='#117565',blue='#208ad0',ice='#e0f4ff',sun='!#ffdf88';
const geos=new Map(), mats=new Map();
export function kit(){
 const root=new T.Group(),blocks=[],lights=[],puzzles=[];
 let parent=root,seed=107;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 function group(x,y,z,fn,rot=0){
   const old=parent,g=new T.Group();g.position.set(x,y,z);g.rotation.y=rot;
   parent.add(g);parent=g;fn();parent=old;return g
 }
 function mesh(key,make,c,x,y,z,w,h,d){
  if(!geos.has(key))geos.set(key,make());
  if(!mats.has(c))mats.set(c,new T.MeshBasicMaterial({color:c.replace('!',''),side:T.DoubleSide,name:c}));
  const m=new T.Mesh(geos.get(key),mats.get(c));m.position.set(x,y,z);m.scale.set(w,h,d);parent.add(m);return m
 }
 const box=(c,x,y,z,w,h,d)=>mesh('box',()=>new T.BoxGeometry(),c,x,y,z,w,h,d);
 const orb=(c,x,y,z,r,h=r,d=r)=>mesh('ball',()=>new T.IcosahedronGeometry(1,0),c,x,y,z,r,h,d);
 const cyl=(c,x,y,z,r,h,t=r,n=12)=>mesh('c'+n+':'+t/r,()=>new T.CylinderGeometry(t/r,1,1,n),c,x,y,z,r,h,r);
 const ring=(c,x,y,z,r,t)=>mesh('r'+t/r,()=>new T.TorusGeometry(1,t/r,6,24),c,x,y,z,r,r,r);
 function beam(c,a,b,r){
   const dir=V(...b).sub(V(...a)),mid=V(...a).addScaledVector(dir,.5);
   const m=cyl(c,...mid.toArray(),r,dir.length(),r,7);m.quaternion.setFromUnitVectors(V(0,1,0),dir.normalize());return m
 }
 function star(c,x,y,z,r,n=5){
  return mesh('star'+n,()=>{
   const s=new T.Shape();
   for(let i=0;i<2*n;i++){let a=i*pi/n,rr=i%2?.5:1;s[i?'lineTo':'moveTo'](Math.sin(a)*rr,Math.cos(a)*rr)}
   s.closePath();return new T.ExtrudeGeometry(s,{depth:.12,bevelSegments:1,bevelSize:.035,bevelThickness:.04})
  },c,x,y,z,r,r,r)
 }
 function glow(x,y,z,size,color='255,174,54'){
   const p=new T.Object3D();p.position.set(x,y,z);parent.add(p);lights.push({p,size,color})
 }
 function shadow(x,z,r,d=r){
  cyl('#9aadc8',x,.012,z,r,.012,r,20).scale.z=d;
  cyl('#7b90b2',x,.023,z,r*.74,.008,r*.74,20).scale.z=d*.74
 }
 function block(x,z,w,d){blocks.push([x-w/2-.28,x+w/2+.28,z-d/2-.28,z+d/2+.28])}
 function diff(x,y,z,r,label,hint,draw){
   const a=group(x,y,z,()=>draw(false)),b=group(x,y,z,()=>draw(true));
   puzzles.push({a,b,pos:V(x,y,z),r,label,hint})
 }
 function gift(c,x,y,z,r,ribbon=cream){
   box(c,x,y,z,r,r*.85,r);box(c,x,y+.36*r,z,r*1.05,r*.18,r*1.05);
   box(ribbon,x,y,z,r*.15,r*.93,r*1.07);box(ribbon,x,y,z,r*1.07,r*.94,r*.15);
   for(let s of [-1,1])ring(ribbon,x+s*.14*r,y+.57*r,z,.13*r,.04*r).rotation.z=s*.5
 }
 function windowPane(x,y,z,w,h){
  box(dark,x,y,z,w+.22,h+.22,.13);
  box(sun,x,y,z+.08,w,h,.04);
  box(wood,x,y,z+.12,.07,h,.08);box(wood,x,y,z+.12,w,.07,.08);
  box(cream,x,y-h/2-.07,z+.08,w+.32,.12,.3);
  glow(x,y,z+.2,w*1.6)
 }
 function string(a,b,n,drop){
  let last=a;
  for(let i=1;i<=n;i++){
    const t=i/n,p=a.map((v,j)=>v+(b[j]-v)*t-(j===1?drop*4*t*(1-t):0));
    beam(dark,last,p,.017);last=p;orb(i%3?'!#ffcf65':'!#fffddc',...p,.065,.092,.065);glow(...p,.42)
  }
 }
 function tree(x,z,r,snow=true,fancy=false){
  group(x,0,z,()=>{
   cyl(wood,0,.52,0,.16,1);
   for(let i=0;i<4;i++){
    const rad=r*(1-i*.19),y=r*(.25+i*.55);
    cyl(['#104850','#0d645b','#14816b','#19907a'][i],0,y+r*.65,0,rad,r*1.3,0,10);
    if(snow)cyl(ice,0,y+r*.81,0,rad*.83,r*1.13,0,10);
    if(fancy)for(let j=0;j<13;j++){
     let a=j*2*pi/13+i,u=Math.cos(a)*rad*.94,v=Math.sin(a)*rad*.94;
     orb([sun,red,gold,'!#7ceace'][j%4],u,y+.13*r,v,.073*r);
     if(j%4===0)glow(u,y+.13*r,v,.39*r)
    }
   }
   if(fancy)star(sun,0,r*3.27,0,r*.22)
  })
 }
 function door(x,z){
   box(dark,x,1.42,z,2.22,2.84,.17);
   for(let i=-3;i<=3;i++)box('#136058',x+i*.276,1.32,z+.11,.264,2.64,.12);
   for(let s of [-1,1])box(cream,x+s*1.1,1.42,z+.04,.14,2.87,.26);
   box(cream,x,2.89,z+.04,2.42,.14,.3);
   ring(pine,x,1.91,z+.23,.39,.115);orb(gold,x+.69,1.05,z+.28,.11);
   for(let i=0;i<9;i++)orb(i%2?red:gold,x+.4*Math.sin(i*.698),1.91+.4*Math.cos(i*.698),z+.33,.068);
   for(let s of [-1,1])orb(red,x+s*.13,1.51,z+.35,.18,.12,.09);
   for(let i=0;i<2;i++)for(let s of [-1,1])beam(sun,[x+s*.27,.035,z+1.25+i*.48],[x,.035,z+1+i*.48],.045)
 }
 return {root,blocks,lights,puzzles,group,rand,box,orb,cyl,ring,beam,star,glow,shadow,block,diff,gift,windowPane,string,tree,door}
}
