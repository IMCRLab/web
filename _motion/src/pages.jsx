import Photo from './Photo';
import Footer from "./Footer";
import {useState,useLayoutEffect,useRef} from 'react';
import {createRoot} from 'react-dom/client';
import {Header,MailIcon,PinIcon,email,directions,pageLink} from './common';
import Banner from './Banner';
import Topic,{titles} from './Topic';
import {News,Story} from './News';
const {id,media,members,posts}=window.labPage;
const section=titles[id]?'research':posts?'news':id;
const roles={phd:['博士生','PhD student'],master:['硕士生','Master’s student'],undergrad:['本科生','Undergraduate'],postdoc:['博士后','Postdoc']};
const center=['先进电子制造研究中心','Advanced Electronic Manufacturing Center'];
const room=['先进制造大楼东楼 C508','C508, East Wing, Advanced Manufacturing Building'];
function Professor({en,l}){
 const biography=window.labPage.biography[l];
 return <section className="prof">
  <div className="picture"><Photo priority src={media['li-min-portrait.png']} alt={en?'Min Li':'李敏'}/></div>
  <div className="person-copy">
   <div className="person-title"><h2>{en?'Min Li':'李敏'}</h2><span>{en?'李敏':'Min Li'}</span></div>
   <div className="position">{en?'Principal Investigator, IMCRL':'智能机电与控制实验室负责人'}</div>
   {biography.map((paragraph,i)=><p key={i}>{en?paragraph:paragraph.split(/([0-9]{4}年(?:[0-9]+月)?|助理教授、副教授。|华中卓越学者（特聘岗）。)/).map((part,k)=>k%2?<span key={k}>{part}</span>:part)}</p>)}
   <div className="person-contact">
    <a href={'mailto:'+email}><MailIcon/>{email}</a>
    <div><PinIcon/>{room[l]}</div>
   </div>
   <a className="textlink" href="https://mse.hust.edu.cn/info/1142/14315.htm">{en?'Faculty profile':'学院教师主页'}</a>
  </div>
 </section>
}

function Team({en,l,open}){
 const [group,change]=useState('');
 const label=d=>d[en?2:1];
 const groups=directions.filter(d=>!group||group===d[0]).map(direction=>({
  direction,people:members.filter(m=>m.group===direction[0])
 }));
 return <>
  <Banner className="short team-heading"><div className="lead"><h1>{en?'About the team':'团队介绍'}</h1></div></Banner>
  <Professor en={en} l={l}/>
  <div className="filterbar team-filter">
    {[['','全部成员','All members'],...directions].map(d=><button type="button" key={d[0]} aria-pressed={group===d[0]} onClick={()=>change(d[0])}>{label(d)}</button>)}
  </div>
  <div className="member-groups">
   {groups.map(({direction:d,people})=>
    <section key={d[0]} style={{'--people':people.length}} aria-labelledby={'group-'+d[0]}>
     <h2 id={'group-'+d[0]}>{label(d)}</h2>
     <div className="members">{people.map(m=>
      <button key={m.photo} aria-haspopup="dialog" onClick={()=>open({heading:m.name[l],src:media[m.photo],bio:m.bio[l],email:m.email,papers:m.papers,subtitle:roles[m.role][l]+'　/　'+label(d)})}>
       <Photo alt="" src={media[m.photo]}/><b>{m.name[l]}</b><small>{roles[m.role][l]}</small>
      </button>)}</div>
    </section>)}
  </div>
 </>
}
function Contact({en,l}){
 const lines=[
  ['所在单位','Institution','华中科技大学','Huazhong University of Science and Technology','机械科学与工程学院','School of Mechanical Science and Engineering'],
  ['研究中心','Research center',...center,'智能机电与控制实验室','Intelligent Mechatronics and Control Laboratory'],
 ];
 return <>
  <Banner className="contact-banner"><div className="lead"><h1>{en?'Contact us':'联系我们'}</h1>
   <p>{en?'For research collaboration and student inquiries, please contact Professor Min Li.':'科研合作与招生咨询，请联系李敏教授。'}</p>
   <a className="textlink mail" href={'mailto:'+email}>{email}</a>
  </div></Banner>
  <div className="address">{lines.map(line=><div key={line[0]}><small>{line[l]}</small><h3>{line[2+l]}</h3><p>{line[4+l]}</p></div>)}</div>
 </>
}
function Preview({item,en,dismiss}){
 const ref=useRef();
 const closeButton=<button className="dialog-close" aria-label={en?'Close':'关闭'} autoFocus onClick={dismiss}>
      <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"><path d="M5 5l14 14M19 5 5 19"/></svg>
    </button>;
 useLayoutEffect(()=>{const dialog=ref.current;dialog.showModal();return ()=>dialog.close()},[]);
 return <dialog className={item.bio?'profile':'zoom'} ref={ref} aria-label={item.heading} onCancel={dismiss} onClick={e=>{if(e.target===ref.current)dismiss()}}>
   {item.bio?<div className="profile-content">
    {closeButton}
    <div className="member-top">
      <Photo priority alt="" src={item.src}/>
      <div><h2>{item.heading}</h2><small>{item.subtitle}</small>
       <div className="member-mail">{item.email?<a href={'mailto:'+item.email} title={item.email}><MailIcon/>Email</a>:<span><MailIcon/>Email</span>}</div>
      </div>
    </div>
    <p>{item.bio}</p>
    <section className="member-papers"><h3>{en?'Publications':'论文'}</h3>
      {item.papers.map(paper=><a key={paper.url} href={paper.url}>{paper.title}</a>)}
    </section>
   </div>:<div>
    {closeButton}
    <div className="view-image"><img alt={item.heading} src={item.src}/></div>
    <p>{item.heading}</p>
   </div>}
 </dialog>
}
function Page(){
 const [en,setEn]=useState(new URLSearchParams(location.search).get('lang')==='en');
 const [item,open]=useState(null);
 const header=useRef(),page=useRef(),l=Number(en),base=pageLink('index',en);
 const label=titles[id]||posts?.find(p=>p.slug===id)?.title||{team:['团队介绍','About the team'],contact:['联系我们','Contact'],news:['新闻动态','News']}[id];
 useLayoutEffect(()=>{
   document.documentElement.lang=en?'en':'zh-CN';
   document.title=label[l].replaceAll('\n',' ')+' | IMCRL';
   const resize=new ResizeObserver(()=>page.current.style.setProperty('--bar',header.current.offsetHeight+'px'));
   resize.observe(header.current);
   return ()=>resize.disconnect();
 },[en]);
 const props={en,l,open,base};
 return <main className={'detail inner'+(__LIGHT__?' paper':'')} id="overview" ref={page}>
   <Header official active={section} headerRef={header} base={base} en={en} setEn={setEn}/>
   {section==='research'?<Topic {...props}/>:id==='news'?<News {...props}/>:section==='news'?<Story {...props}/>:id==='team'?<Team {...props}/>:<Contact {...props}/>}
   <Footer en={en} id={id}/>
   {item&&<Preview item={item} en={en} dismiss={()=>open(null)}/>}
 </main>
}
createRoot(document.getElementById('root')).render(<Page/>);
