import test from 'node:test';import assert from 'node:assert/strict';
import {RoomRound,DIFFERENCES,formatTime,fitCameraSpan} from './room-3d-state.mjs';
import {buildRoom,updateWalls,differenceId,visibleObject} from './room-3d-model.mjs';
import * as T from './vendor/three.module.min.js';
test('timer starts on exploration, five differences complete and duplicate clicks do not deduct',()=>{const r=new RoomRound();assert.equal(r.elapsed(5000),0);r.start(1000);r.start(2000);assert.equal(r.elapsed(6500),5500);assert.equal(r.pick('lamp',7000).kind,'correct');assert.equal(r.pick('lamp',7200).kind,'duplicate');assert.equal(r.mistakes,0);for(const d of DIFFERENCES.slice(1))r.pick(d.id,11000);assert.equal(r.finished,11000);assert.equal(r.elapsed(50000),10000);assert.equal(r.pick(null,60000).kind,'ignored')});
test('fifth miss clears progress and timer, four misses retain progress',()=>{const r=new RoomRound();r.pick('bear',1000);for(let i=0;i<4;i++)r.pick(null,2000+i);assert.equal(r.found.size,1);assert.equal(r.mistakes,4);assert.equal(r.pick(null,3000).kind,'restarted');assert.equal(r.found.size,0);assert.equal(r.started,null);assert.equal(r.mistakes,0);assert.equal(r.elapsed(8000),0)});
test('reveal is not a scored completion and hints never include already found differences',()=>{const r=new RoomRound();r.pick('lamp',1000);assert.notEqual(r.hint().id,'lamp');r.reveal(9000);assert(r.revealed);assert.equal(r.found.size,5);assert.equal(r.pick(null,12000).kind,'ignored');r.reset();assert.equal(r.hints,0);assert.equal(formatTime(95000),'01:35')});
test('both rooms contain exactly five matching selectable differences and four view-dependent walls',()=>{const a=buildRoom('A'),b=buildRoom('B');assert.deepEqual([...a.targets.keys()],[...b.targets.keys()]);assert.equal(a.targets.size,5);assert.equal(a.walls.length,4);for(const room of [a,b]){let meshes=0;room.world.traverse(o=>{if(o.isMesh){meshes++;assert(Number.isFinite(o.position.x));assert(Number.isFinite(o.scale.x))}});assert(meshes>80&&meshes<400);for(const [id,target] of room.targets){let hit;target.traverse(o=>{if(o.isMesh)hit=o});assert.equal(differenceId(hit),id)}}assert.notEqual(a.targets.get('lamp').children[2].material.color.getHex(),b.targets.get('lamp').children[2].material.color.getHex());assert.equal(a.targets.get('plant').children.length,b.targets.get('plant').children.length+1)});
test('rotating around the diorama hides only nearer walls and ray hits through hidden walls are excluded',()=>{const room=buildRoom('A'),camera=new T.PerspectiveCamera();camera.position.set(8,7,8);updateWalls(room,camera);assert.deepEqual(room.walls.map(w=>w.visible),[true,true,false,false]);assert(visibleObject(room.targets.get('picture')));camera.position.set(-8,7,-8);updateWalls(room,camera);assert.deepEqual(room.walls.map(w=>w.visible),[false,false,true,true]);assert(!visibleObject(room.targets.get('picture')));assert(visibleObject(room.targets.get('book')))});
test('all five differences can actually be ray-picked from legitimate camera angles in each room',()=>{
 for(const version of ['A','B']){
  const room=buildRoom(version),camera=new T.OrthographicCamera(-7,7,5.5,-5.5,.1,100),ray=new T.Raycaster(),reachable=new Set();
  const offsets={lamp:[0,.7,0],plant:[0,.11,0],bear:[0,.69,0],picture:[0,0,.16],book:[0,.07,0]};
  for(const pitch of [.4,.7,1.1])for(let angle=0;angle<Math.PI*2;angle+=Math.PI/8){
   camera.position.set(Math.sin(angle)*Math.cos(pitch)*16,Math.sin(pitch)*16+1.1,Math.cos(angle)*Math.cos(pitch)*16);camera.lookAt(0,1.1,0);camera.updateMatrixWorld();updateWalls(room,camera);room.scene.updateMatrixWorld(true);
   for(const [id,target] of room.targets){if(!visibleObject(target))continue;const projected=target.localToWorld(new T.Vector3(...offsets[id])).project(camera);if(Math.abs(projected.x)>1||Math.abs(projected.y)>1)continue;ray.setFromCamera(new T.Vector2(projected.x,projected.y),camera);const hit=ray.intersectObjects(room.world.children,true).find(h=>visibleObject(h.object));if(hit&&differenceId(hit.object)===id)reachable.add(id)}
  }
  assert.deepEqual([...reachable].sort(),[...room.targets.keys()].sort(),version+' contains an unreachable difference');
 }
});

test('default zoom frames the complete room for phone and desktop aspect ratios at every permitted pitch',()=>{
 const room=buildRoom('A'),bounds=new T.Box3().setFromObject(room.world);
 for(const [width,height] of [[372,470],[695,532],[700,590]])for(const pitch of [.38,.7,1.25])for(const angle of [.2,.76,2.4,4.6]){
  const span=fitCameraSpan(width,height,1,pitch),camera=new T.OrthographicCamera(-span*width/height/2,span*width/height/2,span/2,-span/2,.1,100);
  camera.position.set(Math.sin(angle)*Math.cos(pitch)*16,Math.sin(pitch)*16+1.1,Math.cos(angle)*Math.cos(pitch)*16);camera.lookAt(0,1.1,0);camera.updateMatrixWorld();
  for(const x of [bounds.min.x,bounds.max.x])for(const y of [bounds.min.y,bounds.max.y])for(const z of [bounds.min.z,bounds.max.z]){const p=new T.Vector3(x,y,z).project(camera);assert(Math.abs(p.x)<1&&Math.abs(p.y)<1,'Room cropped at '+[width,height,pitch,angle].join(','))}
 }
});
