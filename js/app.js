(function(){
  var $=function(s,r){return(r||document).querySelector(s)},$$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};
  var lang='ko',store={get:function(k){try{return localStorage.getItem(k)}catch(e){return null}},set:function(k,v){try{localStorage.setItem(k,v)}catch(e){}}};

  /* ---- language ---- */
  function applyLang(){
    document.documentElement.lang=lang;
    $$('[data-ko]').forEach(function(el){
      var v=el.getAttribute('data-'+lang);
      if(v!=null)el.innerHTML=v;
    });
    $('#langBtn').textContent=lang==='ko'?'EN':'KO';
    $('#langBtn').setAttribute('aria-label',lang==='ko'?'View in English':'한국어로 보기');
    buildContacts();
  }
  $('#langBtn').addEventListener('click',function(){lang=lang==='ko'?'en':'ko';store.set('rk-lang',lang);applyLang()});

  /* ---- theme ---- */
  var root=document.documentElement;
  function setTheme(t){root.setAttribute('data-theme',t);store.set('rk-theme',t);
    var m=document.querySelector('meta[name=theme-color]');if(m)m.content=t==='dark'?'#080808':'#F2F2F0'}
  $('#themeBtn').addEventListener('click',function(){
    var cur=root.getAttribute('data-theme')||(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light');
    setTheme(cur==='dark'?'light':'dark');
  });
  var saved=store.get('rk-theme');if(saved)setTheme(saved);
  var savedLang=store.get('rk-lang');if(savedLang==='en'||savedLang==='ko')lang=savedLang;

  /* ---- gravity ---- */
  $('#gravBtn').addEventListener('click',function(){this.textContent=window.rotateGravity()});

  /* ---- contacts (from config) ---- */
  function buildContacts(){
    var box=$('#contactLinks'),cfg=window.SITE||{},ext='<svg class="ext" viewBox="0 0 16 16" aria-hidden="true"><path d="M4 12 12 4M5.5 4H12v6.5"/></svg>';
    var out='';
    if(cfg.github)out+='<a class="big-link" href="https://github.com/'+encodeURIComponent(cfg.github)+'" target="_blank" rel="noopener">GitHub'+ext+'</a>';
    if(cfg.linkedin)out+='<a class="big-link" href="'+cfg.linkedin.replace(/"/g,'')+'" target="_blank" rel="noopener">LinkedIn'+ext+'</a>';
    box.innerHTML=out;
  }

  /* ---- hash router ---- */
  var views=$$('.view');
  function route(){
    var id=(location.hash||'#home').slice(1);
    if(!views.some(function(v){return v.dataset.view===id}))id='home';
    views.forEach(function(v){v.hidden=v.dataset.view!==id;if(v.dataset.view===id)v.scrollTop=0});
    var h=$('.view[data-view="'+id+'"] .display');if(h)h.focus({preventScroll:true});
    document.title=(id==='home'?'':$('.view[data-view="'+id+'"]').getAttribute('aria-label')+' — ')+'Taemin Kim — Product Owner';
  }
  addEventListener('hashchange',route);
  applyLang();route();
})();
