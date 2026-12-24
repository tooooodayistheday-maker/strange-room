import assert from 'node:assert/strict';
import {PerspectiveCamera} from './vendor/three.module.min.js';
import {build} from './lapland/scenes.mjs';
import {prepare,visible} from './lapland/render.mjs';
import {pose,pick,walkable} from './lapland/navigation.mjs';

for(const stage of [0,1,2]){
 const k=build(stage),meshes=prepare(k,stage);
 assert.equal(k.puzzles.length,5);
 // Flood-fill unobstructed floor to ensure the doorway and every clue can be reached on foot.
 const todo=[k.start],seen=new Set();
 for(let i=0;i<todo.length;i++){
  const [x,z]=todo[i];
  for(const [sx,sz] of [[.2,0],[-.2,0],[0,.2],[0,-.2]]){
   const a=x+sx,b=z+sz,id=Math.round(a*10)+','+Math.round(b*10);
   if(!seen.has(id)&&walkable(k,a,b)){seen.add(id);todo.push([a,b])}
  }
 }
 assert(todo.some(([x,z])=>Math.hypot(x,z-k.exit[1])<2));
 for(let i=0;i<5;i++){
  const {eye,yaw,pitch}=pose(k,stage,i);
  assert(walkable(k,eye.x,eye.z),'Blocked viewpoint '+stage+' / '+i);
  assert(todo.some(([x,z])=>Math.hypot(x-eye.x,z-eye.z)<.2));
  for(const [w,h] of [[390,718],[1440,774]]){
   const cam=new PerspectiveCamera(70,w/h,.06,95);
   cam.position.copy(eye);cam.rotation.set(pitch,yaw,0,'YXZ');cam.updateMatrixWorld();
   for(const b of [false,true])assert.equal(k.puzzles.indexOf(pick(cam,visible(meshes,b),k,w/2,h/2,w,h)),i,'Hit test '+stage+' / '+i)
  }
 }
 console.log('Walkable routes + 5 targets x 2 views x 2 sizes passed for stop',stage+1)
}
