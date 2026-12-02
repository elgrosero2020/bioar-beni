// Pointer Events: one finger rotates; two fingers translate, pinch and twist.
export function bindGestures(el, actions) {
  const points = new Map(); let lastTap=0, start=null, moved=false;
  const down=e=>{if(e.button!==0)return; el.setPointerCapture(e.pointerId);points.set(e.pointerId,{x:e.clientX,y:e.clientY});if(points.size===1){start={x:e.clientX,y:e.clientY};moved=false;}else moved=true;};
  const move=e=>{if(!points.has(e.pointerId))return;const old=points.get(e.pointerId), next={x:e.clientX,y:e.clientY};const other=[...points].find(([id])=>id!==e.pointerId)?.[1];points.set(e.pointerId,next);if(start&&Math.hypot(next.x-start.x,next.y-start.y)>8)moved=true;
    if(points.size===1){actions.rotate((next.x-old.x)*.009);return;}
    if(points.size!==2||!other)return; const a=Math.hypot(old.x-other.x,old.y-other.y), b=Math.hypot(next.x-other.x,next.y-other.y);if(a>8&&b>8)actions.zoom(b/a);
    const d=Math.atan2(next.y-other.y,next.x-other.x)-Math.atan2(old.y-other.y,old.x-other.x);actions.twist(Math.atan2(Math.sin(d),Math.cos(d)));const unit=1/Math.max(200,Math.min(el.clientWidth,el.clientHeight));actions.move((next.x-old.x)*unit*.5,-(next.y-old.y)*unit*.5);
  };
  const up=e=>{const existed=points.delete(e.pointerId);if(existed&&points.size===0&&!moved&&e.type==='pointerup'){const now=performance.now();if(now-lastTap<300){actions.reset();lastTap=0;}else lastTap=now;}};
  const wheel=e=>{e.preventDefault();actions.zoom(Math.exp(-e.deltaY*.001));};
  const events={pointerdown:down,pointermove:move,pointerup:up,pointercancel:up,lostpointercapture:up,wheel};for(const [k,v] of Object.entries(events))el.addEventListener(k,v,{passive:false});
  return ()=>{for(const [k,v] of Object.entries(events))el.removeEventListener(k,v);points.clear();};
}
