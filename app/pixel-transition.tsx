'use client';
import {useEffect,useRef} from 'react';

const clamp=(v:number)=>Math.max(0,Math.min(1,v));
const smooth=(v:number)=>{v=clamp(v);return v*v*(3-2*v)};
export default function PixelTransition({direction='to-white'}:{direction?:'to-white'|'to-green'}){
 const ref=useRef<HTMLCanvasElement>(null);
 useEffect(()=>{
  const canvas=ref.current,hero=canvas?.parentElement;
  if(!canvas||!hero)return;
  const ctx=canvas.getContext('2d',{alpha:false});
  if(!ctx)return;
  const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
  let frame=0,visible=true,w=0,h=0,step=6,dpr=1;
  let cells:Array<{x:number;y:number;curve:number;noise:number}>=[];
  function render(){
   frame=0;if(!canvas||!hero||!ctx||!visible||document.hidden)return;
   const box=hero.getBoundingClientRect();
   const toGreen=direction==='to-green';
   const progress=motion.matches?0:toGreen?clamp((window.innerHeight-box.top)/(window.innerHeight+h)):clamp(-box.top/Math.max(1,h*.7));
   ctx.setTransform(dpr,0,0,dpr,0,0);ctx.fillStyle=toGreen?'#fff':'#0e7550';ctx.fillRect(0,0,w,h);
   // A continuous grid softly fades upward and ends before the white area.
   if(!toGreen){
    for(let y=0;y<h*.72;y+=step){
     const depth=y/h;
     const alpha=(.014+.036*smooth(depth/.58))*(1-smooth((depth-.56)/.16));
     ctx.strokeStyle='rgba(255,255,255,'+alpha+')';ctx.lineWidth=.5;
     ctx.beginPath();ctx.moveTo(0,y+.5);ctx.lineTo(w,y+.5);
     for(let x=0;x<w;x+=step){ctx.moveTo(x+.5,y);ctx.lineTo(x+.5,y+step)}
     ctx.stroke();
    }
   }
   ctx.fillStyle=toGreen?'#0e7550':'#fff';
   for(const c of cells){
    const edge=toGreen?h*(.36+.18*c.curve)-progress*h*.14:h*(.88-.14*c.curve)-progress*h*.045;
    const density=toGreen?smooth((c.y-edge)/(h*.30)):smooth((c.y-edge+h*.10)/(h*.19));
    // Fixed symmetric noise makes pixels grow, rather than flicker.
    const amount=smooth((density-c.noise+.035)/.07);
    if(amount<.015)continue;
    const size=step*amount;
    ctx.fillRect(c.x+(step-size)/2,c.y+(step-size)/2,size+.15,size+.15);
    if(toGreen&&amount>.99){
     ctx.strokeStyle='rgba(255,255,255,.035)';ctx.lineWidth=.35;
     ctx.strokeRect(c.x+.2,c.y+.2,step-.4,step-.4);
    }
   }
   ctx.fillRect(0,h-step,w,step);
   canvas.dataset.ready='true';
  }
  function schedule(){if(!frame&&visible&&!document.hidden)frame=requestAnimationFrame(render)}
  function resize(){
   if(!canvas||!hero||!ctx)return;
   w=canvas.clientWidth;h=canvas.clientHeight;step=w<600?4:6;dpr=Math.min(window.devicePixelRatio||1,2);
   canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
   const cols=Math.ceil(w/step);
   cells=[];
   for(let col=0;col<cols;col++){
    const x=col*step,nx=(x+step/2-w/2)/(w/2),mirror=Math.min(col,cols-1-col);
    for(let row=Math.floor(h*(direction==='to-green'?0:.50)/step);row*step<h;row++){
     let hash=Math.imul(mirror+17,374761393)^Math.imul(row+31,668265263);
     hash=Math.imul(hash^(hash>>>13),1274126177);
     const noise=((hash^(hash>>>16))>>>0)/4294967295;
     cells.push({x,y:row*step,curve:nx*nx,noise});
    }
   }
   schedule();
  }
  const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(visible)schedule();else if(frame){cancelAnimationFrame(frame);frame=0}},{rootMargin:'80px'});
  const resizeObserver=new ResizeObserver(resize);
  observer.observe(hero);resizeObserver.observe(hero);
  window.addEventListener('scroll',schedule,{passive:true});
  window.addEventListener('resize',resize);
  document.addEventListener('visibilitychange',schedule);
  motion.addEventListener('change',schedule);
  resize();
  return()=>{cancelAnimationFrame(frame);observer.disconnect();resizeObserver.disconnect();window.removeEventListener('scroll',schedule);window.removeEventListener('resize',resize);document.removeEventListener('visibilitychange',schedule);motion.removeEventListener('change',schedule)};
 },[direction]);
 return <canvas ref={ref} className={"pixel-transition pixel-transition--"+direction} aria-hidden="true"/>;
}
