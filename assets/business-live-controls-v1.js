
(function(){
  'use strict';

  const container = document.getElementById('liveVideosContainer');
  if(!container) return;

  const RADIO_HOSTS = [
    'https://de1.api.radio-browser.info',
    'https://nl1.api.radio-browser.info',
    'https://at1.api.radio-browser.info'
  ];

  let radioRows = [];
  let radioFiltered = [];
  let radioVisible = 72;
  let radioStatus = 'all';
  let radioLoaded = false;

  const RADIO_CACHE_KEY = 'sakakerRadioCacheV4';
  const RADIO_CACHE_TTL = 30 * 60 * 1000;

  function readRadioCache(){
    try{
      const raw = localStorage.getItem(RADIO_CACHE_KEY);
      if(!raw) return null;

      const data = JSON.parse(raw);

      if(
        !data ||
        !Array.isArray(data.rows) ||
        Date.now() - Number(data.time || 0) > RADIO_CACHE_TTL
      ){
        return null;
      }

      return data.rows;
    }catch(e){
      return null;
    }
  }

  function writeRadioCache(rows){
    try{
      localStorage.setItem(
        RADIO_CACHE_KEY,
        JSON.stringify({
          time:Date.now(),
          rows:Array.isArray(rows) ? rows : []
        })
      );
    }catch(e){}
  }

  function clearRadioCache(){
    try{
      localStorage.removeItem(RADIO_CACHE_KEY);
    }catch(e){}
  }

  const isEn = () => document.documentElement.lang === 'en';

  function normalize(v){
    return String(v || '')
      .normalize('NFD')
      .replace(/\p{Diacritic}/gu,'')
      .toLowerCase()
      .replace(/\s+/g,' ')
      .trim();
  }

  function countryName(code,fallback){
    if(!code) return fallback || '—';
    try{
      return new Intl.DisplayNames(
        [isEn() ? 'en' : 'ar'],
        {type:'region'}
      ).of(code) || fallback || code;
    }catch(e){
      return fallback || code;
    }
  }

  async function radioFetch(path){
    let err;
    for(const host of RADIO_HOSTS){
      try{
        const r = await fetch(host + path,{cache:'no-store'});
        if(!r.ok) throw new Error('HTTP ' + r.status);
        return await r.json();
      }catch(e){
        err = e;
      }
    }
    throw err || new Error('Radio unavailable');
  }

  function buildTabs(){
    if(document.getElementById('sakLiveMediaTabs')) return;

    const tabs = document.createElement('div');
    tabs.id = 'sakLiveMediaTabs';

    const videoBtn = document.createElement('button');
    videoBtn.type = 'button';
    videoBtn.id = 'sakLiveVideoTab';
    videoBtn.className = 'sak-live-media-tab active';

    const radioBtn = document.createElement('button');
    radioBtn.type = 'button';
    radioBtn.id = 'sakLiveRadioTab';
    radioBtn.className = 'sak-live-media-tab';

    tabs.append(videoBtn,radioBtn);
    container.insertBefore(tabs,container.firstChild);

    const videoPanel = document.createElement('div');
    videoPanel.id = 'sakLiveVideoPanel';

    ['sakGlobalLiveHeader','sakGlobalLiveResults','sakGlobalMoreBtn']
      .forEach(id=>{
        const n = document.getElementById(id);
        if(n) videoPanel.appendChild(n);
      });

    tabs.insertAdjacentElement('afterend',videoPanel);

    const radioPanel = document.createElement('div');
    radioPanel.id = 'sakLiveRadioPanel';
    videoPanel.insertAdjacentElement('afterend',radioPanel);
    buildRadioUI(radioPanel);

    videoBtn.onclick = ()=>{
      videoBtn.classList.add('active');
      radioBtn.classList.remove('active');
      videoPanel.style.display = 'block';
      radioPanel.style.display = 'none';
    };

    radioBtn.onclick = async ()=>{
      radioBtn.classList.add('active');
      videoBtn.classList.remove('active');
      videoPanel.style.display = 'none';
      radioPanel.style.display = 'block';
      if(!radioLoaded) await loadRadio();
    };

    applyLanguage();
  }

  function buildRadioUI(panel){
    panel.innerHTML = `
      <div id="sakRadioHeader">
        <div id="sakRadioTitle"></div>
        <div id="sakRadioSearchRow">
          <input id="sakRadioSearch" type="search" autocomplete="off">
          <button id="sakRadioSearchBtn" type="button"></button>
        </div>
        <div id="sakRadioFilterRow">
          <select id="sakRadioCountry"><option value=""></option></select>
          <select id="sakRadioLanguage"><option value=""></option></select>
          <button id="sakRadioRefresh" type="button"></button>
        </div>
        <div id="sakRadioStatusFilters">
          <button class="sak-radio-filter active" data-filter="all" data-ar="الكل" data-en="All"></button>
          <button class="sak-radio-filter" data-filter="online" data-ar="🟢 يعمل" data-en="🟢 Online"></button>
          <button class="sak-radio-filter" data-filter="external" data-ar="🟡 خارجي" data-en="🟡 External"></button>
          <button class="sak-radio-filter" data-filter="offline" data-ar="🔴 متوقف" data-en="🔴 Offline"></button>
        </div>
        <div id="sakRadioMeta"></div>
      </div>

      <div id="sakRadioPlayer">
        <div id="sakRadioNowIcon">📻</div>
        <div id="sakRadioNowText">
          <div id="sakRadioNowName"></div>
          <div id="sakRadioNowSub"></div>
        </div>
        <audio id="sakRadioAudio" controls preload="none"></audio>
        <a id="sakRadioOpenExternal" target="_blank" rel="noopener"></a>
      </div>

      <div id="sakRadioResults"></div>
      <button id="sakRadioMore" type="button"></button>
    `;

    document.getElementById('sakRadioSearchBtn').onclick = ()=>{
      radioVisible = 72;
      applyRadioFilters();
    };

    document.getElementById('sakRadioSearch').addEventListener('keydown',e=>{
      if(e.key === 'Enter'){
        e.preventDefault();
        radioVisible = 72;
        applyRadioFilters();
      }
    });

    document.getElementById('sakRadioCountry').onchange =
    document.getElementById('sakRadioLanguage').onchange = ()=>{
      radioVisible = 72;
      applyRadioFilters();
    };

    document.getElementById('sakRadioRefresh').onclick = async ()=>{
      clearRadioCache();
      radioLoaded = false;
      radioRows = [];
      radioFiltered = [];
      radioVisible = 72;
      await loadRadio();
    };

    document.querySelectorAll('.sak-radio-filter').forEach(btn=>{
      btn.onclick = ()=>{
        radioStatus = btn.dataset.filter;
        document.querySelectorAll('.sak-radio-filter')
          .forEach(b=>b.classList.toggle('active',b===btn));
        radioVisible = 72;
        applyRadioFilters();
      };
    });

    document.getElementById('sakRadioMore').onclick = ()=>{
      radioVisible += 72;
      renderRadio();
    };
  }

  async function loadRadio(){
    const meta = document.getElementById('sakRadioMeta');

    const cached = readRadioCache();

    if(cached && cached.length){
      radioRows = cached;
      radioLoaded = true;
      buildRadioSelects();
      applyRadioFilters();

      meta.textContent = isEn()
        ? 'Fast cached list — refresh for the newest station checks.'
        : 'قائمة سريعة محفوظة — اضغط تحديث لأحدث فحص للمحطات.';

      return;
    }

    meta.textContent = isEn()
      ? 'Loading the best currently checked radio stations…'
      : 'جاري تحميل أفضل محطات الراديو التي تم فحصها…';

    try{
      const data = await radioFetch(
        '/json/stations/search?hidebroken=true&order=clickcount&reverse=true&limit=500'
      );

      radioRows = Array.isArray(data) ? data : [];
      radioLoaded = true;

      writeRadioCache(radioRows);

      buildRadioSelects();
      applyRadioFilters();

      meta.textContent = isEn()
        ? `${radioRows.length} checked stations loaded`
        : `تم تحميل ${radioRows.length} محطة مفحوصة`;

    }catch(e){
      meta.textContent = isEn()
        ? 'Worldwide radio service is temporarily unavailable.'
        : 'خدمة الراديو العالمية غير متاحة مؤقتًا.';

      document.getElementById('sakRadioResults').innerHTML =
        `<div id="sakRadioEmpty">${
          isEn() ? 'Unable to load stations now.' : 'تعذر تحميل المحطات الآن.'
        }</div>`;
    }
  }

  function buildRadioSelects(){
    const country = document.getElementById('sakRadioCountry');
    const language = document.getElementById('sakRadioLanguage');

    const countryVal = country.value;
    const languageVal = language.value;

    const countries = [...new Set(
      radioRows.map(s=>String(s.countrycode||'').trim()).filter(Boolean)
    )].sort();

    const languages = [...new Set(
      radioRows.flatMap(s=>
        String(s.languagecodes||s.language||'')
          .split(',').map(x=>x.trim()).filter(Boolean)
      )
    )].sort();

    country.innerHTML = '<option value=""></option>';
    countries.forEach(code=>{
      const o = document.createElement('option');
      o.value = code;
      o.textContent = countryName(code,code);
      country.appendChild(o);
    });

    language.innerHTML = '<option value=""></option>';
    languages.forEach(code=>{
      const o = document.createElement('option');
      o.value = code;
      o.textContent = code;
      language.appendChild(o);
    });

    if(countries.includes(countryVal)) country.value = countryVal;
    if(languages.includes(languageVal)) language.value = languageVal;

    applyLanguage();
  }

  function radioState(s){
    const ok = Number(s.lastcheckok || 0) === 1;
    const url = String(s.url_resolved || s.url || '');
    if(ok && url.startsWith('https://')) return 'online';
    if(ok) return 'external';
    return 'offline';
  }

  function applyRadioFilters(){
    const needle = normalize(document.getElementById('sakRadioSearch').value);
    const country = document.getElementById('sakRadioCountry').value;
    const language = document.getElementById('sakRadioLanguage').value;

    radioFiltered = radioRows.filter(s=>{
      if(country && String(s.countrycode||'') !== country) return false;

      if(language){
        const langs = String(s.languagecodes||s.language||'')
          .split(',').map(x=>x.trim());
        if(!langs.includes(language)) return false;
      }

      if(needle){
        const hay = normalize([
          s.name,s.country,s.countrycode,s.state,s.language,s.tags,s.codec
        ].join(' '));
        if(!hay.includes(needle)) return false;
      }

      if(radioStatus !== 'all' && radioState(s) !== radioStatus) return false;
      return true;
    });

    renderRadio();
  }

  function radioCard(s){
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'sak-radio-card';

    const state = radioState(s);

    let logo;
    if(s.favicon){
      logo = document.createElement('img');
      logo.className = 'sak-radio-logo';
      logo.src = s.favicon;
      logo.alt = '';
      logo.loading = 'lazy';
      logo.onerror = ()=>{
        const f = document.createElement('div');
        f.className = 'sak-radio-logo-fallback';
        f.textContent = '📻';
        logo.replaceWith(f);
      };
    }else{
      logo = document.createElement('div');
      logo.className = 'sak-radio-logo-fallback';
      logo.textContent = '📻';
    }

    const name = document.createElement('div');
    name.className = 'sak-radio-name';
    name.textContent = s.name || (isEn()?'Radio':'إذاعة');

    const country = document.createElement('div');
    country.className = 'sak-radio-country';
    country.textContent =
      countryName(s.countrycode,s.country) + (s.codec?' · '+s.codec:'');

    const status = document.createElement('div');
    status.className = 'sak-radio-state ' + (
      state==='online'?'sak-radio-online':
      state==='external'?'sak-radio-external':'sak-radio-offline'
    );
    status.textContent =
      state==='online' ? (isEn()?'🟢 Plays here':'🟢 يعمل هنا') :
      state==='external' ? (isEn()?'🟡 External':'🟡 فتح خارجي') :
      (isEn()?'🔴 Last check failed':'🔴 آخر فحص متوقف');

    card.append(logo,name,country,status);
    card.onclick = ()=>playRadio(s);

    return card;
  }

  function playRadio(s){
    const audio = document.getElementById('sakRadioAudio');
    const nowName = document.getElementById('sakRadioNowName');
    const nowSub = document.getElementById('sakRadioNowSub');
    const external = document.getElementById('sakRadioOpenExternal');

    const url = String(s.url_resolved || s.url || '');

    nowName.textContent = s.name || (isEn()?'Radio':'إذاعة');
    nowSub.textContent =
      countryName(s.countrycode,s.country) +
      ' · ' + (s.codec || 'stream') +
      (s.bitrate ? ' · '+s.bitrate+' kbps' : '');

    external.href = s.homepage || url || '#';
    external.textContent = isEn() ? '↗ Open externally' : '↗ فتح خارجي';

    if(url.startsWith('https://') && Number(s.lastcheckok||0)===1){
      external.style.display = 'none';
      try{audio.pause()}catch(e){}
      audio.src = url;
      audio.load();
      audio.play().catch(()=>{});
    }else{
      try{audio.pause()}catch(e){}
      audio.removeAttribute('src');
      audio.load();
      external.style.display = 'flex';
    }
  }

  function renderRadio(){
    const results = document.getElementById('sakRadioResults');
    const more = document.getElementById('sakRadioMore');
    const meta = document.getElementById('sakRadioMeta');

    results.innerHTML = '';

    const rows = radioFiltered.slice(0,radioVisible);

    if(!rows.length){
      results.innerHTML =
        `<div id="sakRadioEmpty">${
          isEn() ? 'No stations match your filters.' : 'لا توجد محطات مطابقة للبحث.'
        }</div>`;
    }else{
      rows.forEach(s=>results.appendChild(radioCard(s)));
    }

    more.style.display = radioFiltered.length > radioVisible ? 'block' : 'none';
    more.textContent = isEn() ? 'Show more stations' : 'عرض المزيد من المحطات';

    meta.textContent = isEn()
      ? `Worldwide radio: ${radioFiltered.length} matching stations · broken stations stay visible`
      : `الراديو العالمي: ${radioFiltered.length} محطة مطابقة · المحطات المتوقفة تبقى ظاهرة`;
  }

  function applyLanguage(){
    const videoTab = document.getElementById('sakLiveVideoTab');
    const radioTab = document.getElementById('sakLiveRadioTab');

    if(videoTab) videoTab.textContent = isEn() ? '📺 Live TV' : '📺 القنوات المباشرة';
    if(radioTab) radioTab.textContent = isEn() ? '📻 Worldwide Radio' : '📻 الراديو العالمي';

    const title = document.getElementById('sakRadioTitle');
    if(title) title.textContent = isEn() ? '📻 Worldwide Radio Directory' : '📻 دليل الراديو العالمي';

    const search = document.getElementById('sakRadioSearch');
    if(search) search.placeholder = isEn()
      ? 'Search station, country or genre…'
      : 'ابحث عن إذاعة أو دولة أو نوع…';

    const searchBtn = document.getElementById('sakRadioSearchBtn');
    if(searchBtn) searchBtn.textContent = isEn() ? '🔎 Search' : '🔎 بحث';

    const refresh = document.getElementById('sakRadioRefresh');
    if(refresh) refresh.textContent = isEn() ? '↻ Refresh' : '↻ تحديث';

    document.querySelectorAll('.sak-radio-filter').forEach(btn=>{
      btn.textContent = isEn() ? btn.dataset.en : btn.dataset.ar;
    });

    const country = document.getElementById('sakRadioCountry');
    if(country && country.options[0])
      country.options[0].textContent = isEn() ? 'All countries' : 'كل الدول';

    const language = document.getElementById('sakRadioLanguage');
    if(language && language.options[0])
      language.options[0].textContent = isEn() ? 'All languages' : 'كل اللغات';

    const nowName = document.getElementById('sakRadioNowName');
    const nowSub = document.getElementById('sakRadioNowSub');
    if(nowName && !nowName.textContent)
      nowName.textContent = isEn() ? 'Choose a station' : 'اختر محطة';
    if(nowSub && !nowSub.textContent)
      nowSub.textContent = isEn() ? 'The player will appear here' : 'سيظهر تشغيل الراديو هنا';
  }

  function wireGlobalPlayer(){
    const overlay = document.getElementById('sakGlobalPlayerOverlay');
    if(!overlay || overlay.dataset.sakTopFixed==='1') return;

    overlay.dataset.sakTopFixed = '1';

    const sync = ()=>{
      const open = getComputedStyle(overlay).display !== 'none';
      document.body.classList.toggle('sak-global-player-open',open);
    };

    new MutationObserver(sync).observe(
      overlay,
      {attributes:true,attributeFilter:['style','class']}
    );

    sync();
  }

  function initialize(){
    container.querySelectorAll(':scope > .live-video')
      .forEach(card=>card.style.display='none');

    buildTabs();
    wireGlobalPlayer();
    applyLanguage();
  }

  initialize();

  [150,600,1600].forEach(ms=>{
    setTimeout(()=>{
      buildTabs();
      wireGlobalPlayer();
    },ms);
  });

  new MutationObserver(applyLanguage).observe(
    document.documentElement,
    {attributes:true,attributeFilter:['lang','dir']}
  );

})();

