/* All Green! — a tap/click-only mini game about keeping a camera fleet healthy (HealthPro theme).
   - DOM buttons only: no extra canvas, no images, no audio. The site's background music keeps playing as it is.
   - Static labels live in index.html (data-ko). Dynamic strings (site names, panel, results) live in L below (EN/KO).
   - Public HealthPro actions only: firmware update, reboot, PoE power-cycle, remote configuration. Sites are fictional. */
(function(){
  var root=document.getElementById('gm');if(!root)return;
  var $=function(id){return document.getElementById(id)};
  var DUR=60,NS=4,NC=6,PEN=3,UP_T=1.6,FIX_T=1.2,ESC=9,CAP=14;     // seconds / counts
  var W={ok:1,old:.75,busy:.75,bad:0};                              // availability weight per state
  var GL={ok:'✓',old:'↑',bad:'!',busy:'…'};          // badge glyphs (state is never colour-only)
  var ICON='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 4.5h18"/><path d="M6 4.5a6 6 0 0 0 12 0"/><circle cx="12" cy="9.5" r="1.7"/></svg><i></i>';

  /* Each fault has ONE icon and colour, shown on the symptom badge and on its fix button: players match the picture instead of reading. */
  var SVG='<svg viewBox="0 0 24 24" aria-hidden="true">';
  var FIX=[ // [colour, icon]: 0 reboot, 1 PoE power-cycle, 2 remote config
    ['#7C3AED',SVG+'<path d="M12 3v8"/><path d="M6.3 6.6a8 8 0 1 0 11.4 0"/></svg>'],
    ['#0891B2',SVG+'<path d="M13 2 5 13.5h6L10 22l9-12.5h-6z"/></svg>'],
    ['#DB2777',SVG+'<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/></svg>']
  ];
  var L={
    en:{
      sites:['Retail Mall','Port Terminal','City Hotel','Campus'],cam:'Camera {n}',
      st:{ok:'Healthy',old:'Outdated firmware',bad:'Fault',busy:'Working'},
      idle:'Tap a red camera to start a remote diagnosis.',
      diag:'{site} · Camera {n}',
      sym:['The device does not respond.','PoE power is unstable.','Settings differ from the site profile.'],
      symS:['No response','Power unstable','Wrong settings'],pick:'Tap the matching icon',act:['Reboot','PoE power-cycle','Remote config'],
      wrong:'Not the right fix. −{s} s',
      sTitle:'All Green!',
      sBody:'Keep 24 cameras at 4 sites healthy for 60 seconds. Update outdated firmware, diagnose faults remotely, then reboot, power-cycle or reconfigure.',
      go:'Start',again:'Play again',
      rTitle:'Shift complete',
      rLine:'Uptime {u}% · Fixed {f} · Wrong {w}',rScore:'Score {s}',best:'New best!',
      msg:{S:'Flawless fleet. No truck roll needed.',A:'Solid shift. The fleet stayed healthy.',B:'Rough shift. Clear faults faster next time.'}
    },
    ko:{
      sites:['쇼핑몰','항만 터미널','시티 호텔','캠퍼스'],cam:'카메라 {n}',
      st:{ok:'정상',old:'펌웨어 구버전',bad:'장애',busy:'조치 중'},
      idle:'빨간 카메라를 눌러 원격 진단을 시작하세요.',
      diag:'{site} · 카메라 {n}',
      sym:['장비가 응답하지 않습니다.','PoE 전원이 불안정합니다.','설정이 현장 기준과 다릅니다.'],
      symS:['응답 없음','전원 불안정','설정 오류'],pick:'같은 아이콘을 누르세요',act:['재부팅','PoE 재시작','원격 설정'],
      wrong:'맞지 않는 조치입니다. −{s}초',
      sTitle:'올 그린!',
      sBody:'4개 현장의 카메라 24대를 60초 동안 정상으로 지키세요. 구버전 펌웨어를 업데이트하고, 장애는 원격으로 진단한 뒤 재부팅·PoE 재시작·원격 설정으로 해결합니다.',
      go:'시작',again:'다시 하기',
      rTitle:'근무 종료',
      rLine:'가동률 {u}% · 조치 {f}건 · 오답 {w}회',rScore:'점수 {s}',best:'최고 기록!',
      msg:{S:'완벽한 관제입니다. 출동이 필요 없었어요.',A:'안정적인 근무였습니다. 장비를 건강하게 지켰어요.',B:'아슬아슬했습니다. 다음엔 장애를 더 빨리 처리해 보세요.'}
    }
  };
  var lang='en';
  function s(k){return L[lang][k]}
  function f(str,o){return str.replace(/\{(\w+)\}/g,function(_,k){return o[k]})}

  var elT=$('gmTime'),elU=$('gmUp'),elF=$('gmFix'),elB=$('gmBest'),board=$('gmBoard'),panel=$('gmPanel'),ov=$('gmOv');
  var cams=[],sites=[],sel=-1,run=false,raf=0,last=0;
  var t=0,den=0,acc=0,fixes=0,wrong=0,spawnIn=0,ovMode='start',result=null,warn=false,shown={};

  var store={get:function(k){try{return localStorage.getItem(k)}catch(e){return null}},set:function(k,v){try{localStorage.setItem(k,v)}catch(e){}}};
  var best=+store.get('rk-game-best')||0;

  /* ---------- board ---------- */
  function build(){
    var h='';
    for(var si=0;si<NS;si++){
      h+='<div class="gm-site"><div class="gm-sh"><b data-site="'+si+'"></b><span data-h="'+si+'"></span></div><div class="gm-cams">';
      for(var ci=0;ci<NC;ci++)h+='<button type="button" class="cam is-ok" data-i="'+(si*NC+ci)+'">'+ICON+'</button>';
      h+='</div></div>';
    }
    board.innerHTML=h;
    var bs=board.querySelectorAll('.cam');
    for(var i=0;i<bs.length;i++)cams.push({i:i,s:(i/NC)|0,n:(i%NC)+1,el:bs[i],st:'ok',sym:-1,age:0,left:0,dur:0});
    var hs=board.querySelectorAll('[data-h]'),ns=board.querySelectorAll('[data-site]');
    for(i=0;i<NS;i++)sites.push({h:hs[i],n:ns[i]});
  }
  function label(c){return L[lang].sites[c.s]+', '+f(s('cam'),{n:c.n})+': '+L[lang].st[c.st]}
  function paint(c){
    c.el.className='cam is-'+c.st+(sel===c.i?' sel':'');
    c.el.setAttribute('data-g',GL[c.st]);
    c.el.setAttribute('aria-label',label(c));
    if(c.st==='busy')c.el.style.setProperty('--d',c.dur+'s');
    var k=0;for(var i=c.s*NC;i<c.s*NC+NC;i++)if(cams[i].st==='ok')k++;
    sites[c.s].h.textContent=k+'/'+NC;
  }
  function paintAll(){
    for(var i=0;i<NS;i++)sites[i].n.textContent=L[lang].sites[i];
    for(i=0;i<cams.length;i++)paint(cams[i]);
  }
  function setSt(c,st){c.st=st;c.age=0;paint(c)}

  /* ---------- diagnosis panel ---------- */
  function renderPanel(){
    var c=sel>=0?cams[sel]:null;
    if(!c||c.st!=='bad'){sel=-1;panel.className='gm-panel';panel.innerHTML='<p class="gm-idle">'+s('idle')+'</p>';return}
    var k=FIX[c.sym];
    var h='<h4>'+f(s('diag'),{site:L[lang].sites[c.s],n:c.n})+'</h4>'+
      '<div class="gm-diag"><div class="gm-sym" data-s="'+c.sym+'" style="--k:'+k[0]+'" role="img" aria-label="'+s('sym')[c.sym]+'">'+k[1]+'<b>'+s('symS')[c.sym]+'</b></div>'+
      '<span class="gm-pick">'+s('pick')+'</span></div><div class="gm-acts">';
    for(var a=0;a<3;a++)h+='<button type="button" class="act" data-a="'+a+'" style="--k:'+FIX[a][0]+'">'+FIX[a][1]+'<span>'+s('act')[a]+'</span></button>';
    h+='</div>';
    if(warn)h+='<p class="gm-warn">'+f(s('wrong'),{s:PEN})+'</p>';
    panel.className='gm-panel is-open'+(warn?' shake':'');
    panel.innerHTML=h;warn=false;
  }
  function select(i){var p=sel;sel=i;if(p>=0)paint(cams[p]);if(i>=0)paint(cams[i]);renderPanel()}

  /* ---------- input: click / tap only ---------- */
  board.addEventListener('click',function(e){
    if(!run)return;var b=e.target.closest?e.target.closest('.cam'):null;if(!b)return;
    var c=cams[+b.getAttribute('data-i')];
    if(c.st==='old'){c.st='busy';c.dur=c.left=UP_T;c.next='ok';fixes++;paint(c)}          // firmware update
    else if(c.st==='bad')select(c.i);                                              // open remote diagnosis
  });
  panel.addEventListener('click',function(e){
    if(!run||sel<0)return;var b=e.target.closest?e.target.closest('[data-a]'):null;if(!b)return;
    var c=cams[sel];if(c.st!=='bad')return;
    if(+b.getAttribute('data-a')===c.sym){c.st='busy';c.dur=c.left=FIX_T;c.next='ok';fixes++;sel=-1;paint(c);renderPanel()}
    else{wrong++;t+=PEN;warn=true;renderPanel()}
  });

  /* ---------- game loop ---------- */
  function spawn(){
    var ok=[],ab=0,i;
    for(i=0;i<cams.length;i++){if(cams[i].st==='ok')ok.push(cams[i]);else if(cams[i].st==='old'||cams[i].st==='bad')ab++}
    if(!ok.length||ab>=CAP)return;
    var c=ok[Math.random()*ok.length|0];
    if(Math.random()<.55){setSt(c,'old')}else{c.sym=Math.random()*3|0;setSt(c,'bad')}
  }
  function hud(){
    var tl=Math.max(0,Math.ceil(DUR-t)),u=den>0?Math.round(acc/den*100):100;
    if(shown.t!==tl){shown.t=tl;elT.textContent=tl}
    if(shown.u!==u){shown.u=u;elU.textContent=u+'%'}
    if(shown.f!==fixes){shown.f=fixes;elF.textContent=fixes}
  }
  function loop(ts){
    if(!run)return;raf=requestAnimationFrame(loop);
    var dt=Math.min(.1,Math.max(0,(ts-last)/1000));last=ts;t+=dt;den+=dt;
    var sum=0,i,c;
    for(i=0;i<cams.length;i++){c=cams[i];sum+=W[c.st];
      if(c.st==='busy'){c.left-=dt;if(c.left<=0)setSt(c,c.next)}
      else if(c.st==='old'){c.age+=dt;if(c.age>ESC){c.sym=Math.random()*3|0;setSt(c,'bad')}}}   // ignored outdated firmware becomes a fault
    acc+=dt*sum/cams.length;
    spawnIn-=dt;if(spawnIn<=0){spawn();spawnIn=(1.45-.9*Math.min(1,t/DUR))*(.75+Math.random()*.5)}
    hud();
    if(t>=DUR)finish();
  }

  /* ---------- flow ---------- */
  function fps(n){if(window.FX&&FX.setFps)FX.setFps(n)}
  function resetState(){
    for(var i=0;i<cams.length;i++){var c=cams[i];c.st='ok';c.sym=-1;c.age=0;c.left=0}
    sel=-1;t=den=acc=fixes=wrong=0;spawnIn=.8;warn=false;shown={};
    paintAll();renderPanel();hud();elB.textContent=best?best.toLocaleString():'–';
  }
  function start(){
    resetState();ovMode='play';ov.hidden=true;run=true;last=performance.now();
    fps(30);                                       // lighter background while playing; it keeps running
    try{root.scrollIntoView({block:'start',behavior:'smooth'})}catch(e){}
    raf=requestAnimationFrame(loop);
  }
  function halt(){run=false;cancelAnimationFrame(raf);fps(0)}
  function finish(){
    halt();select(-1);
    var u=den>0?Math.round(acc/den*100):0,score=Math.max(0,u*10+fixes*20-wrong*30),g=u>=90?'S':u>=75?'A':'B',isBest=score>best;
    if(isBest){best=score;store.set('rk-game-best',String(score))}
    elB.textContent=best.toLocaleString();
    result={u:u,f:fixes,w:wrong,score:score,g:g,isBest:isBest};
    showOv('result');
  }
  function showOv(mode){
    ovMode=mode;var h;
    if(mode==='start'){
      h='<h3 class="gm-ov-t">'+s('sTitle')+'</h3><p>'+s('sBody')+'</p><button type="button" class="btn" data-go>'+s('go')+'</button>';
    }else{
      var r=result;
      h='<div class="gm-grade">'+r.g+'</div><h3 class="gm-ov-t">'+s('rTitle')+'</h3>'+
        '<p>'+f(s('rLine'),{u:r.u,f:r.f,w:r.w})+'</p>'+
        '<p><b>'+f(s('rScore'),{s:r.score.toLocaleString()})+'</b>'+(r.isBest?' <em class="gm-best">'+s('best')+'</em>':'')+'</p>'+
        '<p class="gm-msg">'+s('msg')[r.g]+'</p><button type="button" class="btn" data-go>'+s('again')+'</button>';
    }
    ov.innerHTML=h;ov.hidden=false;
  }
  ov.addEventListener('click',function(e){var b=e.target.closest?e.target.closest('[data-go]'):null;if(b)start()});

  /* ---------- hooks used by app.js ---------- */
  window.Game={
    lang:function(l){
      lang=l==='ko'?'ko':'en';paintAll();renderPanel();if(!ov.hidden)showOv(ovMode==='result'?'result':'start');
    },
    route:function(id){
      if(id==='game')return;
      if(run)halt();                               // leaving the page ends the round
      if(ovMode!=='start'||ov.hidden){resetState();showOv('start')}
    }
  };

  build();resetState();showOv('start');
})();
