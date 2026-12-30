import {asset} from './site';
import Photo from './Photo';
import {useLayoutEffect,useRef} from 'react';
import {gsap} from 'gsap';
import {ScrollTrigger} from 'gsap/ScrollTrigger';
import AnimatedContent from './AnimatedContent';
import {pageLink} from './common';
const teamPhoto=asset('images/research/manipulation-robot.jpg');
const dex=asset('images/research/manipulation.jpg');
const logo=asset('assets/motion/images/lab-wordmark.png');

gsap.registerPlugin(ScrollTrigger);
const updates=[
 {slug:'dexvitac',date:'2026-09-25',photo:dex,title:['IROS 2026｜DexViTac','IROS 2026 | DexViTac'],
  summary:[<>DexViTac 同步记录人手动作、接触压力和操作画面，<br/>让机器人从人类示范中学习精细操作。</>,'DexViTac captures hand motion, contact pressure and video so robots can learn dexterous skills from human demonstrations.']},
 {slug:'lab-introduction',date:'2026-09-18',photo:logo,title:['智能机电与控制实验室介绍','Introducing IMCRL'],
  summary:[<>了解实验室在具身交互、灵巧操作、可穿戴外骨骼、<br/>智能电磁感知与磁触觉方面的研究。</>,'Explore our work on embodied interaction, dexterous manipulation, wearable exoskeletons, electromagnetic sensing and magnetic touch.']}
];

export default function HomeUpdates({en,still}){
 const ref=useRef(null),l=Number(en);
 useLayoutEffect(()=>{
   if(still)return;
   const ctx=gsap.context(()=>{
     for(const panel of ref.current.querySelectorAll('[data-depth]')){
       const shift=Number(panel.dataset.depth);
       gsap.fromTo(panel,{y:-shift},{y:shift,ease:'none',scrollTrigger:{
         trigger:panel.parentElement,start:'top bottom',end:'bottom top',scrub:.45
       }});
     }
   },ref);
   return ()=>ctx.revert();
 },[still]);
 const reveal={distance:18,duration:.72,stagger:.08,threshold:.055,initialOpacity:.08};
 return <div ref={ref} className={'updates'+(__LIGHT__?' paper':'')} key={String(still)}>
   <section id="news" aria-labelledby="news-name">
    <AnimatedContent className="news-top" {...reveal}>
     <h2 id="news-name">{en?'Latest news':'新闻动态'}</h2>
     <a className="outline-link" href={pageLink('news',en)}>{en?'View all':'查看全部'}</a>
    </AnimatedContent>
    <div className="news-grid">
     {updates.map((item,i)=><AnimatedContent key={item.slug} {...reveal} stagger={0} delay={i*.07}>
      <a className="news-card" href={pageLink(item.slug,en)}>
       <div className={'news-photo '+item.slug}>
        <span data-depth={i?5:3}><Photo sizes="(max-width:760px) 92vw, 45vw" src={item.photo} alt=""/></span>
       </div>
       <h3>{item.title[l]}</h3>
       <p>{item.summary[l]}</p>
       <div className="news-bottom"><time dateTime={item.date}>{item.date.replaceAll('-','.')}</time><span className="outline-link">{en?'Read article':'阅读全文'}</span></div>
      </a>
     </AnimatedContent>)}
    </div>
   </section>
   <section id="team" aria-labelledby="team-name">
    <a className="team-picture" href={pageLink('team',en)} aria-label={en?'Meet our team':'了解团队'} tabIndex={-1}>
     <span data-depth="10"><Photo sizes="(max-width:760px) 92vw, 50vw" src={teamPhoto} alt={en?'Dual-arm robot in the IMCRL lab':'实验室双臂机器人'}/></span>
    </a>
    <AnimatedContent className="team-text" {...reveal}>
     <h2 id="team-name">{en?'About the team':'团队介绍'}</h2>
     <p>{en?'Led by Professor Min Li, our team brings together more than twenty researchers and students working in mechanics, control, sensing and artificial intelligence.':<>实验室由李敏教授领衔，现有师生二十余人，<span>研究覆盖机械、控制、传感与人工智能等领域。</span></>}</p>
     <a className="main-link" href={pageLink('team',en)}>{en?'Meet our team':'了解团队'}</a>
    </AnimatedContent>
   </section>
   <section id="join" aria-labelledby="join-name">
    <div className="join-haze" data-depth="23" aria-hidden="true"/>
    <AnimatedContent className="join-text" {...reveal}>
     <h2 id="join-name">{en?'Join us or collaborate':'欢迎加入或开展合作'}</h2>
     <p>{en?'We welcome students interested in robotics and partners from academia and industry.':<>欢迎有志于智能机器人研究的同学，<span>以及科研与产业合作伙伴联系我们。</span></>}</p>
     <a className="main-link" href={pageLink('contact',en)}>{en?'Contact us':'联系我们'}</a>
    </AnimatedContent>
   </section>
 </div>
}
