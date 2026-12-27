
(function(){
 'use strict';
 let button=null,loadingChess=false;
 const $=id=>document.getElementById(id);
 function en(){return document.documentElement.lang==='en'}
 function label(){
   if(!button)return;
   const text=en()?'Entertainment Station':'المحطة الترفيهية';
   button.setAttribute('aria-label',text);button.title=text;
   const small=button.querySelector('small');if(small)small.textContent=text;
   updatePanelLanguage();
 }
 function panel(){
   let modal=$('sakEntertainmentStation');
   if(modal)return modal;
   modal=document.createElement('dialog');
   modal.id='sakEntertainmentStation';modal.hidden=true;modal.setAttribute('role','dialog');modal.setAttribute('aria-modal','true');modal.setAttribute('aria-labelledby','sakEntertainmentTitle');
   modal.innerHTML='<div class="sak-ent-panel"><div class="sak-ent-head"><h2 id="sakEntertainmentTitle"></h2><button id="sakEntertainmentClose" type="button" aria-label="Close">×</button></div><div id="sakEntertainmentGrid"><button class="sak-ent-item" type="button" data-action="football"><span class="sak-ent-symbol">⚽</span><span></span></button><button class="sak-ent-item" type="button" data-action="creative"><span class="sak-ent-symbol">🎨</span><span></span></button><button class="sak-ent-item" type="button" data-action="pong"><span class="sak-ent-symbol">🏓</span><span></span></button><button class="sak-ent-item" type="button" data-action="pong2"><span class="sak-ent-symbol">🏓</span><span></span></button><button class="sak-ent-item" type="button" data-action="solitaire"><span class="sak-ent-symbol">♠</span><span></span></button><button class="sak-ent-item" type="button" data-action="billiards"><span class="sak-ent-symbol">🎱</span><span></span></button><button class="sak-ent-item" type="button" data-action="chess"><span class="sak-ent-symbol">♞</span><span></span></button><button class="sak-ent-item" type="button" data-action="checkers"><span class="sak-ent-symbol">⚫</span><span></span></button><button class="sak-ent-item" type="button" data-action="snake"><span class="sak-ent-symbol">🐍</span><span></span></button></div></div>';
   document.body.appendChild(modal);
   $('sakEntertainmentClose').addEventListener('click',closePanel);
   modal.addEventListener('click',e=>{if(e.target===modal)closePanel()});modal.addEventListener('cancel',e=>{e.preventDefault();closePanel()});
   $('sakEntertainmentGrid').addEventListener('click',e=>{const item=e.target.closest('.sak-ent-item');if(item)launch(item.dataset.action)});
   updatePanelLanguage();
   return modal;
 }
 function updatePanelLanguage(){
   const modal=$('sakEntertainmentStation');if(!modal)return;
   modal.dir=en()?'ltr':'rtl';
   const title=$('sakEntertainmentTitle');if(title)title.textContent=en()?'Entertainment Station':'المحطة الترفيهية';
   const close=$('sakEntertainmentClose');if(close){close.title=en()?'Close':'إغلاق';close.setAttribute('aria-label',close.title)}
   const names={football:en()?'Football':'كرة القدم',creative:en()?'Creative Studio':'الاستديو الإبداعي',pong:en()?'Pong Game':'لعبة البونج',pong2:en()?'Pong 2':'بونج 2',solitaire:en()?'Solitaire':'سوليتير',billiards:en()?'Billiards':'بلياردو',chess:en()?'Chess Game':'لعبة الشطرنج',checkers:en()?'Checkers':'لعبة الداما',snake:en()?'Snake':'لعبة الثعبان'};
   modal.querySelectorAll('.sak-ent-item').forEach(item=>{const span=item.querySelector('span:last-child');if(span)span.textContent=names[item.dataset.action]||item.dataset.action;item.title=names[item.dataset.action]||'';item.setAttribute('aria-label',item.title)});
 }
 let previousOverflow='';
 function openPanel(){if(document.body.classList.contains('locked')||window.SakBusinessGameHost?.isActive())return;const modal=panel();if(modal.open)return;previousOverflow=document.body.style.overflow;modal.hidden=false;modal.showModal();document.body.style.overflow='hidden';$('sakEntertainmentClose')?.focus()}
 function closePanel(){const modal=$('sakEntertainmentStation');if(!modal?.open)return;modal.close();modal.hidden=true;document.body.style.overflow=previousOverflow;button?.focus()}
 async function openChess(){
   if(loadingChess)return;loadingChess=true;
   try{const module=await import('/assets/chess/chess-app.js?v=20260930-5');if(!document.body.classList.contains('locked'))await module.openChess()}
   catch(error){alert(en()?'Chess could not load. Please check your connection and retry.':'تعذر تحميل الشطرنج. تحقق من الاتصال ثم أعد المحاولة.')}
   finally{loadingChess=false}
 }
 let loadingCastleGame=false;
 async function ensureCastleGames(){
   if(window.SakakerCastleGames&&typeof window.SakakerCastleGames.openSnake==='function')return window.SakakerCastleGames;
   const urls=[new URL('/assets/castle-games.js?v=20261213-4',location.href).href,new URL('assets/castle-games.js?v=20261213-4&fallback=1',location.href).href];
   let lastError;
   for(const src of urls){
     try{
       await new Promise((resolve,reject)=>{
         const script=document.createElement('script');script.src=src;script.async=true;
         script.onload=()=>resolve();script.onerror=()=>{script.remove();reject(new Error('Could not load '+src))};
         document.head.appendChild(script);
       });
       if(window.SakakerCastleGames)return window.SakakerCastleGames;
       lastError=new Error('Castle games API was not initialized');
     }catch(error){lastError=error}
   }
   throw lastError||new Error('Castle games unavailable');
 }
 async function openCastleGame(which){
   if(loadingCastleGame)return;loadingCastleGame=true;
   try{const api=await ensureCastleGames();if(document.body.classList.contains('locked'))return;if(typeof api[which]!=='function')throw new Error('Game API method missing: '+which);api[which]()}
   catch(error){console.error('Sakaker Castle game load failed:',error);alert(en()?'The game could not load. Please check your connection and try again.':'تعذر تحميل اللعبة. تحقق من الاتصال وحاول مرة أخرى.')}
   finally{loadingCastleGame=false}
 }
 const poolInvite=()=>/^#pool=([a-f0-9]{32})$/.exec(location.hash)?.[1]||'';
 const gameHost=window.SakBusinessGameHost;
 function restoreStation(action){
  if(document.body.classList.contains('locked'))return;
  openPanel();
  requestAnimationFrame(()=>document.querySelector('.sak-ent-item[data-action="'+action+'"]')?.focus());
 }
 function openBusinessGame(action){
  return gameHost.openFrame(action,{en:en(),poolId:poolInvite(),onReturn:()=>restoreStation(action)});
 }
 function openPoolInvite(){
  if(document.body.classList.contains('locked')||!poolInvite()||gameHost.isActive())return;
  closePanel();openBusinessGame('billiards');
 }
 window.addEventListener('hashchange',openPoolInvite);
 const gameActions={chess:openChess,checkers:()=>openCastleGame('openCheckers'),snake:()=>openCastleGame('openSnake'),creative:()=>document.dispatchEvent(new Event('business-open-creative')),pong:()=>document.dispatchEvent(new Event('business-open-pong'))};
 function launch(action){
  if(document.body.classList.contains('locked')||gameHost.isActive())return;
  closePanel();
  if(['football','billiards','pong2','solitaire'].includes(action)){
   if(!openBusinessGame(action))restoreStation(action);
   return;
  }
  if(Object.hasOwnProperty.call(gameActions,action))gameHost.runInline(action,gameActions[action],()=>restoreStation(action));
  else openPanel();
 }
 function resumeStation(){
  if(document.body.classList.contains('locked')||gameHost.isActive())return;
  const url=new URL(location.href);
  if(url.searchParams.get('entertainment')==='1'){
   url.searchParams.delete('entertainment');history.replaceState(history.state,'',url);openPanel();
  }
 }
 function mount(){
   if(document.body.classList.contains('locked'))return;
   const dock=$('sakakerAllIconsDock');
   if(!dock)return;
   button=$('sakEmeraldChessIcon');
   if(!button){
     button=document.createElement('button');button.id='sakEmeraldChessIcon';button.type='button';button.setAttribute('aria-haspopup','dialog');button.setAttribute('aria-controls','sakEntertainmentStation');button.dataset.sakRole='entertainment-station';
     button.innerHTML='<svg viewBox="0 0 88 68" aria-hidden="true"><defs><linearGradient id="sakChessBirdMetal" x2="0" y2="1"><stop stop-color="#fff"/><stop offset=".55" stop-color="#d1eee5"/><stop offset="1" stop-color="#639b94"/></linearGradient></defs><path d="M38 38 18 49 12 44 25 35Z" fill="#e3fff4" stroke="#254b4d" stroke-width="1.4"/><path class="sak-chess-wing" d="M38 37C25 25 10 22 3 8C20 12 34 17 45 32L43 38Z" fill="url(#sakChessBirdMetal)" stroke="#234c4d" stroke-width="1.3"/><path class="sak-chess-wing" d="M42 34C52 19 69 14 78 5C76 22 67 32 49 41Z" fill="url(#sakChessBirdMetal)" stroke="#234c4d" stroke-width="1.3"/><path d="M25 37C29 30 39 28 46 33C52 34 51 27 52 18C53 8 62 8 67 12L75 15 67 19C64 18 60 17 59 22C60 34 55 43 45 44C37 46 29 43 25 37Z" fill="url(#sakChessBirdMetal)" stroke="#254b4d" stroke-width="1.5"/><path d="m67 13 13 4-13 2Z" fill="#e7bb53" stroke="#8b5b26"/><circle cx="64" cy="13" r="1.7" fill="#102529"/><path d="m39 43-3 7m10-7-2 7" stroke="#d9b967" stroke-width="2"/></svg><small></small>';
     button.addEventListener('click',openPanel);
   }

   if(button.parentElement!==dock)dock.appendChild(button);
   label();panel();
   openPoolInvite();resumeStation();
 }
 mount();
 new MutationObserver(label).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
 new MutationObserver(()=>{
   if(document.body.classList.contains('locked')){
     closePanel();
     $('cg-close')?.click();
   }else if(!button?.isConnected)mount();
   else {openPoolInvite();resumeStation();}
 }).observe(document.body,{attributes:true,attributeFilter:['class']});
})();
