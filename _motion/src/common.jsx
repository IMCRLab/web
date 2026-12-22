import {asset,pageLink} from './site';
import {useLayoutEffect,useState,useRef} from 'react';
const face=asset('assets/motion/images/face.png');
const robot=asset('assets/motion/images/robot.png');
const sensor=asset('assets/motion/images/sensor.png');

const home="https://imcrl.com/";
export {pageLink};
const studies=[
  [face,'具身智能人机交互','Embodied Human–Robot Interaction','interaction','构建覆盖感知、认知、生成与执行的一体化交互框架，实现自然、富有情感的人机交流。','An integrated perception–cognition–generation–execution framework for natural, affective human–robot communication.'],
  [robot,'灵巧操作','Dexterous Manipulation','manipulation','推进灵巧手、多模态感知与力触融合模型，服务精细抓取与富接触作业。','Dexterous hands, multimodal sensing, and visuo-tactile models for fine grasping and contact-rich tasks.'],
  [sensor,'智能电磁感知与磁触觉','Sensing and Magnetic Touch','electromagnetics','面向检测、传感与阵列化多维力感知。','Electromagnetic inspection and arrayed magnetic tactile sensing for contact force and industrial measurement.']
];
function Arrow({down=false}){
  return <svg className="arrow" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.55" aria-hidden="true"><path d={down?'M12 2v19m-7-7 7 7 7-7':'M5 19 19 5M5 5h14v14'}/></svg>
}
function Brand({official,en,base=''}){
  return <a className="brand" href={base+'#start'} aria-label="IMCRL"><svg viewBox="90 290 550 480" fill="currentColor" aria-hidden="true">
  <path d="M102 463 L185 312 L205 312 L288 463 L266 463 L195 334 L124 463 Z"/>
  <path d="M442 463 L525 312 L545 312 L628 463 L606 463 L535 334 L464 463 Z"/>
  <rect x="175" y="512" width="40" height="40"/><rect x="520" y="512" width="40" height="40"/>
  <path d="M207 676 Q367 758 528 676 L528 700 Q367 796 207 700 Z"/>
  </svg>{official?<span className="title-text"><span className="title">IMCRL</span><span className="subtitle">{en?'Intelligent Mechatronics & Control Lab':'智能机电与控制实验室'}</span></span>:'IMCRL'}</a>
}
export const directions=[
  ['interaction','交互','Interaction'],
  ['manipulation','操作','Manipulation'],
  ['electromagnetics','电磁','Electromagnetics'],
  ['others','其他','Others']
];
function ResearchMenu({en,base,active}){
  const [shown,show]=useState(false);
  const group=useRef(null),trigger=useRef(null);
  useLayoutEffect(()=>{
    if(!shown)return;
    const dismiss=()=>show(false);
    const outside=e=>{if(!group.current.contains(e.target))dismiss()};
    const escape=e=>{
      if(e.key==='Escape'){
        e.stopPropagation();
        if(group.current.contains(document.activeElement))trigger.current.focus();
        dismiss();
      }
    };
    document.addEventListener('keydown',escape);
    document.addEventListener('pointerdown',outside);
    window.addEventListener('scroll',dismiss);
    window.addEventListener('resize',dismiss);
    return ()=>{
      document.removeEventListener('keydown',escape);
      document.removeEventListener('pointerdown',outside);
      window.removeEventListener('scroll',dismiss);
      window.removeEventListener('resize',dismiss);
    };
  },[shown]);
  const mobile=()=>matchMedia('(max-width:960px), (hover:none)').matches;
  const choose=e=>{
    if(mobile()&&!shown){e.preventDefault();e.stopPropagation();show(true)}
    else show(false);
  };
  return <div ref={group} className="research-menu"
    onPointerEnter={e=>{if(e.pointerType==='mouse'&&!mobile())show(true)}}
    onPointerLeave={e=>{if(e.pointerType==='mouse'&&!mobile()&&!group.current.matches(':has(:focus-visible)'))show(false)}}
    onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget))show(false)}}>
    <a ref={trigger} aria-current={active==='research'?'page':undefined} href={base+'#research'} aria-expanded={shown} aria-controls="directions"
       onClick={choose} onFocus={e=>{if(e.currentTarget.matches(':focus-visible')&&!mobile())show(true)}}
       onKeyDown={e=>{
         if(e.key==='ArrowDown'||e.key===' '){e.preventDefault();show(true);
           requestAnimationFrame(()=>group.current?.querySelector('#directions a')?.focus())}
       }}>{en?'Research':'研究'}</a>
    <div id="directions" hidden={!shown} onClick={()=>show(false)}>
      {directions.map(([id,zh,label])=><a href={pageLink(id,en)} key={id}>{en?label:zh}</a>)}
    </div>
  </div>
}
const navLinks=[
  ['team','团队','团队介绍','Team','About the team'],
  ['news','新闻','新闻与动态','News','News and updates'],
  ['contact','联系','邮箱与地址','Contact','Email and address']
];
function Header({en,setEn,official=false,headerRef,base='',active}){
  // Fragment targets only exist after React mounts the page.
  useLayoutEffect(()=>{
    const target=document.getElementById(location.hash.slice(1));
    if(!target||scrollY>0)return;
    const frame=requestAnimationFrame(()=>target.scrollIntoView({behavior:'instant'}));
    return ()=>cancelAnimationFrame(frame);
  },[]);
  useLayoutEffect(()=>{
    const bar=headerRef?.current;
    if(!bar)return;
    let last=Math.max(0,scrollY);
    const onScroll=()=>{
      // Ignore touch bounce and small reversals at the end of a scroll.
      const y=Math.max(0,Math.min(scrollY,document.documentElement.scrollHeight-innerHeight));
      if(y<=12 || y<=last-5)bar.removeAttribute('data-away');
      else if(y>32 && y>=last+10)bar.setAttribute('data-away','');
      else if(y>12)return;
      last=y;
    };
    const reveal=()=>bar.removeAttribute('data-away');
    window.addEventListener('scroll',onScroll,{passive:true});
    bar.addEventListener('focusin',reveal);
    return ()=>{
      window.removeEventListener('scroll',onScroll);
      bar.removeEventListener('focusin',reveal);
    };
  },[headerRef]);

  const [hint,setHint]=useState(null);
  useLayoutEffect(()=>{
    if(!hint)return;
    const dismiss=()=>setHint(null);
    const key=e=>{if(e.key==='Escape')dismiss()};
    document.addEventListener('keydown',key);
    window.addEventListener('scroll',dismiss,{passive:true});
    return ()=>{
      document.removeEventListener('keydown',key);
      window.removeEventListener('scroll',dismiss);
    };
  },[hint]);
  const [open,menu]=useState(false);
  const close=()=>menu(false);
  useLayoutEffect(()=>{
    const key=e=>{if(e.key==='Escape'){close();document.querySelector('.hamburger').focus()}};
    if(open){window.addEventListener('keydown',key);window.addEventListener('scroll',close)}
    return ()=>{window.removeEventListener('keydown',key);window.removeEventListener('scroll',close)};
  },[open]);
  const toggle=<button className="hamburger" aria-controls="links" aria-expanded={open} aria-label={en?'Menu':'菜单'} onClick={()=>menu(!open)}><span/><span/></button>;
  const zh=<button aria-pressed={!en} onClick={()=>setEn(false)}>中</button>;
  return <header ref={headerRef} className={(official?'official ':'')+(open?'open':'')}>
    <Brand base={base} official={official} en={en}/>
    {official&&toggle}
    <nav id="links" onClick={close}>
      {official?<ResearchMenu active={active} base={base} key={String(open)} en={en}/>:<a href="#research">{en?'Research':'研究方向'}</a>}
      {navLinks.map(([id,zh,description,label,english])=>{
        const text=en?label:official?zh:description;
        const tip=en?english:description;
        const hide=()=>setHint(current=>current===id?null:current);
        return <a key={id} href={pageLink(id,en)} aria-current={active===id?'page':undefined}
          aria-label={text} aria-describedby={official?'hint-'+id:undefined}
          onPointerEnter={e=>{if(e.pointerType==='mouse')setHint(id)}} onPointerLeave={hide}
          onFocus={e=>{if(e.currentTarget.matches(':focus-visible'))setHint(id)}} onBlur={hide}>
          {text}
          {official&&<span className="nav-hint" id={'hint-'+id} role="tooltip" hidden={hint!==id}>{tip}</span>}
        </a>
      })}
    </nav>
    <div className="lang" role="group" aria-label="Language">
      {!official&&zh}
      <button aria-pressed={en} onClick={()=>setEn(true)}>EN</button>
      {official&&zh}
    </div>
    {!official&&toggle}
  </header>
}
export {Header,Brand,Arrow,home,studies};

const email='min.li@hust.edu.cn';

function MailIcon(){
 return <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M.8 6.1A3 3 0 0 1 3.8 3.5H20.2a3 3 0 0 1 3 2.6l-9.83 7.23a2.35 2.35 0 0 1-2.74 0ZM.8 8l8.95 6.6a3.8 3.8 0 0 0 4.5 0L23.2 8v9.5a3 3 0 0 1-3 3H3.8a3 3 0 0 1-3-3Z"/></svg>
}
function PinIcon(){return <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path fillRule="evenodd" d="M12 .5a9.1 9.1 0 0 0-9.1 9.1c0 3.75 5.19 10.1 8.29 13.56a1.08 1.08 0 0 0 1.62 0c3.1-3.46 8.29-9.81 8.29-13.56A9.1 9.1 0 0 0 12 .5Zm0 5.87a3.2 3.2 0 1 0 0 6.4 3.2 3.2 0 0 0 0-6.4Z"/></svg>}
export {MailIcon,PinIcon,email};
