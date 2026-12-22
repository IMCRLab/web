// Coordinates are in the two original photographs. Each distal segment pivots
// at its own hinge. The hand shell and wire connections stay fixed to the wrist.
const pointJoints = [
  [1106,342,-.058,'M900 285H1098L1111 368 1018 408H900Z'],
  [1067,505,.096,'M1000 491L1095 517 1084 622H1000Z'],
  [1141,550,.084,'M1102 554L1174 543 1188 642H1104Z'],
  [1216,584,.073,'M1188 594L1244 575 1279 673H1194Z'],
  [1350,544,.034,'M1248 527L1326 492 1361 575 1254 600 1241 565Z']
];
const openJoints = [
  [322,323,-.023,'M263 100H356L359 322 270 329Z'],
  [404,321,-.012,'M360 100H458L440 323 362 320Z'],
  [492,319,.022,'M464 101H559L513 323 448 314Z'],
  [570,339,.041,'M578 107H677L599 352 535 329Z'],
  [155,514,-.046,'M67 350H225L205 489 115 533Z']
];
// Cache the rigid parts once, preserving the original stipple pattern.
function layer(width,height){
  const c=document.createElement('canvas');
  c.width=width;c.height=height;
  return c.getContext('2d');
}
// Screen the transparent robot in joint coordinates once at setup. Both the
// particle destinations and the moving finger plates use this same surface.
export function printSurface(source){
  const w=768,h=1024,ctx=layer(w,h);
  ctx.drawImage(source,0,0,w,h);
  const pixels=ctx.getImageData(0,0,w,h),data=pixels.data;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const i=4*(y*w+x);
    if(!data[i+3])continue;
    const gray=.25*data[i]+.65*data[i+1]+.1*data[i+2];
    // Two perpendicular waves make a diagonal dot screen. Specular highlights
    // grow into broader paper gaps while the black housing stays dense.
    const u=(x*.891+y*.454)*1.13,v=(y*.891-x*.454)*1.13;
    const screen=.5+.25*(Math.cos(u)+Math.cos(v));
    const light=Math.max(0,Math.min(1,(gray-12)/151));
    const dot=Math.max(0,Math.min(1,(.068+.86*light-screen)*8+.5));
    const tone=6+Math.min(179,gray*.64)+dot*(186-gray*.4);
    data[i]=data[i+1]=data[i+2]=tone;
  }
  ctx.putImageData(pixels,0,0);
  return ctx.canvas;
}
// Bake a graduated depth of field into the wrist once. Only the distal
// finger layers are redrawn when the pose changes.
function softenWrist(base,image) {
  const {width:w,height:h}=base.canvas;
  const start=780;
  const patch=layer(w,h-start);
  for(const [from,to,blur] of [[789,855,2.4],[830,922,8],[884,987,19]]){
    patch.clearRect(0,0,w,h-start);
    patch.save();
    patch.filter='blur('+blur+'px)';
    patch.drawImage(image,0,-start);
    patch.filter='none';
    const mix=patch.createLinearGradient(0,from-start,0,to-start);
    mix.addColorStop(0,'transparent');mix.addColorStop(1,'black');
    patch.globalCompositeOperation='destination-in';
    patch.fillStyle=mix;patch.fillRect(0,0,w,h-start);
    patch.restore();
    base.drawImage(patch.canvas,0,start);
  }
  const fade=base.createLinearGradient(0,797,0,1008);
  fade.addColorStop(0,'transparent');
  fade.addColorStop(.31,'rgba(0,0,0,.2)');
  fade.addColorStop(.68,'rgba(0,0,0,.81)');
  fade.addColorStop(1,'black');
  base.save();base.globalCompositeOperation='destination-out';
  base.fillStyle=fade;base.fillRect(0,0,w,h);base.restore();
}
function rig(image,canvas,open) {
  const size=[image.naturalWidth||image.width,image.naturalHeight||image.height];
  const base=layer(...size),mask=layer(...size);
  const ctx=canvas.getContext('2d');
  canvas.width=size[0];canvas.height=size[1];
  base.drawImage(image,0,0);
  if(open)softenWrist(base,image);
  base.globalCompositeOperation='destination-out';
  const fingers=(open?openJoints:pointJoints).map(([x,y,angle,d],index)=>{
    const path=new Path2D(d);
    base.fill(path);
    mask.fillStyle='rgb('+(index+1)+',0,0)';
    mask.fill(path);
    return {path,x,y,angle,matrix:new DOMMatrix()};
  });
  const map=mask.getImageData(0,0,...size).data;
  function joint(x,y){
    return map[4*(Math.floor(y)*size[0]+Math.floor(x))]-1;
  }
  function draw(clock,strength,hover){
    ctx.clearRect(0,0,...size);
    ctx.drawImage(base.canvas,0,0);
    fingers.forEach(({path,x,y,angle,matrix:m},i)=>{
      const cycle=.5-.5*Math.cos(clock*1.86-i*.81);
      const flex=strength*(cycle+.32*hover);
      const rad=angle*flex;
      // Foreshortening from bending toward the camera, with independent phases.
      const k=Math.cos(.29*flex),sx=!open&&i===0?k:1,sy=sx===1?k:1;
      m.a=Math.cos(rad)*sx;m.b=Math.sin(rad)*sx;
      m.c=-Math.sin(rad)*sy;m.d=Math.cos(rad)*sy;
      m.e=x-m.a*x-m.c*y;m.f=y-m.b*x-m.d*y;
      ctx.save();ctx.setTransform(m);ctx.clip(path);ctx.drawImage(image,0,0);ctx.restore();
    });
  }
  return {draw,joint,fingers};
}

