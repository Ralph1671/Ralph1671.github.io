/* Sprinkles: coloured pills that fall with gravity and scatter away from the cursor. */
(function(){
  var cv=document.getElementById('c'),ctx=cv.getContext('2d');
  var W=0,H=0,dpr=1,parts=[],mouse={x:-999,y:-999,vx:0,vy:0},gdir=0;
  var COLORS=['#FF5C8A','#FFB703','#3A86FF','#06D6A0','#8338EC','#FB5607'];
  var G=[[0,1],[-1,0],[0,-1],[1,0]];
  var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  function size(){
    dpr=Math.min(devicePixelRatio||1,2);W=innerWidth;H=innerHeight;
    cv.width=W*dpr;cv.height=H*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);
    var n=Math.round(Math.min(420,Math.max(120,W*H/4200)));
    while(parts.length<n)parts.push(make());parts.length=n;
  }
  function make(){
    return{x:Math.random()*W,y:Math.random()*H,vx:0,vy:0,a:Math.random()*6.28,va:(Math.random()-.5)*.04,
      l:7+Math.random()*9,w:2.6+Math.random()*1.6,c:COLORS[Math.random()*COLORS.length|0]};
  }
  function step(){
    var g=G[gdir],R=130;
    ctx.clearRect(0,0,W,H);
    for(var i=0;i<parts.length;i++){
      var p=parts[i];
      p.vx+=g[0]*.18;p.vy+=g[1]*.18;
      var dx=p.x-mouse.x,dy=p.y-mouse.y,d=Math.hypot(dx,dy);
      if(d<R&&d>0.1){var f=(1-d/R)*1.6;p.vx+=dx/d*f+mouse.vx*.02;p.vy+=dy/d*f+mouse.vy*.02}
      p.vx*=.97;p.vy*=.97;p.x+=p.vx;p.y+=p.vy;p.a+=p.va+p.vx*.01;
      var m=20;
      if(p.y>H+m)p.y=-m;else if(p.y<-m)p.y=H+m;
      if(p.x>W+m)p.x=-m;else if(p.x<-m)p.x=W+m;
      ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.a);ctx.fillStyle=p.c;ctx.globalAlpha=.85;
      var l=p.l,w=p.w;ctx.beginPath();
      if(ctx.roundRect)ctx.roundRect(-l/2,-w/2,l,w,w/2);else ctx.rect(-l/2,-w/2,l,w);
      ctx.fill();ctx.restore();
    }
    mouse.vx*=.8;mouse.vy*=.8;
    if(!reduce)requestAnimationFrame(step);
  }
  function move(x,y){mouse.vx=x-mouse.x;mouse.vy=y-mouse.y;mouse.x=x;mouse.y=y}
  addEventListener('pointermove',function(e){move(e.clientX,e.clientY)},{passive:true});
  addEventListener('pointerleave',function(){mouse.x=mouse.y=-999});
  addEventListener('resize',size);
  size();step();
  window.rotateGravity=function(){gdir=(gdir+1)%4;return ['↓','←','↑','→'][gdir]};
})();
