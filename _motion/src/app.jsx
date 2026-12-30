import {asset} from './site';
import Photo from './Photo';
import Footer from "./Footer";
import {useLayoutEffect,useRef,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {gsap} from 'gsap';
import {ScrollTrigger} from 'gsap/ScrollTrigger';
import AnimatedContent from './AnimatedContent';
import {createField} from './field';
const hust=asset('images/hust-logo.png');
const duo=asset('assets/motion/images/duo.png');
const palm=__LIGHT__?asset('assets/motion/images/robot.png'):asset('assets/motion/images/palm.png');
import {Header,pageLink} from './common';
import Research from './Research';
import HomeUpdates from './HomeUpdates';
gsap.registerPlugin(ScrollTrigger);
const reduced=matchMedia('(prefers-reduced-motion: reduce)');

function App(){
  const [en,setEn]=useState(location.search.includes('lang=en')),[still,setStill]=useState(reduced.matches);
  const header=useRef(),stage=useRef(),model=useRef({progress:0,intro:0,still});
  useLayoutEffect(()=>{
    document.documentElement.lang=en?'en':'zh-CN';
    document.title=en?'IMCRL | Intelligent Mechatronics and Control Laboratory':'IMCRL ｜ 智能机电与控制实验室';
    ScrollTrigger.refresh();
  },[en]);
  useLayoutEffect(()=>{
    const state=model.current,el=stage.current,field=createField(el,state);
    const change=()=>setStill(reduced.matches);
    reduced.addEventListener('change',change);
    gsap.ticker.add(field.paint);
    return ()=>{field.dispose();gsap.ticker.remove(field.paint);reduced.removeEventListener('change',change)}
  },[]);
  useLayoutEffect(()=>{
    const state=model.current,el=stage.current;
    const relative=scrollY/(el.parentElement.offsetHeight-el.offsetHeight);
    state.still=still;
    document.documentElement.classList.toggle('still',still);
    if(relative>0 && relative<=1.001)window.scrollTo({top:(el.parentElement.offsetHeight-el.offsetHeight)*(still?Math.round(relative):relative),behavior:'instant'});
    const ctx=gsap.context(()=>{
      const ui=el.querySelector('.hero'),about=el.querySelector('.about');
      const masthead=header.current;
      const setAccess=()=>{
        ui.inert=state.progress>=.174;
        about.inert=state.progress<=.652;
        masthead.toggleAttribute('data-dark',state.progress>.424);
      };
      const duration=10;
      const tl=gsap.timeline({paused:true,onUpdate:setAccess,defaults:{ease:'none'}});
      tl.fromTo(state,{progress:0},{progress:1,duration},0)
      .to('.hero',{yPercent:-21,opacity:0,duration:1.55,ease:'power1.inOut'},.18)
      .to('.next',{y:15,autoAlpha:0,duration:.85},.1)
      .to('.night',{yPercent:-100,duration:2.08,ease:'power2.inOut'},2.69)
      .fromTo('.about > *',{opacity:0,y:34},{opacity:1,y:0,duration:1.55,stagger:.39,ease:'power2.out'},6.53);
      if(!still && scrollY<20 && state.intro<1){
        gsap.fromTo(state,{intro:0},{intro:1,duration:1.26,ease:'power3.out'});
        gsap.from([...masthead.children,el.querySelector('.next')],{y:-13,opacity:0,stagger:.054,duration:.63,ease:'power2.out'});
      }else state.intro=1;
      const trigger={trigger:el.parentNode,start:'top top',end:'bottom bottom'};
      if(still){
        const jump=self=>{tl.progress(self.progress<.5?0:1);setAccess()};
        ScrollTrigger.create({...trigger,onUpdate:jump,onRefresh:jump});
      }else{
        ScrollTrigger.create({...trigger,animation:tl,scrub:.38});
      }
      setAccess();
      ScrollTrigger.refresh();
    },el);
    return ()=>ctx.revert();
  },[still]);
  const next=()=>window.scrollTo({top:stage.current.parentElement.offsetHeight-stage.current.offsetHeight,behavior:still?'instant':'smooth'});
  return <main id="start">
    <Header official headerRef={header} en={en} setEn={setEn}/>
    <section className="story"><div className="stage" ref={stage}>
      <div className="night" aria-hidden="true"/>
      <div className="art" aria-hidden="true">
        <Photo priority className="plate human" src={duo} alt=""/><Photo priority className="source" src={palm} hidden alt=""/>
        <canvas className="plate machine"/><canvas className="plate palm"/>
        <canvas className="cloud"/><canvas className="wires"/>
      </div>
      <div className="hero">
        <AnimatedContent key={en} className="headline" trigger="mount" distance={still?0:30} initialOpacity={still?1:0} duration={still?0:.8} stagger={still?0:.085} blur={still?0:4}>
          <h1>{en?<>Mechatronics<br/>and control</>:<>智能机电<br/>与控制实验室</>}</h1>
          <p>{en?'We build intelligent robots and advanced mechatronic systems that perceive, understand, and act — from emotionally expressive humanoids to dexterous hands and wearable exoskeletons.':<>从富有情感的仿人机器人，<wbr/>到灵巧手与可穿戴外骨骼，<span>我们研究能够感知、理解与行动的<wbr/>智能机器人与先进机电系统。</span></>}</p>
          <div className="actions">
            <a href="#research">{en?'Explore research':'了解研究'}</a>
            <a href={pageLink('contact',en)}>{en?'Join us':'加入我们'}</a>
          </div>
        </AnimatedContent>
      </div>
      <article className="about">
        <h2>{en?<>Robots that<span>work with people</span></>:<>让机器人<span>更懂人、更好地协作</span></>}</h2>
        <p>{en?'The Intelligent Mechatronics and Control Research Laboratory (IMCRL) is part of the Advanced Electronic Manufacturing Center in the School of Mechanical Science and Engineering at Huazhong University of Science and Technology. Led by Professor Min Li, the laboratory currently has more than twenty faculty members and students.':<><span>智能机电与控制实验室（IMCRL）</span><span>隶属于华中科技大学</span><span>机械科学与工程学院</span><span>先进电子制造研究中心，</span><span>由李敏教授领衔，</span><span>现有师生二十余人。</span></>}</p>
        <p>{en?'We address the needs of intelligent robots and advanced mechatronic systems through research on embodied human–robot interaction, dexterous manipulation, intelligent electromagnetic sensing, magnetic tactile perception, and wearable exoskeletons, with the goal of advancing both scientific innovation and industrial application.':<>实验室面向<span>智能机器人</span>与<span>先进机电系统</span>的发展需求，围绕<span>具身智能人机交互、</span><span>灵巧操作、</span><span>智能电磁感知、</span><span>磁触觉</span>和<span>可穿戴外骨骼</span>等方向开展前沿研究，致力于推动<span>智能机电技术</span>的<span>创新发展与产业应用。</span></>}</p>
      </article>
      <button className="next" onClick={next} title={en?'About the lab':'走进实验室'}>
        <img src={hust} alt=""/>
        <span>{en?<>Huazhong University of Science and Technology<br/>School of Mechanical Science and Engineering</>:<>华中科技大学<br/>机械科学与工程学院</>}</span>
      </button>
    </div></section>
    <Research en={en} still={still}/>
    <HomeUpdates en={en} still={still}/>
    <Footer en={en} id="index"/>
  </main>
}
createRoot(document.getElementById('root')).render(<App/>);
