import {asset} from './site';
import Photo from './Photo';
import Footer from "./Footer";
import {useLayoutEffect,useState,useRef} from 'react';
import {createRoot} from 'react-dom/client';
import {gsap} from 'gsap';
import {ScrollTrigger} from 'gsap/ScrollTrigger';
import {Header,pageLink,studies} from './common';
import Expression from './Expression';
const portrait=__LIGHT__?asset('assets/motion/images/portrait-light.png'):asset('assets/motion/images/hero.png');
const hand=__LIGHT__?asset('images/research/manipulation-cover.png'):asset('assets/motion/images/manipulation-hand-wide.png');
const follow=asset('images/research/interaction-follow.mp4');
const lips=asset('images/research/interaction-lips.mp4');
const followStill=asset('assets/motion/images/follow.jpg');
const lipsStill=asset('assets/motion/images/lips.jpg');
gsap.registerPlugin(ScrollTrigger);
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const sections=['overview','emo','videos'];

function Film({src,poster,title}){
  const film=useRef();
  const [started,start]=useState(false);
  return <figure>
    <div className="frame">
      <video playsInline preload="none" ref={film} controls={started} src={src} poster={poster} aria-label={title}
        onPlay={e=>{start(true);for(const v of document.querySelectorAll('video'))if(v!==e.target)v.pause()}}/>
      {!started&&<button aria-label={title} onClick={()=>{start(true);film.current.play().catch(()=>film.current.focus())}}><Play/></button>}
    </div>
    <figcaption>{title}</figcaption>
  </figure>
}
function Play(){return <svg width="18" height="18" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M5 2L18 10L5 18Z"/></svg>}

function Page(){
  const [en,setEn]=useState(location.search.includes('lang=en'));
  const [still,setStill]=useState(reduced.matches),[active,setActive]=useState('overview');
  const header=useRef(),page=useRef();
  const base=pageLink('index',en);
  useLayoutEffect(()=>{
    document.documentElement.lang=en?'en':'zh-CN';
    document.title=(en?studies[0][2]:studies[0][1])+' | IMCRL';
    ScrollTrigger.refresh();
  },[en]);
  useLayoutEffect(()=>{
    const change=()=>setStill(reduced.matches);
    const highlight=()=>setActive(sections.filter(id=>document.getElementById(id).getBoundingClientRect().top<=innerHeight*.36).pop()||'overview');
    const observer=new ResizeObserver(()=>page.current.style.setProperty('--bar',header.current.offsetHeight+'px'));
    observer.observe(header.current);
    window.addEventListener('scroll',highlight,{passive:true});
    reduced.addEventListener('change',change);
    highlight();
    return ()=>{observer.disconnect();window.removeEventListener('scroll',highlight);reduced.removeEventListener('change',change)};
  },[]);
  useLayoutEffect(()=>{
    document.documentElement.classList.toggle('still',still);
    if(still)return;
    const cover=page.current.querySelector('.cover');
    const light=cover.querySelector('#hair-light');
    // Keep the entire halo on the silhouette. The cursor moves its broad key light.
    const aim=(x,y)=>gsap.to(light,{attr:{cx:x,cy:y},duration:.84,ease:'power3.out',overwrite:true});
    const follow=e=>{
      if(e.pointerType==='touch')return;
      const r=cover.getBoundingClientRect();
      aim(735+735*(e.clientX-r.left)/r.width,40+530*(e.clientY-r.top)/r.height);
    };
    const reset=()=>aim(954,170);
    cover.addEventListener('pointermove',follow);
    cover.addEventListener('pointerleave',reset);
    const ctx=gsap.context(()=>{
      gsap.from('.intro > *',{opacity:0,y:24,duration:.85,ease:'power3.out',stagger:.1});
      gsap.from('.portrait',{opacity:0,duration:1.05,ease:'power2.out'});
      gsap.to('.portrait',{yPercent:6,ease:'none',scrollTrigger:{trigger:'.cover',start:'top top',end:'bottom top',scrub:.5}});
      for(const row of document.querySelectorAll('.reveal')){
        // The page transition only fades the hand, leaving its scale to CSS.
        const nextTopic=row.classList.contains('next-study');
        gsap.from(row.children,{opacity:0,...(nextTopic?{}:{y:24}),stagger:.1,duration:.86,ease:'power3.out',
          scrollTrigger:{trigger:row,start:'top 94%',once:true}});
      }
    },page.current);
    return ()=>{
      cover.removeEventListener('pointermove',follow);
      cover.removeEventListener('pointerleave',reset);
      gsap.killTweensOf(light);ctx.revert();
      light.setAttribute('cx','954');light.setAttribute('cy','170');
    };
  },[still]);
  return <main className="detail" id="overview" ref={page}>
    <Header active="research" official headerRef={header} base={base} en={en} setEn={setEn}/>
    <div className="cover">
      <div className="portrait">
        <Photo priority src={portrait} alt={en?'Biomimetic robot illustration':'仿生机器人概念图'}/>
        <svg className="aura" viewBox="0 0 1672 941" aria-hidden="true">
          <defs>
            <radialGradient id="hair-light" gradientUnits="userSpaceOnUse" cx="954" cy="170" r="655">
              <stop stopColor="#92c6ff"/>
              <stop offset=".48" stopColor="#609ef5" stopOpacity=".76"/>
              <stop offset="1" stopColor="#335ab7" stopOpacity=".12"/>
            </radialGradient>
            <linearGradient id="fade-ends" x1="0" x2="0" y1="0" y2="1">
              <stop offset=".48" stopColor="white"/>
              <stop offset="1" stopColor="white" stopOpacity="0"/>
            </linearGradient>
            <path id="hairline" d="M845 690 Q748 467 877 222 C921 114 1010 63 1115 78 C1295 89 1393 304 1382 496 Q1381 605 1333 700"/>
            <filter id="diffusion" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="51"/></filter>
            <filter id="edge-soft" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="13"/></filter>
            <mask id="hair-mask" maskUnits="userSpaceOnUse" x="540" y="-80" width="1132" height="900">
              <g fill="none" stroke="url(#fade-ends)">
                <use href="#hairline" strokeWidth="112" opacity=".39" filter="url(#diffusion)"/>
                <use href="#hairline" strokeWidth="30" opacity=".45" filter="url(#edge-soft)"/>
              </g>
              <path fill="black" filter="url(#edge-soft)" d="M990 335 Q1200 318 1349 345 Q1373 516 1280 717 L980 688Z"/>
            </mask>
          </defs>
          <rect x="540" width="1132" height="810" fill="url(#hair-light)" mask="url(#hair-mask)"/>
        </svg>
      </div>
      <div className="intro">
        <div className="crumb"><a href={base+'#research'}>{en?'Research':'研究'}</a>　 /　{en?'Interaction':'交互'}</div>
        <h1>{en?<>Embodied<br/>Human–Robot<br/>Interaction</>:<>具身智能<br/>人机交互</>}</h1>
        <p>{en?studies[0][5]:<>构建覆盖感知、认知、生成与执行的一体化交互框架，<br/>实现自然、富有情感的人机交流。</>}</p>
        <a className="watch" href="#videos"><Play/>{en?'Watch demos':'观看实验演示'}</a>
      </div>
    </div>
    <div className="rail" role="navigation" aria-label={en?'On this page':'本页导航'}>
      {sections.map((s,i)=><a key={s} href={'#'+s} aria-current={active===s?'location':undefined}>{[en?'Overview':'研究概览','EmoManifold',en?'Demos':'实验演示'][i]}</a>)}
      <a aria-label={en?'All research':'返回全部研究'} href={base+'#research'}>{en?'All research':'返回全部研究'}</a>
    </div>
    <div className="article">
      <Expression en={en} still={still}/>
      <section id="videos" className="experiments">
        <div className="dual reveal">
          <div><small>{en?'02　 /　Experiments':'02　 /　实验演示'}</small><h2>{en?'Expressions and lip motion':'仿生头部的表情与口型'}</h2></div>
          <p>{en?'Our fifth-generation biomimetic humanoid head combines rich sensing with high-fidelity affective expression. It has been deployed on platforms such as the Jingchu robot.':'团队自主研发了第五代高仿生人形机器人智慧头部，具备丰富的感知能力和高保真情感表达能力，并已成功应用于荆楚机器人等平台。'}</p>
        </div>
        <div className="films reveal">
          <Film src={follow} poster={followStill} title={en?'Expression following on the biomimetic head':'仿生头部的表情跟随'}/>
          <Film src={lips} poster={lipsStill} title={en?'Speech-driven lip motion':'语音驱动的口型'}/>
        </div>
      </section>
      <a href={pageLink('manipulation',en)} className="next-study reveal">
        <div><small>{en?'Next research area':'下一个研究方向'}</small><h2>{en?'Dexterous Manipulation':'灵巧操作'}</h2></div>
        <Photo dimensions keepRatio sizes="(max-width:760px) 65vw, 42vw" src={hand} alt=""/>
      </a>
    </div>
    <Footer en={en} id="interaction"/>
  </main>
}
createRoot(document.getElementById('root')).render(<Page/>);
