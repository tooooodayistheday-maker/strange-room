// Project and shade the same 3D scene on a 2D canvas when WebGL is unavailable.
import {Matrix4,Matrix3,Vector3,Color,SRGBColorSpace} from './vendor/three.module.min.js';
export class CanvasVillageRenderer{
 constructor(){
  this.domElement=document.createElement('canvas');
  this.ctx=this.domElement.getContext('2d',{alpha:true});
  if(!this.ctx)throw Error('No canvas renderer');
  this.software=true;this.ratio=1;this.next=0;this.tris=[];this.meshCache=new WeakMap();
 }
 setPixelRatio(r){this.ratio=Math.min(1.15,r)}
 setSize(w,h){this.width=w;this.height=h;this.domElement.width=Math.round(w*this.ratio);this.domElement.height=Math.round(h*this.ratio)}
 render(scene,camera){
  const now=performance.now();if(now<this.next)return;this.next=now+48;
  const c=this.ctx,w=this.width,h=this.height;if(!w||!h)return;
  scene.updateMatrixWorld();camera.updateMatrixWorld();
  const view=camera.matrixWorldInverse,proj=camera.projectionMatrix,mat=new Matrix4(),vm=new Matrix4(),norm=new Matrix3(),v=new Vector3(),n=new Vector3(),a=new Vector3(),b=new Vector3(),d=new Vector3();
  const eyeLight=new Vector3(-.37,.58,.73).normalize();
  const faces=this.tris;let fCount=0;
  const rgba=new Color();
  scene.traverseVisible(mesh=>{
   if(!mesh.isMesh&&!mesh.isPoints)return;
   const geo=mesh.geometry,m=mesh.material, attrs=geo.getAttribute('position');if(!attrs||!m?.color)return;
   mat.multiplyMatrices(view,mesh.matrixWorld);vm.multiplyMatrices(proj,mat);
   const base=m.color.clone();if(m.emissive&&m.emissiveIntensity>0) base.lerp(m.emissive,Math.min(.55,m.emissiveIntensity*.39));
   base.getRGB(rgba,SRGBColorSpace);
   const red=rgba.r*255,green=rgba.g*255,blue=rgba.b*255;
   const shading=mesh.isPoints||m.isMeshBasicMaterial?1:0;
   const rgb=k=>`rgb(${Math.min(255,Math.round(red*k))},${Math.min(255,Math.round(green*k))},${Math.min(255,Math.round(blue*k))})`;
   const layer=mesh.userData.canvasLayer??(mesh.parent===scene&&mesh.isPoints?-2:0);
   const add=(x,y,x2,y2,x3,y3,depth,style,opa,point)=>{let f=faces[fCount];if(!f){f={};faces[fCount]=f}fCount++;f.x=x;f.y=y;f.x2=x2;f.y2=y2;f.x3=x3;f.y3=y3;f.depth=depth;f.layer=layer;f.style=style;f.opa=opa;f.point=point;};
   if(mesh.isPoints){
    const color=rgb(1), count=Math.min(geo.drawRange.count,attrs.count);
    for(let i=0;i<count;i++){v.fromBufferAttribute(attrs,i).applyMatrix4(vm);if(Math.abs(v.x)<1&&Math.abs(v.y)<1&&Math.abs(v.z)<1)add((v.x*.5+.5)*w,(-v.y*.5+.5)*h,0,0,0,0,v.z,color,m.opacity,Math.max(.6,(m.size??.1)*w/(camera.right-camera.left)*.54))}
    return;
   }
   let data=this.meshCache.get(geo);
   const ix=geo.index;
   if(!data){
    const count=ix?ix.count:attrs.count, tri=new Float32Array((count/3)*12);let off=0;
    for(let i=0;i<count;i+=3){
     a.fromBufferAttribute(attrs,ix?ix.getX(i):i);b.fromBufferAttribute(attrs,ix?ix.getX(i+1):i+1);d.fromBufferAttribute(attrs,ix?ix.getX(i+2):i+2);
     n.subVectors(b,a).cross(v.subVectors(d,a)).normalize();
     tri.set([a.x,a.y,a.z,b.x,b.y,b.z,d.x,d.y,d.z,n.x,n.y,n.z],off);off+=12;
    }
    data={tri};this.meshCache.set(geo,data);
   }
   norm.getNormalMatrix(mat);
   const litSteps=[.68,.80,.95,1.10];const shades=litSteps.map(tone=>rgb(shading?1:tone));
   const t=data.tri;
   for(let i=0;i<t.length;i+=12){
    n.set(t[i+9],t[i+10],t[i+11]).applyMatrix3(norm).normalize();if(n.z<=.001)continue;
    a.set(t[i],t[i+1],t[i+2]).applyMatrix4(vm);b.set(t[i+3],t[i+4],t[i+5]).applyMatrix4(vm);d.set(t[i+6],t[i+7],t[i+8]).applyMatrix4(vm);
    if(Math.min(a.x,b.x,d.x)>1||Math.max(a.x,b.x,d.x)<-1||Math.min(a.y,b.y,d.y)>1||Math.max(a.y,b.y,d.y)<-1)continue;
    const k=Math.round(Math.max(0,n.dot(eyeLight))*3);
    add((a.x*.5+.5)*w,(-a.y*.5+.5)*h,(b.x*.5+.5)*w,(-b.y*.5+.5)*h,(d.x*.5+.5)*w,(-d.y*.5+.5)*h,(a.z+b.z+d.z)/3,shades[k],m.opacity,false);
   }
  });
  faces.length=fCount;faces.sort((a,b)=>a.layer-b.layer||b.depth-a.depth);
  c.setTransform(this.ratio,0,0,this.ratio,0,0);c.clearRect(0,0,w,h);c.lineWidth=.46;
  for(const f of faces){
   c.globalAlpha=f.opa;c.fillStyle=f.style;c.beginPath();
   if(f.point){c.arc(f.x,f.y,f.point,0,Math.PI*2);c.fill();continue}
   c.moveTo(f.x,f.y);c.lineTo(f.x2,f.y2);c.lineTo(f.x3,f.y3);c.closePath();c.fill();
   if(f.opa>=.99){c.strokeStyle=f.style;c.stroke()}
  }
  c.globalAlpha=1;
 }
}
