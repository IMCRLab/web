// Build the browser assets checked into Git. Pages still uses its existing Jekyll workflow.
const fs=require('node:fs');
const path=require('node:path');
const esbuild=require('esbuild');
const {pages,dataFor}=require('./content.cjs');
process.chdir(path.join(__dirname,'..'));
const out='assets/motion/';
const read=file=>fs.readFileSync(file,'utf8').replace(/\r/g,'').replace(/^\uFEFF/,'');
const write=(name,body)=>fs.writeFileSync(out+name,body);
const css=name=>read('_motion/src/'+name+'.css');
const fonts=['Gilda Display','Source Sans 3','Source Sans 3','Noto Sans SC','Noto Sans SC'].map((name,i)=>
  '@font-face{font-family:"'+name+'";font-weight:'+(i===2||i===4?600:400)+';font-display:swap;src:url(fonts/header'+i+'.woff2) format("woff2")}').join('\n');

write('base.css',[fonts,css('style'),css('home')].join('\n'));
for(const name of ['updates','interaction','light','feedback','pages','footer'])write(name+'.css',css(name));

// Load the original expression renderer only on the interaction page.
const engine=read('emomanifold/assets/index-CeXulf_G.js');
const end=engine.lastIndexOf('md.createRoot(document.getElementById("root"))');
if(end<0)throw Error('Check the EmoManifold export adapter before upgrading the upstream bundle.');
write('emotion.js','(()=>{'+engine.slice(0,end)+';window.Emo={Face:df,stream:Nd,project:hd,blend:gd,weights:yd,copy:qa,instruction:yf}})();\n');
const content=Object.fromEntries(pages.map(id=>[id,dataFor(id)]));
esbuild.build({
 entryPoints:['_motion/src/start.js'],outfile:out+'site.js',bundle:true,jsx:'automatic',
 minify:true,legalComments:'inline',charset:'utf8',
 banner:{js:'/*! IMCRL | Lab Website Template, React Bits and fonts: see notices.txt */'},
 define:{'process.env.NODE_ENV':'"production"',__LIGHT__:'window.imcrlLight'},
 plugins:[{name:'content',setup(build){
   build.onResolve({filter:/^site:content$/},()=>({path:'data',namespace:'imcrl'}));
   build.onLoad({filter:/.*/,namespace:'imcrl'},()=>({contents:JSON.stringify(content),loader:'json'}));
 }}]
}).catch(()=>process.exitCode=1);
write('notices.txt',['LICENSE.md','_motion/REACT-BITS-LICENSE.md',...['gildadisplay','sourcesans3','notosanssc'].map(name=>out+'fonts/'+name+'.txt')].map(read).join('\n'));
