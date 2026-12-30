import images from '../images.json';
import {asset} from './site';

const root=asset('');
const folder=asset('assets/motion/webp/');

// Keep the full-size source URL for dialogs and as a network fallback.
export default function Photo({src,priority=false,sizes,dimensions=false,keepRatio=false,...props}){
  const image=images[src.slice(root.length)];
  const responsive=image?.small && sizes;
  const fallback=e=>{
    const img=e.currentTarget;
    if(img.getAttribute('src')===src)return;
    img.removeAttribute('srcset');
    img.src=src;
  };
  return <img loading={priority?'eager':'lazy'} decoding="async"
    fetchPriority={priority?'high':'auto'}
    width={dimensions?image?.width:undefined} height={dimensions?image?.height:undefined}
    style={keepRatio && image ? {aspectRatio:image.width+" / "+image.height} : undefined}
    sizes={responsive?sizes:undefined}
    srcSet={responsive?folder+image.small+' 768w, '+folder+image.file+' '+image.width+'w':undefined}
    src={image?folder+image.file:src} onError={image?fallback:undefined} {...props}/>;
}
