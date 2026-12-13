/* Background animations. Four selectable effects share one canvas:
   sprinkle (falling sprinkles), pulse (device heartbeat), network (devices linking to the cloud), radar (monitoring sweep).
   Always animated: none of this depends on OS / browser reduced-motion settings.
   Effects report moments (beat, link, ping ...) to window.Sound, which turns them into music. */
(function(){
  var cv=document.getElementById('c'),ctx=cv.getContext('2d');
  var W=0,H=0,dpr=1,mouse={x:-999,y:-999,vx:0,vy:0};
  var GOOD='#22C55E',WARN='#F59E0B',BAD='#EF4444',BLUE='#3A86FF';
  var COLORS=['#FF5C8A','#FFB703','#3A86FF','#06D6A0','#8338EC','#FB5607'];
  var rnd=Math.random,TAU=Math.PI*2;
  function emit(t,p){if(window.Sound)window.Sound.event(t,p)}
  function dark(){var t=document.documentElement.getAttribute('data-theme');return t?t==='dark':matchMedia('(prefers-color-scheme: dark)').matches}
  function ink(a){return (dark()?'rgba(237,237,234,':'rgba(22,22,22,')+a+')'}
  function rgba(hex,a){var n=parseInt(hex.slice(1),16);return 'rgba('+(n>>16)+','+(n>>8&255)+','+(n&255)+','+a+')'}
  var FX={};

  /* 1 ─ sprinkles */
  var G=[[0,1],[-1,0],[0,-1],[1,0]],gdir=0,parts=[],lastChime=0;
  FX.sprinkle={en:'Sprinkles',ko:'스프링클',
    init:function(){var n=Math.round(Math.min(420,Math.max(120,W*H/4200)));parts=[];for(var i=0;i<n;i++)parts.push({x:rnd()*W,y:rnd()*H,vx:0,vy:0,a:rnd()*6.28,va:(rnd()-.5)*.04,l:7+rnd()*9,w:2.6+rnd()*1.6,c:COLORS[rnd()*6|0]})},
    frame:function(t){
      var g=G[gdir],R=130,near=false;
      for(var i=0;i<parts.length;i++){var p=parts[i];
        p.vx+=g[0]*.18;p.vy+=g[1]*.18;
        var dx=p.x-mouse.x,dy=p.y-mouse.y,d=Math.hypot(dx,dy);
        if(d<R&&d>.1){var f=(1-d/R)*1.6;p.vx+=dx/d*f+mouse.vx*.02;p.vy+=dy/d*f+mouse.vy*.02;near=true}
        p.vx*=.97;p.vy*=.97;p.x+=p.vx;p.y+=p.vy;p.a+=p.va+p.vx*.01;
        var m=20;if(p.y>H+m)p.y=-m;else if(p.y<-m)p.y=H+m;if(p.x>W+m)p.x=-m;else if(p.x<-m)p.x=W+m;
        ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.a);ctx.fillStyle=p.c;ctx.globalAlpha=.85;ctx.beginPath();
        if(ctx.roundRect)ctx.roundRect(-p.l/2,-p.w/2,p.l,p.w,p.w/2);else ctx.rect(-p.l/2,-p.w/2,p.l,p.w);ctx.fill();ctx.restore();
      }
      if(near&&Math.hypot(mouse.vx,mouse.vy)>14&&t-lastChime>.14){lastChime=t;emit('chime',mouse.y/H)}
    }};

  /* 2 ─ pulse: ECG traces of monitored devices; one lane periodically fails and recovers */
  var lanes=[],pk=-1,sc={t:0,lane:0,phase:0};
  function gs(x,mu,s,a){var z=(x-mu)/s;return a*Math.exp(-z*z/2)}
  function ecg(p){return gs(p,.14,.025,.14)+gs(p,.27,.008,-.16)+gs(p,.30,.010,1)+gs(p,.33,.010,-.3)+gs(p,.56,.05,.26)}
  FX.pulse={en:'Pulse',ko:'맥박',
    init:function(){var n=Math.max(4,Math.min(8,Math.round(H/105)));lanes=[];
      for(var i=0;i<n;i++)lanes.push({y:H*(.1+.8*i/(n-1)),per:.9+rnd()*.5,off:rnd()*2,st:'good',amp:Math.min(44,H/(n*2.4))});
      sc={t:0,lane:1,phase:0};pk=-1},
    frame:function(t){
      var headX=W*.93,speed=Math.max(120,W*.11);
      // status story: good → warning → error → recovered
      if(t-sc.t>2.6){sc.t=t;var L=lanes[sc.lane%lanes.length];
        if(sc.phase===0){L.st='warn';sc.phase=1}else if(sc.phase===1){L.st='bad';sc.phase=2}
        else{L.st='good';sc.phase=0;sc.lane=1+((sc.lane)%(lanes.length-1)||0);emit('recover')}}
      for(var li=0;li<lanes.length;li++){var L=lanes[li];
        var col=L.st==='good'?GOOD:L.st==='warn'?WARN:BAD,amp=L.amp*(L.st==='bad'?.05:L.st==='warn'?.55:1);
        var gr=ctx.createLinearGradient(0,0,headX,0);gr.addColorStop(0,rgba(col,0));gr.addColorStop(.7,rgba(col,.55));gr.addColorStop(1,rgba(col,.95));
        ctx.strokeStyle=gr;ctx.lineWidth=2.2;ctx.lineJoin='round';ctx.beginPath();
        var hy=0;
        for(var x=0;x<=headX;x+=3){
          var tt=t-(headX-x)/speed+L.off,ph=((tt/L.per)%1+1)%1;
          var v=ecg(ph);if(L.st==='warn')v+=Math.sin(tt*37)*.08+Math.sin(tt*13)*.1;if(L.st==='bad')v=Math.sin(tt*60)*.04;
          var dm=Math.hypot(x-mouse.x,L.y-mouse.y),boost=1+1.4*Math.exp(-Math.pow(dm/130,2));
          var y=L.y-v*amp*boost;if(x===0)ctx.moveTo(x,y);else ctx.lineTo(x,y);hy=y;
        }
        ctx.stroke();
        ctx.fillStyle=col;ctx.shadowColor=col;ctx.shadowBlur=14;ctx.beginPath();ctx.arc(headX,hy,3.6,0,TAU);ctx.fill();ctx.shadowBlur=0;
        if(li===0){var k=Math.floor((t+L.off-.3*L.per)/L.per);if(k!==pk){if(pk!==-1)emit('beat');pk=k}}
      }
    }};

  /* 3 ─ network: devices drifting, linking, sending packets to the cloud hub */
  var nodes=[],pk2=[],rings=[],badT=0,fixQ=[];
  FX.network={en:'Network',ko:'네트워크',
    init:function(){var n=Math.round(Math.min(70,Math.max(26,W*H/17000)));nodes=[];pk2=[];rings=[];fixQ=[];badT=0;
      nodes.push({x:W*(W>700?.7:.5),y:H*.45,vx:0,vy:0,st:'hub'});
      for(var i=1;i<n;i++)nodes.push({x:rnd()*W,y:rnd()*H,vx:(rnd()-.5)*.35,vy:(rnd()-.5)*.35,st:'good',id:i})},
    frame:function(t,dt){
      var LINK=Math.min(170,Math.max(110,W/8)),hub=nodes[0],i,j,n,m;
      for(i=1;i<nodes.length;i++){n=nodes[i];n.x+=n.vx;n.y+=n.vy;if(n.x<0||n.x>W)n.vx*=-1;if(n.y<0||n.y>H)n.vy*=-1;
        var dx=n.x-mouse.x,dy=n.y-mouse.y,d=Math.hypot(dx,dy);if(d<110&&d>1){n.x+=dx/d*.9;n.y+=dy/d*.9}}
      // status story
      if(t>badT){badT=t+5.5;var c=nodes[1+(rnd()*(nodes.length-1)|0)];if(c.st==='good'){c.st='bad';fixQ.push({n:c,at:t+2.6})}}
      for(i=fixQ.length-1;i>=0;i--)if(t>fixQ[i].at){fixQ[i].n.st='good';rings.push({x:fixQ[i].n.x,y:fixQ[i].n.y,t:t});emit('fix');fixQ.splice(i,1)}
      // links
      ctx.lineWidth=1;
      for(i=0;i<nodes.length;i++)for(j=i+1;j<nodes.length;j++){var a=nodes[i],b=nodes[j],dd=Math.hypot(a.x-b.x,a.y-b.y);
        if(dd<LINK){ctx.strokeStyle=ink(.22*(1-dd/LINK));ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke()}}
      for(i=1;i<nodes.length;i++){n=nodes[i];var dm=Math.hypot(n.x-mouse.x,n.y-mouse.y);if(dm<170){ctx.strokeStyle=rgba(BLUE,.55*(1-dm/170));ctx.beginPath();ctx.moveTo(n.x,n.y);ctx.lineTo(mouse.x,mouse.y);ctx.stroke()}}
      // packets: greedy hop toward the hub
      if(rnd()<.06&&pk2.length<14){var s=nodes[1+(rnd()*(nodes.length-1)|0)];pk2.push({from:s,to:null,p:1,id:s.id})}
      for(i=pk2.length-1;i>=0;i--){var q=pk2[i];
        if(q.p>=1){var cur=q.to||q.from;if(cur===hub){rings.push({x:hub.x,y:hub.y,t:t});emit('link',q.id);pk2.splice(i,1);continue}
          var best=null,bd=Math.hypot(cur.x-hub.x,cur.y-hub.y);
          for(j=0;j<nodes.length;j++){m=nodes[j];if(m===cur||m.st==='bad')continue;var dn=Math.hypot(m.x-hub.x,m.y-hub.y);
            if(dn<bd&&Math.hypot(m.x-cur.x,m.y-cur.y)<LINK){bd=dn;best=m}}
          if(!best){pk2.splice(i,1);continue}q.from=cur;q.to=best;q.p=0}
        q.p+=dt*2.6;var f=Math.min(1,q.p),px=q.from.x+(q.to.x-q.from.x)*f,py=q.from.y+(q.to.y-q.from.y)*f;
        ctx.fillStyle=BLUE;ctx.shadowColor=BLUE;ctx.shadowBlur=10;ctx.beginPath();ctx.arc(px,py,2.6,0,TAU);ctx.fill();ctx.shadowBlur=0}
      // nodes
      for(i=1;i<nodes.length;i++){n=nodes[i];var col=n.st==='bad'?BAD:GOOD,r=3.4;
        if(n.st==='bad'){r+=1.4*Math.sin(t*9);ctx.strokeStyle=rgba(BAD,.5);ctx.beginPath();ctx.arc(n.x,n.y,10+3*Math.sin(t*9),0,TAU);ctx.stroke()}
        ctx.fillStyle=col;ctx.beginPath();ctx.arc(n.x,n.y,r,0,TAU);ctx.fill()}
      // hub (cloud)
      ctx.fillStyle=rgba(BLUE,.18);ctx.beginPath();ctx.arc(hub.x,hub.y,26,0,TAU);ctx.fill();
      ctx.strokeStyle=BLUE;ctx.lineWidth=2;ctx.beginPath();ctx.arc(hub.x,hub.y,12,0,TAU);ctx.stroke();ctx.fillStyle=BLUE;ctx.beginPath();ctx.arc(hub.x,hub.y,4,0,TAU);ctx.fill();
      for(i=rings.length-1;i>=0;i--){var rg=rings[i],age=t-rg.t;if(age>1.2){rings.splice(i,1);continue}
        ctx.strokeStyle=rgba(i%2?GOOD:BLUE,.6*(1-age/1.2));ctx.lineWidth=2;ctx.beginPath();ctx.arc(rg.x,rg.y,10+age*70,0,TAU);ctx.stroke()}
    }};

  /* 4 ─ radar: sweep over monitored sites; blips ping as the beam crosses them */
  var blips=[],prevA=0;
  FX.radar={en:'Radar',ko:'레이더',
    init:function(){blips=[];var n=16;for(var i=0;i<n;i++){var r=Math.sqrt(.12+rnd()*.88);blips.push({a:rnd()*TAU,r:r,st:rnd()<.78?'good':rnd()<.6?'warn':'bad',hit:-99})}prevA=0},
    frame:function(t){
      var wide=W>700,cx=wide?W*.66:W*.5,cy=wide?H*.5:H*.6,R=Math.min(W,H)*(wide?.62:.55),a=(t*TAU/6)%TAU,i;
      ctx.lineWidth=1;
      for(i=1;i<=4;i++){ctx.strokeStyle=ink(.16);ctx.beginPath();ctx.arc(cx,cy,R*i/4,0,TAU);ctx.stroke()}
      ctx.strokeStyle=ink(.12);ctx.beginPath();ctx.moveTo(cx-R,cy);ctx.lineTo(cx+R,cy);ctx.moveTo(cx,cy-R);ctx.lineTo(cx,cy+R);ctx.stroke();
      for(i=0;i<72;i++){var ta=i*TAU/72,l=i%6===0?10:5;ctx.strokeStyle=ink(.22);ctx.beginPath();ctx.moveTo(cx+Math.cos(ta)*R,cy+Math.sin(ta)*R);ctx.lineTo(cx+Math.cos(ta)*(R-l),cy+Math.sin(ta)*(R-l));ctx.stroke()}
      // beam
      if(ctx.createConicGradient){var g=ctx.createConicGradient(a-1.1,cx,cy);g.addColorStop(0,rgba(GOOD,0));g.addColorStop(.175,rgba(GOOD,.34));g.addColorStop(.1751,rgba(GOOD,0));g.addColorStop(1,rgba(GOOD,0));
        ctx.fillStyle=g;ctx.beginPath();ctx.arc(cx,cy,R,0,TAU);ctx.fill()}
      else{for(i=0;i<24;i++){ctx.fillStyle=rgba(GOOD,.014*i);ctx.beginPath();ctx.moveTo(cx,cy);ctx.arc(cx,cy,R,a-1.1+i*.046,a-1.1+(i+1)*.046);ctx.fill()}}
      ctx.strokeStyle=rgba(GOOD,.9);ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(cx,cy);ctx.lineTo(cx+Math.cos(a)*R,cy+Math.sin(a)*R);ctx.stroke();
      // blips
      for(i=0;i<blips.length;i++){var b=blips[i],d=(a-prevA+TAU)%TAU,rel=(b.a-prevA+TAU)%TAU;
        if(rel<=d&&d<1){b.hit=t;emit('ping',b.r)}
        var age=t-b.hit,al=.2+.8*Math.exp(-age/2.2),col=b.st==='good'?GOOD:b.st==='warn'?WARN:BAD,bx=cx+Math.cos(b.a)*b.r*R,by=cy+Math.sin(b.a)*b.r*R;
        ctx.fillStyle=rgba(col,al);ctx.shadowColor=col;ctx.shadowBlur=age<1?16:0;ctx.beginPath();ctx.arc(bx,by,4.2,0,TAU);ctx.fill();ctx.shadowBlur=0;
        if(age<1.6){ctx.strokeStyle=rgba(col,.6*(1-age/1.6));ctx.beginPath();ctx.arc(bx,by,6+age*16,0,TAU);ctx.stroke()}}
      prevA=a;
      ctx.fillStyle=GOOD;ctx.beginPath();ctx.arc(cx,cy,3.5,0,TAU);ctx.fill();
    }};

  /* ---- engine ---- */
  var ORDER=['sprinkle','pulse','network','radar'],cur='sprinkle',last=0,tt0=performance.now();
  function size(){dpr=Math.min(devicePixelRatio||1,2);W=innerWidth;H=innerHeight;cv.width=W*dpr;cv.height=H*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);FX[cur].init()}
  var minGap=0,lastTs=0; // frame cap (ms between frames); 0 = every frame. The Game page sets ~30 fps while playing.
  function loop(ts){requestAnimationFrame(loop);
    if(minGap&&ts-lastTs<minGap-3)return;lastTs=ts;
    var t=(ts-tt0)/1000,dt=Math.min(.05,Math.max(0,t-last));last=t;ctx.clearRect(0,0,W,H);
    FX[cur].frame(t,dt);mouse.vx*=.8;mouse.vy*=.8}
  addEventListener('pointermove',function(e){mouse.vx=e.clientX-mouse.x;mouse.vy=e.clientY-mouse.y;mouse.x=e.clientX;mouse.y=e.clientY},{passive:true});
  addEventListener('pointerleave',function(){mouse.x=mouse.y=-999});
  addEventListener('resize',size);
  function set(id){if(!FX[id])return cur;cur=id;FX[cur].init();if(window.Sound)window.Sound.setTrack(id);return cur}
  window.FX={order:ORDER,defs:FX,get:function(){return cur},set:set,
    step:function(d){var i=(ORDER.indexOf(cur)+d+ORDER.length)%ORDER.length;return set(ORDER[i])},
    rotateGravity:function(){gdir=(gdir+1)%4;return ['↓','←','↑','→'][gdir]},
    setFps:function(n){minGap=n?1000/n:0}};
  window.rotateGravity=window.FX.rotateGravity;
  size();requestAnimationFrame(loop);
})();
