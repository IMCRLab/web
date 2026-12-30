import {asset} from './site';
import Photo from './Photo';
import {useLayoutEffect,useRef} from 'react';
import {gsap} from 'gsap';
import {ScrollTrigger} from 'gsap/ScrollTrigger';
import {studies,pageLink} from './common';
const interaction=asset('images/research/interaction-head.jpg');
const manipulation=asset('assets/motion/images/manipulation-hand-wide.png');
const sensing=asset('assets/motion/images/sensor.png');
const gait=asset('assets/motion/images/wearable.png');
const bench=asset('assets/motion/images/lab.png');
const studio=asset('assets/motion/images/gait-lab.png');
import AnimatedContent from './AnimatedContent';
import {glassRim} from './glass';

gsap.registerPlugin(ScrollTrigger);
const subjects=[
  ...studies,
  [null,'可穿戴外骨骼','Wearable Exoskeletons','others','围绕下肢人机共融康复与助行，形成轻量化、个性化助力方案。','Lower-limb rehabilitation and walking assistance with lightweight, personalized exoskeleton systems.']
];
const images=[
  [interaction,'交互','Interaction','仿生机器人头部','Biomimetic robot head'],
  [manipulation,'操作','Manipulation','灵巧手示意图，背景经生成式扩展','Dexterous hand with a digitally extended background'],
  [sensing,'电磁','Electromagnetics','磁触觉传感器与电路板，背景为示意','Magnetic tactile sensor on an illustrative background',bench],
  [gait,'其他','Others','穿戴下肢外骨骼，背景为示意','Lower-limb exoskeleton on an illustrative background',studio]
];

function Optics({right}){
  // Decorative viewfinder only. No simulated measurements.
  return <svg className="optics" viewBox="0 0 600 400" preserveAspectRatio="none" fill="none" stroke="currentColor" aria-hidden="true">
    <g opacity=".63" strokeWidth="1.25">
      <path d="M549 25h26v26 M25 349v26h26 M549 375h26v-26"/>
      <path d="M292 25h16 M300 21v8 M292 375h16 M300 371v8"/>
      <path d="M26 27h9v10h-9z M41 27h9v10h-9z M56 27h9v10h-9z" strokeWidth="2"/>
    </g>
    <g opacity=".55" transform={right?'translate(600,0) scale(-1,1)':''}>
      {Array.from({length:27},(_,i)=><path key={i} d={'M25 '+(86+i*8.75)+'h'+(i%5===0?10:4)}/>)}
    </g>
  </svg>
}

function Direction({i,en,still}){
  const section=useRef(null);
  const item=subjects[i],pic=images[i],right=!!(i%2),side=right?1:-1;
  const href=pageLink(item[3],en);
  useLayoutEffect(()=>{
    if(still)return;
    const root=section.current;
    const ctx=gsap.context(()=>{
      gsap.from('.caption > *',{opacity:0,y:20,stagger:.07,duration:.64,ease:'power3.out',
        scrollTrigger:{trigger:root,start:'top 73%',once:true}});
      gsap.fromTo('.photo-space',{xPercent:side*1.1,yPercent:1.35},{
        xPercent:-side*.4,yPercent:-1.35,ease:'none',
        scrollTrigger:{trigger:root,start:'top bottom',end:'bottom top',scrub:.38}
      });
    },root);
    const disposeRim=glassRim(root.querySelector('.optic-front'));
    // Tilt the rigid stack as a whole. The separate rim light never deforms it.
    const plane=root.querySelector('.photo-space');
    const panel=root.querySelector('.panel');
    const tilt=gsap.quickTo(panel,'--tilt',{duration:.5,ease:'power3.out'});
    const swivel=gsap.quickTo(panel,'--swivel',{duration:.5,ease:'power3.out'});
    const follow=e=>{
      if(e.pointerType!=='mouse')return;
      const r=plane.getBoundingClientRect();
      const unit=gsap.utils.clamp(-.5,.5);
      tilt(-2.4*unit((e.clientY-r.top)/r.height-.5));
      swivel(3.2*unit((e.clientX-r.left)/r.width-.5));
    };
    const reset=()=>{tilt(0);swivel(0)};
    plane.addEventListener('pointermove',follow);
    plane.addEventListener('pointerleave',reset);
    return ()=>{
      plane.removeEventListener('pointermove',follow);
      plane.removeEventListener('pointerleave',reset);
      tilt.tween.kill();swivel.tween.kill();
      panel.style.removeProperty('--tilt');panel.style.removeProperty('--swivel');
      disposeRim();ctx.revert()
    };
  },[still,side]);
  return <article id={item[3]} tabIndex="-1" ref={section} className={'study '+(right?'reverse ':'')+item[3]} aria-labelledby={'title-'+i}>
    <div className="photo-space">
      <div className="panel">
        <div className="optic-back" aria-hidden="true"/>
        <div className="photo">
          {pic[5]&&<Photo className="lab" sizes="(max-width:900px) 92vw, 50vw" src={pic[5]} alt=""/>}
          <Photo className="subject" sizes="(max-width:900px) 92vw, 50vw" alt={pic[en?4:3]} src={pic[0]}/>
        </div>
        <div className="optic-front" aria-hidden="true">
          <span className="rim-surface"/>
          <Optics right={right}/>
        </div>
      </div>
    </div>
    <div className="caption">
      <div className="category">{pic[en?2:1]}</div>
      <h2 id={'title-'+i}>{item[en?2:1]}</h2>
      <p>{en?item[5]:item[4].split(/(一体化交互框架，|实现自然、|富有情感的人机交流。|力触融合模型，|富接触作业。|个性化助力方案。)/).map((part,k)=>k%2?<span key={k} style={{whiteSpace:'nowrap'}}>{part}</span>:part)}</p>
      <a href={href} aria-label={(en?'Explore research · ':'查看研究 · ')+item[en?2:1]}>
        {en?'Explore research':'查看研究'}
      </a>
    </div>
  </article>
}
export default function Research({en,still}){
  const light=useRef(null);
  useLayoutEffect(()=>{
    if(still)return;
    const beam=light.current;
    const ctx=gsap.context(()=>{
      gsap.fromTo(beam,{yPercent:-14,xPercent:-6},{yPercent:16,xPercent:6,ease:'none',
        scrollTrigger:{trigger:beam.parentElement,start:'top bottom',end:'bottom top',scrub:.5}});
    },beam);
    return ()=>ctx.revert();
  },[still]);
  return <section className="showcase" id="research" tabIndex="-1" aria-label={en?'Research':'研究方向'}>
    <div className="research-intro">
      <div className="drift" ref={light} aria-hidden="true"/>
      <AnimatedContent className="research-heading" key={String(still)} distance={still?0:26} initialOpacity={still?1:0} duration={still?0:1} stagger={still?0:.13} threshold={.12}>
        <h2>{en?'Research':'研究'}</h2>
        <p>{en?'Four interconnected areas spanning perception, control and physical interaction.':<>四个相互关联的方向，<wbr/>覆盖感知、控制与物理交互。</>}</p>
      </AnimatedContent>
    </div>
    {subjects.map((s,i)=><Direction key={s[3]} en={en} i={i} still={still}/>)}
  </section>
}
