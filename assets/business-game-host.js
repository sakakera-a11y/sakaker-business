/* Business-only game controller. Game engines own gameplay; this module owns navigation. */
(()=>{
'use strict';
if(window.SakBusinessGameHost)return;
const routes=Object.freeze({
 football:{path:'/football.html',id:'sakFootballDialog',exit:'.back',closed:'sak-football-close',ar:'كرة القدم',en:'Football'},
 billiards:{path:'/billiards.html',id:'sakPoolDialog',exit:'#exit',closed:'sak-pool-close',ar:'بلياردو',en:'Billiards',version:'20261224-2'},
 pong2:{path:'/pong.html',id:'sakBusinessPongDialog',exit:'#sakPongExit',ar:'بونج 2',en:'Pong 2'},
 solitaire:{path:'/solitaire.html',id:'sakBusinessSolitaireDialog',exit:'#home',ar:'سوليتير',en:'Solitaire'}
});
const inline=Object.freeze({pong:'sakPongArena',creative:'sakStudio',chess:'sakEmeraldChess',checkers:'sakCastleGameModal',snake:'sakCastleGameModal'});
const locked=()=>document.body.classList.contains('locked');
let active=null;
function returnToStation(session){
 if(active!==session)return;
 active=null;session.cleanup?.();
 if(!locked())queueMicrotask(()=>{if(!locked()&&!active)session.onReturn?.()});
}
function openFrame(action,{en=false,poolId='',onReturn}={}){
 const spec=routes[action];if(!spec||locked()||active)return false;
 const session={action,onReturn};active=session;
 const modal=document.createElement('dialog'),frame=document.createElement('iframe');
 const bar=document.createElement('header'),back=document.createElement('button'),force=document.createElement('button'),title=document.createElement('strong');
 let fallbackTimer=0,finished=false;
 modal.id=spec.id;modal.dataset.businessGame=action;modal.dir=en?'ltr':'rtl';
 modal.setAttribute('aria-label',en?spec.en:spec.ar);
 modal.style.cssText='position:fixed!important;inset:0!important;margin:0!important;padding:0!important;border:0!important;width:100vw!important;height:100vh!important;height:100dvh!important;max-width:none!important;max-height:none!important;background:#051819!important;overflow:hidden!important;box-sizing:border-box!important;display:flex!important;flex-direction:column!important;align-items:stretch!important;justify-content:flex-start!important;visibility:visible!important;opacity:1!important';
 bar.style.cssText='flex:0 0 auto;display:flex!important;align-items:center;justify-content:space-between;gap:8px;padding:4px max(8px,env(safe-area-inset-right)) 4px max(8px,env(safe-area-inset-left));background:#092a2d;color:#fff5cf;font:600 14px Tahoma,Arial,sans-serif;box-sizing:border-box';
 title.textContent=en?spec.en:spec.ar;
 const style='flex:none;min-height:40px;border:1px solid #deb965;border-radius:9px;background:#123e3c;color:#fff9de;padding:5px 10px;font:700 13px Tahoma,Arial,sans-serif;cursor:pointer;touch-action:manipulation';
 back.id='sakBusinessGameBack';back.type='button';back.textContent=en?'Return to station':'العودة للمحطة';back.style.cssText=style;
 force.type='button';force.hidden=true;force.id='sakBusinessGameForceExit';force.textContent=en?'Close game':'إغلاق اللعبة';force.style.cssText=style+';display:none!important';
 bar.append(title,back,force);frame.title=en?spec.en:spec.ar;
 frame.style.cssText='display:block!important;position:relative!important;inset:auto!important;flex:1 1 auto!important;min-height:0!important;border:0!important;margin:0!important;padding:0!important;width:100%!important;height:100%!important;max-width:none!important;max-height:none!important;aspect-ratio:auto!important';
 // The frame is always a local Business game. Do not permit game navigation to replace the host.
 frame.setAttribute('sandbox','allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox allow-modals allow-downloads allow-presentation');
 frame.allow='autoplay; fullscreen; microphone; clipboard-write; web-share';frame.allowFullscreen=true;
 const url=new URL(spec.path,location.origin);
 if(spec.version)url.searchParams.set('v',spec.version);
 url.searchParams.set('lang',en?'en':'ar');
 if(action==='billiards'&&/^[a-f0-9]{32}$/.test(poolId))url.hash='pool='+poolId;
 frame.src=url.href;
 function finish(){
  if(finished)return;finished=true;clearTimeout(fallbackTimer);
  if(modal.open)modal.close();else cleanup();
 }
 function cleanup(){
  finished=true;clearTimeout(fallbackTimer);auth.disconnect();window.removeEventListener('message',receive);
  frame.remove();modal.remove();returnToStation(session);
 }
 function forceClose(){
  if(confirm(en?'Close this game? Unsaved progress or an online match may be lost.':'إغلاق اللعبة؟ قد تفقد التقدم غير المحفوظ أو تنتهي المباراة المتصلة.'))finish();
 }
 function requestClose(){
  // Let the existing game's own exit perform saves and room cleanup first.
  try{const exit=frame.contentDocument?.querySelector(spec.exit);if(exit&&!exit.disabled){exit.click();clearTimeout(fallbackTimer);fallbackTimer=setTimeout(()=>{if(!finished){force.hidden=false;force.style.removeProperty('display')}},4000);return;}}catch{}
  forceClose();
 }
 back.onclick=requestClose;force.onclick=forceClose;
 function receive(e){
  if(e.origin!==location.origin||e.source!==frame.contentWindow)return;
  if((spec.closed&&e.data===spec.closed)||e.data?.type==='sak-business-game-close'){finish();return;}
  if(action==='billiards'&&e.data?.type==='pool-room'&&typeof e.data.id==='string'&&/^(?:[a-f0-9]{32})?$/.test(e.data.id)){
   const u=new URL(location.href);u.hash=e.data.id?'pool='+e.data.id:'';
   history.replaceState(history.state,'',u);
  }
 }
 // A future game update can use a conventional home navigation instead of the bridge.
 // Catch it in the frame; never navigate the Business top-level page.
 frame.addEventListener('load',()=>{
  if(finished)return;
  try{
   const current=new URL(frame.contentWindow.location.href);
   if(current.protocol==='about:')return;
   if(current.origin!==location.origin||current.pathname!==spec.path)finish();
  }catch{finish();}
 });
 const auth=new MutationObserver(()=>{if(locked())finish()});
 auth.observe(document.body,{attributes:true,attributeFilter:['class']});
 window.addEventListener('message',receive);
 modal.addEventListener('cancel',e=>{e.preventDefault();requestClose()});
 modal.addEventListener('close',cleanup,{once:true});
 modal.append(bar,frame);document.body.append(modal);modal.showModal();back.focus();
 return true;
}
async function runInline(action,start,onReturn){
 const id=inline[action];if(!id||locked()||active)return false;
 const session={action,onReturn};active=session;
 try{await start();}catch(error){console.error('Business game could not open',error);returnToStation(session);return false;}
 const el=document.getElementById(id);
 if(locked()||!el||(el.tagName==='DIALOG'&&!el.open)){returnToStation(session);return false;}
 const closed=()=>returnToStation(session);
 const observer=new MutationObserver(()=>{if(!el.isConnected||(el.tagName==='DIALOG'&&!el.open))closed()});
 observer.observe(document.body,{childList:true});
 if(el.tagName==='DIALOG')observer.observe(el,{attributes:true,attributeFilter:['open','hidden']});
 el.addEventListener('close',closed,{once:true});
 function escape(e){if(e.key==='Escape'&&el.id==='sakCastleGameModal'&&el.isConnected){e.preventDefault();el.querySelector('#cg-close')?.click();}}
 document.addEventListener('keydown',escape,true);
 session.cleanup=()=>{observer.disconnect();el.removeEventListener('close',closed);document.removeEventListener('keydown',escape,true);};
 return true;
}
window.SakBusinessGameHost=Object.freeze({openFrame,runInline,isActive:()=>!!active});
})();
