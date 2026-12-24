import {kit,pi,red,wood,cream,dark,gold,ice,pine,blue,sun} from './kit.mjs';

function observatory({box,cyl,orb,ring,star,beam,glow,block,diff,door,group}){
 const brass='#b47746',navy='#223254',mint='!#5bf5dc';
 box('#b4ceed',0,-3,0,85,.2,85);
 for(let i=-12;i<=12;i++)box(i%2?'#38547b':'#3e5980',i*.5,-.16,0,.49,.32,12.6);
 for(let r of [1.21,1.36,3.4,4.4,4.5,5.48])ring(r===3.4?mint:gold,0,.012,0,r,.026).rotation.x=pi/2;
 for(let i=0;i<32;i++){
  let t=i*pi/16;
  box(cream,4*Math.sin(t),.018,4*Math.cos(t),.052,.028,i%4===0?.66:.24).rotation.y=t
 }
 for(let j=0;j<4;j++)group(0,0,0,()=>{
   box(navy,0,.19,-6.12,12.5,.39,.27);box(brass,0,1,-6.12,12.5,.14,.23);
   for(let i=-4;i<=4;i++){
    box(navy,i*1.5,.6,-6.12,.18,1.2,.18);orb(sun,i*1.5,1.25,-6.12,.118);glow(i*1.5,1.28,-6.12,.6)
   }
   for(let s of [-1,1]){
    let x=s*5.8;
    cyl(navy,x,2.15,-5.8,.22,4.3);cyl(brass,x,4.3,-5.8,.36,.19);
    cyl('#208781',x,5.1,-5.8,.65,1.55,0);star(sun,x,5.96,-5.8,.23);
    beam(brass,[x,4.15,-5.8],[s*3.3,3.82,-5.8],.06)
   }
 },j*pi/2);
 door(0,-5.98);ring(mint,0,1.79,-5.93,2,.06);
 block(0,0,2.25,2.25);
 cyl(navy,0,.17,0,1.17,.34);cyl(brass,0,.4,0,.91,.16);
 for(let i=0;i<3;i++)beam(gold,[.77*Math.cos(i*2.094),.48,.77*Math.sin(i*2.094)],[0,2,0],.097);
 orb(brass,0,1.89,0,.42);
 beam(navy,[-1,1.46,0],[1.48,2.96,0],.32);
 for(let i=0;i<4;i++)beam(gold,[-1+i*.79,1.46+i*.478,0],[-.9+i*.79,1.52+i*.478,0],.37);
 beam(brass,[-1.3,1.28,0],[-1,1.46,0],.15);
 diff(.49,2.36,0,.56,'望遠鏡的鏡筒','比較中央望遠鏡的中段。',b=>beam(b?red:blue,[-.55,-.33,0],[.06,.04,0],.344));
 for(let s of [-1,1])for(let z of [-3.3,2.24]){
  const x=s*3.6;
  block(x,z,1.36,1.36);cyl(navy,x,.64,z,.49,1.28,.35,8);
  for(let y of [.12,1.23])cyl(brass,x,y,z,.62,.14,.62,8);
  ring(gold,x,2.09,z,.85,.04);orb(sun,x,2.97,z,.089);glow(x,2.97,z,.47)
 }
 diff(-3.6,2.09,2.24,.68,'行星環的傾斜方向','入口左側的行星環往哪邊斜？',b=>{
  orb('#df7847',0,0,0,.46);ring(sun,0,0,0,.68,.055).rotation.set(1.24,b?.45:-.45,.1)
 });
 diff(3.6,2.09,2.24,.65,'星星的角數','入口右側，數一數星芒。',b=>star(sun,0,0,0,.61,b?8:4));
 diff(-3.6,2.09,-3.3,.58,'月亮的方向','往左前方走，月牙朝哪邊開？',b=>{
  orb(sun,0,0,0,.52,.52,.11);orb(navy,b?-.17:.17,.08,.12,.45,.45,.1)
 });
 diff(3.6,2.09,-3.3,.68,'衛星的數量','右前方藍色行星旁有幾顆衛星？',b=>{
  orb(blue,0,0,0,.39);orb(sun,-.47,.33,0,.16);if(b)orb(sun,.5,-.27,0,.16)
 })
}
export const stops=[
 ['雪地廣場','沿著燈串，走到綠門前','郵局的門開了。櫃檯上，還有一封沒有地址的信。'],
 ['聖誕郵局','穿過信件與包裹，往北走','郵戳上蓋著一枚星星。帶著信，到屋頂看看。'],
 ['極光觀測台','沿著星軌，繞過望遠鏡','極光在雪地上寫下一個地址。原來，這封信是寄給今晚抬頭的人。']
];
export function build(index){
 const k=kit(),{rand,group,box,cyl,orb,star,ring,beam,glow,shadow,block,gift,diff,windowPane,tree,string,door}=k;
 const sides=[-1,1];
 const village=index===0,post=index===1;
 k.width=village?7:5.5;k.minZ=village?-6: -5.5;k.maxZ=village?10:6;
 k.start=[0,village?8.8:5.3];k.exit=[0,village?-6.6:-6];
 if(!post){
  for(let i=0;i<32;i++){
   const a=i*2*pi/32,r=32+rand()*12,h=4+rand()*10;
   cyl(i%2?'#56679a':'#394e80',Math.cos(a)*r,h/2-3,Math.sin(a)*r,10,h,0,6);
   cyl('#9ebbe5',Math.cos(a)*r,h*.82-2.96,Math.sin(a)*r,3.7,h*.37,0,6)
  }
  for(let i=0;i<56;i++){
   let t=i*2*pi/56,r=16+rand()*6;tree(Math.cos(t)*r,Math.sin(t)*r,.9+rand()*1.9)
  }
 }
 if(village){
  box('#bfd5f2',0,-.2,0,90,.4,90);
  for(let i=0;i<36;i++){
   let a=i*2*pi/36,r=13+rand()*2;
   orb('#eaf6ff',Math.cos(a)*r,-.2,Math.sin(a)*r,3,1+rand(),3)
  }
  for(let i=0;i<23;i++){
    const x=.35*Math.sin(i*.4);
    box(i%2?'#99b5d0':'#a9bfd7',x,.002,10-i*.72,2.65+rand()*.3,.013,.67).rotation.y=.024*Math.sin(i)
    for(let s of sides)orb(ice,x+1.47*s,.02,10-i*.72,.24,.09,.35)
  }
  function cabin(x,z,w,rot,c,main=false){
   group(x,0,z,()=>{
    box(c,0,1.75,-2,w,3.5,4);
    for(let i=0;i<16;i++)box(i%2?c:wood,0,.105+i*.21,.01,w+.12,.199,.08);
    for(let i=0;i<19;i++)box(c,0,3.48+i*.13,-2,w*(1-i/19),.14,4);
    for(let s of sides){
     const a=Math.atan(4.94/w)*s,l=Math.hypot(w/2,2.47)+.72;
     box(dark,s*w*.25,4.73,-2,l,.31,5).rotation.z=-a;
     box(ice,s*w*.25,4.98,-2,l+.1,.32,5.06).rotation.z=-a;
     box(cream,s*w*.495,1.7,.01,.19,3.4,.23);
     windowPane(s*w*.31,1.7,.09,w*.177,1.55);
     string([0,5.69,.52],[s*(w*.5+.24),3.06,.52],10,.14)
    }
    box(wood,w*.28,5.04,-2,.74,2.3,.85);box(ice,w*.28,6.2,-2,.96,.24,1.06);
    if(main){door(0,.16);ring(gold,0,4.25,.11,.65,.075);glow(0,4.25,.28,1.6)}
    else {box(pine,0,1.23,.13,1.4,2.46,.14);orb(gold,.44,1.21,.26,.085);windowPane(0,4.18,.08,.84,.84)}
   },rot)
  }
  cabin(0,-7,8,0,'#b73931',true);
  for(let s of sides){
   cabin(s*7.5,1,6,-s*pi/2,s===1?'#316b76':'#b54634');
   cabin(s*4.2,11,7,pi,'#955135');
   tree(s*6,-5,1.45);tree(s*6,6.8,1.34);block(s*6,6.8,2,2);block(s*6,-5,2,2);
   for(let z of [-3.6,5.8]){
    const x=s*4.9;
    shadow(x,z,.6);block(x,z,.5,.5);
    cyl(dark,x,1.49,z,.092,3,.07);cyl(dark,x,.21,z,.25,.42,.15);
    cyl(sun,x,3.03,z,.23,.64,.28,6);cyl(dark,x,3.45,z,.42,.28,.06,6);
    cyl(ice,x,3.56,z,.35,.21,.04,6);glow(x,3,z,1.9)
   }
  }
  for(let z of [-3,4.6])string([-8,5.45,z],[8,5.45,z],32,1.45);
  // A sled, a sack of letters and small lanterns flank the road.
  group(4.65,0,-2.02,()=>{
   shadow(0,0,1.45,.7);
   for(const z of [-.44,.44]){
    box(red,0,.14,z,2.55,.14,.12);
    beam(red,[1.2,.15,z],[1.57,.49,z],.074);
    for(const x of [-.8,.8])box(wood,x,.32,z,.1,.37,.1)
   }
   for(let i=-3;i<=3;i++)box('#ce8142',i*.32,.55,0,.3,.15,1.12);
   orb('#b72e3e',-.36,1.07,0,.75,.68,.62);
   cyl(gold,-.36,1.59,0,.27,.14);
   cyl(red,-.36,1.8,0,.26,.34,.49);
   gift(pine,.58,.88,0,.58)
  });
  block(4.65,-2.02,2.73,1.12);
  for(let s of sides){
   for(let z of [-5.6,-2.7,4.9,7.5]){
    let x=s*1.8;
    cyl(wood,x,.18,z,.17,.36);
    cyl(sun,x,.54,z,.135,.35,.135,6);
    cyl(red,x,.81,z,.24,.21,.055,6);glow(x,.58,z,.81);
    block(x,z,.26,.26)
   }
   for(let j=0;j<3;j++){
    let x=s*(2.1+j*.96);
    box(wood,x,.45,8.98,.12,.9,.12);orb(ice,x,.91,8.98,.143,.1,.14)
   }
   for(let y of [.28,.67])box(wood,s*3.06,y,8.98,2.22,.13,.09);
   block(s*3.06,8.98,2.23,.15)
  }
  shadow(-3.28,.6,2);tree(-3.28,.6,1.63,false,true);block(-3.28,.6,2.85,2.85);
  gift(red,-3.55,.33,2.1,.76);gift(gold,-2.27,.21,1.98,.49,red);
  diff(-3,.38,2.65,.52,'樹下的緞帶','看看樹下最大的藍色包裹。',b=>gift(blue,0,0,0,.84,b?red:cream));block(-3,2.65,1,1);
  shadow(2.62,3.3,1);block(2.62,3.3,1.25,1.25);
  group(2.62,0,3.3,()=>{
   orb(ice,0,.68,0,.76,.8,.76);orb('#fffaff',0,1.59,0,.56);
   for(let j=-2;j<=2;j++)orb(dark,.089*j,1.39+.018*j*j,.472,.029);
   for(let s of sides){
    orb(dark,s*.176,1.71,.47,.055);beam(wood,[s*.45,.94,0],[s*1.1,1.5,.02],.045)
   }
   cyl('#ff7634',0,1.57,.63,.105,.42,0).rotation.x=pi/2;
   for(let i=0;i<3;i++)orb(dark,0,.55+i*.22,.7,.067);
   cyl(red,0,1.22,0,.56,.18);box(red,.3,.94,.65,.2,.59,.08)
  });
  diff(2.62,2.25,3.3,.5,'雪人的帽子','雪人頭頂有什麼變化？',b=>{
   cyl(b?pine:dark,0,.03,0,.36,.54);cyl(b?pine:dark,0,-.2,0,.51,.09);cyl(b?gold:red,0,-.09,0,.37,.12)
  });
  diff(-7.16,1.72,-.86,.55,'木屋窗裡的剪影','繞過聖誕樹，看看左邊木屋的窗戶。',b=>{
   const shape=b?star(dark,0,0,0,.44):ring(dark,0,0,0,.32,.095);
   shape.rotation.y=pi/2
  });
  shadow(3,-1,.9);block(3,-1,.9,.87);
  cyl(wood,3,.63,-1,.1,1.26);
  diff(3,1.5,-1,.65,'郵筒的顏色','雪人後方有個投信的地方。',b=>{
   box(b?blue:red,0,0,0,.95,.87,.72);box(ice,0,.46,0,1.05,.12,.83);
   box(dark,0,.16,.38,.63,.085,.04);box(cream,0,-.13,.38,.37,.2,.04)
  });
  diff(0,4.24,-6.71,.55,'屋頂多了一輪月亮','抬頭看郵局正門上方的圓框。',b=>{
    cyl('#843335',0,0,0,.56,.05,.56,24).rotation.x=pi/2;
    if(!b)star(sun,0,0,.06,.44);else{
     cyl(sun,0,0,.05,.43,.04,.43,32).rotation.x=pi/2;
     cyl('#843335',.145,.102,.092,.355,.04,.355,32).rotation.x=pi/2
    }
  })
 }
 if(post)postOffice(k);
 if(index===2)observatory(k);
 k.root.updateMatrixWorld(true);
 return k
}

