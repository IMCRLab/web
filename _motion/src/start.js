import {asset} from './site';
import content from 'site:content';

const id=document.documentElement.dataset.page;
if(id==='index'){
  require('./app');
}else if(id==='interaction'){
  require('./interaction');
}else if(id!=='research'){
  const page=content[id];
  for(const [name,path] of Object.entries(page.media)){
    page.media[name]=asset(path);
  }
  if(id==='others'){
    page.media.interaction=asset('assets/motion/images/'+(__LIGHT__?'portrait-light':'hero')+'.png');
  }
  window.labPage=page;
  require('./pages');
}
