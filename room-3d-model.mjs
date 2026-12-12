import * as T from './vendor/three.module.min.js';
const geometries={box:new T.BoxGeometry(1,1,1),sphere:new T.SphereGeometry(1,12,8),cylinder:new T.CylinderGeometry(1,1,1,16),cone:new T.ConeGeometry(1,1,16),torus:new T.TorusGeometry(1,.13,6,20)};
const materials=new Map();
function material(color,extra={}){const key=color+JSON.stringify(extra);if(!materials.has(key))materials.set(key,new T.MeshStandardMaterial({color,roughness:.86,...extra}));return materials.get(key)}
function mesh(parent,type,color,position,scale,extra){const m=new T.Mesh(geometries[type],material(color,extra));m.position.set(...position);m.scale.set(...scale);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m}
function group(parent,position=[0,0,0]){const g=new T.Group();g.position.set(...position);parent.add(g);return g}
function starGeometry(){const s=new T.Shape();for(let i=0;i<10;i++){const a=Math.PI/2+i*Math.PI/5,r=i%2?.17:.36;const x=Math.cos(a)*r,y=Math.sin(a)*r;i?s.lineTo(x,y):s.moveTo(x,y)}s.closePath();return new T.ExtrudeGeometry(s,{depth:.055,bevelEnabled:false})}
const star=starGeometry();
export function buildRoom(version='A'){
 const scene=new T.Scene(),world=group(scene),targets=new Map(),walls=[];
 function target(id,parent,position){const g=group(parent,position);g.userData.difference=id;targets.set(id,g);return g}
 function box(parent,color,p,s){return mesh(parent,'box',color,p,s)}
 scene.add(new T.HemisphereLight(0xdde8fc,0x6a4050,2.1));
 const sun=new T.DirectionalLight(0xffe6bb,3.4);sun.position.set(-5,9,7);sun.castShadow=true;sun.shadow.mapSize.set(512,512);sun.shadow.camera.left=-7;sun.shadow.camera.right=7;sun.shadow.camera.top=7;sun.shadow.camera.bottom=-7;sun.shadow.normalBias=.05;scene.add(sun);
 box(world,0x49313e,[0,-.28,0],[8.15,.42,7.25]);box(world,0xa77b51,[0,-.03,0],[7.7,.12,6.8]);
 for(let i=0;i<13;i++)box(world,i%2?0xb58c62:0xc49d70,[-3.53+i*.59,.046,0],[.57,.08,6.6]);
 const wall=(side,p,scale)=>{const g=group(world);g.userData.side=side;box(g,0x64877f,p,scale);walls.push(g);return g};
 const back=wall('back',[0,1.84,-3.34],[7.65,3.5,.13]);
 const left=wall('left',[-3.77,1.84,0],[.13,3.5,6.65]);
 const front=wall('front',[0,1.84,3.34],[7.65,3.5,.13]);
 const right=wall('right',[3.77,1.84,0],[.13,3.5,6.65]);
 for(const [g,p,s] of [[back,[0,.21,-3.24],[7.5,.25,.12]],[front,[0,.21,3.24],[7.5,.25,.12]],[left,[-3.67,.21,0],[.12,.25,6.5]],[right,[3.67,.21,0],[.12,.25,6.5]]])box(g,0xddd0b0,p,s);
 // A window is a small starry sky rather than a flat exterior photograph.
 box(left,0xc3a67a,[-3.64,2.15,.4],[.13,1.6,1.7]);box(left,0x252849,[-3.55,2.15,.4],[.05,1.38,1.48]);box(left,0xe4caa2,[-3.51,2.15,.4],[.05,1.45,.055]);box(left,0xe4caa2,[-3.51,2.15,.4],[.05,.055,1.5]);
 for(const [y,z] of [[2.6,.05],[1.8,-.05],[2.5,.93]])mesh(left,'sphere',0xeccf8b,[-3.49,y,z],[.025,.025,.025],{emissive:0xdec37e,emissiveIntensity:.5});
 // Bed and layers of soft bedding.
 const bed=group(world,[-1.6,0,1.25]);box(bed,0x73523e,[0,.35,0],[2.45,.55,3.05]);
 for(const x of [-1.05,1.05])for(const z of [-1.28,1.28])box(bed,0x503b35,[x,.19,z],[.18,.3,.18]);
 box(bed,0xeadac0,[0,.69,0],[2.35,.22,2.93]);box(bed,0x8f485e,[0,.85,.39],[2.39,.18,2.08]);box(bed,0xf2dfc3,[0,.89,-.94],[1.8,.25,.58]);box(bed,0x7c5c45,[0,1.07,-1.58],[2.5,1.15,.12]);
 for(let i=0;i<5;i++)box(bed,0xa35d6f,[-.9+i*.45,.951,.6],[.025,.012,1.6]);
 // A teddy is made of actual meshes: it remains a teddy from every angle.
 const bear=target('bear',bed,[.38,1.03,.72]);
 mesh(bear,'sphere',0xc8a47c,[0,.28,0],[.28,.34,.22]);mesh(bear,'sphere',0xd7b48a,[0,.69,0],[.3,.28,.25]);
 for(const x of [-.23,.23]){mesh(bear,'sphere',0xc09a72,[x,.91,0],[.11,.12,.08]);mesh(bear,'sphere',0xc8a47c,[x,.32,.04],[.12,.2,.12]);mesh(bear,'sphere',0xd0ac81,[x*.65,.06,.14],[.13,.12,.17])}
 mesh(bear,'sphere',0xf0d6ab,[0,.61,.21],[.17,.12,.07]);mesh(bear,'sphere',0x3e2e32,[0,.64,.28],[.04,.035,.025]);
 for(const x of [-.105,.105])mesh(bear,'sphere',0x29242a,[x,.74,.23],[.025,.03,.025]);
 const scarfColor=version==='A'?0x893e55:0x3a6689;box(bear,scarfColor,[0,.48,.03],[.55,.12,.4]);box(bear,scarfColor,[.12,.28,.27],[.13,.33,.06]);
 // Desk with an open underside to discover the fifth difference by rotating.
 const desk=group(world,[-2.1,0,-2.14]);box(desk,0xc39767,[0,1.38,0],[2.55,.16,1.28]);
 for(const x of [-1.07,1.07])for(const z of [-.47,.47])box(desk,0x79533e,[x,.7,z],[.13,1.25,.13]);
 box(desk,0xeee2bf,[.28,1.49,.13],[.65,.06,.48]);box(desk,0xb16d70,[.6,1.5,-.3],[.28,.08,.45]);
 const stool=group(world,[-1.9,0,-.85]);mesh(stool,'cylinder',0xcba16d,[0,.75,0],[.42,.14,.42]);for(const a of [0,2.094,4.188])box(stool,0x7a5440,[Math.cos(a)*.3,.4,Math.sin(a)*.3],[.12,.67,.12]);
 const lamp=target('lamp',desk,[-.82,1.5,-.13]);mesh(lamp,'cylinder',0xab8b54,[0,.02,0],[.25,.055,.25]);mesh(lamp,'cylinder',0xb89961,[0,.31,0],[.035,.6,.035]);mesh(lamp,'cone',version==='A'?0x8ca88f:0xc87958,[0,.7,0],[.34,.4,.34]);
 mesh(lamp,'sphere',0xffe7ae,[0,.54,0],[.15,.03,.15],{emissive:0xffc96b,emissiveIntensity:1});
 const book=target('book',desk,[.65,.2,.09]);box(book,version==='A'?0x487b8e:0xb45b62,[0,0,0],[.55,.1,.68]);box(book,0xe7d5b7,[0,.055,0],[.48,.04,.59]);
 // Wardrobe and an open arched portal into a tiny night.
 const cabinet=group(world,[2.46,0,-2.57]);box(cabinet,0x8c674e,[0,1.48,0],[1.74,2.87,.85]);box(cabinet,0x1f213b,[0,1.48,.46],[1.48,2.55,.04]);
 for(const x of [-.83,.83])box(cabinet,0xc19b70,[x,1.48,.5],[.13,2.9,.15]);box(cabinet,0xc19b70,[0,2.96,.12],[1.94,.14,1.18]);
 for(const [x,y] of [[-.4,2.4],[.2,2.6],[.5,1.9],[-.2,1.6]])mesh(cabinet,'sphere',0xf3d59a,[x,y,.5],[.034,.034,.02],{emissive:0xecd69c,emissiveIntensity:.7});
 const wardrobeDoor=group(cabinet,[-.82,0,.55]);wardrobeDoor.rotation.y=-.8;box(wardrobeDoor,0x9b7554,[.39,1.48,0],[.78,2.7,.1]);mesh(wardrobeDoor,'sphere',0xd1ae68,[.69,1.45,.08],[.065,.065,.065]);
 const nightstand=group(world,[2.55,0,.8]);box(nightstand,0xc09668,[0,.71,0],[1.12,1.28,.85]);box(nightstand,0xdcb480,[0,.72,.45],[1,.38,.08]);mesh(nightstand,'sphere',0x9e794a,[0,.72,.51],[.04,.04,.04]);
 const plant=target('plant',nightstand,[0,1.42,0]);mesh(plant,'cylinder',0xd09c7e,[0,.11,0],[.22,.26,.22]);mesh(plant,'cylinder',0x63845e,[0,.52,0],[.025,.72,.025]);
 const leafAngles=[.1,1.3,2.6,3.8,5.1];for(let i=0;i<(version==='A'?5:4);i++){const a=leafAngles[i],l=mesh(plant,'sphere',i%2?0x6a936b:0x93b17c,[Math.cos(a)*.22,.49+i*.075,Math.sin(a)*.22],[.25,.07,.12]);l.rotation.z=Math.cos(a)*.35;l.rotation.y=-a}
 const picture=target('picture',back,[.25,2.2,-3.17]);box(picture,0xc5a175,[0,0,0],[1.4,1.25,.13]);box(picture,0x27304b,[0,0,.09],[1.17,1.03,.03]);
 if(version==='A')mesh(picture,'sphere',0xf2cf86,[0,0,.14],[.31,.31,.025]);else{const m=new T.Mesh(star,material(0xf2cf86));m.position.set(0,0,.13);picture.add(m)}
 const rug=mesh(world,'cylinder',0x3e4b67,[.5,.115,.3],[1.55,.025,1.85]);rug.castShadow=false;
 mesh(world,'torus',0xd8bd87,[.5,.14,.3],[1.23,1.48,.04]).rotation.x=-Math.PI/2;
 const shelf=group(world,[2.25,1.8,2.9]);box(shelf,0xa98157,[0,0,0],[2,.14,.45]);
 for(let i=0;i<5;i++){box(shelf,[0x955b66,0x597a7b,0xb29b6e][i%3],[-.65+i*.32,.3,0],[.22,.52,.32])}
 // A few tactile details make the room feel inhabited without visual clutter.
 const slippers=group(world,[-.15,.15,2.7]);for(const x of [-.25,.25])mesh(slippers,'sphere',0xdca27d,[x,0,0],[.14,.07,.28]);
 return {scene,world,targets,walls,version};
}
export function updateWalls(room,camera){for(const wall of room.walls){const side=wall.userData.side;wall.visible=side==='back'?camera.position.z>0:side==='front'?camera.position.z<0:side==='left'?camera.position.x>0:camera.position.x<0}}
export function visibleObject(object){for(let o=object;o;o=o.parent)if(!o.visible)return false;return true}
export function differenceId(object){for(let o=object;o;o=o.parent)if(o.userData?.difference)return o.userData.difference;return null}
