// The pointer coordinates are local to the tilted plane. Only the light moves.
export function glassRim(front){
  const area=front.querySelector('.rim-surface');
  const move=e=>{
    if(e.pointerType!=='mouse')return;
    front.style.setProperty('--light-x',(e.offsetX+area.offsetLeft)+'px');
    front.style.setProperty('--light-y',(e.offsetY+area.offsetTop)+'px');
    front.classList.add('lit');
  };
  const leave=()=>front.classList.remove('lit');
  area.addEventListener('pointermove',move);
  area.addEventListener('pointerleave',leave);
  area.addEventListener('pointercancel',leave);
  return ()=>{
    leave();
    area.removeEventListener('pointermove',move);
    area.removeEventListener('pointerleave',leave);
    area.removeEventListener('pointercancel',leave);
  };
}