// sakaker-live-v7-js

(()=>{'use strict';
 const $=id=>document.getElementById(id);
 const en=()=>document.documentElement.lang==='en';
 const livePopup=$('livePopup'),header=$('sakGlobalLiveHeader'),playerBox=$('sakGlobalPlayerBox');

 // تأكيد أن الواجهة تبدأ دائمًا في كل القنوات فقط.
 const groups=$('sakLiveOwnershipGroups');
 if(groups) groups.setAttribute('aria-hidden','true');
 const official=$('sakOfficialSources');
 if(official){official.open=true;official.style.removeProperty('display');}

 // أدوات القائمة + إرشاد التدوير.
 if(header && !$('sakLiveV7Tools')){
   const tools=document.createElement('div');tools.id='sakLiveV7Tools';
   const full=document.createElement('button');full.id='sakLiveDirectoryFullscreen';full.type='button';
   const hint=document.createElement('div');hint.id='sakLiveRotateHint';
   tools.append(full);
   const title=$('sakGlobalLiveTitle');
   if(title) title.after(tools,hint); else header.prepend(tools,hint);

   const setLabels=()=>{
     full.textContent=en()?'⛶ Full screen':'⛶ ملء الشاشة';
     full.setAttribute('aria-label',full.textContent.replace('⛶ ','') );
     hint.textContent=en()?'📱 For the best mobile view, rotate your phone to landscape. The channel list remains available.':'📱 لأفضل مشاهدة على الجوال دوّر الهاتف للوضع الأفقي؛ وتبقى قائمة القنوات متاحة.';
   };
   new MutationObserver(setLabels).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});setLabels();
   full.addEventListener('click',async()=>{
     try{
       if(!document.fullscreenElement){
         await (livePopup?.requestFullscreen?.()||livePopup?.webkitRequestFullscreen?.());
         try{await screen.orientation?.lock?.('landscape');}catch(_){}
       }else{
         try{screen.orientation?.unlock?.();}catch(_){}
         await (document.exitFullscreen?.()||document.webkitExitFullscreen?.());
       }
     }catch(_){}
   });
 }

 // زر ملء الشاشة للمشغل نفسه.
 if(playerBox && !$('sakGlobalFullscreen')){
   const actions=$('sakGlobalPlayerActions');
   const full=document.createElement('button');full.id='sakGlobalFullscreen';full.type='button';
   const setLabel=()=>{full.textContent=en()?'⛶ Full screen':'⛶ ملء الشاشة';};
   setLabel();new MutationObserver(setLabel).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
   actions?.append(full);
   full.addEventListener('click',async()=>{
     try{
       if(document.fullscreenElement===playerBox){
         try{screen.orientation?.unlock?.();}catch(_){}
         await document.exitFullscreen?.();
       }else{
         await (playerBox.requestFullscreen?.()||playerBox.webkitRequestFullscreen?.());
         try{await screen.orientation?.lock?.('landscape');}catch(_){}
       }
     }catch(_){}
   });
 }

 // الفحص يبقى صامتًا: أخفِ فقط رسائل الانتظار، واترك أخطاء التشغيل الفعلية تظهر.
 const message=$('sakGlobalPlayerMessage');
 if(message){
   const observer=new MutationObserver(()=>{
     const t=(message.textContent||'').trim().toLowerCase();
     if(t.includes('جاري فحص')||t.includes('checking the best available stream')){
       message.textContent='';message.style.display='none';
     }
   });
   observer.observe(message,{childList:true,subtree:true,characterData:true});
 }

 // لا نظهر رسائل التحميل/الفحص المؤقتة في سطر معلومات الدليل.
 const meta=$('sakGlobalLiveMeta');
 if(meta){
   const observer=new MutationObserver(()=>{
     const t=(meta.textContent||'').trim().toLowerCase();
     if(t.includes('جاري تحميل')||t.includes('loading the worldwide channel directory')) meta.textContent='';
   });
   observer.observe(meta,{childList:true,subtree:true,characterData:true});
 }

 // عند الخروج من ملء الشاشة حرر قفل الاتجاه إن كان مدعومًا.
 document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement){try{screen.orientation?.unlock?.();}catch(_){}}});
})();

