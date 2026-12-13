(function(){
  var $=function(s,r){return(r||document).querySelector(s)},$$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};
  var cfg=window.SITE||{};
  var store={get:function(k){try{return localStorage.getItem(k)}catch(e){return null}},set:function(k,v){try{localStorage.setItem(k,v)}catch(e){}}};

  /* ---------- i18n: English is the markup default, Korean lives in data-ko ---------- */
  $$('[data-ko]').forEach(function(el){el.setAttribute('data-en',el.innerHTML)});
  var T={
    en:{sending:'Sending…',ok:'Thanks — your message was sent.',fillAll:'Please fill in every field.',badMail:'Please enter a valid email address.',wait:'Please wait a moment before sending again.',
        fail:'Could not send from this page. Copy your message and email it directly to ',copied:'Copied.',copyFail:'Copy failed — please select the text and copy it manually.',subject:'Message from the branding site'},
    ko:{sending:'보내는 중…',ok:'감사합니다. 메시지가 전송되었습니다.',fillAll:'모든 항목을 입력해 주세요.',badMail:'올바른 이메일 주소를 입력해 주세요.',wait:'잠시 후 다시 보내 주세요.',
        fail:'이 페이지에서 보내지 못했습니다. 메시지를 복사해 아래 주소로 직접 보내 주세요: ',copied:'복사했습니다.',copyFail:'복사하지 못했습니다. 직접 선택해 복사해 주세요.',subject:'브랜딩 사이트 문의'}
  };
  var lang='en';
  function tr(k){return T[lang][k]}
  function applyLang(){
    document.documentElement.lang=lang;
    $$('[data-ko]').forEach(function(el){var v=el.getAttribute('data-'+lang);if(v!=null)el.innerHTML=v});
    var b=$('#langBtn');b.textContent=lang==='en'?'KO':'EN';b.setAttribute('aria-label',lang==='en'?'한국어로 보기':'View in English');
    buildContacts();refreshFx();if(window.Game)Game.lang(lang);
  }
  $('#langBtn').addEventListener('click',function(){lang=lang==='en'?'ko':'en';store.set('rk-lang',lang);applyLang()});
  var sl=store.get('rk-lang');if(sl==='ko')lang='ko';

  /* ---------- theme ---------- */
  var root=document.documentElement;
  function setTheme(t){root.setAttribute('data-theme',t);store.set('rk-theme',t);var m=document.querySelector('meta[name=theme-color]');if(m)m.content=t==='dark'?'#080808':'#F2F2F0'}
  $('#themeBtn').addEventListener('click',function(){
    var cur=root.getAttribute('data-theme')||(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light');
    setTheme(cur==='dark'?'light':'dark');
  });
  var st=store.get('rk-theme');if(st==='dark'||st==='light')setTheme(st);

  /* ---------- background animation + music ---------- */
  var gravBtn=$('#gravBtn'),musicBtn=$('#musicBtn'),musicLabel=$('#musicLabel');
  gravBtn.addEventListener('click',function(){this.textContent=window.rotateGravity()});
  function refreshFx(){
    var id=FX.get(),d=FX.defs[id],n=FX.order.indexOf(id)+1;
    $('#fxName').textContent=('0'+n+' ')+(lang==='ko'?d.ko:d.en);
    gravBtn.hidden=id!=='sprinkle';
    var on=Sound.isOn();
    musicBtn.setAttribute('aria-pressed',on?'true':'false');
    musicBtn.setAttribute('aria-label',lang==='ko'?(on?'배경 음악 끄기':'배경 음악 켜기'):(on?'Turn background music off':'Play background music'));
    musicBtn.title=lang==='ko'?'배경 음악 (브라우저에서 직접 생성한 오리지널 사운드)':'Background music (original, generated in your browser)';
    musicLabel.hidden=!on;musicLabel.textContent='\u266A '+Sound.trackName();
  }
  function setFx(id){FX.set(id);store.set('rk-fx',id);refreshFx()}
  $('#fxPrev').addEventListener('click',function(){FX.step(-1);store.set('rk-fx',FX.get());refreshFx()});
  $('#fxNext').addEventListener('click',function(){FX.step(1);store.set('rk-fx',FX.get());refreshFx()});
  $('#fxName').addEventListener('click',function(){FX.step(1);store.set('rk-fx',FX.get());refreshFx()});
  musicBtn.addEventListener('click',function(){
    if(Sound.isOn())Sound.stop();else{Sound.setTrack(FX.get());Sound.start()}
    refreshFx();
  });
  var sf=store.get('rk-fx');if(sf&&FX.defs[sf])FX.set(sf);

  /* ---------- contact links ---------- */
  function buildContacts(){
    var ext='<svg class="ext" viewBox="0 0 16 16" aria-hidden="true"><path d="M4 12 12 4M5.5 4H12v6.5"/></svg>',out='';
    if(cfg.github)out+='<a class="big-link sm" href="https://github.com/'+encodeURIComponent(cfg.github)+'" target="_blank" rel="noopener">GitHub'+ext+'</a>';
    if(cfg.linkedin&&/^https:\/\//.test(cfg.linkedin))out+='<a class="big-link sm" href="'+encodeURI(cfg.linkedin)+'" target="_blank" rel="noopener">LinkedIn'+ext+'</a>';
    $('#contactLinks').innerHTML=out;
  }

  /* ---------- contact form ---------- */
  var form=$('#contactForm'),status=$('#fStatus'),send=$('#fSend'),fb=$('#fFallback');
  function setStatus(msg,cls){status.textContent=msg||'';status.className='form-status'+(cls?' '+cls:'')}
  function showFallback(name,email,msg){
    var to=cfg.contactEmail||'';
    $('#fFallbackMsg').textContent=tr('fail')+to;
    var body=msg+'\n\n— '+name+' <'+email+'>';
    $('#fMail').href='mailto:'+to+'?subject='+encodeURIComponent(tr('subject'))+'&body='+encodeURIComponent(body);
    fb.hidden=false;fb._text=body;
  }
  $('#fCopy').addEventListener('click',function(){
    var t=fb._text||'';
    try{navigator.clipboard.writeText(t).then(function(){setStatus(tr('copied'),'ok')},function(){setStatus(tr('copyFail'),'err')})}catch(e){setStatus(tr('copyFail'),'err')}
  });
  form.addEventListener('submit',function(e){
    e.preventDefault();
    var name=$('#fName').value.trim(),email=$('#fEmail').value.trim(),msg=$('#fMsg').value.trim();
    fb.hidden=true;
    if($('#fHoney').value){setStatus(tr('ok'),'ok');return}               // honeypot: bots only
    if(!name||!email||!msg){setStatus(tr('fillAll'),'err');return}
    if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)){setStatus(tr('badMail'),'err');return}
    var last=+store.get('rk-last-send')||0;
    if(Date.now()-last<30000){setStatus(tr('wait'),'err');return}
    if(!cfg.formEndpoint){showFallback(name,email,msg);return}
    send.disabled=true;setStatus(tr('sending'));
    var ctrl=window.AbortController?new AbortController():null,timer=setTimeout(function(){ctrl&&ctrl.abort()},15000);
    fetch(cfg.formEndpoint,{method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json'},
      body:JSON.stringify({name:name,email:email,message:msg,_subject:'[Branding site] Message from '+name,_template:'table',_captcha:'false'}),
      signal:ctrl?ctrl.signal:undefined})
    .then(function(r){return r.json().then(function(j){return{ok:r.ok,j:j}})})
    .then(function(x){
      if(x.ok&&(x.j.success===true||x.j.success==='true')){store.set('rk-last-send',String(Date.now()));setStatus(tr('ok'),'ok');form.reset()}
      else throw new Error('rejected');
    })
    .catch(function(){setStatus('','');showFallback(name,email,msg)})
    .then(function(){clearTimeout(timer);send.disabled=false});
  });

  /* ---------- lightbox ---------- */
  var lb=$('#lightbox'),lbImg=$('img',lb);
  $$('.shot img').forEach(function(img){img.addEventListener('click',function(){lbImg.src=img.src;lbImg.alt=img.alt;lb.hidden=false})});
  function closeLb(){lb.hidden=true;lbImg.removeAttribute('src')}
  lb.addEventListener('click',closeLb);addEventListener('keydown',function(e){if(e.key==='Escape'&&!lb.hidden)closeLb()});

  /* ---------- hash router ---------- */
  var views=$$('.view'),titles={about:'About',product:'Product',game:'Game',contact:'Contact'};
  function route(){
    var id=(location.hash||'#home').slice(1);
    if(!views.some(function(v){return v.dataset.view===id}))id='home';
    views.forEach(function(v){v.hidden=v.dataset.view!==id;if(v.dataset.view===id)v.scrollTop=0});
    document.body.setAttribute('data-page',id);
    if(window.Game)Game.route(id);
    var h=$('.view[data-view="'+id+'"] .display');if(h)h.focus({preventScroll:true});
    document.title=(titles[id]?titles[id]+' — ':'')+'Ralph Taemin Kim — Product Owner';
  }
  addEventListener('hashchange',route);
  applyLang();route();
})();
