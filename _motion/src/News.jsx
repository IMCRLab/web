import Photo from './Photo';
import {useState,useLayoutEffect,useRef} from 'react';
import {pageLink} from './common';
import Banner from './Banner';
const {id,posts,media}=window.labPage;
const tags=[['全部动态','All news'],['论文发表','Publications'],['实验室动态','Lab news']];
const normalize=s=>s.normalize('NFKC').toLowerCase().replace(/[*#·—–:：|｜]/g,' ');
function Cover({post}){
 return <div className={'news-image '+post.slug}><Photo dimensions keepRatio={id==='dexvitac'} sizes={id==="news"?"(max-width:760px) 90vw, 36vw":"90vw"} src={media[post.cover]} alt={post.slug==='lab-introduction'?'IMCRL':''}/></div>;
}
function Metadata({post,l}){
 return <small><time dateTime={post.date}>{post.date.replaceAll('-','.')}</time>　 /　{tags[post.slug==='dexvitac'?1:2][l]}</small>
}
const searchState=()=>new URLSearchParams(location.hash.slice(1));
function listHash(input,filter){
 const params=new URLSearchParams();
 if(input.trim())params.set('q',input);
 if(filter)params.set('type',filter);
 return params.size?'#'+params:'';
}
export function News({en,l}){
 const [query,search]=useState(()=>searchState().get('q')||'');
 const [filter,select]=useState(()=>[1,2].includes(+searchState().get('type'))?+searchState().get('type'):0);
 const input=useRef();
 const hash=listHash(query,filter);
 useLayoutEffect(()=>{history.replaceState(null,'',location.href.split('#')[0]+hash)},[hash]);
 const words=normalize(query.trim()).split(/\s+/);
 const matches=posts.filter((p,i)=>{
   const haystack=normalize([...p.title,...p.summary,...p.text.flat(),...tags[i+1],p.date,p.date.replaceAll('-','.')].join(' '));
   return (!filter||i+1===filter)&&words.every(w=>haystack.includes(w));
 });
 function reset(){search('');select(0);input.current.focus()}
 return <>
  <Banner className="short"><div className="lead">
   <h1>{en?'News':'新闻动态'}</h1><p>{en?'Research publications and updates from IMCRL.':'实验室新闻、报告与动态。'}</p>
  </div></Banner>
  <div className="filterbar">
   {tags.map((tag,i)=><button key={i} aria-pressed={i===filter} onClick={()=>select(i)}>{tag[l]}</button>)}
   <div role="search" className="searchbox">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><circle cx="10.5" cy="10.5" r="7"/><path d="m16 16 5 5"/></svg>
    <input type="search" ref={input} value={query} aria-label={en?'Search news':'搜索新闻'} placeholder={en?'Search news':'搜索新闻'} onChange={e=>search(e.target.value)}/>
   </div>
  </div>
  <div className="news-list" aria-live="polite">
   {matches.map(post=><a key={post.slug} className="news-row" href={pageLink(post.slug,en)+hash}>
    <Cover post={post}/>
    <div><Metadata post={post} l={l}/>
      <h2>{!en&&post.slug==='dexvitac'?<>IROS 2026｜DexViTac<br/><span>面向接触密集型灵巧操作的</span><span>人类多模态示范采集与学习</span></>:post.title[l]}</h2>
      <p>{post.summary[l]}</p><span className="textlink">{en?'Read full article':'阅读全文'}</span>
    </div>
   </a>)}
   {!matches.length&&<div className="empty"><p>{en?'No news matches this search.':'未找到匹配的新闻。'}</p><button className="textlink" onClick={reset}>{en?'Show all news':'查看全部动态'}</button></div>}
  </div>
 </>
}
function inline(s){
 return s.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g).map((text,i)=>text.startsWith('**')?<strong key={i}>{text.slice(2,-2)}</strong>:text.startsWith('*')?<em key={i}>{text.slice(1,-1)}</em>:text);
}
function Body({text}){
 return text.split(/\n\n+/).map((block,i)=>{
  if(block.startsWith('#'))return <h2 key={i}>{block.replace(/^#+ /,'')}</h2>;
  if(block.startsWith('- '))return <ul key={i}>{block.split('\n').map((line,j)=><li key={j}>{inline(line.slice(2))}</li>)}</ul>;
  return <p key={i}>{inline(block)}</p>
 })
}
export function Story({en,l,open,base}){
 const post=posts.find(p=>p.slug===id),other=posts.find(p=>p.slug!==id);
 const paper=id==='dexvitac';
 const hash=listHash(searchState().get('q')||'',+searchState().get('type'));
 const list=pageLink('news',en)+hash;
 const title=post.title[l].replace('IROS 2026｜DexViTac：','').replace('IROS 2026 | DexViTac: ','');
 return <>
  <Banner className="post-banner">
   <div className="lead">
    <div className="crumb"><a href={list}>{en?'News':'新闻动态'}</a>　 /　<Metadata post={post} l={l}/></div>
    <h1>{paper?<><span>IROS 2026{en?' | ':'｜'}DexViTac</span>{title}</>:title}</h1>
   </div>
  </Banner>
  <article className="reading">
   <Cover post={post}/>
   {post.text[l].map((block,i)=>{
     const fig=post.figures[i-1];
     return <section key={i}>
      <Body text={block}/>
      {fig&&<figure><button className="enlarge" aria-label={(en?'Enlarge ':'放大查看')+fig.caption[l]} onClick={()=>open({heading:fig.caption[l],src:media[fig.file]})}><Photo dimensions src={media[fig.file]} alt={fig.caption[l]}/></button><figcaption>{fig.caption[l]}</figcaption></figure>}
     </section>
   })}
   <div className="sources">
    <a className="watch" href={paper?pageLink('manipulation',en):base+'#research'}>{paper?(en?'Dexterous manipulation':'灵巧操作'):(en?'Explore research':'了解研究方向')}</a>
    {post.sources.map(url=><a key={url} className="textlink" href={url}>{url.includes('weixin')?(en?'Read on WeChat':'阅读公众号原文'):(en?'Project page':'项目主页')}</a>)}
   </div>
   <div className="after-post"><a className="textlink" href={list}>{en?'Back to news':'返回新闻列表'}</a><a href={pageLink(other.slug,en)+hash}>{other.title[l]}</a></div>
  </article>
 </>
}