// sakaker-live-v9-js

(()=>{'use strict';
 const $=id=>document.getElementById(id);
 const en=()=>document.documentElement.lang==='en';
 const livePopup=$('livePopup');
 const results=$('sakGlobalLiveResults');
 const filters=$('sakGlobalLiveFilters');
 const overlay=$('sakGlobalPlayerOverlay');
 const actions=$('sakGlobalPlayerActions');

 /* حذف زر المحفوظة من DOM فقط؛ لا نمس بيانات القنوات أو وظائف التشغيل. */
 filters?.querySelector('[data-filter="saved"]')?.remove();

 async function exitFullscreenSafe(){
   const fs=document.fullscreenElement||document.webkitFullscreenElement;
   if(!fs)return;
   try{
     if(document.exitFullscreen) await document.exitFullscreen();
     else if(document.webkitExitFullscreen) document.webkitExitFullscreen();
   }catch(_){ }
   try{screen.orientation?.unlock?.();}catch(_){ }
 }

 /* عند اختيار قناة والقائمة في ملء الشاشة: اخرج أولًا ثم أعد نفس النقرة.
    هذا يمنع المشغل من الظهور خلف طبقة Fullscreen الخاصة بالمتصفح. */
 results?.addEventListener('click',async e=>{
   const fs=document.fullscreenElement||document.webkitFullscreenElement;
   if(fs!==livePopup)return;
   const card=e.target.closest?.('.sak-global-channel-card');
   if(!card)return;
   e.preventDefault();
   e.stopImmediatePropagation();
   await exitFullscreenSafe();
   requestAnimationFrame(()=>card.click());
 },true);

 let floatButton=null;
 function setFloatLabel(){
   if(!floatButton)return;
   const floating=overlay?.classList.contains('sak-player-floating');
   const text=floating
     ? (en()?'↗ Restore player':'↗ تكبير المشغل')
     : (en()?'▣ Mini player':'▣ نافذة صغيرة');
   /* لا نكتب النص إلا إذا تغير، لمنع أي حلقة تحديث. */
   if(floatButton.textContent!==text) floatButton.textContent=text;
   const aria=text.replace(/^[↗▣]\s*/,'');
   if(floatButton.getAttribute('aria-label')!==aria) floatButton.setAttribute('aria-label',aria);
 }

 async function toggleFloating(){
   if(!overlay)return;
   const turnOn=!overlay.classList.contains('sak-player-floating');
   if(turnOn){
     await exitFullscreenSafe();
     overlay.classList.add('sak-player-floating');
     overlay.style.display='block';
     /* أخفِ دليل القنوات فقط، ولا تمس المشغل أو الصفحة. */
     if(livePopup) livePopup.style.display='none';
     document.body.style.overflow='';
   }else{
     overlay.classList.remove('sak-player-floating');
     overlay.style.display='flex';
   }
   setFloatLabel();
 }

 if(actions && overlay){
   floatButton=document.createElement('button');
   floatButton.type='button';
   floatButton.id='sakGlobalFloatToggle';
   actions.appendChild(floatButton);
   floatButton.addEventListener('click',toggleFloating);
   setFloatLabel();
 }

 /* تحديث الاسم عند تبديل اللغة فقط — مراقب محدود بعنصر html. */
 new MutationObserver(setFloatLabel).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});

 function resetFloating(){
   if(!overlay)return;
   overlay.classList.remove('sak-player-floating');
   setFloatLabel();
 }
 $('sakGlobalPlayerClose')?.addEventListener('click',resetFloating,true);
 overlay?.addEventListener('click',e=>{if(e.target===overlay)resetFloating();},true);
 document.addEventListener('keydown',e=>{if(e.key==='Escape')resetFloating();},true);
})();
