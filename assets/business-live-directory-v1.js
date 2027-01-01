
(function(){
  'use strict';

  const BASE =
    'https://dearbulut.github.io/iptv';

  const SEARCH_URL =
    BASE + '/api/v1/search.json';

  const INDEX_URL =
    BASE + '/api/v1/index.json';

  const container =
    document.getElementById('liveVideosContainer');

  const liveIcon =
    document.getElementById('liveFlasher');

  if(!container || !liveIcon) return;

  let searchData = null;
  let fieldIndex = {};
  let allRows = [];
  let currentMatches = [];
  let visibleLimit = 60;
  let currentFilter = 'all';
  let currentGroup = 'all';
  const groupQueries={all:'',government:'',other:''};
  const countryLabels=new Map(),languageLabels=new Map();
  const worldCountryCodes='AD AE AF AG AI AL AM AO AQ AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BV BW BY BZ CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GS GT GU GW GY HK HM HN HR HT HU ID IE IL IM IN IO IQ IR IS IT JE JM JO JP KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TF TG TH TJ TK TL TM TN TO TR TT TV TW TZ UA UG UM US UY UZ VA VC VE VG VI VN VU WF WS YE YT ZA ZM ZW'.split(' ');
  let catalogPromise=null,catalogReady=false,countrySearch='';
  // Reject provider-tagged rows before numbering, search, favorites or resume.
  // 2027-01-01 catalogue snapshot: all indexed sources matched the restrictions below
  // or the existing Pluto exclusions. Check individual URLs again even for mixed rows.
  const restrictedIds=new Set([
    "AbsoluteRealitybyWETV.us","AccesDirect.ro","Aflam.sa","AfricanewsFrench.fr","AlJazeera.qa",
    "AlJazeera2.qa","AlJazeeraDocumentary.qa","AlJazeeraMubasher.qa","AlJazeeraMubasher24.qa","AlJazeeraMubasherBroadcast2.qa",
    "AlSaudiyaAlaan.sa","AlSouriyaTV.sy","Antena1.ro","Antena3CNN.ro","AntenaInternational.ro",
    "AntenaMonden.ro","AntenaPlayEvents.ro","AntenaSport.ro","AntenaStars.ro","AWE.us",
    "AWEInternational.us","B1.ro","BabAlHara.sa","BigTimePlus.sa","CarsTV.us",
    "CelebrityNameGame.us","Chefilacutite.ro","Chefiro.ro","ChristmasMagic.ro","CinemaratonPlus.ro",
    "CineWow.ro","ClubbingTV.us","ComedyPlay.ro","ComedyTV.us","DeParintiro.ro",
    "DesignatedSurvivor.us","ESTV.us","EtnoTV.ro","Euronews.pl","EuronewsGreek.fr",
    "EuronewsRomania.ro","Fairuz.sa","FastTV.us","FavoritTV.ro","Filmex.mx",
    "FilmexClasico.mx","FoxDeportes.us","FoxNewsRadio.us","GamePlus.ca","GameShowNetwork.us",
    "GreatEntertainmentTelevision.us","HappyChannel.ro","HBCUGOSports.us","IneditTV.ro","InPuiiMei.ro",
    "INSP.us","Insulanonstop.ro","iRoast.ro","iUmor.ro","JusticeCentralTV.us",
    "KapitalTV.ro","LacrosseTV.us","MajidAlMohandis.sa","Maraya.sa","MBC1.ae",
    "MBC1Egypt.eg","MBC1USA.us","MBC3USA.us","MBC4.ae","MBC5.ae",
    "MBCBollywood.ae","MBCDrama.ae","MBCDramaUSA.us","MBCIraq.iq","MBCMasr2.eg",
    "MBCMasrDrama.sa","MBCMasrUSA.us","MBCMood.sa","MBCPlusDrama.sa","MediCOOLTV.ro",
    "MedikaTV.ro","Mireasa.ro","MireasaExtra.ro","MireasaPlus.ro","MoviesAction.sa",
    "MoviesThriller.sa","MyDestinationTV.us","National24Plus.ro","NationalTV.ro","NBAAntenaPlay.ro",
    "NBCComedyVault.us","NCN.ro","NHLAntenaPlay.ro","NOST.us","NostalgiaTV.ro",
    "ObservatorNews.ro","OrizontTV.ro","PartyMix.ro","PetsTV.us","PrimaNews.ro",
    "PursuitChannel.us","RabehSaqer.sa","RadioZU.ro","RapsodiaTV.ro","RecipeTV.us",
    "Reelz.us","RomaniaTV.ro","RomanticFM.ro","SaudiThaqafiyaTV.sa","SonyMovies.us",
    "StoriesbyAMC.us","SwerveSports.us","Tarab.sa","TarafTV.ro","TheConners.us",
    "TraLaLaDSN.ro","TraLaLaTV.ro","TravelMix.ro","TrinitasTV.ro","TVAS.ro",
    "wedotvCars.ch","WSOCNow.us"
  ]);
  const excludedIds=new Set(restrictedIds);
  // Apply terms to the supplying service, not to every channel with a similar name.
  function restrictedFeed(host){
    return /(^|\.)(?:klowdtv\.com|antenaplay\.ro|xumo\.(?:com|tv)|tubi\.(?:tv|io)|tubitv\.com|plex\.tv|digionline\.ro|filmboxplus\.(?:stream|com)|filmandarts\.tv|fifa\.com|shahid\.(?:net|mbc\.net)|aljazeera\.(?:net|com)|euronews\.com|foxnews\.com|aloula\.sba\.sa|fast\.nbcuni\.com)$/i.test(host) ||
      /^(?:shd-(?:amg-fast|gcp-live)\.edgenextcdn\.net|cdn-euronews\.akamaized\.net|live-hls-[\w-]+\.(?:getaj\.net|thehlive\.com))$/i.test(host) ||
      /(?:^|[.-])(?:xumo|plex)(?:[.-][a-z0-9.-]*)?\.(?:amagi\.tv|wurl\.tv|otteravision\.com)$/i.test(host);
  }
  function excludedSource(value){
    if(!value)return false;
    try{
      const u=new URL(value,location.href);
      const host=u.hostname.replace(/\.$/,'');
      return restrictedFeed(host) || /(^|\.)(pluto\.tv|plutotv\.(net|com|tv))$/i.test(host) ||
        (/(^|\.)jmp2\.uk$/i.test(host) && /^\/plu-/i.test(decodeURIComponent(u.pathname))) ||
        /\/plutotv\//i.test(u.pathname);
    }catch(_){return true}
  }
  function excludedChannel(ch){
    return excludedIds.has(ch.id) || /\bpluto\b|plutotv|بلوتو/i.test([ch.id,ch.name,ch.search].join(' ')) ||
      (ch.website && /pluto|jmp2\.uk/i.test(ch.website) && excludedSource(ch.website)) || (ch.logo && /pluto\.tv|plutotv\.net/i.test(ch.logo) && excludedSource(ch.logo));
  }
  function catalogRows(data){
    const rows=[],raw=[];
    for(const row of data.channels||[]){
      const ch=rowObject(row);
      if(excludedChannel(ch)){excludedIds.add(ch.id);continue}
      rows.push(ch);
      raw.push(row);
    }
    data.channels=raw.filter(row=>!excludedIds.has(String(rowValue(row,'id'))));
    if(excludedIds.has(lastId)){
      lastId='';
      try{localStorage.removeItem(lastKey)}catch(_){}
    }
    let changed=false;
    for(const id of Object.keys(favorites)){
      if(excludedIds.has(id)&&!restrictedIds.has(id)){delete favorites[id];changed=true}
    }
    if(changed)try{localStorage.setItem(favoriteKey,JSON.stringify(favorites))}catch(_){}
    return rows.filter(ch=>!excludedIds.has(ch.id));
  }
  function familyChannel(ch){return ch.isNsfw!==true&&!ch.categories.some(c=>/^(xxx|adult|porn|erotic)$/i.test(c))&&!/\b(porn|xxx|playboy|penthouse|hustler|erotic)\b/i.test(ch.name||'');}
  function governmentChannel(ch){
    if(/^(government|state-owned|state)$/i.test(ch.ownership||''))return true;
    if((ch.owners||[]).some(owner=>/\b(ministry of|government of|state broadcasting corporation)\b/i.test(owner)))return true;
    const publicIds={GB:/^BBC(One|Two|Three|Four|News|Parliament|WorldNews|Arabic)(\.|$)/i,DE:/^DW(English|Arabic|Arabia|Espanol|Deutsch)?(\.|$)/i,TR:/^TRT/i,JP:/^NHK/i};
    if(publicIds[ch.country]?.test(ch.id))return true;
    return ch.country==='SA' && /^(Saudi(Quran|Sunnah|TV|1|2)|SBC|AlEkhbariya|KSA(Sports)?[1-4]?)(\.|$)/i.test(ch.id);
  }
  function arabiyaChannel(ch,kind){
    if(!familyChannel(ch))return false;
    const name=normalize(ch.name+' '+ch.id);
    if(kind==='business')return /alarabiya(business|alhadathbusiness)|العربية(business|بزنس|الاقتصادية)/.test(name);
    if(kind==='hadath')return /alhadath|الحدث/.test(name)&&!/business|الاقتصاد/.test(name)&&!/elyoum|اليوم/.test(name);
    return /alarabiya|العربية/.test(name)&&!/business|بزنس|اقتصاد|hadath|الحدث|english|انجليزي|program/.test(name);
  }
  const arabiyaChoices=[
    {kind:'news',ar:'العربية الإخبارية',en:'Al Arabiya News',url:'https://live.alarabiya.net/'},
    {kind:'hadath',ar:'العربية الحدث',en:'Al Hadath',url:'https://www.alhadath.net/live-stream'},
    {kind:'business',ar:'العربية Business — الاقتصادية',en:'Al Arabiya Business',url:'https://www.alarabiya.net/aswaq'}
  ];
  /* مصادر رسمية ثابتة كخيار احتياطي عند تعذر تشغيل رابط IPTV داخل المتصفح.
     لا تمنح هذه الروابط أي اشتراك مدفوع ولا تتجاوز حماية أي مزود. */
  const officialChoices=[
    {ar:'القرآن الكريم السعودية — البث الرسمي',en:'Saudi Quran TV — Official live',url:'https://www.youtube.com/@saudiqurantv/live',group:'government'},
    {ar:'السنة النبوية السعودية — البث الرسمي',en:'Saudi Sunnah TV — Official live',url:'https://www.youtube.com/@saudisunnahtv/live',group:'government'},
    {ar:'الإخبارية السعودية — البث الرسمي',en:'Saudi Al Ekhbariya — Official live',url:'https://www.youtube.com/@saudinewstv/live',group:'government'},
    {ar:'الأولى — القنوات السعودية',en:'Aloula — Saudi channels',url:'https://aloula.sba.sa/',group:'government'},
    {ar:'SBC السعودية',en:'Saudi SBC',url:'https://sbctv.sba.sa/',group:'government'},
    {ar:'TRT World',en:'TRT World',url:'https://www.trtworld.com/',group:'government'},
    {ar:'ARTE — ثقافة ووثائقيات',en:'ARTE — Culture & documentaries',url:'https://www.arte.tv/en/',group:'government'},
    {ar:'الجزيرة — البث الرسمي',en:'Al Jazeera — Official live',url:'https://www.aljazeera.net/video/live',group:'other'},
    {ar:'العربية الإخبارية — البث الرسمي',en:'Al Arabiya News — Official live',url:'https://live.alarabiya.net/',group:'other'},
    {ar:'الحدث — البث الرسمي',en:'Al Hadath — Official live',url:'https://www.alhadath.net/live-stream',group:'other'},
    {ar:'سكاي نيوز عربية',en:'Sky News Arabia',url:'https://www.skynewsarabia.com/',group:'other'},
    {ar:'الشرق للأخبار',en:'Asharq News',url:'https://asharq.com/',group:'other'},
    {ar:'فرانس 24 عربي',en:'France 24 Arabic',url:'https://www.france24.com/ar/',group:'other'},
    {ar:'TRT عربي',en:'TRT Arabic',url:'https://www.trtarabi.com/',group:'other'},
    {ar:'شاهد — قنوات MBC وترفيه',en:'Shahid — MBC & entertainment',url:'https://shahid.mbc.net/',group:'other',paid:true},
    {ar:'TOD — رياضة وقنوات باشتراك',en:'TOD — Sports & subscription channels',url:'https://www.tod.tv/',group:'other',paid:true}
  ];
  function buildOfficialSources(header){
    const section=document.createElement('details');section.id='sakOfficialSources';section.open=true;
    const summary=document.createElement('summary'),note=document.createElement('p'),input=document.createElement('input'),grid=document.createElement('div');grid.className='sak-official-grid';input.type='search';input.id='sakOfficialSourceSearch';section.append(summary,note,input,grid);header.append(section);
    function refresh(){const en=isEn();summary.textContent=en?'Official channels & platforms ↗':'قنوات ومنصات رسمية ↗';note.textContent=en?'These links open the official service. Availability varies by country; a separate provider subscription may be required. Your site subscription does not include it.':'تفتح هذه الروابط الخدمة الرسمية. التوفر حسب البلد، وقد تحتاج اشتراكًا منفصلًا لدى المزود لا يشمله اشتراك موقعنا.';input.placeholder=en?'Search official sources…':'بحث المصادر الرسمية…';input.setAttribute('aria-label',input.placeholder);grid.replaceChildren();const q=normalize(input.value);officialChoices.filter(c=>(currentGroup==='all'||c.group===currentGroup)&&normalize(c.ar+' '+c.en).includes(q)).forEach(c=>{const a=document.createElement('a');a.href=c.url;a.target='_blank';a.rel='noopener noreferrer';a.textContent=(en?c.en:c.ar)+(c.paid?(en?' · May require subscription':' · قد يتطلب اشتراكًا'):'')+' ↗';grid.append(a);});if(!grid.children.length)grid.textContent=en?'No matching official sources.':'لا توجد مصادر رسمية مطابقة.';}
    input.addEventListener('input',refresh);section.refreshSources=refresh;new MutationObserver(refresh).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});refresh();
  }
  let loadingPromise = null;
  let currentHls = null;
  let currentStreamUrl = '';

  // Match the main Sakaker TV tuner while retaining the Business directory and its official links.
  const primary={id:'sakaker-primary-tv',name:'Al Arabiya News',nameAr:'قناة العربية الإخبارية',nameEn:'Al Arabiya News Channel',search:'العربية الإخبارية Al Arabiya News',country:'',categories:['news'],languages:['ara'],score:0,online:false,videoId:'n7eQejkXbnM'};
  const legacyStreams = [primary];
  let numberedRows=[primary],channelNumbers=new Map([[primary.id,1]]),selected=primary,preview=null,channelRequest=0,tuneRequest=0,controlsTimer=0,detailAbort=null;
  const lastKey='sakaker-tv-last-channel-v1';
  let lastId='';try{lastId=localStorage.getItem(lastKey)||''}catch(e){}
  const el=id=>document.getElementById(id),tr=(en,ar)=>isEn()?en:ar;
  const label=ch=>isEn()?ch.nameEn||ch.name:ch.nameAr||ch.name;
  const digits=value=>String(value).trim().replace(/[٠-٩۰-۹]/g,c=>String(c.charCodeAt(0)-(c.charCodeAt(0)>=0x6f0?0x6f0:0x660)));
  const numberOf=ch=>channelNumbers.get(ch.id)||0;
  const numberLabel=ch=>(numberOf(ch)?'#'+numberOf(ch)+' · ':'')+label(ch);
  const tier=ch=>ch.online?(ch.score>0&&ch.score<65?1:0):(ch.score>0?3:2);
  function rebuildNumbers(){
    const seen=new Set(),preferred=[],rest=[],official=[];
    for(const ch of [...legacyStreams,...allRows]){
      if(!ch.id||seen.has(ch.id)||!familyChannel(ch))continue;seen.add(ch.id);
      if(ch.id===primary.id)continue;
      if(ch.sourceOnly)official.push(ch);else if(isDW(ch))preferred.push(ch);else rest.push(ch);
    }
    const compare=(a,b)=>tier(a)-tier(b)||b.score-a.score;
    // Metadata enrichment can add official-only channels; keep initial stream numbering stable.
    const byId=new Map([...preferred,...rest,...official].map(ch=>[ch.id,ch]));
    const retained=numberedRows.slice(1).map(ch=>byId.get(ch.id)).filter(Boolean);
    const retainedIds=new Set(retained.map(ch=>ch.id));
    const fresh=[...preferred.sort(compare),...rest.sort(compare),...official].filter(ch=>!retainedIds.has(ch.id));
    numberedRows=[primary,...retained,...fresh];channelNumbers=new Map(numberedRows.map((ch,i)=>[ch.id,i+1]));
    selected=numberedRows.find(ch=>ch.id===selected.id)||primary;
    if(preview)preview=numberedRows.find(ch=>ch.id===preview.id)||null;
    updateTV();
  }
  function markNumber(card,ch){
    const n=numberOf(ch);if(!n)return;
    card.dataset.channelNumber=String(n);
    const badge=document.createElement('span');badge.className='sak-business-tv-number';badge.textContent='#'+n;card.append(badge);
    card.setAttribute('aria-label',numberLabel(ch));
  }
  function choose(ch){
    selected=ch;preview=null;lastId=ch.id;
    try{localStorage.setItem(lastKey,lastId)}catch(e){}
    const input=el('sakBusinessTvNumber');if(input)input.value=String(numberOf(ch)||1);
    updateTV();
  }
  function button(id,en,ar,fn){
    const b=document.createElement('button');b.type='button';if(id)b.id=id;b.className='sak-business-tv-btn';b.dataset.en=en;b.dataset.ar=ar;b.textContent=tr(en,ar);b.addEventListener('click',fn);return b;
  }
  function feedback(text){const status=el('sakBusinessTvStatus');if(status)status.textContent=text}
  function updateTV(){
    const count=el('sakBusinessTvCount');const countText=tr('Total channels: ','إجمالي القنوات: ')+(searchData||catalogReady?numberedRows.length+' · 1–'+numberedRows.length:'—');if(count&&count.textContent!==countText)count.textContent=countText;
    const input=el('sakBusinessTvNumber');if(input){input.placeholder=(searchData||catalogReady)?'1–'+numberedRows.length:'1';input.setAttribute('aria-label',tr('TV channel number','رقم القناة التلفزيونية'))}
    const ch=preview||selected,name=el('sakBusinessTvPreviewName'),meta=el('sakBusinessTvPreviewMeta');
    if(name&&name.textContent!==numberLabel(ch))name.textContent=numberLabel(ch);
    const metaText=[ch.country?countryName(ch.country):'',ch.quality||'',ch.sourceOnly?tr('Official source','مصدر رسمي'):ch.videoId?'YouTube':tr(statusInfo(ch).en,statusInfo(ch).ar)].filter(Boolean).join(' · ');if(meta&&meta.textContent!==metaText)meta.textContent=metaText;
    const img=el('sakBusinessTvLogo'),fallback=el('sakBusinessTvLogoFallback'),src=/^https:\/\//i.test(ch.logo||'')?ch.logo:'';
    if(img&&img.dataset.source!==src){img.dataset.source=src;img.hidden=!src;fallback.hidden=!!src;if(src)img.src=src;else img.removeAttribute('src')}
    document.querySelectorAll('.sak-business-tv-btn').forEach(b=>{if(b.dataset.en){const t=tr(b.dataset.en,b.dataset.ar);if(b.textContent!==t)b.textContent=t}});
    const resume=el('sakBusinessTvResume');if(resume)resume.disabled=!lastId;
    const prev=el('sakBusinessTvPrevious'),next=el('sakBusinessTvNext');if(prev)prev.disabled=numberOf(selected)<=1;if(next)next.disabled=numberOf(selected)>=numberedRows.length;
    const control=el('sakBusinessTvControls'),box=el('sakGlobalPlayerBox');if(control&&box){const hide=box.classList.contains('sak-business-tv-hide');control.textContent=hide?tr('Show controls','إظهار التحكم'):tr('Hide controls','إخفاء التحكم');control.setAttribute('aria-expanded',String(!hide));}
    const fav=el('sakBusinessTvFavorite');if(fav){fav.textContent=favorites[selected.id]?tr('★ Saved','★ محفوظة'):tr('☆ Favorite','☆ المفضلة');fav.setAttribute('aria-pressed',String(!!favorites[selected.id]))}
  }
  function inspect(ch){if(!el('livePopup')?.matches('[data-sak-tv-directory-open="true"]')||document.body.classList.contains('locked'))return;preview=ch;updateTV();el('sakBusinessTvInspect')?.scrollIntoView({block:'nearest'});el('sakBusinessTvWatch')?.focus({preventScroll:true})}
  async function tune(value){
    if(document.body.classList.contains('locked'))return;
    const ticket=++tuneRequest,raw=digits(value),n=/^[0-9]+$/.test(raw)?Number(raw):0;
    if(!Number.isSafeInteger(n)||n<1){feedback(tr('Enter a valid channel number.','أدخل رقم قناة صحيحًا.'));return}
    if(n>1&&!searchData&&!catalogReady){try{await loadGlobalData()}catch(e){feedback(tr('Directory unavailable. Try again.','الدليل غير متاح، حاول مجددًا.'));return}}
    if(ticket!==tuneRequest||document.body.classList.contains('locked'))return;
    if(!numberedRows[n-1]){feedback(tr('Choose 1–','اختر رقمًا من 1 إلى ')+numberedRows.length);return}
    feedback('');openChannel(numberedRows[n-1]);
  }
  async function resume(){
    if(!lastId||document.body.classList.contains('locked'))return;
    const ticket=++tuneRequest,id=lastId;
    if(!numberedRows.some(ch=>ch.id===id)){try{await loadGlobalData();if(!numberedRows.some(ch=>ch.id===id))await enrichWorldCatalog()}catch(e){}}
    if(ticket!==tuneRequest||document.body.classList.contains('locked'))return;
    const ch=numberedRows.find(ch=>ch.id===id);if(ch)openChannel(ch);else feedback(tr('Last channel is unavailable.','القناة الأخيرة غير متاحة.'));
  }
  const step=delta=>{const target=numberOf(selected)+delta;if(target>=1&&target<=numberedRows.length)tune(target)};
  function buildTVTuner(header){
    const count=document.createElement('div');count.id='sakBusinessTvCount';count.setAttribute('role','status');header.append(count);
    const form=document.createElement('form');form.id='sakBusinessTvTuner';form.dir='ltr';
    const input=document.createElement('input');input.id='sakBusinessTvNumber';input.type='text';input.inputMode='numeric';input.autocomplete='off';input.maxLength=9;input.value='1';
    const open=button('sakBusinessTvOpen','▶ Open','▶ فتح',()=>{});open.type='submit';
    const start=button('sakBusinessTvStart','Start','Start',()=>{++tuneRequest;preview=null;selected=primary;input.value='1';feedback('');updateTV();el('sakGlobalResetBtn')?.click()});
    form.append(input,open,start);form.addEventListener('submit',e=>{e.preventDefault();tune(input.value)});header.append(form);
    const status=document.createElement('div');status.id='sakBusinessTvStatus';status.setAttribute('role','status');header.append(status);
    const panel=document.createElement('section');panel.id='sakBusinessTvInspect';
    panel.innerHTML='<span id="sakBusinessTvLogoFallback" aria-hidden="true">📺</span><img id="sakBusinessTvLogo" alt="" hidden loading="lazy"><div><strong id="sakBusinessTvPreviewName" dir="auto"></strong><small id="sakBusinessTvPreviewMeta" dir="auto"></small></div>';
    panel.querySelector('img').addEventListener('error',()=>{el('sakBusinessTvLogo').hidden=true;el('sakBusinessTvLogoFallback').hidden=false});
    panel.append(button('sakBusinessTvWatch','▶ Watch','▶ مشاهدة',()=>openChannel(preview||selected)),button('sakBusinessTvResume','↶ Last channel','↶ آخر قناة',resume));header.append(panel);
  }
  function showControls(schedule=true){
    const box=el('sakGlobalPlayerBox');if(!box)return;box.classList.remove('sak-business-tv-hide');clearTimeout(controlsTimer);updateTV();
    if(schedule&&!el('sakGlobalVideo').paused&&getComputedStyle(el('sakGlobalPlayerOverlay')).display!=='none')controlsTimer=setTimeout(()=>{if(!box.querySelector('#sakBusinessTvRemote:focus-within,#sakGlobalPlayerActions:focus-within')&&!el('sakGlobalPlayerOverlay').classList.contains('sak-player-floating'))hideControls()},5000);
  }
  function hideControls(){clearTimeout(controlsTimer);el('sakGlobalPlayerBox')?.classList.add('sak-business-tv-hide');updateTV()}
  async function fullscreen(){
    const box=el('sakGlobalPlayerBox');try{if(document.fullscreenElement){await document.exitFullscreen();return}if(box.classList.contains('sak-business-tv-expanded')){box.classList.remove('sak-business-tv-expanded');return}if(box.requestFullscreen){await box.requestFullscreen();return}}catch(e){}box.classList.toggle('sak-business-tv-expanded');
  }
  async function openChannel(ch,card=null){
    if(!ch||excludedChannel(ch)||!familyChannel(ch)||document.body.classList.contains('locked'))return;
    const ticket=++tuneRequest;
    const fs=document.fullscreenElement;if(fs===el('livePopup')){try{await document.exitFullscreen()}catch(e){}}
    if(ticket!==tuneRequest||document.body.classList.contains('locked'))return;
    if(ch.videoId||ch.sourceOnly){
      closePlayer(true);choose(ch);
      const wrap=el('sakGlobalVideoWrap'),message=el('sakGlobalPlayerMessage'),link=el('sakGlobalOpenStream'),website=el('sakGlobalWebsite');
      el('sakGlobalPlayerTitle').textContent=numberLabel(ch);el('sakGlobalPlayerInfo').textContent=ch.videoId?'YouTube':tr('Official source','مصدر رسمي');el('sakGlobalStreamDetails').textContent='';
      if(ch.videoId){const frame=document.createElement('iframe');frame.id='sakBusinessTvSavedFrame';frame.title=label(ch);frame.src='https://www.youtube-nocookie.com/embed/'+encodeURIComponent(ch.videoId)+'?autoplay=1&playsinline=1&rel=0';frame.allow='autoplay; encrypted-media; fullscreen; picture-in-picture';frame.allowFullscreen=true;wrap.classList.add('sak-business-tv-saved');wrap.append(frame);message.style.display='none';currentStreamUrl='https://www.youtube.com/watch?v='+encodeURIComponent(ch.videoId);website.style.display='none'}
      else{message.textContent=tr('This entry is an official web source rather than an indexed stream.','هذا الإدخال مصدر رسمي على الويب وليس بثًا مفهرسًا.');message.style.display='flex';currentStreamUrl=/^https?:\/\//i.test(ch.website||'')?ch.website:'';website.style.display='none'}
      link.href=currentStreamUrl||'#';link.style.display=currentStreamUrl?'inline-flex':'none';el('sakGlobalPlayerOverlay').style.display='flex';showControls(false);return;
    }
    return openGlobalChannel(ch,card);
  }
  window.addEventListener('keydown',e=>{
    const overlay=el('sakGlobalPlayerOverlay'),box=el('sakGlobalPlayerBox');if(!overlay||getComputedStyle(overlay).display==='none'||document.body.classList.contains('locked')||e.altKey||e.ctrlKey||e.metaKey||e.target?.closest?.('input,select,textarea,[contenteditable],iframe'))return;
    if(e.key==='Escape'&&(document.fullscreenElement===box||box.classList.contains('sak-business-tv-expanded'))){e.preventDefault();e.stopImmediatePropagation();if(document.fullscreenElement===box)document.exitFullscreen().catch(()=>{});box.classList.remove('sak-business-tv-expanded');return}
    const delta=['PageUp','ChannelUp'].includes(e.key)?1:['PageDown','ChannelDown'].includes(e.key)?-1:0;if(delta||['f','F'].includes(e.key)){e.preventDefault();e.stopImmediatePropagation();showControls();if(delta)step(delta);else fullscreen()}
  },true);

  const favoriteKey = 'sakaker-live-favorites-v1';
  let favorites = {};
  try{
    const saved = JSON.parse(localStorage.getItem(favoriteKey) || '{}');
    if(saved && typeof saved === 'object' && !Array.isArray(saved)) favorites = saved;
  }catch(e){}

  function favoriteButton(ch){
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'sak-channel-favorite';
    function label(){
      const active = !!favorites[ch.id];
      button.textContent = active ? '★' : '☆';
      button.setAttribute('aria-pressed', String(active));
      button.title = isEn() ? (active ? 'Remove favorite' : 'Save favorite') : (active ? 'إزالة من المفضلة' : 'حفظ في المفضلة');
      button.setAttribute('aria-label', button.title + ': ' + (ch.name || ch.nameAr));
    }
    label();
    button.addEventListener('click', function(e){
      e.stopPropagation();
      const next = Object.assign({}, favorites);
      if(next[ch.id]) delete next[ch.id]; else next[ch.id] = ch;
      try{
        localStorage.setItem(favoriteKey, JSON.stringify(next));
        favorites = next;
      }catch(err){
        alert(isEn() ? 'Could not save. Allow browser storage and try again.' : 'تعذر الحفظ. اسمح بتخزين البيانات في المتصفح ثم حاول مجددًا.');
        return;
      }
      label();
      updateTV();
      if(currentFilter === 'favorites'){
        currentMatches = filterRows();
        renderResultsOnly();
      }
    });
    return button;
  }

  /* =======================================================
     قراءة القنوات القديمة قبل إخفائها
  ======================================================= */
  Array.from(
    container.querySelectorAll(':scope > .live-video')
  ).forEach(function(card,index){
    const click =
      card.getAttribute('onclick') || '';

    const m =
      click.match(
        /youtube\.com\/embed\/([A-Za-z0-9_-]{11})/
      );

    if(m){
      legacyStreams.push({
        id:'legacy-' + index,
        nameAr:'قناة محفوظة ' + (index + 1),
        nameEn:'Saved channel ' + (index + 1),name:'Saved channel '+(index+1),search:'Saved channel '+(index+1),country:'',categories:[],languages:[],score:0,online:false,
        videoId:m[1]
      });
    }

    card.style.display = 'none';
  });

  function lang(){
    return document.documentElement.lang === 'en'
      ? 'en'
      : 'ar';
  }

  function isEn(){
    return lang() === 'en';
  }

  function normalize(value){
    return String(value || '')
      .normalize('NFD')
      .replace(/\p{Diacritic}/gu,'')
      .toLowerCase()
      .replace(/[^\p{L}\p{N}]+/gu,'');
  }

  function parseList(value){
    if(Array.isArray(value)) return value;

    return String(value || '')
      .split(/[;,| ]+/)
      .map(function(x){return x.trim();})
      .filter(Boolean);
  }

  function rowValue(row,name){
    const i = fieldIndex[name];
    return i === undefined ? null : row[i];
  }

  function rowObject(row){
    return {
      id:String(rowValue(row,'id') || ''),
      name:String(rowValue(row,'name') || ''),
      ownership:String(rowValue(row,'ownership') || ''),
      isNsfw:rowValue(row,'is_nsfw')===true||rowValue(row,'is_nsfw')===1||rowValue(row,'is_nsfw')==='true',
      search:String(rowValue(row,'search') || ''),
      country:String(rowValue(row,'country') || '').replace(/^UK$/,'GB'),
      categories:parseList(rowValue(row,'categories')),
      languages:parseList(rowValue(row,'languages')),
      logo:String(rowValue(row,'logo') || ''),
      score:Number(rowValue(row,'score') || 0),
      online:Boolean(Number(rowValue(row,'online') || 0)),
      streams:Number(rowValue(row,'streams') || 0),
      quality:String(rowValue(row,'quality') || '')
    };
  }

  function dwFallback(ch){
    if(!isDW(ch))return null;
    const value=normalize([ch.id,ch.name,ch.search,...ch.languages].join(' '));
    if(/german|deutsch|deu/.test(value)&&!/arab|ara|english|eng|spanish|espa|spa/.test(value))return null;
    const key=/spanish|espa|spa/.test(value)?'es':/english|eng/.test(value)&&!/arab|ara/.test(value)?'en':'ar';
    const urls={ar:'https://dwamdstream103.akamaized.net/hls/live/2015526/dwstream103/master.m3u8',en:'https://dwamdstream102.akamaized.net/hls/live/2015525/dwstream102/master.m3u8',es:'https://dwamdstream104.akamaized.net/hls/live/2015530/dwstream104/master.m3u8'};
    return {url:urls[key],label:'DW · official HLS',quality:'1080p',health:{status:'unknown',score:0,uptime:0}};
  }
  function isDW(ch){
    const name = String(ch.name||'').trim();
    const s = normalize(ch.id+' '+ch.name + ' ' + ch.search);

    return (
      (
        /^DW(?:\s|$|[-(])/i.test(name) ||
        s.includes('deutschewelle') ||
        s.includes('dwnews') ||
        s.includes('dwarabia') ||
        s.includes('dwespanol') ||
        s.includes('dwenglish')
      )
    );
  }

  function countryName(code){
    if(code==='UK')code='GB';
    if(!code) return '—';
    const cacheKey=lang()+':'+code;if(countryLabels.has(cacheKey))return countryLabels.get(cacheKey);

    try{
      const result=new Intl.DisplayNames(
        [isEn() ? 'en' : 'ar'],
        {type:'region'}
      ).of(code) || code;countryLabels.set(cacheKey,result);return result;
    }catch(e){
      return code;
    }
  }

  function languageName(code){
    if(!code) return code;
    const cacheKey=lang()+':'+code;if(languageLabels.has(cacheKey))return languageLabels.get(cacheKey);

    try{
      const result=new Intl.DisplayNames(
        [isEn() ? 'en' : 'ar'],
        {type:'language'}
      ).of(code) || code;languageLabels.set(cacheKey,result);return result;
    }catch(e){
      return code;
    }
  }

  /* =======================================================
     بناء الواجهة
  ======================================================= */
  function buildUI(){
    if(document.getElementById('sakGlobalLiveHeader')){
      return;
    }

    const header =
      document.createElement('div');

    header.id =
      'sakGlobalLiveHeader';

    const title =
      document.createElement('div');

    title.id =
      'sakGlobalLiveTitle';

    const searchRow =
      document.createElement('div');

    searchRow.id =
      'sakGlobalLiveSearchRow';

    const input =
      document.createElement('input');

    input.id =
      'sakGlobalLiveSearch';

    input.type = 'search';
    input.autocomplete = 'off';

    const searchBtn =
      document.createElement('button');

    searchBtn.id =
      'sakGlobalLiveSearchBtn';

    searchBtn.type =
      'button';

    searchRow.appendChild(input);
    searchRow.appendChild(searchBtn);

    const filters =
      document.createElement('div');

    filters.id =
      'sakGlobalLiveFilters';

    [
      ['all','الكل','All'],
      ['online','🟢 يعمل','🟢 Online'],
      ['intermittent','🟠 متقطع','🟠 Intermittent'],
      ['offline','🔴 متوقف','🔴 Offline'],
      ['unchecked','⚪ غير مفحوص','⚪ Unchecked'],
      ['dw','DW','DW'],
      ['arabiya','العربية','Al Arabiya'],
      ['news','📰 أخبار','📰 News'],
      ['sports','⚽ رياضة','⚽ Sports'],
      ['kids','أطفال','Kids'],
      ['education','تعليم وثائقي وثقافة','Learning & documentaries'],
      ['entertainment','ترفيه وأفلام وموسيقى','Entertainment & music'],
      ['favorites','★ المفضلة','★ Favorites'],
      ['saved','⭐ المحفوظة','⭐ Saved']
    ].forEach(function(row){
      const btn =
        document.createElement('button');

      btn.type = 'button';

      btn.className =
        'sak-global-filter' +
        (row[0] === 'all'
          ? ' active'
          : '');

      btn.dataset.filter =
        row[0];

      btn.dataset.ar =
        row[1];

      btn.dataset.en =
        row[2];

      filters.appendChild(btn);
    });

    const selectRow =
      document.createElement('div');

    selectRow.id =
      'sakGlobalLiveSelectRow';

    const country =
      document.createElement('select');

    country.id =
      'sakGlobalCountry';

    const language =
      document.createElement('select');

    language.id =
      'sakGlobalLanguage';

    const reset =
      document.createElement('button');

    reset.id =
      'sakGlobalResetBtn';

    reset.type =
      'button';

    selectRow.appendChild(country);
    selectRow.appendChild(language);
    const category=document.createElement('select');category.id='sakBusinessTvCategory';category.add(new Option(tr('All categories','كل التصنيفات'),''));category.addEventListener('change',()=>{visibleLimit=60;render()});selectRow.append(category);
    selectRow.appendChild(reset);

    const meta =
      document.createElement('div');

    meta.id =
      'sakGlobalLiveMeta';

    const notice =
      document.createElement('div');

    notice.id =
      'sakGlobalLiveNotice';

    header.appendChild(title);
    buildTVTuner(header);
    const groups=document.createElement('div');groups.id='sakLiveOwnershipGroups';groups.setAttribute('role','group');
    [['all','كل القنوات','All channels'],['government','الحكومية والخدمة العامة حسب الدولة','Government & public service by country'],['other','العامة والخاصة — حول العالم','General & private — worldwide']].forEach(([key,ar,en])=>{const button=document.createElement('button');button.type='button';button.dataset.group=key;button.dataset.ar=ar;button.dataset.en=en;button.setAttribute('aria-pressed',String(key===currentGroup));button.addEventListener('click',()=>{groupQueries[currentGroup]=input.value;currentGroup=key;input.value=groupQueries[key];country.value='';language.value='';currentFilter='all';filters.querySelectorAll('button').forEach(b=>b.classList.toggle('active',b.dataset.filter==='all'));groups.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));visibleLimit=60;applyLanguage();render();});groups.append(button);});header.appendChild(groups);
    header.appendChild(searchRow);
    header.appendChild(filters);
    header.appendChild(selectRow);
    header.appendChild(meta);
    header.appendChild(notice);
    /* مصادر رسمية إضافية: تبقى متاحة حتى عند تعذر فهرس IPTV الخارجي. */
    buildOfficialSources(header);

    const results =
      document.createElement('div');

    results.id =
      'sakGlobalLiveResults';

    const more =
      document.createElement('button');

    more.id =
      'sakGlobalMoreBtn';

    more.type =
      'button';

    container.insertBefore(
      header,
      container.firstChild
    );

    container.appendChild(results);
    container.appendChild(more);
    let searchTimer;input.addEventListener('input',()=>{groupQueries[currentGroup]=input.value;clearTimeout(searchTimer);searchTimer=setTimeout(()=>{visibleLimit=60;render();},180);});

    searchBtn.addEventListener(
      'click',
      function(){
        visibleLimit = 60;
        render();
      }
    );

    input.addEventListener(
      'keydown',
      function(e){
        if(e.key === 'Enter'){
          e.preventDefault();

          visibleLimit = 60;
          render();
        }
      }
    );

    filters
      .querySelectorAll(
        '.sak-global-filter'
      )
      .forEach(function(btn){
        btn.addEventListener(
          'click',
          function(){
            currentFilter =
              btn.dataset.filter || 'all';
            if(currentFilter==='arabiya'||currentFilter==='dw'){groupQueries[currentGroup]=input.value;currentGroup='all';input.value='';country.value='';language.value='';groups.querySelectorAll('bUtton').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.group==='all')));}

            filters
              .querySelectorAll(
                '.sak-global-filter'
              )
              .forEach(function(other){
                other.classList.toggle(
                  'active',
                  other === btn
                );
              });

            visibleLimit = 60;
            render();
          }
        );
      });

    country.addEventListener(
      'change',
      function(){
        visibleLimit = 60;
        render();
      }
    );

    language.addEventListener(
      'change',
      function(){
        visibleLimit = 60;
        render();
      }
    );

    reset.addEventListener(
      'click',
      function(){
        input.value = '';
        groupQueries[currentGroup]='';

        country.value = '';
        language.value = '';
        category.value='';

        currentFilter = 'all';

        filters
          .querySelectorAll(
            '.sak-global-filter'
          )
          .forEach(function(btn){
            btn.classList.toggle(
              'active',
              btn.dataset.filter === 'all'
            );
          });

        visibleLimit = 60;
        render();
      }
    );

    more.addEventListener(
      'click',
      function(){
        visibleLimit += 60;
        renderResultsOnly();
      }
    );
  }

  function buildPlayer(){
    if(
      document.getElementById(
        'sakGlobalPlayerOverlay'
      )
    ){
      return;
    }

    const overlay =
      document.createElement('div');

    overlay.id =
      'sakGlobalPlayerOverlay';

    const box =
      document.createElement('div');

    box.id =
      'sakGlobalPlayerBox';

    const close =
      document.createElement('button');

    close.id =
      'sakGlobalPlayerClose';

    close.type = 'button';
    close.textContent = '✕';

    const title =
      document.createElement('div');

    title.id =
      'sakGlobalPlayerTitle';

    const info =
      document.createElement('div');

    info.id =
      'sakGlobalPlayerInfo';

    const videoWrap =
      document.createElement('div');

    videoWrap.id =
      'sakGlobalVideoWrap';

    const video =
      document.createElement('video');

    video.id =
      'sakGlobalVideo';

    video.controls = true;
    video.playsInline = true;
    video.autoplay = true;

    const message =
      document.createElement('div');

    message.id =
      'sakGlobalPlayerMessage';

    videoWrap.appendChild(video);
    videoWrap.appendChild(message);

    const actions =
      document.createElement('div');

    actions.id =
      'sakGlobalPlayerActions';

    const openBtn =
      document.createElement('a');

    openBtn.id =
      'sakGlobalOpenStream';

    openBtn.className =
      'sak-global-player-btn';

    openBtn.target =
      '_blank';

    openBtn.rel =
      'noopener';

    const copyBtn =
      document.createElement('button');

    copyBtn.id =
      'sakGlobalCopyStream';

    copyBtn.className =
      'sak-global-player-btn';

    copyBtn.type =
      'button';

    const websiteBtn =
      document.createElement('a');

    websiteBtn.id =
      'sakGlobalWebsite';

    websiteBtn.className =
      'sak-global-player-btn';

    websiteBtn.target =
      '_blank';

    websiteBtn.rel =
      'noopener';

    actions.appendChild(openBtn);
    actions.appendChild(copyBtn);
    actions.appendChild(websiteBtn);

    const details =
      document.createElement('div');

    details.id =
      'sakGlobalStreamDetails';

    const remote=document.createElement('div');remote.id='sakBusinessTvRemote';
    remote.append(button('sakBusinessTvPrevious','◀ Previous','◀ السابقة',()=>step(-1)),button('sakBusinessTvNext','Next ▶','التالية ▶',()=>step(1)),button('sakBusinessTvFavorite','☆ Favorite','☆ المفضلة',()=>{favoriteButton(selected).click();if(currentFilter!=='favorites')renderResultsOnly()}));
    const full=button('sakGlobalFullscreen','⛶ Full screen','⛶ ملء الشاشة',fullscreen);actions.append(full);
    const control=button('sakBusinessTvControls','Hide controls','إخفاء التحكم',()=>box.classList.contains('sak-business-tv-hide')?showControls(false):hideControls());control.setAttribute('aria-controls','sakBusinessTvRemote sakGlobalPlayerActions');
    box.appendChild(close);
    box.appendChild(control);
    box.appendChild(title);
    box.appendChild(info);
    box.appendChild(videoWrap);
    box.appendChild(remote);
    box.appendChild(actions);
    box.appendChild(details);

    overlay.appendChild(box);
    document.body.appendChild(overlay);
    video.addEventListener('playing',()=>showControls());
    video.addEventListener('pause',()=>{if(getComputedStyle(overlay).display!=='none')showControls(false)});
    box.addEventListener('pointermove',()=>{if(box.classList.contains('sak-business-tv-hide'))showControls()});
    box.addEventListener('focusin',event=>{if(event.target!==control)showControls(false)});
    box.addEventListener('focusout',()=>{if(!box.classList.contains('sak-business-tv-hide'))showControls()});
    close.addEventListener(
      'click',
      closePlayer
    );

    overlay.addEventListener(
      'click',
      function(e){
        if(e.target === overlay){
          closePlayer();
        }
      }
    );

    copyBtn.addEventListener(
      'click',
      async function(){
        if(!currentStreamUrl) return;

        try{
          await navigator.clipboard.writeText(
            currentStreamUrl
          );

          copyBtn.textContent =
            isEn()
              ? '✓ Copied'
              : '✓ تم النسخ';

          setTimeout(
            applyLanguage,
            1000
          );
        }catch(e){}
      }
    );
  }

  function closePlayer(switching=false){
    ++channelRequest;if(switching!==true)++tuneRequest;
    detailAbort?.abort();detailAbort=null;clearTimeout(controlsTimer);
    const box=el('sakGlobalPlayerBox');
    if(switching!==true&&document.fullscreenElement===box)document.exitFullscreen().catch(()=>{});
    box?.classList.remove('sak-business-tv-hide');if(switching!==true)box?.classList.remove('sak-business-tv-expanded');
    el('sakBusinessTvSavedFrame')?.remove();el('sakGlobalVideoWrap')?.classList.remove('sak-business-tv-saved');
    const overlay =
      document.getElementById(
        'sakGlobalPlayerOverlay'
      );

    const video =
      document.getElementById(
        'sakGlobalVideo'
      );

    if(currentHls){
      try{
        currentHls.destroy();
      }catch(e){}

      currentHls = null;
    }

    if(video){
      try{
        video.pause();
      }catch(e){}

      video.removeAttribute('src');
      video.load();
    }

    currentStreamUrl = '';

    if(overlay&&switching!==true){overlay.style.display='none';overlay.classList.remove('sak-player-floating')}
  }

  /* =======================================================
     تحميل البيانات العالمية
  ======================================================= */
  async function loadGlobalData(){
    if(searchData){
      return searchData;
    }

    if(loadingPromise){
      return loadingPromise;
    }

    loadingPromise =
      (async function(){

        const meta =
          document.getElementById(
            'sakGlobalLiveMeta'
          );

        if(meta){
          /* تحميل الدليل بصمت — لا نظهر رسائل انتظار للمستخدم */
          meta.textContent = '';
        }

        const response =
          await fetch(
            SEARCH_URL,
            {cache:'default',signal:AbortSignal.timeout(18000)}
          );

        if(!response.ok){
          throw new Error(
            'HTTP ' + response.status
          );
        }

        const data =
          await response.json();

        searchData =
          data;

        fieldIndex = {};

        (data.fields || [])
          .forEach(function(name,index){
            fieldIndex[name] = index;
          });

        allRows = catalogRows(data);
        allRows.forEach(ch=>{ch._search=normalize(ch.name+' '+ch.search+' '+ch.country+' '+ch.categories.join(' ')+' '+ch.languages.join(' '));});

        rebuildNumbers();buildSelects();
        // Show usable channels before optional directory statistics finish.
        render();
        catalogReady=false;
        void enrichWorldCatalog();

        void (async()=>{try{
          const indexResponse =
            await fetch(
              INDEX_URL,
              {cache:'default',signal:AbortSignal.timeout(8000)}
            );

          if(indexResponse.ok){
            const idx =
              await indexResponse.json();

            if(meta && idx){
              meta.dataset.generated =
                idx.generated_at || '';

              meta.dataset.total = numberedRows.length;
              meta.dataset.online = allRows.reduce((n,ch)=>n+Number(ch.online),0);
            }
          }
        }catch(e){}})();

        return data;
      })();

    try{
      return await loadingPromise;
    } finally {
      loadingPromise = null;
    }
  }

  async function enrichWorldCatalog(){
    if(catalogReady)return;if(catalogPromise)return catalogPromise;
    catalogPromise=(async()=>{
      const response=await fetch('https://iptv-org.github.io/api/channels.json',{cache:'default',signal:AbortSignal.timeout(18000)});if(!response.ok)throw Error('Catalog unavailable');const entries=await response.json();if(!Array.isArray(entries))throw Error('Invalid catalog');
      const byId=new Map(entries.map(row=>[row.id,row])),ids=new Set(allRows.map(ch=>ch.id));
      allRows.forEach(ch=>{const item=byId.get(ch.id);if(item){ch.owners=Array.isArray(item.owners)?item.owners:[];ch.isNsfw=item.is_nsfw===true;ch.website=item.website||'';ch.categories=[...new Set([...ch.categories,...(item.categories||[])])];}});
      allRows=allRows.filter(ch=>!excludedChannel(ch));
      entries.forEach(item=>{if(excludedIds.has(item.id)||ids.has(item.id)||item.closed||item.is_nsfw||!/^https?:\/\//i.test(item.website||''))return;const ch={id:item.id,name:item.name,search:(item.alt_names||[]).join(' '),country:item.country==='UK'?'GB':item.country,categories:item.categories||[],languages:[],owners:item.owners||[],isNsfw:false,website:item.website,sourceOnly:true,logo:'',score:0,online:false,streams:0,quality:''};if(!excludedChannel(ch)&&familyChannel(ch))allRows.push(ch);});
      allRows.forEach(ch=>{ch._search=normalize(ch.name+' '+ch.search+' '+ch.country+' '+ch.categories.join(' ')+' '+ch.languages.join(' '));});catalogReady=true;rebuildNumbers();buildSelects();render();applyLanguage();
    })().catch(()=>{const notice=document.getElementById('sakGlobalLiveNotice');if(notice)notice.textContent=isEn()?'Additional world metadata unavailable; showing the current directory.':'تعذر تحميل بيانات العالم الإضافية؛ يُعرض الدليل المتاح.';}).finally(()=>{catalogPromise=null;});return catalogPromise;
  }
  function renderCountryBrowser(results,more){
    const select=document.getElementById('sakGlobalCountry');if(currentGroup!=='government')return false;
    const header=document.createElement('div');header.className='sak-country-browser-header';
    if(select?.value){const back=document.createElement('button');back.type='button';back.textContent=isEn()?'← All countries':'جميع الدول ←';back.onclick=()=>{select.value='';visibleLimit=60;render();};const title=document.createElement('strong');title.textContent=countryName(select.value);header.append(back,title);results.append(header);return false;}
    const heading=document.createElement('h3');heading.textContent=isEn()?'Choose a country or territory':'اختر الدولة أو الإقليم';
    const input=document.createElement('input');input.id='sakGovernmentCountrySearch';input.type='search';input.placeholder=isEn()?'Search countries…':'ابحث عن دولة…';input.setAttribute('aria-label',input.placeholder);input.value=countrySearch;
    header.append(heading,input);results.append(header);
    const grid=document.createElement('div');grid.className='sak-country-grid';results.append(grid);
    const counts=new Map();allRows.forEach(ch=>{if(governmentChannel(ch)&&familyChannel(ch))counts.set(ch.country,(counts.get(ch.country)||0)+1);});
    function fill(){grid.replaceChildren();const q=normalize(countrySearch),codes=worldCountryCodes.filter(code=>normalize(countryName(code)+' '+code).includes(q)).sort((a,b)=>countryName(a).localeCompare(countryName(b),isEn()?'en':'ar'));const fragment=document.createDocumentFragment();codes.slice(0,visibleLimit).forEach(code=>{const button=document.createElement('button');button.type='button';const name=document.createElement('span');name.textContent=countryName(code);const count=document.createElement('small');const n=counts.get(code)||0;count.textContent=n?(isEn()?n+' directory entries':n+' إدخالًا في الدليل'):(isEn()?'No classified channel yet':'لا توجد قناة مصنّفة بعد');button.append(name,count);button.onclick=()=>{select.value=code;visibleLimit=60;render();};fragment.append(button);});grid.append(fragment);more.style.display=codes.length>visibleLimit?'block':'none';more.textContent=isEn()?'More countries':'المزيد من الدول';updateMeta(codes.length);}
    input.addEventListener('input',()=>{countrySearch=input.value;visibleLimit=60;fill();});fill();return true;
  }
  function buildSelects(){
    const country =
      document.getElementById(
        'sakGlobalCountry'
      );

    const language =
      document.getElementById(
        'sakGlobalLanguage'
      );

    if(!country || !language) return;

    const category=el('sakBusinessTvCategory'),value=category?.value||'';
    if(category){const codes=[...new Set(numberedRows.flatMap(ch=>ch.categories))].sort();const labels={news:'أخبار',sports:'رياضة',movies:'أفلام',music:'موسيقى',kids:'أطفال',documentary:'وثائقي',entertainment:'ترفيه',education:'تعليم',religious:'ديني',general:'عام',culture:'ثقافة'};category.replaceChildren(new Option(tr('All categories','كل التصنيفات'),''));for(const code of codes)category.add(new Option(isEn()?code:labels[code]||code,code));category.value=codes.includes(value)?value:'';category.setAttribute('aria-label',tr('Channel category','تصنيف القنوات'))}
    const countryValue =
      country.value;

    const languageValue =
      language.value;

    const countries =
      Array.from(
        new Set(
          [...worldCountryCodes,...allRows.map(ch=>ch.country)].map(code=>({country:code}))
            .map(function(ch){
              return ch.country;
            })
            .filter(Boolean)
        )
      ).sort();

    const languages =
      Array.from(
        new Set(
          allRows.flatMap(
            function(ch){
              return ch.languages;
            }
          )
        )
      ).sort();

    country.innerHTML =
      '<option value=""></option>';

    countries.forEach(function(code){
      const option =
        document.createElement('option');

      option.value =
        code;

      option.textContent =
        countryName(code);

      country.appendChild(option);
    });

    language.innerHTML =
      '<option value=""></option>';

    languages.forEach(function(code){
      const option =
        document.createElement('option');

      option.value =
        code;

      option.textContent =
        languageName(code);

      language.appendChild(option);
    });

    country.value =
      countries.includes(countryValue)
        ? countryValue
        : '';

    language.value =
      languages.includes(languageValue)
        ? languageValue
        : '';
  }

  /* =======================================================
     الحالات
  ======================================================= */
  function statusInfo(ch){
    if(ch.sourceOnly)return {key:'unchecked',cls:'sak-status-unchecked',ar:'الموقع الرسمي — قد يتطلب اشتراكًا',en:'Official website — may require subscription'};
    if(ch.online){
      if(ch.score > 0 && ch.score < 65){
        return {
          key:'intermittent',
          cls:'sak-status-intermittent',
          ar:'🟠 يعمل الآن / متقطع ' + ch.score,
          en:'🟠 Online / intermittent ' + ch.score
        };
      }

      return {
        key:'online',
        cls:'sak-status-online',
        ar:'🟢 يعمل ' + (ch.score || ''),
        en:'🟢 Online ' + (ch.score || '')
      };
    }

    if(ch.score > 0){
      return {
        key:'offline',
        cls:'sak-status-offline',
        ar:'🔴 متوقف آخر فحص ' + ch.score,
        en:'🔴 Offline last check ' + ch.score
      };
    }

    return {
      key:'unchecked',
      cls:'sak-status-unchecked',
      ar:'⚪ غير مفحوص',
      en:'⚪ Unchecked'
    };
  }

  function streamHealthInfo(stream){
    const health =
      stream &&
      stream.health
        ? stream.health
        : {};

    const status =
      String(
        health.status ||
        ''
      ).toLowerCase();

    const label =
      String(
        stream &&
        stream.label
          ? stream.label
          : ''
      ).toLowerCase();

    if(
      status === 'blocked' ||
      label.includes('geo')
    ){
      return {
        cls:'sak-status-geo',
        ar:'🟡 مقيد جغرافيًا — قد يعمل في منطقتك',
        en:'🟡 Geo-restricted — may work in your region'
      };
    }

    if(status === 'online'){
      return {
        cls:'sak-status-online',
        ar:'🟢 يعمل في آخر فحص',
        en:'🟢 Online at last check'
      };
    }

    if(
      status === 'timeout' ||
      status === 'unknown'
    ){
      return {
        cls:'sak-status-intermittent',
        ar:'🟠 غير مستقر / مهلة',
        en:'🟠 Unstable / timeout'
      };
    }

    if(status === 'offline'){
      return {
        cls:'sak-status-offline',
        ar:'🔴 متوقف في آخر فحص',
        en:'🔴 Offline at last check'
      };
    }

    return {
      cls:'sak-status-unchecked',
      ar:'⚪ حالة غير مؤكدة',
      en:'⚪ Status uncertain'
    };
  }

  /* =======================================================
     البحث والتصفية
  ======================================================= */
  function filterRows(){
    if(currentFilter === 'saved'){
      return [];
    }

    const input =
      document.getElementById(
        'sakGlobalLiveSearch'
      );

    const country =
      document.getElementById(
        'sakGlobalCountry'
      );

    const language =
      document.getElementById(
        'sakGlobalLanguage'
      );

    const query=input?.value.trim()||'',numeric=digits(query).replace(/^#/,'');
    const numberQuery=/^[0-9]+$/.test(numeric)?Number(numeric):null,needle=normalize(query),categoryCode=el('sakBusinessTvCategory')?.value||'';

    const countryCode =
      country ? country.value : '';

    const languageCode =
      language ? language.value : '';

    const candidates = currentFilter === 'favorites'
      ? numberedRows.filter(ch=>favorites[ch.id])
      : numberedRows;
    return candidates.filter(function(ch){
      if(!familyChannel(ch)||categoryCode&&!ch.categories.includes(categoryCode))return false;
      if(currentFilter==='kids'&&!ch.categories.some(c=>/^(kids|children)$/i.test(c)))return false;
      if(currentFilter==='education'&&!ch.categories.some(c=>/^(education|documentary|culture|science)$/i.test(c)))return false;
      if(currentFilter==='entertainment'&&!ch.categories.some(c=>/^(entertainment|movies|music|comedy|series|animation)$/i.test(c)))return false;
      if(currentGroup==='government'&&!governmentChannel(ch))return false;
      if(currentGroup==='other'&&governmentChannel(ch))return false;
      if(currentFilter === 'sports' && !ch.categories.some(function(category){return /sport/i.test(category);})) return false;
      if(
        countryCode &&
        ch.country !== countryCode
      ){
        return false;
      }

      if(
        languageCode &&
        !ch.languages.includes(
          languageCode
        )
      ){
        return false;
      }

      if(numberQuery!==null){if(numberOf(ch)!==numberQuery)return false;}
      else if(needle){
        const haystack = ch._search ||
          normalize(
            ch.name + ' ' +
            ch.search + ' ' +
            ch.country + ' ' +
            ch.categories.join(' ') + ' ' +
            ch.languages.join(' ')
          );

        if(!haystack.includes(needle)){
          return false;
        }
      }

      const s =
        statusInfo(ch);

      if(
        currentFilter === 'online' &&
        s.key !== 'online'
      ){
        return false;
      }

      if(
        currentFilter === 'intermittent' &&
        s.key !== 'intermittent'
      ){
        return false;
      }

      if(
        currentFilter === 'offline' &&
        s.key !== 'offline'
      ){
        return false;
      }

      if(
        currentFilter === 'unchecked' &&
        s.key !== 'unchecked'
      ){
        return false;
      }

      if(
        currentFilter === 'dw' &&
        !isDW(ch)
      ){
        return false;
      }

      if(
        currentFilter === 'news' &&
        !ch.categories.includes('news')
      ){
        return false;
      }

      return true;
    });
  }

  /* =======================================================
     رسم البطاقات
  ======================================================= */
  function createChannelCard(ch){
    const card =
      document.createElement('button');

    card.type =
      'button';

    card.className =
      'sak-global-channel-card';

    card.dataset.channelId =
      ch.id;
    markNumber(card,ch);

    const logo =
      ch.logo
        ? document.createElement('img')
        : document.createElement('div');

    if(ch.logo){
      logo.className =
        'sak-global-channel-logo';

      logo.src =
        ch.logo;

      logo.alt = '';

      logo.loading =
        'lazy';

      logo.addEventListener(
        'error',
        function(){
          const fallback =
            document.createElement('div');

          fallback.className =
            'sak-global-channel-logo-fallback';

          fallback.textContent =
            '📺';

          logo.replaceWith(fallback);
        }
      );
    }else{
      logo.className =
        'sak-global-channel-logo-fallback';

      logo.textContent =
        '📺';
    }

    const name =
      document.createElement('div');

    name.className =
      'sak-global-channel-name';

    name.textContent =
      ch.name;

    const country =
      document.createElement('div');

    country.className =
      'sak-global-channel-country';

    country.textContent =
      countryName(ch.country) +
      (ch.quality
        ? ' · ' + ch.quality
        : '');

    const status =
      document.createElement('div');

    const info =
      statusInfo(ch);

    status.className =
      'sak-global-status ' +
      info.cls;

    status.textContent =
      isEn()
        ? info.en
        : info.ar;

    status.dataset.statusNode =
      '1';

    card.appendChild(logo);
    card.appendChild(name);
    card.appendChild(country);
    card.appendChild(status);

    card.addEventListener(
      'click',
      function(){
        openChannel(ch,card);
      }
    );

    const wrapper = document.createElement('div');
    wrapper.className = 'sak-channel-with-favorite';
    wrapper.appendChild(card);
    wrapper.appendChild(favoriteButton(ch));const b=button('', '◉ Preview','◉ معاينة',()=>inspect(ch));b.classList.add('sak-business-tv-preview');wrapper.append(b);
    return wrapper;
  }

  function createSavedCard(item){
    const card =
      document.createElement('button');

    card.type =
      'button';

    card.className =
      'sak-global-channel-card';

    const icon =
      document.createElement('div');

    icon.className =
      'sak-global-channel-logo-fallback';

    icon.textContent=item.id===primary.id?'📺':'⭐';card.dataset.channelId=item.id;markNumber(card,item);

    const name =
      document.createElement('div');

    name.className =
      'sak-global-channel-name';

    name.textContent =
      isEn()
        ? item.nameEn
        : item.nameAr;

    const country =
      document.createElement('div');

    country.className =
      'sak-global-channel-country';

    country.textContent =
      'YouTube';

    const status =
      document.createElement('div');

    status.className =
      'sak-global-status sak-status-unchecked';

    status.textContent =
      isEn()
        ? 'Saved stream'
        : 'بث محفوظ';

    card.appendChild(icon);
    card.appendChild(name);
    card.appendChild(country);
    card.appendChild(status);

    card.addEventListener(
      'click',
      function(){
        openChannel(item);
      }
    );

    const wrapper = document.createElement('div');
    wrapper.className = 'sak-channel-with-favorite';
    wrapper.appendChild(card);
    wrapper.appendChild(favoriteButton(item));const b=button('', '◉ Preview','◉ معاينة',()=>inspect(item));b.classList.add('sak-business-tv-preview');wrapper.append(b);
    return wrapper;
  }

  function renderDWInfo(results){
    if(currentFilter !== 'dw') return;

    const info =
      document.createElement('div');

    info.id =
      'sakGlobalDWInfo';

    info.textContent =
      isEn()
        ? 'DW: this filter shows all Deutsche Welle broadcast entries found in the worldwide stream index. DW English, DW Arabia and DW Español are international linear services; the German linear TV service was discontinued in 2024, so German-language entries may be digital/on-demand or legacy streams.'
        : 'DW: هذا الفلتر يعرض جميع إدخالات بث Deutsche Welle الموجودة في الفهرس العالمي. تشمل خدمات DW الخطية الدولية الإنجليزية وDW Arabia وDW Español، بينما توقف البث التلفزيوني الخطي الألماني في 2024، لذلك قد تظهر بعض الإدخالات الألمانية كخدمات رقمية أو روابط قديمة.';

    results.appendChild(info);
  }

  function renderResultsOnly(){
    const results =
      document.getElementById(
        'sakGlobalLiveResults'
      );

    const more =
      document.getElementById(
        'sakGlobalMoreBtn'
      );

    if(!results || !more) return;

    results.innerHTML = '';
    if(renderCountryBrowser(results,more))return;
    more.textContent=isEn()?'Show more channels':'عرض المزيد من القنوات';

    renderDWInfo(results);
    if(currentFilter==='arabiya'){
      more.style.display='none';
      const fragment=document.createDocumentFragment();
      arabiyaChoices.forEach(choice=>{
        const matches=allRows.filter(ch=>arabiyaChannel(ch,choice.kind)).sort((a,b)=>Number(b.online)-Number(a.online)||b.score-a.score);
        const block=document.createElement('div');block.className='sak-arabiya-choice';
        const title=document.createElement('h3');title.textContent=isEn()?choice.en:choice.ar;block.append(title);
        if(matches.length)block.append(createChannelCard(matches[0]));
        else{const note=document.createElement('p');note.textContent=isEn()?'No indexed stream available. Use the source below.':'لا يتوفر بث مفهرس حاليًا؛ استخدم المصدر أدناه.';block.append(note);}
        const source=document.createElement('a');source.href=choice.url;source.target='_blank';source.rel='noopener noreferrer';source.textContent=isEn()?'Open source ↗':'فتح المصدر ↗';block.append(source);fragment.append(block);
      });results.append(fragment);updateMeta(3);return;
    }

    if(currentFilter === 'saved'){
      const list =
        legacyStreams.slice(
          0,
          visibleLimit
        );

      if(!list.length){
        const empty =
          document.createElement('div');

        empty.id =
          'sakGlobalEmpty';

        empty.textContent =
          isEn()
            ? 'No saved channels were found.'
            : 'لم يتم العثور على قنوات محفوظة.';

        results.appendChild(empty);
      }else{
        list.forEach(function(item){
          results.appendChild(
            createSavedCard(item)
          );
        });
      }

      more.style.display =
        legacyStreams.length >
        visibleLimit
          ? 'block'
          : 'none';

      updateMeta(
        legacyStreams.length
      );

      return;
    }

    const rows =
      currentMatches.slice(
        0,
        visibleLimit
      );

    if(!rows.length){
      const empty =
        document.createElement('div');

      empty.id =
        'sakGlobalEmpty';

      empty.textContent =
        isEn()
          ? (currentGroup==='government'?'No classified public/government channel available for this selection. This does not mean the country has no channels.':'No matching channels. Try another name, country, language, or status.')
          : (currentGroup==='government'?'لا توجد قناة حكومية أو خدمة عامة مصنّفة لهذا الاختيار حاليًا؛ هذا لا يعني أن الدولة لا تملك قنوات.':'لا توجد قنوات مطابقة. جرّب اسمًا آخر أو دولة أو لغة أو حالة مختلفة.');

      results.appendChild(empty);
    }else{
      rows.forEach(function(ch){
        results.appendChild(
            ch.videoId ? createSavedCard(ch) : createChannelCard(ch)
        );
      });
    }

    more.style.display =
      currentMatches.length >
      visibleLimit
        ? 'block'
        : 'none';

    updateMeta(
      currentMatches.length
    );
  }

  function render(){
    document.getElementById('sakOfficialSources')?.refreshSources();


    currentMatches =
      filterRows();

    renderResultsOnly();
  }

  function updateMeta(matchCount){
    const meta =
      document.getElementById(
        'sakGlobalLiveMeta'
      );

    if(!meta) return;

    const total =
      Number(meta.dataset.total || 0) ||
      allRows.length;

    const online =
      Number(meta.dataset.online || 0);

    const generated =
      meta.dataset.generated || '';

    const freshness =
      generated
        ? new Date(generated)
            .toLocaleString(
              isEn()
                ? 'en-US'
                : 'ar-SA'
            )
        : '';

    meta.textContent =
      isEn()
        ? (
          'Worldwide index: ' +
          total.toLocaleString() +
          ' channels' +
          (online
            ? ' · ' +
              online.toLocaleString() +
              ' online in the last scan'
            : '') +
          ' · matches: ' +
          Number(matchCount || 0)
            .toLocaleString() +
          (freshness
            ? ' · updated: ' +
              freshness
            : '')
        )
        : (
          'الفهرس العالمي: ' +
          total.toLocaleString('ar-SA') +
          ' قناة' +
          (online
            ? ' · ' +
              online.toLocaleString('ar-SA') +
              ' تعمل في آخر فحص'
            : '') +
          ' · النتائج: ' +
          Number(matchCount || 0)
            .toLocaleString('ar-SA') +
          (freshness
            ? ' · تحديث: ' +
              freshness
            : '')
        );
  }

  /* =======================================================
     فتح القناة وفحص حالتها الدقيقة
  ======================================================= */
  async function openGlobalChannel(ch,card){
    if(!ch||excludedChannel(ch))return;
    buildPlayer();closePlayer(true);choose(ch);
    const ticket=channelRequest,active=()=>ticket===channelRequest&&!document.body.classList.contains('locked');
    detailAbort=new AbortController();const signal=detailAbort.signal;

    const overlay =
      document.getElementById(
        'sakGlobalPlayerOverlay'
      );

    const title =
      document.getElementById(
        'sakGlobalPlayerTitle'
      );

    const info =
      document.getElementById(
        'sakGlobalPlayerInfo'
      );

    const message =
      document.getElementById(
        'sakGlobalPlayerMessage'
      );

    const details =
      document.getElementById(
        'sakGlobalStreamDetails'
      );

    const openBtn =
      document.getElementById(
        'sakGlobalOpenStream'
      );

    const websiteBtn =
      document.getElementById(
        'sakGlobalWebsite'
      );

    title.textContent = numberLabel(ch);

    info.textContent =
      countryName(ch.country) +
      ' · ' +
      (ch.quality || '—') +
      ' · ' +
      (
        isEn()
          ? 'score '
          : 'التقييم '
      ) +
      ch.score;

    /* فحص الرابط والحالة الصحية يتم في الخلفية بدون إظهار رسالة انتظار */
    message.style.display = 'none';
    message.textContent = '';

    details.textContent = '';

    openBtn.style.display =
      'none';

    websiteBtn.style.display =
      'none';

    overlay.style.display = 'flex';showControls(false);

    try{
      const fallback=dwFallback(ch);
      let detail;
      try{
        const response=await fetch(BASE+'/api/v1/channels/'+encodeURIComponent(ch.id)+'.json',{cache:'no-cache',signal});
        if(!response.ok)throw new Error('HTTP '+response.status);
        detail=await response.json();
      }catch(error){
        if(!active())return;
        if(!fallback)throw error;
        detail={website:'https://www.dw.com/',streams:[]};
      }
      if(!active())return;
      const streams=Array.isArray(detail.streams)?detail.streams.filter(s=>s&&!excludedSource(s.url)):[];
      if(fallback&&!streams.some(st=>/^https:\/\//i.test(st.url||'')&&!st.referrer&&!st.user_agent&&String(st.health?.status||'').toLowerCase()==='online'))streams.unshift(fallback);

      if(!streams.length){
        message.style.display='flex';
        message.textContent =
          isEn()
            ? 'No playable stream URL is currently indexed for this channel.'
            : 'لا يوجد رابط بث قابل للتشغيل مسجل حاليًا لهذه القناة.';

        return;
      }

      const sorted =
        streams.slice().sort(
          function(a,b){
            const rank = function(s){
              const st =
                String(
                  s &&
                  s.health &&
                  s.health.status
                    ? s.health.status
                    : ''
                ).toLowerCase();

              if(st === 'online') return 4;
              if(st === 'blocked') return 3;
              if(st === 'timeout') return 2;
              return 1;
            };

            return (
              rank(b) - rank(a) ||
              Number(b.rank || 0) -
              Number(a.rank || 0)
            );
          }
        );

      /*
        لا نختار أعلى نتيجة رقميًا فقط: موقعنا HTTPS، لذلك روابط HTTP المختلطة
        أو الروابط التي تحتاج Referrer/User-Agent مخصص غالبًا ستفشل داخل المتصفح.
        نفضّل أولًا بثًا HTTPS + Online + بدون رؤوس خاصة، ثم أي HTTPS متوافق،
        وبعد ذلك فقط نرجع إلى أفضل نتيجة في الفهرس كخيار خارجي.
      */
      const browserPlayable=function(s){
        const u=String(s?.url||'');
        return /^https:\/\//i.test(u) && !s?.referrer && !s?.user_agent;
      };
      const onlineBrowserPlayable=function(s){
        return browserPlayable(s) && String(s?.health?.status||'').toLowerCase()==='online';
      };
      const stream =
        sorted.find(onlineBrowserPlayable) ||
        (fallback&&streams.includes(fallback)?fallback:null) ||
        sorted.find(browserPlayable) ||
        sorted[0];

      const healthInfo =
        streamHealthInfo(stream);

      const cardStatus =
        card &&
        card.querySelector(
          '[data-status-node="1"]'
        );

      if(cardStatus){
        cardStatus.className =
          'sak-global-status ' +
          healthInfo.cls;

        cardStatus.textContent =
          isEn()
            ? healthInfo.en
            : healthInfo.ar;
      }

      const health =
        stream.health || {};

      const uptime =
        Number(
          health.uptime || 0
        );

      const checked =
        health.checked_at
          ? new Date(
              health.checked_at
            ).toLocaleString(
              isEn()
                ? 'en-US'
                : 'ar-SA'
            )
          : '—';

      info.textContent =
        healthInfo[
          isEn() ? 'en' : 'ar'
        ] +
        ' · ' +
        countryName(ch.country) +
        ' · ' +
        (stream.quality ||
         detail.best_quality ||
         '—') +
        (
          uptime
            ? ' · uptime ' +
              uptime.toFixed(1) +
              '%'
            : ''
        );

      currentStreamUrl =
        String(
          stream.url || ''
        );

      openBtn.href =
        currentStreamUrl;

      openBtn.textContent =
        isEn()
          ? '↗ Open stream'
          : '↗ فتح رابط البث';

      openBtn.style.display =
        currentStreamUrl
          ? 'inline-flex'
          : 'none';

      if(detail.website&&!excludedSource(detail.website)){
        websiteBtn.href =
          detail.website;

        websiteBtn.textContent =
          isEn()
            ? '🌐 Official website'
            : '🌐 الموقع الرسمي';

        websiteBtn.style.display =
          'inline-flex';
      }

      details.textContent =
        (
          isEn()
            ? 'Last check: '
            : 'آخر فحص: '
        ) +
        checked +
        ' · ' +
        (
          isEn()
            ? 'Stream score: '
            : 'تقييم البث: '
        ) +
        Number(
          health.score ||
          detail.score ||
          0
        ) +
        ' · ' +
        (
          stream.label
            ? (
              (isEn()
                ? 'Label: '
                : 'ملاحظة: ') +
              stream.label +
              ' · '
            )
            : ''
        ) +
        (
          isEn()
            ? 'The directory does not hide channels based on your location.'
            : 'الدليل لا يخفي القنوات بناءً على موقعك الجغرافي.'
        );

      /*
        بعض الروابط تحتاج Referrer أو User-Agent مخصص.
        المتصفح لا يستطيع ضبط هذه الرؤوس لـ <video>.
      */
      if(
        stream.referrer ||
        stream.user_agent ||
        !/^https:\/\//i.test(currentStreamUrl)
      ){
        message.style.display =
          'flex';

        message.textContent =
          isEn()
            ? 'No browser-safe HTTPS stream is currently available for this entry. Use the official website or open the indexed stream externally; the site will not bypass provider restrictions.'
            : 'لا يتوفر لهذه القناة حاليًا بث HTTPS مناسب للتشغيل داخل المتصفح. استخدم الموقع الرسمي أو افتح رابط البث خارجيًا؛ الموقع لا يتجاوز قيود مزود القناة.';

        return;
      }

      await playStream(
        currentStreamUrl,
        message,active
      );

    }catch(e){
      if(!active())return;
      message.style.display =
        'flex';

      message.textContent =
        isEn()
          ? 'The channel details could not be loaded right now. Try again later.'
          : 'تعذر تحميل تفاصيل القناة الآن. حاول مرة أخرى لاحقًا.';
    }
  }

  async function ensureHls(){
    if(window.Hls){
      return window.Hls;
    }

    return new Promise(
      function(resolve,reject){
        const existing =
          document.querySelector(
            'script[data-sak-hls="1"]'
          );

        if(existing){
          existing.addEventListener(
            'load',
            function(){
              resolve(window.Hls);
            },
            {once:true}
          );

          existing.addEventListener(
            'error',
            reject,
            {once:true}
          );

          return;
        }

        const script =
          document.createElement('script');

        script.src =
          'https://cdn.jsdelivr.net/npm/hls.js@1/dist/hls.min.js';

        script.async = true;

        script.dataset.sakHls =
          '1';

        script.onload =
          function(){
            resolve(window.Hls);
          };

        script.onerror =
          reject;

        document.head.appendChild(
          script
        );
      }
    );
  }

  async function playStream(url,message,active=()=>true){
    if(!active())return;
    const video =
      document.getElementById(
        'sakGlobalVideo'
      );

    if(!video || !url){
      message.style.display =
        'flex';

      message.textContent =
        isEn()
          ? 'No stream URL is available.'
          : 'لا يوجد رابط بث متاح.';

      return;
    }

    if(currentHls){
      try{
        currentHls.destroy();
      }catch(e){}

      currentHls = null;
    }

    try{
      video.pause();
    }catch(e){}

    video.removeAttribute('src');
    video.load();

    const lower =
      url.toLowerCase();

    if(
      lower.includes('youtube.com/watch') ||
      lower.includes('youtu.be/')
    ){
      message.style.display =
        'flex';

      message.textContent =
        isEn()
          ? 'This entry points to YouTube. Use “Open stream” for the official player.'
          : 'هذا الإدخال يشير إلى YouTube. استخدم «فتح رابط البث» للمشغل الرسمي.';

      return;
    }

    if(
      lower.includes('.m3u8') ||
      lower.includes('m3u8?')
    ){
      if(
        video.canPlayType(
          'application/vnd.apple.mpegurl'
        )
      ){
        video.src = url;

        message.style.display =
          'none';

        try{
          await video.play();
        }catch(e){}

        return;
      }

      try{
        const Hls =
          await ensureHls();if(!active())return;

        if(
          Hls &&
          Hls.isSupported()
        ){
          currentHls =
            new Hls({
              enableWorker:true,
              lowLatencyMode:true,
              backBufferLength:60
            });

          currentHls.loadSource(url);
          currentHls.attachMedia(video);

          currentHls.on(
            Hls.Events.MANIFEST_PARSED,
            function(){
              if(!active())return;
              message.style.display =
                'none';

              video
                .play()
                .catch(function(){});
            }
          );

          currentHls.on(
            Hls.Events.ERROR,
            function(event,data){
              if(
                active()&&data &&
                data.fatal
              ){
                message.style.display =
                  'flex';

                message.textContent =
                  isEn()
                    ? 'The stream is indexed, but it could not be played in this browser. It may be geo-restricted, temporarily down, or block browser playback. Try “Open stream” or an external player.'
                    : 'البث موجود في الفهرس، لكن تعذر تشغيله داخل هذا المتصفح. قد يكون مقيدًا جغرافيًا أو متوقفًا مؤقتًا أو يمنع التشغيل عبر المتصفح. جرّب «فتح رابط البث» أو مشغلًا خارجيًا.';
              }
            }
          );

          return;
        }
      }catch(e){}
      if(!active())return;
      message.style.display =
        'flex';

      message.textContent =
        isEn()
          ? 'HLS playback is not supported here. Use “Open stream” or an external player.'
          : 'تشغيل HLS غير مدعوم هنا. استخدم «فتح رابط البث» أو مشغلًا خارجيًا.';

      return;
    }

    /*
      نحاول تشغيل الروابط المباشرة الأخرى كفيديو عادي.
    */
    video.src = url;

    const fail =
      function(){
        video.removeEventListener('error',fail);if(!active())return;
        message.style.display =
          'flex';

        message.textContent =
          isEn()
            ? 'The stream could not be played in this browser. It may still work in another region or an external player.'
            : 'تعذر تشغيل البث داخل هذا المتصفح. قد يعمل في منطقة أخرى أو عبر مشغل خارجي.';

        video.removeEventListener(
          'error',
          fail
        );
      };

    video.addEventListener(
      'error',
      fail
    );

    try{
      await video.play();
      if(!active())return;
      message.style.display =
        'none';
    }catch(e){
      /*
        قد يكون الحظر فقط بسبب autoplay؛
        نبقي المشغل مرئياً ليضغط المستخدم تشغيل.
      */
      if(active())message.style.display = 'none';
    }
  }

  /* =======================================================
     اللغة
  ======================================================= */
  function applyLanguage(){
    document.querySelectorAll('#sakLiveOwnershipGroups button').forEach(button=>button.textContent=isEn()?button.dataset.en:button.dataset.ar);
    const title =
      document.getElementById(
        'sakGlobalLiveTitle'
      );

    const input =
      document.getElementById(
        'sakGlobalLiveSearch'
      );

    const searchBtn =
      document.getElementById(
        'sakGlobalLiveSearchBtn'
      );

    const country =
      document.getElementById(
        'sakGlobalCountry'
      );

    const language =
      document.getElementById(
        'sakGlobalLanguage'
      );

    const reset =
      document.getElementById(
        'sakGlobalResetBtn'
      );

    const notice =
      document.getElementById(
        'sakGlobalLiveNotice'
      );

    const more =
      document.getElementById(
        'sakGlobalMoreBtn'
      );

    const openStream =
      document.getElementById(
        'sakGlobalOpenStream'
      );

    const copyStream =
      document.getElementById(
        'sakGlobalCopyStream'
      );

    const website =
      document.getElementById(
        'sakGlobalWebsite'
      );

    if(title){
      title.textContent =
        isEn()
          ? '🌍 Worldwide Live TV Directory'
          : '🌍 دليل القنوات المباشرة حول العالم';
    }

    if(input){
      input.placeholder =
        isEn()
          ? (currentGroup==='government'?'Search government channels…':currentGroup==='other'?'Search general, private & other channels…':'Search all channels…')
          : (currentGroup==='government'?'ابحث داخل القنوات الحكومية…':currentGroup==='other'?'ابحث داخل العامة والخاصة والأخرى…':'ابحث في جميع القنوات…');
      input.placeholder=tr('Search channel name or number…','ابحث باسم القناة أو رقمها…');input.setAttribute('aria-label',input.placeholder);
    }

    if(searchBtn){
      searchBtn.textContent =
        isEn()
          ? '🔎 Search'
          : '🔎 بحث دقيق';
    }

    document
      .querySelectorAll(
        '.sak-global-filter'
      )
      .forEach(function(btn){
        btn.textContent =
          isEn()
            ? btn.dataset.en
            : btn.dataset.ar;
      });

    if(country){
      const first =
        country.options[0];

      if(first){
        first.textContent =
          isEn()
            ? 'All countries'
            : 'كل الدول';
      }
    }

    if(language){
      const first =
        language.options[0];

      if(first){
        first.textContent =
          isEn()
            ? 'All languages'
            : 'كل اللغات';
      }
    }

    if(reset){
      reset.textContent =
        isEn()
          ? 'Reset'
          : 'إعادة ضبط';
    }

    if(notice){
      notice.textContent =
        isEn()
          ? 'World directory: public-service broadcasters are not necessarily government-controlled. Ownership classification is incomplete; unclassified entries stay in Other. Known adult categories are excluded, but live content is not age-certified. Official websites may require a subscription; no paywall bypass is provided.'
          : 'دليل عالمي: الخدمة العامة لا تعني بالضرورة التحكم الحكومي. تصنيف الملكية غير مكتمل، وغير المصنّف يبقى في الأخرى. تُستبعد تصنيفات البالغين المعروفة، ولا يُضمن عمر محتوى البث الحي. المواقع الرسمية قد تتطلب اشتراكًا؛ لا يوجد تجاوز للاشتراكات.';
    }

    if(more){
      more.textContent =
        isEn()
          ? 'Show more channels'
          : 'عرض المزيد من القنوات';
    }

    if(openStream){
      openStream.textContent =
        isEn()
          ? '↗ Open stream'
          : '↗ فتح رابط البث';
    }

    if(copyStream){
      copyStream.textContent =
        isEn()
          ? '📋 Copy stream URL'
          : '📋 نسخ رابط البث';
    }

    if(website){
      website.textContent =
        isEn()
          ? '🌐 Official website'
          : '🌐 الموقع الرسمي';
    }

    updateTV();
    if(currentFilter==='arabiya'&&!allRows.length)render();
    if(allRows.length){
      buildSelects();
      render();
    }
  }

  /* =======================================================
     البداية
  ======================================================= */
  buildUI();
  buildPlayer();
  rebuildNumbers();applyLanguage();render();

  liveIcon.addEventListener(
    'click',
    async function(){
      try{
        await loadGlobalData();

        render();
        applyLanguage();
      }catch(e){
        const meta =
          document.getElementById(
            'sakGlobalLiveMeta'
          );

        if(meta){
          meta.textContent =
            isEn()
              ? 'The global channel index could not be loaded right now.'
              : 'تعذر تحميل فهرس القنوات العالمي حاليًا.';
        }
        void enrichWorldCatalog();
      }
    }
  );

  /*
    إذا كانت نافذة القنوات مفتوحة برمجياً،
    نبدأ التحميل عند أول ظهور لها.
  */
  const livePopup =
    document.getElementById('livePopup');

  if(livePopup){
    // Fail closed: preview controls are available only while the actual directory is open.
    const syncPreviewVisibility=()=>{const style=getComputedStyle(livePopup);livePopup.dataset.sakTvDirectoryOpen=String(style.display!=='none'&&style.visibility!=='hidden');};
    syncPreviewVisibility();
    // The user may have opened the directory while its script was downloading.
    if(livePopup.dataset.sakTvDirectoryOpen==='true'&&!searchData&&!loadingPromise){
      loadGlobalData().then(()=>{render();applyLanguage()}).catch(()=>{void enrichWorldCatalog()});
    }
    new MutationObserver(syncPreviewVisibility).observe(document.body,{attributes:true,attributeFilter:['class']});
    new MutationObserver(
      async function(){
        syncPreviewVisibility();
        if(
          getComputedStyle(livePopup)
            .display !== 'none' &&
          !searchData &&
          !loadingPromise
        ){
          try{
            await loadGlobalData();
            render();
            applyLanguage();
          }catch(e){void enrichWorldCatalog();}
        }
      }
    ).observe(
      livePopup,
      {
        attributes:true,
        attributeFilter:['style','class']
      }
    );
  }

  document.addEventListener(
    'keydown',
    function(e){
      if(e.key !== 'Escape') return;

      const overlay =
        document.getElementById(
          'sakGlobalPlayerOverlay'
        );

      if(
        overlay &&
        getComputedStyle(overlay)
          .display !== 'none'
      ){
        closePlayer();
      }
    },
    true
  );

  new MutationObserver(
    function(){
      applyLanguage();
    }
  ).observe(
    document.documentElement,
    {
      attributes:true,
      attributeFilter:['lang','dir']
    }
  );

})();
