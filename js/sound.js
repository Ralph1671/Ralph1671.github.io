/* Generative background music (Web Audio).
   Every sound is synthesized in the browser from oscillators and noise: no recordings, no samples,
   no third-party music, so there is nothing to license. Each background animation has its own
   track, and the animation fires events (heartbeat, packet arrival, radar ping ...) that play notes. */
window.Sound=(function(){
  var AC=window.AudioContext||window.webkitAudioContext;
  var ctx,master,comp,send,bus,on=false,track='sprinkle',timer=null,stepIdx=0,nextT=0,stats={notes:0},lastEv={};
  var rnd=Math.random,N=function(m){return 440*Math.pow(2,(m-69)/12)};
  var TRACKS={
    sprinkle:{name:'Candy Marimba',bpm:104,div:2},
    pulse:{name:'Heartbeat Pad',bpm:58,div:1},
    network:{name:'Node Chimes',bpm:72,div:2},
    radar:{name:'Sonar Drift',bpm:50,div:1}
  };
  var PENT=[72,74,76,79,81,84], DPENT=[74,76,78,81,83,86];

  function ensure(){
    if(ctx)return true; if(!AC)return false;
    ctx=new AC(); comp=ctx.createDynamicsCompressor(); master=ctx.createGain(); master.gain.value=0;
    var d=ctx.createDelay(1),fb=ctx.createGain(),lp=ctx.createBiquadFilter();
    d.delayTime.value=.36;fb.gain.value=.38;lp.type='lowpass';lp.frequency.value=2200;
    send=ctx.createGain();send.gain.value=1;send.connect(d);d.connect(lp);lp.connect(fb);fb.connect(d);lp.connect(comp);
    master.connect(comp);comp.connect(ctx.destination);newBus();return true;
  }
  function newBus(){bus=ctx.createGain();bus.gain.value=1;bus.connect(master)}
  function tone(o){
    var t=o.t||ctx.currentTime,osc=ctx.createOscillator(),g=ctx.createGain(),n=osc;
    osc.type=o.type||'sine';osc.frequency.setValueAtTime(o.f,t);
    if(o.to)osc.frequency.exponentialRampToValueAtTime(o.to,t+o.d);
    if(o.det)osc.detune.value=o.det;
    g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(o.g,t+(o.a||.006));g.gain.exponentialRampToValueAtTime(.0001,t+o.d);
    if(o.lp){var f=ctx.createBiquadFilter();f.type='lowpass';f.frequency.value=o.lp;osc.connect(f);n=f}
    n.connect(g);g.connect(bus);
    if(o.s){var s=ctx.createGain();s.gain.value=o.s;g.connect(s);s.connect(send)}
    osc.start(t);osc.stop(t+o.d+.05);stats.notes++;
  }
  function hiss(t,d,g){
    var len=Math.max(1,Math.floor(ctx.sampleRate*d)),b=ctx.createBuffer(1,len,ctx.sampleRate),a=b.getChannelData(0);
    for(var i=0;i<len;i++)a[i]=(rnd()*2-1)*(1-i/len);
    var s=ctx.createBufferSource();s.buffer=b;var hp=ctx.createBiquadFilter();hp.type='highpass';hp.frequency.value=6500;
    var gn=ctx.createGain();gn.gain.value=g;s.connect(hp);hp.connect(gn);gn.connect(bus);s.start(t);
  }
  function pluck(m,t,g,d,s){tone({t:t,f:N(m),type:'triangle',g:g,d:d||.5,a:.003,s:s||.35});tone({t:t,f:N(m)*2.01,type:'sine',g:g*.3,d:(d||.5)*.5,a:.002,s:s||.35})}

  /* ---- generative beds: called once per step ---- */
  var idx=2;
  var BED={
    sprinkle:function(i,t){
      var roots=[48,45,41,43];
      if(i%8===0)tone({t:t,f:N(roots[(i/8|0)%4]),type:'sine',g:.17,d:1.2,a:.01,lp:420});
      if(rnd()<.72){idx=Math.max(0,Math.min(PENT.length-1,idx+((rnd()*5|0)-2)));pluck(PENT[idx],t,.085,.5,.3)}
      if(i%2===1)hiss(t,.05,.03);
    },
    pulse:function(i,t){
      var ch=[[57,60,64],[53,57,60],[48,55,64],[55,59,62]];
      if(i%8===0)ch[(i/8|0)%4].forEach(function(m){
        tone({t:t,f:N(m),type:'triangle',g:.05,d:9,a:2.6,lp:900,s:.5,det:-6});tone({t:t,f:N(m),type:'sine',g:.05,d:9,a:2.6,s:.5,det:6})});
      if(i%4===2&&rnd()<.6)tone({t:t,f:N([81,84,88][rnd()*3|0]),type:'sine',g:.03,d:1.8,a:.01,s:.9});
    },
    network:function(i,t){
      if(i%16===0)[50,57,62,64].forEach(function(m,k){tone({t:t,f:N(m),type:'sine',g:.04,d:12,a:3,lp:1200,s:.6,det:k*3})});
      if(rnd()<.2)pluck(DPENT[rnd()*DPENT.length|0],t,.05,.6,.7);
    },
    radar:function(i,t){
      if(i%16===0){tone({t:t,f:N(33),type:'sawtooth',g:.06,d:20,a:4,lp:150});tone({t:t,f:N(45),type:'sine',g:.05,d:20,a:4})}
      if(i%4===0&&rnd()<.5)tone({t:t,f:N(69+[0,3,7,12][rnd()*4|0]),type:'sine',g:.02,d:2.6,a:.4,s:.9});
    }
  };
  /* ---- animation events ---- */
  var EVT={
    chime:function(p){var k=Math.max(0,Math.min(PENT.length-1,Math.round((1-p)*(PENT.length-1))));pluck(PENT[k],ctx.currentTime,.07,.55,.5)},
    beat:function(){var t=ctx.currentTime;tone({t:t,f:78,to:40,type:'sine',g:.42,d:.32,a:.004});tone({t:t+.27,f:64,to:38,type:'sine',g:.26,d:.26,a:.004})},
    recover:function(){var t=ctx.currentTime;pluck(76,t,.08,.5,.6);pluck(83,t+.14,.08,.7,.7)},
    link:function(p){pluck(DPENT[(p|0)%DPENT.length]+((p|0)%3===0?12:0),ctx.currentTime,.06,.6,.7)},
    fix:function(){var t=ctx.currentTime;pluck(81,t,.07,.5,.7);pluck(88,t+.12,.07,.8,.8)},
    ping:function(p){tone({t:ctx.currentTime,f:N(90-16*p),type:'sine',g:.1,d:1.8,a:.004,s:.95})}
  };
  var MINGAP={chime:140,beat:200,link:90,ping:120,recover:300,fix:300};
  function event(type,p){
    if(!on||!ctx||ctx.state!=='running'||!EVT[type])return;
    var now=performance.now();if(lastEv[type]&&now-lastEv[type]<(MINGAP[type]||0))return;lastEv[type]=now;
    EVT[type](p==null?0:p);
  }
  /* ---- transport ---- */
  function tick(){
    if(!on||!ctx)return;var tr=TRACKS[track],dur=60/tr.bpm/tr.div;
    if(nextT<ctx.currentTime)nextT=ctx.currentTime+.05;
    while(nextT<ctx.currentTime+.35){BED[track](stepIdx,nextT);stepIdx++;nextT+=dur}
  }
  function start(){
    if(!ensure())return false;
    ctx.resume();on=true;master.gain.cancelScheduledValues(ctx.currentTime);master.gain.setTargetAtTime(.55,ctx.currentTime,.5);
    stepIdx=0;nextT=0;clearInterval(timer);timer=setInterval(tick,110);tick();return true;
  }
  function stop(){
    on=false;clearInterval(timer);if(!ctx)return;
    master.gain.cancelScheduledValues(ctx.currentTime);master.gain.setTargetAtTime(0,ctx.currentTime,.25);
    var b=bus;setTimeout(function(){try{b.disconnect()}catch(e){}},1500);newBus();
  }
  function setTrack(name){
    if(!TRACKS[name])return;track=name;if(!on||!ctx)return;
    var old=bus,t=ctx.currentTime;old.gain.cancelScheduledValues(t);old.gain.setTargetAtTime(0,t,.35);
    setTimeout(function(){try{old.disconnect()}catch(e){}},2500);newBus();stepIdx=0;nextT=0;
  }
  document.addEventListener('visibilitychange',function(){
    if(!ctx)return;if(document.hidden)ctx.suspend();else if(on)ctx.resume();
  });
  return{start:start,stop:stop,setTrack:setTrack,event:event,tracks:TRACKS,stats:stats,
    isOn:function(){return on},trackName:function(){return TRACKS[track].name},state:function(){return ctx?ctx.state:'none'}};
})();
