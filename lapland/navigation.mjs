import {V} from './kit.mjs';
import * as T from '../vendor/three.module.min.js';
const viewpoints=[
 [[-2,5.5],[1.8,6.4],[-4.93,-1.63],[1.65,1.3],[0,-1]],
 [[-2,1.5],[2,1.5],[0,-2.5],[-2.5,4.9],[2.5,4.9]],
 [[0,3.5],[-2.6,4.95],[2.6,4.95],[-2.7,-.3],[2.7,-.3]]
];
export function walkable(k,x,z){
 return Math.abs(x)<k.width&&z>k.minZ&&z<k.maxZ&&!k.blocks.some(([l,r,n,f])=>x>l&&x<r&&z>n&&z<f)
}
export function pose(k,index,i){
 const [x,z]=i===undefined?k.start:viewpoints[index][i];
 const eye=V(x,1.72,z),dir=(i===undefined?V(0,index===1?1.83:2.32,0):k.puzzles[i].pos).clone().sub(eye);
 return {eye,yaw:Math.atan2(-dir.x,-dir.z),pitch:Math.atan2(dir.y,Math.hypot(dir.x,dir.z))}
}
export function project(cam,p,w,h){
 const q=p.clone().applyMatrix4(cam.matrixWorldInverse);
 const d=-q.z;if(d<.06)return null;
 q.applyMatrix4(cam.projectionMatrix);
 return {x:w*(1+q.x)/2,y:h*(1-q.y)/2,scale:h*cam.projectionMatrix.elements[5]/(2*d)}
}
const ray=new T.Raycaster();
export function pick(cam,list,k,x,y,w,h){
 ray.setFromCamera({x:2*x/w-1,y:1-2*y/h},cam);
 let hit=ray.intersectObjects(list,false)[0];
 if(hit?.object.userData.puzzle)return hit.object.userData.puzzle;
 // Give small details touch-sized hit areas, but never select through a wall.
 let closest=null,best=Infinity;
 for(let p of k.puzzles){
  const q=project(cam,p.pos,w,h);if(!q)continue;
  let miss=Math.hypot(x-q.x,y-q.y);
  if(miss>Math.max(20,Math.min(108,q.scale*p.r))||miss>=best)continue;
  const v=p.pos.clone().sub(cam.position),d=v.length();
  ray.set(cam.position,v.normalize());
  const first=ray.intersectObjects(list,false)[0];
  if(first&&first.distance<d-p.r-.06&&first.object.userData.puzzle!==p)continue;
  closest=p;best=miss
 }
 return closest
}