// Each corresponding pair follows a visible lead on the pointing and open
// poses. Offsets and twinkle rates are seeded so reverse scrubbing is stable.
const routes=[
  ['M1470 546 C1541 569 1565 533 1579 462','M237 750 C248 818 309 762 389 782',3],
  ['M1473 541 C1547 557 1553 539 1573 454','M242 748 C251 806 308 754 389 777',2],
  ['M1412 480 C1464 445 1491 503 1555 487','M177 500 C213 532 208 594 258 618 S325 696 389 719',2],
  ['M1419 481 C1467 454 1492 505 1550 491','M326 633 Q333 671 332 699',1],
  ['M1084 356 Q1099 331 1127 330','M508 220 Q496 238 493 258',1],
  ['M1226 323 Q1246 325 1257 354','M606 234 Q584 251 580 274',1],
  ['M1097 441 Q1108 416 1130 415','M591 323 Q595 340 586 354',1],
  ['M1159 481 Q1162 467 1182 452','M313 228 L318 263',1],
  ['M1503 447 L1498 482','M482 417 L489 452',1]
];
function cableData(front,back){
  let seed=594;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  function path(d){
    const p=document.createElementNS('http://www.w3.org/2000/svg','path');
    p.setAttribute('d',d);const length=p.getTotalLength();
    return {length,at:f=>p.getPointAtLength(f*length)};
  }
  const dots=[];
  for(const [a,b,lanes] of routes){
    const from=path(a),to=path(b);
    const count=Math.ceil(Math.max(from.length,to.length)/4.55);
    for(let i=0;i<count;i++)for(let lane=0;lane<lanes;lane++){
      const u=(i+lane*.32+rand()*.18)/count;
      const A=from.at(u),B=to.at(u);
      const offset=(lane-(lanes-1)/2)*3.25;
      const scatter=rand()<.14?9:1.55;
      const dx=(rand()-.5)*scatter,dy=(rand()-.5)*scatter+offset;
      dots.push({x:A.x+dx,y:A.y+dy,X:B.x+dx,Y:B.y+dy,
        start:front.joint(A.x,A.y),end:back.joint(B.x,B.y),
        phase:rand()*Math.PI*2,spread:rand()**2,hot:rand(),u});
    }
  }
  return dots;
}
export function createRig(stage,human,palm) {
  const front=rig(human,stage.querySelector('.machine'),false);
  const back=rig(palm,stage.querySelector('.palm'),true);
  const ink=stage.querySelector('.wires').getContext('2d');
  const dots=cableData(front,back);
  function paint({time,t,still,hover,turn,gather,scale,angle,roll,storm,cx,cy,dpr,alpha}){
    if(t<.38)front.draw(time,still?0:1-Math.min(1,t/.26),hover);
    if(t>.79)back.draw(time,still?0:Math.min(1,(t-.79)/.12),hover);
    ink.clearRect(0,0,ink.canvas.width,ink.canvas.height);
    ink.save();ink.scale(dpr,dpr);ink.translate(cx,cy);ink.rotate(angle);
    const c=Math.cos(roll),s=Math.sin(roll);
    for(const d of dots){
      const f=front.fingers[d.start]?.matrix,b=back.fingers[d.end]?.matrix;
      const x=f?f.a*d.x+f.c*d.y+f.e:d.x,y=f?f.b*d.x+f.d*d.y+f.f:d.y;
      const X=b?b.a*d.X+b.c*d.Y+b.e:d.X,Y=b?b.b*d.X+b.d*d.Y+b.f:d.Y;
      const swirl=d.phase+turn*4.9+time*.21;
      const radius=storm*(6+185*d.spread);
      const u=(426-y)*(1-gather)+(X-403)*gather+radius*Math.cos(swirl);
      const v=(x-1470)*(1-gather)+(Y-583)*gather+radius*.69*Math.sin(swirl);
      const z=radius*(d.hot-.5);
      const proj=scale*1350/(1350-z*c+u*s);
      const pulse=(.5+.5*Math.cos(d.u*10-time*2.7))**5;
      const x0=(u*c+z*s)*proj,y0=v*proj;
      ink.fillStyle=d.hot>.84?'#dca682':d.hot>.3?'#c88051':'#ae623d';
      ink.globalAlpha=alpha*(.72+.21*pulse)*(1-storm*.28);
      ink.beginPath();
      ink.arc(x0,y0,Math.max(.61,proj*(1.03+.61*d.hot+.31*pulse)),0,Math.PI*2);
      ink.fill();
      // Loose specks emerge near the moving pulse and settle back on the lead.
      const life=.5+.5*Math.sin(d.phase+time*1.6);
      const drift=proj*(3+28*d.spread)*life;
      ink.globalAlpha=alpha*(.19+.44*pulse)*Math.sin(life*Math.PI)*(1-storm);
      ink.beginPath();
      ink.arc(x0+drift*Math.cos(swirl),y0+drift*Math.sin(swirl),Math.max(.5,proj*(.82+d.hot*.56)),0,Math.PI*2);
      ink.fill();
    }
    ink.restore();
  }
  return {paint,front,back};
}
