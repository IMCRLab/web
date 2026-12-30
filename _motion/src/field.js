import {createRig,printSurface} from './rig';
// All distances in the source space are pixels of the two supplied plates.
// We sample the two poses once. Neither scrolling nor the pointer reads the DOM pixels.
const {sin,cos,min,max,PI,abs} = Math;
const mix=(a,b,t)=>a+(b-a)*t;
const ramp=(a,b,t)=>{const u=max(0,min(1,(t-a)/(b-a)));return u*u*(3-2*u)};
const rotate=(x,y,r)=>[x*cos(r)-y*sin(r),x*sin(r)+y*cos(r)];
const bones=[[328,452,316,148],[400,452,407,145],[472,455,514,157],[540,470,610,175],[296,659,166,421]];

function targetPart(x,y) {
  if(x<272 && y<647) return 4;
  if(y>844) return 6;
  if(y>442+max(0,x-405)*.19) return 5;
  let best=Infinity, part=0;
  for(let i=0;i<4;i++){
    const [bx,by,tx,ty]=bones[i];
    const d=abs(x-mix(bx,tx,(y-by)/(ty-by)));
    if(d<best){best=d;part=i}
  }
  return part;
}
function sourcePart(x,y) {
  if(x>1620) return 6;
  if(x<1275 && y<375) return 0;
  if(y>500 && x>1248 || y>470 && x>1360 && x<1470) return 4;
  if(x<1120 || y<431 && x<1220) return 1;
  if(x<1187 || y<464 && x<1247) return 2;
  if(x<1260 && y>440) return 3;
  return 5;
}
function sample(image,palm,random){
  const c=document.createElement('canvas'), w=c.width=image.naturalWidth||image.width,h=c.height=image.naturalHeight||image.height;
  const ctx=c.getContext('2d',{willReadFrequently:true});
  ctx.drawImage(image,0,0);
  const bytes=ctx.getImageData(0,0,w,h).data;
  const parts=Array.from({length:8},()=>[]);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const i=4*(y*w+x);
    if(bytes[i+3]<40)continue;
    const value=palm&&!__LIGHT__?bytes[i+1]/255:(1-bytes[i]/255)*bytes[i+3]/255;
    if(value<.069 || random()>(palm?.89:.36)*Math.sqrt(value))continue;
    const group=palm?targetPart(x,y):x<900?7:sourcePart(x,y);
    parts[group].push(palm?[x-403,y-583,value]:group===7?[x-890,y-367,value]:[426-y,x-1470,value]);
  }
  // Match longitudinal slices within each finger, then match the transverse position.
  for(const list of parts) {
    list.sort((a,b)=>a[1]-b[1]);
    for(let k=0;k<list.length;k+=160){
      const sorted=list.slice(k,k+160).sort((a,b)=>a[0]-b[0]);
      for(let j=0;j<sorted.length;j++)list[k+j]=sorted[j];
    }
  }
  return parts;
}
function makeCloud(duo,palm,small){
  let seed=3813;
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const start=sample(duo,false,rnd),end=sample(palm,true,rnd);
  const out=[], total=end.reduce((sum,group)=>sum+group.length,0);
  for(let g=0;g<8;g++){
    const a=start[g],b=end[g];
    const n=Math.floor((small?.55:1)*(g===7?25000:84000*b.length/total));
    for(let i=0;i<n;i++){
      const [x,y,v]=a[Math.floor(i*a.length/n)];
      const [u,w,l]=g===7?[0,0,0]:b[Math.floor(i*b.length/n)];
      const phase=rnd()*PI*2, radius=rnd()**3, z=(rnd()-.5)*(g===5?116:54);
      let length=0,base=0;
      if(g<5){
        const [bx,by,tx,ty]=bones[g];
        base=by-583;
        length=min(1,max(0,((u+403-bx)*(tx-bx)+(w-base)*(ty-by))/((ty-by)**2+(tx-bx)**2)));
      }
      out.push([g,x,y,v,u,w,l,z,phase,radius,length,base,rnd()]);
    }
  }
  // Interleave to allow lower density when idle without dropping individual fingers.
  for(let i=out.length-1;i>0;i--){const j=rnd()*(i+1)|0;[out[i],out[j]]=[out[j],out[i]]}
  const data=new Float32Array(out.length*13);
  out.forEach((v,i)=>data.set(v,i*13));
  return data;
}
// Project three linked phalanges into local palm space. Flexion starts at the
// knuckle, with a different roll-off for each finger and the opposing thumb.
function curlTable(t) {
  const table=new Float32Array(5*101*2);
  for(let g=0;g<5;g++){
    const bend=(1-ramp(.48+g*.023,.759+g*.026,t))*(g===0?.12:g===4?.57:1);
    const unit=g===4?2.36:2.97;
    let dy=0,dz=0;
    for(let j=1;j<=100;j++){
      const angle=bend*(j<42?.85:j<74?1.84:2.5);
      dy+=unit*(1-cos(angle)); dz+=unit*sin(angle);
      const idx=(101*g+j)*2;
      table[idx]=dy;table[idx+1]=dz;
    }
  }
  return table;
}
export function createField(stage,model){
  const canvas=stage.querySelector('.cloud'),ctx=canvas.getContext('2d',{alpha:false});
  const source=stage.querySelector('.source');
  let rig,paused;
  const [human,robot,palm]=stage.querySelectorAll('.plate');
  let points,frame,bytes,W,H,dpr,w,h,small,dead=false,dirty=true;
  const pointer={x:-2000,y:-2000,dx:0,dy:0,tx:0,ty:0};
  const move=e=>{
    if(e.pointerType==='touch')return;
    pointer.x=e.clientX;pointer.y=e.clientY;
    pointer.tx=2*pointer.x/w-1;pointer.ty=2*pointer.y/h-1;
  };
  const reset=()=>{pointer.tx=pointer.ty=0;pointer.x=pointer.y=-2000};
  function resize(){
    w=stage.clientWidth;h=stage.clientHeight;small=w/h<=1.04||(w<700&&h>500);
    dpr=min(devicePixelRatio,1.8,Math.sqrt(1850000/(w*h)));
    W=canvas.width=Math.floor(w*dpr);H=canvas.height=Math.floor(h*dpr);
    const wires=stage.querySelector('.wires');
    wires.width=W;wires.height=H;
    frame=ctx.createImageData(W,H);bytes=new Uint32Array(frame.data.buffer);dirty=true;
  }
  resize();
  // Show both hands from the first plate while the second pose loads.
  const decoded=img=>img.decode().catch(()=>new Promise((resolve,reject)=>{
    requestAnimationFrame(()=>img.decode().then(resolve,reject));
  }));
  const first=decoded(human).then(()=>{
    if(dead)return;
    robot.width=human.naturalWidth;
    robot.height=human.naturalHeight;
    robot.getContext('2d').drawImage(human,0,0);
    dirty=true;
  });
  Promise.all([first,decoded(source)]).then(()=>{
    if(dead)return;
    const target=__LIGHT__?printSurface(source):source;
    rig=createRig(stage,human,target);
    points=makeCloud(human,target,small);
    dirty=true;
  }).catch(console.error);
  const observer=new ResizeObserver(resize);observer.observe(stage);
  window.addEventListener('pointermove',move);document.documentElement.addEventListener('pointerleave',reset);
  let last=-1,previous=-1,time=0;
  function paint(clock){
    const t=model.progress,still=model.still;
    if(document.hidden||window.scrollY>stage.parentElement.offsetHeight)return;
    if(!dirty && paused===still && previous===t && (still||clock-last<1/36))return;
    paused=still;
    dirty=false;previous=t;last=clock;
    time=still?0:clock;
    pointer.dx=mix(pointer.dx,pointer.tx,.13);pointer.dy=mix(pointer.dy,pointer.ty,.13);
    const px=still?0:pointer.dx,py=still?0:pointer.dy;
    const approach=ramp(.105,.282,t),turn=ramp(.343,.855,t);
    const gone=ramp(.258,.378,t), arrived=ramp(.79,.895,t);
    const breath=still?0:sin(time*1.17);
    const intro=1-model.intro;
    const s=mix(min(w*(small?.00061:.000457),h*.00094),w*.00061,approach);
    const a=mix(small?-.28:-.315,-.117,approach);
    const reach=small?.445:.298;
    const tip=__LIGHT__?.5005:.494;
    const lx=mix(reach,tip,approach)*w+(px*11+breath*3-intro*w*.17)*(1-approach);
    const ly=mix(small?.784:.59,.5,approach)*h+(py*11+breath*4+intro*40)*(1-approach);
    const rx=mix(!small && document.documentElement.lang==="en"?.746:1-reach,1-tip,approach)*w+(-px*16-breath*3+intro*w*.17)*(1-approach);
    const ry=mix(small?.223:.355,.5,approach)*h+(-py*12-breath*3-intro*40)*(1-approach);
    const palmScale=.87*min(h*(small?.000555:.000979),w*(small?.00136:.000805));
    const palmX=(small?.502:(w/h<1.3?.756:.736))*w+px*10;
    const palmY=(small?(document.documentElement.lang==='en'?.744:h<620?.727:.697):.535)*h+py*3+breath*2;
    const place=(el,x,y,angle,scale,opacity)=>{
      el.style.transform='translate3d('+x+'px,'+y+'px,0) rotate('+angle+'rad) scale('+scale+')';
      el.style.opacity=opacity;
    };
    place(human,lx,ly,a,s,.85*(1-gone)*model.intro);
    place(robot,rx,ry,a,s,.93*(1-gone)*model.intro);
    place(palm,palmX,palmY,0,palmScale,arrived);
    if(!points){
      canvas.style.visibility='hidden';return;
    }
    canvas.style.visibility='visible';
    canvas.style.mixBlendMode=!__LIGHT__ && t>.48?'screen':'difference';
    const [ox,oy]=rotate(563*s,57*s,a);
    const cx=mix(rx+ox,palmX,turn)-sin(turn*PI)*w*.121;
    const cy=mix(ry+oy,palmY,turn)+sin(turn*PI)*h*.05;
    const scale=mix(s,palmScale,turn);
    const angle=mix(a-PI/2,0,turn);
    const roll=sin(turn*PI)*.68,ca=cos(angle),sa=sin(angle),cr=cos(roll),sr=sin(roll);
    const gather=ramp(.434,.632,t);
    const storm=ramp(.29,.475,t)*(1-ramp(.475,.794,t));
    const hover=1-ramp(40,240,Math.hypot(pointer.x-(t<.5?rx:palmX),pointer.y-(t<.5?ry:palmY-280*scale)));
    rig.paint({time,t,still,hover,turn,gather,scale,angle,roll,storm,cx,cy,dpr,alpha:model.intro});
    if(still){canvas.style.visibility='hidden';return}
    const curl=curlTable(t);
    const active=gone*(1-arrived),flash=ramp(.25,.33,t)*(1-ramp(.33,.56,t));
    const ripple=small?75:128,sa0=sin(a)*s,ca0=cos(a)*s;
    bytes.fill(0xff000000);
    const skip=active===0?3:1;
    for(let i=0;i<points.length;i+=13*skip){
      const g=points[i],x=points[i+1],y=points[i+2],ph=points[i+8],r=points[i+9],rand=points[i+12];
      let X,Y,light;
      if(g===7){
        if(t>.565)continue;
        const fade=ramp(.28,.55,t);
        X=lx+ca0*x-sa0*y+fade*w*(.11+rand*.13+r*.56);
        Y=ly+sa0*x+ca0*y+fade*h*(sin(ph+fade*3)*r-.34*rand);
        light=points[i+3]*(1-fade);
      }else{
        const b=gather+gather*(1-gather)*(rand-.5)*1.64;
        let X0=mix(x,points[i+4],b),Y0=mix(y,points[i+5],b),Z=points[i+7]*sin(turn*PI);
        if(g<5){
          const j=(g*101+Math.round(points[i+10]*100))*2;
          Y0+=curl[j]*b;Z+=curl[j+1]*b;
          if(g===4)X0+=curl[j]*b;
        }
        // Depth-dependent orbital motion disperses a subset of the particles,
        // keeping a denser core so the changing gesture stays readable.
        if(storm>0){
          const swirl=ph+turn*4.9+time*.21;
          const radius=storm*(3+575*r*r);
          X0+=radius*cos(swirl);Y0+=radius*sin(swirl)*.69;Z+=radius*(rand-.5);
        }
        const tail=ramp(207,441,points[i+5])*gather;
        if(tail>0){
          X0+=tail*95*sin(ph+time*.6);
          Y0+=tail*16*cos(ph+time*.87);
        }
        const depth=Z*cr-X0*sr;
        const proj=scale*1350/(1350-depth),xx=X0*cr+Z*sr;
        X=cx+(xx*ca-Y0*sa)*proj;
        Y=cy+(xx*sa+Y0*ca)*proj;
        light=mix(points[i+3],points[i+6],b)*min(1.45,1+depth*.001)*(1-tail)**2;
      }
      const dx=X-pointer.x,dy=Y-pointer.y,d2=dx*dx+dy*dy;
      let wave=0;
      if(d2<ripple*ripple){
        const distance=Math.sqrt(d2);
        wave=(1-distance/ripple);
        const drive=(.42+.23*sin(distance*.11-time*5))*wave*(1-.65*active);
        X+=dx*drive;Y+=dy*drive;
      }
      const field=sin(X*.021+Y*.013-time*2.35);
      const dust=(1-active)*r*r;
      const drift=(small?22:47)*dust;
      X+=cos(ph+time*.64)*drift+field*(1+wave*6);
      Y+=sin(ph+time*.64)*drift+field*(1+dust*9+wave*3);
      let value=light*(active*1.49+(1-active)*(.105+.53*dust+1.15*wave+.54*field**16)*(.69+field*.31)+flash*.16)*model.intro;
      if(value<.024)continue;
      const ix=(X*dpr)|0,iy=(Y*dpr)|0;
      if(ix<0||ix>=W-1||iy<0||iy>=H-1)continue;
      const k=ix+iy*W, energy=value*min(405,228*dpr);
      const intensity=min(255,(bytes[k]&255)+energy)|0;
      bytes[k]=0xff000000|intensity*65793;
      if(rand<.32||dpr>1.3){
        const val=0xff000000|(intensity*.79|0)*65793;
        if((bytes[k+1]&255)<intensity*.79)bytes[k+1]=bytes[k+W]=bytes[k+W+1]=val;
      }
    }
    ctx.putImageData(frame,0,0);
  }
  return {paint,dispose(){dead=true;observer.disconnect();window.removeEventListener('pointermove',move);document.documentElement.removeEventListener('pointerleave',reset)}};
}
