import {useLayoutEffect,useRef} from 'react';

export default function Banner({children,className=''}) {
 const ref=useRef();
 useLayoutEffect(()=>{
   const root=ref.current;
   const reduce=matchMedia('(prefers-reduced-motion: reduce)');
   let frame=0,last=-100,visible=true;
   let x=.74,y=.48,tx=x,ty=y;
   const move=e=>{
     if(e.pointerType==='touch'||reduce.matches)return;
     const r=root.getBoundingClientRect();
     tx=(e.clientX-r.left)/r.width;ty=(e.clientY-r.top)/r.height;
   };
   const reset=()=>{tx=.74;ty=.48};
   function draw(now){
     const t=reduce.matches?0:now*.00065;
     x+=(tx-x)*.12;y+=(ty-y)*.12;
     const cx= .74+(x-.74)*.54+.049*Math.sin(t);
     const cy= .48+(y-.48)*.74+.12*Math.cos(.92*t);
     root.style.setProperty('--beam-x',cx*100+'%');
     root.style.setProperty('--beam-y',cy*100+'%');
   }
   function tick(now){
     if(now-last>32){last=now;draw(now)}
     frame=requestAnimationFrame(tick);
   }
   function start(){
     cancelAnimationFrame(frame);
     if(!visible||document.hidden)return;
     if(reduce.matches){reset();x=tx;y=ty;draw(0)}
     else frame=requestAnimationFrame(tick);
   }
   const io=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;start()});
   io.observe(root);
   root.addEventListener('pointermove',move);root.addEventListener('pointerleave',reset);
   reduce.addEventListener('change',start);document.addEventListener('visibilitychange',start);
   return ()=>{io.disconnect();cancelAnimationFrame(frame);
     root.removeEventListener('pointermove',move);root.removeEventListener('pointerleave',reset);
     reduce.removeEventListener('change',start);document.removeEventListener('visibilitychange',start)};
 },[]);
 return <div ref={ref} className={'banner '+className}>
   <div className="beam" aria-hidden="true"/>
   {children}
 </div>
}