function postOffice({box,cyl,orb,ring,star,beam,glow,group,block,diff,gift,door,string,windowPane,rand}){
 const brass='#dc9345';
 for(let i=0;i<24;i++)box(['#ae603d','#b9714d','#a45c40'][i%3],i*.5-5.75,-.06,0,.49,.12,13);
 box('#1d6162',0,.014,0,3.1,.022,12);
 for(let x of [-1.4,1.4])box(gold,x,.036,0,.05,.01,12);
 for(let i=-5;i<=5;i++)box(cream,0,.036,i,.37,.012,.37).rotation.y=.785;
 box(wood,0,5.2,0,12,.2,13);
 for(let i=0;i<4;i++)group(0,0,0,()=>{
  box('#205659',0,2.52,-6.28,12.6,5.1,.3);
  for(let j=0;j<12;j++)box(wood,0,.1+j*.15,-6.09,12.5,.14,.08);
  for(let y of [1.84,4.8])box(brass,0,y,-6,12.2,.12,.18);
  if(i)for(let x of [-3.8,0,3.8])windowPane(x,3.1,-6.01,1.86,2.18);
  box(wood,0,4.92,0,.24,.26,12)
 },i*pi/2);
 door(0,-5.98);
 for(let s of [-1,1]){
  const x=s*3.65;
  block(x,-5.4,3.82,.9);
  box(dark,x,2.24,-5.6,3.94,4.4,.69);
  for(let j=0;j<=6;j++){
   box(wood,x, .12+j*.69,-5.38,4,.09,.8);
   for(let i=-2;i<=2&&j<6;i++){
    const u=x+i*.77,y=.44+j*.69;
    box(wood,u-.384,y,-5.34,.069,.69,.72);
    if(rand()<.32)continue;
    box(rand()>.4?'#b2643c':'#884a32',u,y,-5.29,.67,.56,.49);
    box(cream,u,y+.08,-5.03,.32,.13,.05);orb(gold,u,y-.095,-5,.05)
   }
  }
  block(x,-1.64,3.8,1.25);
  box('#773d2c',x,.59,-1.64,3.65,1.18,1.22);box('#d68c50',x,1.2,-1.64,3.83,.15,1.41);
  for(let j=-2;j<=2;j++)box(brass,x+j*.82,.59,-1,.062,1.1,.08);
  for(let j=0;j<5;j++)box(j%2?cream:'#fff4d2',x,.0+1.3+j*.052,-1.43,.66,.048,.43).rotation.y=.14*j;
  for(let j=0;j<7;j++){
   const u=x+s*(.61+.136*j),h=.54+.29*rand();
   box([red,pine,blue,wood][j%4],u,1.27+h/2,-1.64,.125,h,.43);
   for(let v of [.11,h-.09])box(gold,u,1.27+v,-1.41,.12,.027,.04)
  }
  for(let j=0;j<3;j++){
   const u=x-.8+j*.8;
   box(cream,u,3.66,-4.89,.57,.32,.045).rotation.z=.12*(j-1);
   orb(red,u,3.66,-4.85,.061)
  }
  string([0,4.92,-3],[s*5.9,4.92,-3],14,1)
 }
 for(let z of [-1,3]){
  beam(dark,[0,5,z],[0,4.06,z],.035);cyl(red,0,3.95,z,.58,.42,.15);
  orb(sun,0,3.7,z,.21);glow(0,3.62,z,1.85)
 }
 for(let s of [-1,1])for(let j=0;j<6;j++){
  const x=s*(1.23+j*.69),y=3.87-.22*Math.sin(j*.69);
  beam(brass,[x,y+.52,-3],[x,y,-3],.011);
  if(j%2)star(sun,x,y,-3,.146);
  else{orb(red,x,y,-3,.152);cyl(gold,x,y+.154,-3,.05,.068)}
 }
 diff(-2.44,1.62,-1.42,.42,'櫃檯的服務鈴','左邊櫃檯末端的小鈴鐺。',b=>{
   cyl(dark,0,-.26,0,.35,.12);orb(b?blue:gold,0,-.12,0,.32,.27,.32);orb(dark,0,.17,0,.075)
 });
 diff(2.45,1.75,-1.23,.55,'信封的封蠟','看右邊立著的信封中央。',b=>{
  box(cream,0,0,0,1.13,.8,.1);
  for(let s of [-1,1])beam(wood,[s*.55,.38,.065],[0,0,.065],.023);
  if(b)star(red,0,0,.1,.2);else orb(red,0,0,.1,.18,.18,.04)
 });
 diff(0,3.86,-5.86,.62,'掛鐘的時針','比較門上那座鐘的短針。',b=>{
   ring(gold,0,0,0,.61,.07);cyl(cream,0,0,0,.6,.08,.6,32).rotation.x=pi/2;
   for(let i=0;i<12;i++)orb(wood,.48*Math.sin(i*pi/6),.48*Math.cos(i*pi/6),.063,.035);
   beam(dark,[0,0,.084],[0,.41,.084],.043);beam(red,[0,0,.084],[b?.32:-.32,.05,.084],.059)
 });
 for(let s of [-1,1]){
  block(s*4.5,2.2,1.94,2);
  box(wood,s*4.5,.45,2.2,2,.9,2);
  for(let i=0;i<4;i++)box(brass,s*4.5,.1+i*.23,3.21,1.95,.04,.04);
  gift(s<0?red:gold,s*4.9,1.32,1.89,.98,pine)
 }
 diff(-4,1.26,2.77,.54,'堆疊的禮物','進門左側的木箱上，數數靠外的包裹。',b=>{
  gift(pine,0,0,0,.82);if(b)gift(gold,0,.62,0,.54,red)
 });
 diff(4,1.38,2.79,.55,'罐子的條紋','右邊木箱上那罐糖果。',b=>{
  cyl(cream,0,0,0,.36,.92);cyl(red,0,.48,0,.42,.1);
  for(let i=-1;i<=1;i++)cyl(b?pine:red,0,i*.23,0,.37,.114)
 })
}
