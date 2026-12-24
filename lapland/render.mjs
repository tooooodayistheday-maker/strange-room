import * as T from '../vendor/three.module.min.js';
import {V} from './kit.mjs';

// Merge static geometry by variant. Bake soft ground shading and directional light once.
function bake(root,stage){
 const vertices=[],colors=[],n=V(),p=V(),normal=new T.Matrix3(),key=V(-.55,.83,.46).normalize();
 root.traverseVisible(m=>{
   if(!m.isMesh)return;
   let {geometry:g,material:mat}=m;
   normal.getNormalMatrix(m.matrixWorld);
   for(let j=0;j<(g.index?.count??g.attributes.position.count);j++){
    let i=g.index?g.index.getX(j):j;
    p.fromBufferAttribute(g.attributes.position,i).applyMatrix4(m.matrixWorld);
    n.fromBufferAttribute(g.attributes.normal,i).applyNormalMatrix(normal);
    let d=Math.max(0,key.dot(n)),up=n.y*.12;
    let k=(.57+up+.5*d)*(.79+.21*Math.min(1,Math.max(0,p.y)*1.8));
    if(Math.abs(p.y)<.05)k=.89;
    const bright=mat.name.startsWith('!'),c=mat.color;
    vertices.push(p.x,p.y,p.z);
    if(bright)colors.push(c.r,c.g,c.b);
    else colors.push(c.r*k*(stage===1?1.12:1),c.g*k,c.b*(stage===1?k*.91:k+.15*(1-d)))
   }
 });
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 const mesh=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}));
 mesh.updateMatrixWorld();return mesh
}
export function prepare(k,stage){
 for(let p of k.puzzles)p.a.visible=p.b.visible=false;
 const base=bake(k.root,stage);
 const variants=[base];
 for(let p of k.puzzles)for(let v of ['a','b']){
   p[v].visible=true;const obj=bake(p[v],stage);obj.userData.puzzle=p;
   variants.push(obj);p[v].visible=false;p[v]=obj
 }
 return variants
}
export function visible(list,b){return list.filter((_,i)=>!i||i%2===Number(!b))}
export function renderer(canvas){
 const gl=canvas.getContext('webgl2',{alpha:true,antialias:true});
 const web=gl&&new T.WebGLRenderer({canvas,context:gl,alpha:true,antialias:true});
 const scene=new T.Scene(),soft=!web&&software(canvas);
 scene.fog=new T.FogExp2(0x758fc3,.028);
 return {
   resize(w,h){
    let scale=web?Math.min(devicePixelRatio,1.8,1850/Math.max(w,h)):Math.min(1.5,1050/Math.max(w,h));
    if(web)web.setSize(w*scale,h*scale,false);
    else soft.resize(Math.round(w*scale),Math.round(h*scale))
   },
   draw(list,cam){
    if(web){scene.clear();scene.add(...list);web.render(scene,cam)}
    else soft.draw(list,cam)
   }
 }
}
// Depth-buffered perspective rasterization for browsers without WebGL2.
function software(canvas){
 const ctx=canvas.getContext('2d'),matrix=new T.Matrix4(),cache=new WeakMap();
 let w,h,img,depth,pixels;
 function triangle(a,b,c,color){
  let x0=Math.max(0,Math.floor(Math.min(a.x,b.x,c.x))),x1=Math.min(w-1,Math.ceil(Math.max(a.x,b.x,c.x)));
  let y0=Math.max(0,Math.floor(Math.min(a.y,b.y,c.y))),y1=Math.min(h-1,Math.ceil(Math.max(a.y,b.y,c.y)));
  if(x0>x1||y0>y1)return;
  let bx=b.x-a.x,by=b.y-a.y,cx=c.x-a.x,cy=c.y-a.y,area=bx*cy-by*cx;
  if(Math.abs(area)<.01)return;
  bx/=area;by/=area;cx/=area;cy/=area;
  for(let y=y0;y<=y1;y++){
   let u=(x0-a.x)*cy-(y-a.y)*cx,v=(y-a.y)*bx-(x0-a.x)*by;
   for(let x=x0,i=y*w+x0;x<=x1;x++,i++,u+=cy,v-=by){
    if(u<-.00001||v<-.00001||u+v>1.00001)continue;
    const z=a.z+u*(b.z-a.z)+v*(c.z-a.z);
    if(z<depth[i]){depth[i]=z;pixels[i]=color}
   }
  }
 }
 const points=[V(),V(),V()],rgb=new T.Color();
 function clip(p,q){return p.clone().lerp(q,(-.06-p.z)/(q.z-p.z))}
 return {
  resize(x,y){canvas.width=w=x;canvas.height=h=y;img=ctx.createImageData(w,h);pixels=new Uint32Array(img.data.buffer);depth=new Float32Array(w*h)},
  draw(list,cam){
   pixels.fill(0);depth.fill(Infinity);matrix.copy(cam.matrixWorldInverse);
   for(let obj of list){
    const g=obj.geometry.attributes;let pal=cache.get(obj);
    if(!pal){
     pal=new Uint32Array(g.position.count/3);
     for(let i=0;i<pal.length;i++){
      const c=rgb.fromBufferAttribute(g.color,i*3).getHex();
      pal[i]=0xff000000|((c&255)<<16)|(c&65280)|(c>>16)
     }
     cache.set(obj,pal)
    }
    for(let i=0;i<g.position.count;i+=3){
     let inside=0;
     for(let j=0;j<3;j++)if(points[j].fromBufferAttribute(g.position,i+j).applyMatrix4(matrix).z<=-.06)inside++;
     if(!inside)continue;
     let poly=points;
     if(inside!==3){
      poly=[];
      for(let j=0;j<3;j++){
       const p=points[j],q=points[(j+1)%3];
       if(p.z<=-.06)poly.push(p);
       if((p.z<=-.06)!==(q.z<=-.06))poly.push(clip(p,q))
      }
     }
     for(let p of poly){p.applyMatrix4(cam.projectionMatrix);p.x=(1+p.x)*w/2;p.y=(1-p.y)*h/2}
     triangle(poly[0],poly[1],poly[2],pal[i/3]);if(poly.length===4)triangle(poly[0],poly[2],poly[3],pal[i/3])
    }
   }
   ctx.putImageData(img,0,0)
  }
 }
}
