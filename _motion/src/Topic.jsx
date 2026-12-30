import Photo from './Photo';
import {useLayoutEffect,useState} from 'react';
import {directions,pageLink} from './common';
import Banner from './Banner';
const {id,media,copy}=window.labPage;
export const titles={
 interaction:['具身智能人机交互','Embodied Human–Robot Interaction'],
 manipulation:['灵巧操作','Dexterous\nManipulation'],
 electromagnetics:['智能电磁感知\n与磁触觉','Sensing and\nMagnetic Touch'],
 others:['可穿戴\n外骨骼','Wearable\nExoskeletons']
};
const details={
 manipulation:{
  cta:['了解 DexViTac','Explore DexViTac'],target:'work',
  tabs:[['灵巧操作系统','Hardware'],['DexViTac','DexViTac']],
  headings:[['多指协同与精细抓取','Multi-finger grasping'],['DexViTac','DexViTac']],
  gallery:[['manipulation-robot.jpg','双臂操作平台','Bimanual manipulation platform'],['manipulation-platform.jpg','桌面双臂实验系统','Desktop dual-arm experimental system']],
  single:['2026-09-25-dexvitac-system.png','从人类示范到机器人操作的采集与重定向流程','Human demonstrations and robotic retargeting']
 },
 electromagnetics:{
  cta:['查看实验平台','Explore the platform'],target:'system',
  tabs:[['磁触觉感知','Magnetic touch'],['电磁检测','Inspection']],
  headings:[['阵列化多维\n磁触觉感知','Arrayed magnetic\ntactile sensing'],['检测系统与焊缝实验','Weld inspection']],
  gallery:[['electromagnetics-ndt.jpg','电磁检测系统','Electromagnetic inspection system'],['electromagnetics-weld.jpg','焊缝电磁检测','Weld inspection']],
  single:['electromagnetics.jpg','电磁与磁触觉实验平台','Magnetic tactile sensing platform']
 },
 others:{
  cta:['查看穿戴样机','Explore prototypes'],target:'system',
  tabs:[['穿戴样机','Prototypes'],['人体实验','Human trials']],
  headings:[['坐立辅助与助行','Standing and walking assistance'],['个性化助力','Personalized assistance']],
  gallery:[['others-device.jpg','髋关节个性化助行外骨骼','Personalized hip-assistance exoskeleton'],['others-gait.jpg','跑台人体实验','Treadmill experiment']],
  single:['others.jpg','下肢外骨骼样机、生物力学仿真与人体实验','Prototypes, biomechanics simulation and human trials']
 }
};
const anchors=['overview','system','work'];
export default function Topic({l,en,base,open}){
 const topic=details[id],i=directions.findIndex(d=>d[0]===id),next=directions[(i+1)%4][0];
 const [active,setActive]=useState(0);
 useLayoutEffect(()=>{
   function update(){
     let n=0;
     anchors.forEach((name,j)=>{if(document.getElementById(name).getBoundingClientRect().top<=innerHeight*.36)n=j});
     setActive(n);
   }
   update();window.addEventListener('scroll',update,{passive:true});window.addEventListener('resize',update);
   return ()=>{window.removeEventListener('scroll',update);window.removeEventListener('resize',update)};
 },[]);
 const [intro,body]=copy[l],paras=body.split(/\n\n/);
 const labels=[[ '研究概览','Overview'],...topic.tabs];
 function fig([file,zh,english]){
   const src=media[file],heading=en?english:zh;
   return <figure key={file}><button className="enlarge" aria-label={(en?'Enlarge ':'放大查看')+heading} onClick={()=>open({src,heading})}><Photo dimensions keepRatio={file===topic.single[0]} sizes="(max-width:800px) 92vw, 60vw" src={src} alt={heading}/></button><figcaption>{heading}</figcaption></figure>
 }
 const gallery=<div className="pair">{topic.gallery.map(fig)}</div>;
 const title=n=><div><small>0{n+1}　 /　{id==='manipulation'&&n===1?(en?'Multimodal data collection':'多模态数据采集'):topic.tabs[n][l]}</small><h2>{topic.headings[n][l]}</h2></div>;
 const magnet=id==='electromagnetics';
 return <>
  <Banner className={'mast '+id}>
   <div className="instrument"><div className="ring"/><Photo priority sizes="(max-width:800px) 85vw, 55vw" src={media[id+'-cover.png']} alt=""/></div>
   <div className="lead">
    <div className="crumb"><a href={base+'#research'}>{en?'Research':'研究'}</a>　 /　{directions[i][1+l]}</div>
    <h1>{titles[id][l].split('\n').map(line=><span key={line}>{line}</span>)}</h1><p>{intro}</p>
    <a className="watch" href={'#'+topic.target}>{topic.cta[l]}</a>
   </div>
  </Banner>
  <div className="rail" role="navigation" aria-label={en?'On this page':'本页导航'}>
    {anchors.map((name,n)=><a key={name} href={'#'+name} aria-current={active===n?'location':undefined}>{labels[n][l]}</a>)}
    <a href={base+'#research'}>{en?'All research':'返回全部研究'}</a>
  </div>
  <div className="article topics">
   <section id="system">
    {magnet?<div className="side">{fig(topic.single)}<div>{title(0)}<p>{paras[0]}</p><details><summary>{en?'Curved surfaces and calibration':'曲面感知与标定'}</summary><p>{paras[1]}</p></details></div></div>:<>
    <div className="topic-head">{title(0)}<p>{paras[0]}</p></div>{gallery}</>}
   </section>
   <section id="work">
    <div className="topic-head">{title(1)}<p>{magnet?(en?'The team studies electromagnetic responses in metal components to assess weld penetration and width and reconstruct defects from eddy-current measurements.':'面向金属构件检测，团队研究如何从电磁信号评估电阻焊的熔深与熔宽，并通过涡流检测重构缺陷的物理场。'):paras[1]}</p></div>
    {magnet?gallery:fig(topic.single)}
    {id==='manipulation'&&<a className="textlink" href={pageLink('dexvitac',en)}>{en?'Read about the IROS 2026 paper':'查看 IROS 2026 论文介绍'}</a>}
   </section>
   <a className={'next-study more to-'+next} href={pageLink(next,en)}>
    <div><small>{en?'Next research area':'下一个研究方向'}</small><h2>{titles[next][l].split('\n').map((part,k)=><span key={k}>{k&&en?' ':''}{part}</span>)}</h2></div>
    {/* A right-offset lazy image needs a width before it intersects the viewport. */}
    <Photo dimensions keepRatio sizes={next==='interaction'?'(max-width:800px) 90vw, 54vw':'(max-width:800px) 75vw, 48vw'}
      alt="" src={media[next==='interaction'?next:next+'-cover.png']}/>
    {next==='interaction'&&<span className="shoulder-fade" aria-hidden="true"/>}
   </a>
  </div>
 </>
}
