// Use the original Markdown and image files directly at build time.
const fs=require('node:fs');
function read(name){
  const path=name.startsWith('2026-')?'_posts/'+name+'.md'
    :['manipulation','electromagnetics','others'].includes(name)?'research/'+name+'/index.md'
    :'_members/'+name+'.md';
  return fs.readFileSync(path,'utf8').replace(/\r/g,'');
}
const field=(s,k)=>s.match(new RegExp('^ *'+k+': (.+)$','m'))?.[1].trim().replace(/^"|"$/g,'');
const blocks=(s,lang)=>[...s.matchAll(new RegExp('{% capture '+lang+' %}([\\s\\S]*?){% endcapture %}','g'))].map(m=>m[1].trim());
function dataFor(id){
 const media={},payload={id,media};
 const image=(file,path)=>{
   const src=path||['images/research/','images/news/','assets/motion/images/']
     .map(prefix=>prefix+file).find(candidate=>fs.existsSync(candidate));
   if(!src||!fs.existsSync(src))throw new Error('Missing media for '+id+': '+file);
   media[file]=src;
   return file;
 };
 if(id==='team'){
  payload.members=fs.readdirSync('_members').filter(n=>n.endsWith('.md')).flatMap(n=>{
    const md=read(n.slice(0,-3)),group=field(md,'group');
    if(!group)return [];
    return [{group,email:field(md,'email'),papers:[],order:+field(md,'order'),role:field(md,'role'),name:[field(md,'title_zh'),field(md,'title')],bio:[blocks(md,'zh')[0],blocks(md,'en')[0]],photo:image(field(md,'image').split('/').pop(),field(md,'image'))}];
  }).sort((a,b)=>a.order-b.order);
  const professor=read('li-min');
  payload.biography=['zh','en'].map(lang=>blocks(professor,lang)[0].split(/\n\n/).slice(0,2));
  image('li-min-portrait.png');
 }
 if(['manipulation','electromagnetics','others'].includes(id)){
  const md=read(id);
  payload.copy=[blocks(md,'zh'),blocks(md,'en')];
  image(id+'-cover.png');
  if(id==='manipulation'){
    ['manipulation-robot.jpg','manipulation-platform.jpg','2026-09-25-dexvitac-system.png','electromagnetics-cover.png'].forEach(f=>image(f));
  }else{
    if(id==='electromagnetics'){
      ['electromagnetics.jpg','electromagnetics-ndt.jpg','electromagnetics-weld.jpg','others-cover.png'].forEach(f=>image(f));
    }else{
      ['others-device.jpg','others-gait.jpg','others.jpg'].forEach(f=>image(f));
    }
  }
 }
 if(['news','dexvitac','lab-introduction'].includes(id)){
  payload.posts=['2026-09-25-dexvitac-iros-2026','2026-09-18-lab-introduction'].map((name,i)=>{
    const md=read(name),slug=i?'lab-introduction':'dexvitac';
    const post={slug,date:name.slice(0,10),title:[field(md,'title_zh'),field(md,'title')],summary:[field(md,'description_zh'),field(md,'description_en')]};
    if(id==='news'||slug===id){
      post.text=[blocks(md,'zh'),blocks(md,'en')];
      post.cover=i?image('lab-wordmark.png'):image('manipulation.jpg');
    }
    if(slug===id){
      post.sources=[...md.matchAll(/include button.html link="(https:[^"]+)"/g)].map(m=>m[1]);
      post.figures=[...md.matchAll(/include figure\.html\s+image="images\/news\/([^"]+)"\s+caption_en="([^"]+)"\s+caption_zh="([^"]+)"/g)].map(([,file,en,zh])=>({file:image(file),caption:[zh,en]}));
    }
    return post;
  });
 }
 return payload;
}
module.exports={dataFor,pages:['manipulation','electromagnetics','others','news','dexvitac','lab-introduction','team','contact']};
