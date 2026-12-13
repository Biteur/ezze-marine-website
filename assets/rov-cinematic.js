(() => {
  'use strict';
  const hero = document.querySelector('.rov-hero');
  const scene = hero?.querySelector('.rov-scene');
  const image = scene?.querySelector('img');
  const canvas = scene?.querySelector('canvas');
  if (!hero || !scene || !image || !canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = n => Math.max(0, Math.min(1, n));
  let width=0,height=0,frame=0,visible=true,start=0,geometry=null;
  const particles = Array.from({length:64},(_,i)=>({
    x:((i*71+13)%101)/101,y:((i*43+7)%97)/97,size:.45+(i%6)*.27,phase:i*.83
  }));
  function measure(){
    width=scene.clientWidth;height=scene.clientHeight;
    const dpr=Math.min(devicePixelRatio||1,1.5);
    canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);
    ctx.setTransform(dpr,0,0,dpr,0,0);
    const iw=image.naturalWidth||1672,ih=image.naturalHeight||941;
    const scale=Math.max(width/iw,height/ih);
    const pos=parseFloat(getComputedStyle(image).objectPosition)/100;
    geometry={scale,x:(width-iw*scale)*(Number.isFinite(pos)?pos:.72),y:(height-ih*scale)*.5};
  }
  function point(x,y){return [geometry.x+x*geometry.scale,geometry.y+y*geometry.scale]}
  function glow(x,y,r,alpha){
    const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'rgba(166,230,255,'+alpha+')');g.addColorStop(1,'rgba(166,230,255,0)');
    ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2);
  }
  function render(now){
    frame=0;if(reduced.matches||!visible||document.hidden||!geometry)return;
    if(!start)start=now;
    const t=(now-start)/1000;
    const p=clamp(-hero.getBoundingClientRect().top/Math.max(1,hero.offsetHeight));
    hero.style.setProperty('--rov-x',(-p*30+Math.sin(t*.52)*Math.min(32,width*.045)).toFixed(2)+'px');
    hero.style.setProperty('--rov-y',(p*15+Math.sin(t*.78)*Math.min(19,height*.029)).toFixed(2)+'px');
    hero.style.setProperty('--rov-scale',(1.13+p*.045+Math.sin(t*.41)*.012).toFixed(4));
    ctx.clearRect(0,0,width,height);
    // Headlights retain the original photographic beam; soft bloom moves with the image.
    const lamps=[[1050,357],[1328,342],[1060,620]];
    for(const [x,y] of lamps){const a=point(x,y);glow(a[0],a[1],40*geometry.scale,.10+.015*Math.sin(t*.8));}
    // Fine marine snow, with varying drift and depth.
    const count=width<600?32:64;
    for(let i=0;i<count;i++){
      const q=particles[i],x=((q.x+t*.003*(1+i%3)+p*.035)%1)*width;
      const y=((q.y+t*.006*(1+i%4)+p*.065)%1)*height;
      const beam=Math.max(0,1-Math.abs(x-width*.70)/(width*.40));
      ctx.fillStyle='rgba(190,229,242,'+(0.10+beam*.18+Math.sin(t*.8+q.phase)*.025)+')';
      ctx.beginPath();ctx.arc(x,y,q.size,0,Math.PI*2);ctx.fill();
    }
    // Rotate only the photographed rotor interior, preserving its stationary shroud.
    if(image.complete && image.naturalWidth){
      const [rx,ry]=point(1578,478),sc=geometry.scale;
      ctx.save();ctx.translate(rx,ry);ctx.scale(27*sc,38*sc);
      ctx.beginPath();ctx.arc(0,0,.92,0,Math.PI*2);ctx.clip();
      ctx.rotate(t*2.7+p*1.1);ctx.globalAlpha=.72;
      ctx.drawImage(image,1551,440,54,76,-1,-1,2,2);ctx.restore();
    }
    // Localized water wash at the visible side thruster: no artificial bubbles or mechanical claims.
    const [tx,ty]=point(1578,478),sc=geometry.scale;
    for(let i=0;i<(width<600?10:20);i++){
      const age=(t*.42+i/20+p*.15)%1,spread=Math.sin(i*2.4+t)*age*25*sc;
      const x=tx+(20+age*95)*sc,y=ty+spread;
      ctx.fillStyle='rgba(162,213,226,'+(.19*(1-age))+')';
      ctx.beginPath();ctx.arc(x,y,(.6+age)*sc,0,Math.PI*2);ctx.fill();
    }
    frame=requestAnimationFrame(render);
  }
  function stop(){if(frame)cancelAnimationFrame(frame);frame=0;start=0}
  function sync(){
    if(reduced.matches||!visible||document.hidden){stop();hero.classList.remove('rov-motion');return}
    hero.classList.add('rov-motion');if(!frame)frame=requestAnimationFrame(render)
  }
  function resize(){measure();sync()}
  if('IntersectionObserver'in window)new IntersectionObserver(e=>{visible=e[0].isIntersecting;sync()}).observe(hero);
  if('ResizeObserver'in window)new ResizeObserver(resize).observe(hero);else addEventListener('resize',resize,{passive:true});
  if(reduced.addEventListener)reduced.addEventListener('change',sync);else reduced.addListener(sync);
  document.addEventListener('visibilitychange',sync);
  image.addEventListener('load',resize,{once:true});resize();
})();
