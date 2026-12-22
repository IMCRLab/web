import {asset} from './site';
import {useLayoutEffect,useRef} from 'react';
import {gsap} from 'gsap';
import {ScrollTrigger} from 'gsap/ScrollTrigger';
import {Brand,MailIcon,PinIcon,email,pageLink} from './common';
const hust=asset('images/hust-logo.png');

gsap.registerPlugin(ScrollTrigger);

function Appearance({en,id}){
 const label=__LIGHT__?(en?'Switch to dark mode':'切换到深色版'):(en?'Switch to light mode':'切换到浅色版');
 return <a className="appearance" href={pageLink(id,en,__LIGHT__)+location.hash}
   onClick={e=>{e.currentTarget.hash=location.hash}} aria-label={label} title={label}>
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true">
   <circle cx="12" cy="12" r="4.25"/><path d="M12 1.5v3m0 15v3M1.5 12h3m15 0h3M4.6 4.6l2.1 2.1m10.6 10.6 2.1 2.1M4.6 19.4l2.1-2.1M17.3 6.7l2.1-2.1"/>
  </svg>
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" aria-hidden="true">
   <path d="M21 13A9.2 9.2 0 0 1 11 3a9.2 9.2 0 1 0 10 10Z"/>
  </svg>
 </a>
}

// The wide mark is decorative. The linked lab name stays available above it.
function Wordmark(){
 return <svg viewBox="0 0 1240 300" preserveAspectRatio="none" fill="currentColor" aria-hidden="true">
  <path d="M0 5H65V295H0Z M94 295V5H182L260 194L337 5H425V295H362V100L283 295H236L157 100V295Z"/>
  <path d="M741 108H672C664 76 638 56 602 56C547 56 518 96 518 150S548 244 602 244C641 244 665 224 674 188H742C731 258 679 300 602 300C512 300 449 239 449 150S512 0 602 0C677 0 731 43 741 108Z"/>
  <path fillRule="evenodd" d="M765 295V5H906C975 5 1017 40 1017 100C1017 143 996 173 957 187L1030 295H953L888 196H830V295ZM830 60V143H902C934 143 950 128 950 101C950 74 934 60 902 60Z"/>
  <path d="M1043 5H1108V238H1240V295H1043Z"/>
 </svg>
}

export default function Footer({en,id}){
 const footer=useRef(null);
 useLayoutEffect(()=>{
   const root=footer.current,media=gsap.matchMedia();
   media.add('(prefers-reduced-motion: no-preference)',()=>{
     const scroll=gsap.timeline({defaults:{ease:'none'},scrollTrigger:{
       trigger:root,start:'top bottom',end:'bottom bottom',scrub:.38
     }});
     scroll.fromTo(root.querySelector('.footer-sky'),{opacity:.52},{opacity:1,duration:1})
       .fromTo(root.querySelector('.footer-mark'),{yPercent:9,scale:.97},{yPercent:0,scale:1,duration:.72},.28);
   });
   return ()=>media.revert();
 },[]);
 const base=id==='index'?'':pageLink('index',en);
 return <footer ref={footer} role="contentinfo" className={'lab-footer'+(__LIGHT__?' day':'')}>
  <div className="footer-sky" aria-hidden="true"/>
  <div className="footer-glint" aria-hidden="true"/>
  <div className="footer-grid">
   <div className="footer-lab">
    <Brand official en={en} base={base}/>
    <a className="footer-school" href={en?'https://english.hust.edu.cn/':'https://www.hust.edu.cn/'}>
     <img src={hust} alt=""/>{en?'Huazhong University of Science and Technology':'华中科技大学'}
    </a>
   </div>
   <div className="footer-intro">
    <p>{en?<>Intelligent robots and advanced mechatronics, <span>from embodied interaction</span> to dexterous manipulation.</>:<><span>面向智能机器人与先进机电系统，</span><span>从具身交互到灵巧操作。</span></>}</p>
   </div>
   <address className="footer-contact">
    <div><PinIcon/><span>{en?'School of Mechanical Science and Engineering, HUST, Wuhan, China':<><span>华中科技大学</span><span>机械科学与工程学院，</span><span>中国武汉</span></>}</span></div>
    <a href={'mailto:'+email}><MailIcon/>{email}</a>
   </address>
   <div className="footer-links" role="navigation" aria-label={en?'Explore':'浏览'}>
    <a href={base+'#research'}>{en?'Research':'研究'}</a>
    <a href={pageLink('team',en)}>{en?'Team':'团队'}</a>
    <a href={pageLink('news',en)}>{en?'News':'新闻'}</a>
    <a href={pageLink('contact',en)}>{en?'Contact':'联系'}</a>
   </div>
   <div className="footer-mark" aria-hidden="true"><Wordmark/><Wordmark/></div>
  </div>
  <div className="footer-meta">
   <span>© 2026 IMCRL · HUST</span>
   <Appearance en={en} id={id}/>
  </div>
 </footer>
}
