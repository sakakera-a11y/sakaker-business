
(()=>{
 const $=id=>document.getElementById(id),arena=document.createElement('dialog');arena.id='sakPongArena';arena.setAttribute('aria-labelledby','sakPongTitle');
 arena.innerHTML='<div class="sp-row"><h2 id="sakPongTitle"></h2><button id="sakPongAudio" type="button"></button><button id="sakPongExit" type="button">×</button></div><div class="sp-row"><label><span data-sp="duration"></span> <select id="sakPongDuration"><option value="10">10</option><option value="20">20</option></select></label><label id="sakPongDifficultyWrap"><span data-sp="difficulty"></span> <select id="sakPongDifficulty"><option value="easy" data-sp="easy"></option><option value="normal" selected data-sp="normal"></option><option value="hard" data-sp="hard"></option></select></label><button id="sakPongSolo" data-sp="solo"></button><button id="sakPongCreate" data-sp="create"></button><input id="sakPongCode" maxlength="12" autocomplete="off" spellcheck="false" dir="ltr"><button id="sakPongJoin" data-sp="join"></button><button id="sakPongCopy" data-sp="copy"></button><button id="sakPongPause" type="button" data-sp="pause"></button><button id="sakPongLeave" data-sp="leave"></button></div><div class="sp-row"><span id="sakPongScore">0 : 0</span><span id="sakPongDifficultyLevel" role="status"></span><span id="sakPongTimer">10:00</span></div><div id="sakPongStats"><span id="sakPongSpeed"></span><span id="sakPongRally"></span><span id="sakPongBestRally"></span></div><div id="sakPongStatus" role="status"></div><section id="sakPongPublicLobby"><div class="sp-public-head"><b data-sp="publicRooms"></b><span id="sakPongPublicCount">0</span></div><form id="sakPongPublicForm"><input id="sakPongPublicCode" maxlength="12" autocomplete="off" spellcheck="false" dir="ltr"><button type="submit" data-sp="publishRoom"></button></form><div id="sakPongPublicList" aria-live="polite"></div><p data-sp="publicHint"></p></section><div class="sp-layout"><div><canvas id="sakPongCourt" width="800" height="500" tabindex="0"></canvas><p data-sp="help"></p></div><aside><b data-sp="chat"></b><div id="sakPongMessages" role="log" aria-live="polite"></div><form id="sakPongSendForm"><input id="sakPongMessage" maxlength="240" autocomplete="off"><button type="submit" data-sp="send"></button></form></aside></div>';
 document.body.append(arena);
 const text={ar:{title:'🏓 بونج',duration:'المدة بالدقائق',difficulty:'الصعوبة',easy:'سهل',normal:'متوسط',hard:'صعب',level:'مستوى الصعوبة',speed:'سرعة الكرة',rally:'الرالي',best:'أفضل رالي',pause:'إيقاف مؤقت',resume:'متابعة',paused:'متوقف مؤقتًا',solo:'ضد الكمبيوتر',create:'إنشاء غرفة',join:'انضمام',copy:'نسخ الرمز',leave:'إنهاء / مغادرة',chat:'محادثة المباراة الخاصة',publicRooms:'الغرف العامة المتاحة',publishRoom:'نشر رقم الغرفة',publicHint:'هذه الخانة لأرقام الغرف فقط بدون محادثة عامة. أنشئ غرفتك ثم انسخ رقمها والصقه هنا ليظهر للجميع، وتبقى محادثة كل غرفة خاصة باللاعبين داخلها.',publicCode:'الصق رقم الغرفة هنا',publicEmpty:'لا توجد غرف منشورة حاليًا',copyPublic:'نسخ',roomPublished:'تم نشر رقم الغرفة للعامة',ownRoomOnly:'يمكنك نشر غرفة أنشأتها أنت وهي بانتظار لاعب فقط.',lobbyError:'تعذر تحديث الغرف العامة.',send:'إرسال',help:'حرّك المضرب بالسحب أو الفأرة أو ↑ ↓ / W S. صاحب الغرفة يسار، والضيف يمين. تنتهي المباراة حسب التوقيت حتى عند إخفاء الصفحة.',idle:'اختر التدريب أو أنشئ غرفة، ويمكنك نشر رقمها في الغرف العامة.',waiting:'بانتظار لاعب — رمز الغرفة: ',playing:'المباراة جارية',ended:'انتهت المباراة',offline:'انقطع اتصال أحد اللاعبين. أُوقفت المباراة.',error:'تعذر الاتصال. تحقق من تسجيل الدخول والإنترنت وقواعد غرف البونج في Firebase.',login:'سجّل الدخول أولًا ثم أعد المحاولة.',invalid:'الرمز غير صالح أو الغرفة ممتلئة أو منتهية.',busy:'جارٍ الاتصال…',copied:'تم نسخ الرمز',copyFail:'انسخ رمز الغرفة من الحقل يدويًا.',sound:'🔊 تشغيل صوت الخلفية',mute:'🔇 إيقاف الصوت',code:'رمز الغرفة',message:'اكتب رسالة…',draw:'تعادل',left:'فاز اللاعب الأيسر',right:'فاز اللاعب الأيمن'},en:{title:'🏓 Pong',duration:'Minutes',difficulty:'Difficulty',easy:'Easy',normal:'Normal',hard:'Hard',level:'Difficulty level',speed:'Ball speed',rally:'Rally',best:'Best rally',pause:'Pause',resume:'Resume',paused:'Paused',solo:'Vs computer',create:'Create room',join:'Join',copy:'Copy code',leave:'End / leave',chat:'Private match chat',publicRooms:'Public rooms available',publishRoom:'Publish room number',publicHint:'Room numbers only — no public chat. Create your room, copy its number and paste it here so everyone can see it; each room chat stays private to its two players.',publicCode:'Paste room number here',publicEmpty:'No rooms are published right now',copyPublic:'Copy',roomPublished:'Room number published publicly',ownRoomOnly:'You can publish only a room you created that is waiting for a player.',lobbyError:'Could not update public rooms.',send:'Send',help:'Drag, move the mouse, or use ↑ ↓ / W S. Host plays left; guest plays right. The match clock continues in background tabs.',idle:'Practice or create a room; you can publish its number in the public rooms board.',waiting:'Waiting for a player — room: ',playing:'Match in progress',ended:'Match ended',offline:'A player disconnected. The match has stopped.',error:'Connection failed. Check sign-in, internet and Firebase Pong room rules.',login:'Sign in first, then try again.',invalid:'Invalid code, or the room is full or closed.',busy:'Connecting…',copied:'Code copied',copyFail:'Copy the code manually from the field.',sound:'🔊 Play background audio',mute:'🔇 Stop audio',code:'Room code',message:'Type a message…',draw:'Draw',left:'Left player wins',right:'Right player wins'}};
 const lang=()=>document.documentElement.lang==='en'?'en':'ar',t=k=>text[lang()][k];
 const canvas=$('sakPongCourt'),ctx=canvas.getContext('2d');let statusKey='idle',statusExtra='',mode='',role='',room='',api,db,uid,unsubs=[],disconnectHook,lobbyDisconnectHook,lobbyUnsub=null,lobbyRooms={},chatCache={},heartbeat,offset=0,roomData=null,busy=false,generation=0,ended=false,endAt=0,lastFrame=0,lastSend=0,raf=0,lastChat=0,stateWritePending=false;
 const keys=new Set();const BALL_BASE_SPEED=500,BALL_MAX_SPEED=900,STATE_INTERVAL=45;let y1=210,y2=210,ball={x:400,y:250,vx:BALL_BASE_SPEED,vy:180},scores=[0,0],audio=false,aiOffset=0,drawnScore='',drawnTimer='',drawnLevel='',drawnStats='',paused=false,pausedAt=0,rally=0,bestRally=0,netTarget=null;const aiProfiles={easy:{speed:175,error:100,lookAhead:.38},normal:{speed:310,error:42,lookAhead:.62},hard:{speed:470,error:10,lookAhead:.92}};
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 const courtLayer=document.createElement('canvas');courtLayer.width=canvas.width;courtLayer.height=canvas.height;const courtCtx=courtLayer.getContext('2d');
 function paintCourt(){const gradient=courtCtx.createLinearGradient(0,0,0,500);gradient.addColorStop(0,'#0b5ed7');gradient.addColorStop(1,'#063b8c');courtCtx.fillStyle=gradient;courtCtx.fillRect(0,0,800,500);for(let i=0;i<10;i++){courtCtx.fillStyle=i%2?'#ffffff05':'#00000008';courtCtx.fillRect(i*80,0,80,500)}courtCtx.strokeStyle='#ffd400';courtCtx.lineWidth=4;courtCtx.strokeRect(12,12,776,476);courtCtx.beginPath();courtCtx.moveTo(400,12);courtCtx.lineTo(400,488);courtCtx.stroke();courtCtx.lineWidth=2;for(let y=18;y<488;y+=18){courtCtx.beginPath();courtCtx.moveTo(394,y);courtCtx.lineTo(406,y);courtCtx.stroke()}}
 paintCourt();
 function difficultyLevel(){return Math.min(8,1+Math.floor((scores[0]+scores[1])/3))}
 function currentSpeedLimit(){return BALL_MAX_SPEED+(difficultyLevel()-1)*65}
 function refreshAiOffset(){const profile=aiProfiles[$('sakPongDifficulty').value]||aiProfiles.normal;const error=Math.max(0,profile.error-(difficultyLevel()-1)*10);aiOffset=(Math.random()-.5)*2*error}
 function predictBallY(profile){if(ball.vx<=0)return 250;const travel=(750-ball.x)/Math.max(1,ball.vx);let y=ball.y+ball.vy*travel*profile.lookAhead;const span=462;while(y<19||y>481){if(y<19)y=38-y;if(y>481)y=962-y}return clamp(y,19,481)}
 function moveComputer(dt){const profile=aiProfiles[$('sakPongDifficulty').value]||aiProfiles.normal;const speed=Math.min(610,profile.speed+(difficultyLevel()-1)*22);const target=ball.vx>0?predictBallY(profile)-40+aiOffset:210;y2=clamp(y2+clamp(target-y2,-speed*dt,speed*dt),15,405)}
 function status(key,extra=''){statusKey=key;statusExtra=extra;$('sakPongStatus').textContent=t(key)+extra;}
 function labels(){arena.dir=lang()==='ar'?'rtl':'ltr';$('sakPongTitle').textContent=t('title');arena.querySelectorAll('[data-sp]').forEach(el=>el.textContent=t(el.dataset.sp));$('sakPongCode').placeholder=t('code');$('sakPongCode').setAttribute('aria-label',t('code'));$('sakPongPublicCode').placeholder=t('publicCode');$('sakPongPublicCode').setAttribute('aria-label',t('publicCode'));$('sakPongMessage').placeholder=t('message');$('sakPongMessage').setAttribute('aria-label',t('message'));$('sakPongExit').setAttribute('aria-label',lang()==='ar'?'إغلاق اللعبة':'Close game');canvas.setAttribute('aria-label',t('help'));$('sakPongAudio').textContent=t(audio?'mute':'sound');renderLobby();status(statusKey,statusExtra);}
 function controls(){for(const id of ['sakPongCreate','sakPongJoin','sakPongSolo','sakPongDuration','sakPongDifficulty'])$(id).disabled=busy||!!mode;$('sakPongDifficultyWrap').hidden=mode==='online';$('sakPongLeave').disabled=busy||!mode;$('sakPongCopy').disabled=!room;$('sakPongPause').hidden=mode!=='solo';$('sakPongPause').disabled=busy||mode!=='solo'||ended||!endAt;$('sakPongPause').textContent=t(paused?'resume':'pause');$('sakPongMessage').disabled=mode!=='online'||ended||!endAt;updateShare();}
 function reset(){y1=y2=210;ball={x:400,y:250,vx:BALL_BASE_SPEED,vy:180};scores=[0,0];ended=false;paused=false;pausedAt=0;rally=0;bestRally=0;netTarget=null;lastFrame=0;lastSend=0;drawnScore=drawnTimer=drawnLevel=drawnStats='';refreshAiOffset();}
 function serve(direction){const level=difficultyLevel(),speed=Math.min(BALL_BASE_SPEED+(level-1)*38,currentSpeedLimit());const minVy=120+level*8,maxVy=Math.min(520,320+level*28);const vy=(Math.random()<.5?-1:1)*(minVy+Math.random()*(maxVy-minVy));ball={x:400,y:250,vx:speed*direction,vy};rally=0;refreshAiOffset();}
 function simulate(dt){
  ball.x+=ball.vx*dt;ball.y+=ball.vy*dt;
  if(ball.y<19){ball.y=19;ball.vy=Math.abs(ball.vy)}if(ball.y>481){ball.y=481;ball.vy=-Math.abs(ball.vy)}
  for(const [x,y,dir] of [[36,y1,1],[750,y2,-1]])if(ball.vx*dir<0&&ball.x+7>x&&ball.x-7<x+14&&ball.y+7>y&&ball.y-7<y+80){const angle=clamp((ball.y-y-40)/40,-1,1)*1.08,speed=Math.min(currentSpeedLimit(),Math.max(BALL_BASE_SPEED,Math.hypot(ball.vx,ball.vy)*(1.035+difficultyLevel()*.0025)));ball.vx=Math.cos(angle)*speed*dir;ball.vy=Math.sin(angle)*speed;ball.x=dir===1?x+22:x-8;rally++;bestRally=Math.max(bestRally,rally);}
  if(ball.x<0){scores[1]++;serve(1)}if(ball.x>800){scores[0]++;serve(-1)}
 }
 function draw(){
  ctx.shadowBlur=0;ctx.drawImage(courtLayer,0,0);
  ctx.shadowBlur=10;ctx.shadowColor='#ffffffaa';ctx.fillStyle='#050505';ctx.fillRect(36,y1,14,80);ctx.strokeStyle='#ffffff';ctx.lineWidth=1;ctx.strokeRect(36,y1,14,80);
  ctx.shadowColor='#000000aa';ctx.fillStyle='#ffffff';ctx.fillRect(750,y2,14,80);ctx.strokeStyle='#050505';ctx.strokeRect(750,y2,14,80);
  ctx.shadowBlur=16;ctx.shadowColor='#00ffbfcc';ctx.fillStyle='#00d9a3';ctx.beginPath();ctx.arc(ball.x,ball.y,8,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;
  const scoreText=scores[0]+' : '+scores[1];if(scoreText!==drawnScore){$('sakPongScore').textContent=scoreText;drawnScore=scoreText}
  const levelText=t('level')+' '+difficultyLevel();if(levelText!==drawnLevel){$('sakPongDifficultyLevel').textContent=levelText;drawnLevel=levelText}
  const speedNow=Math.round(Math.hypot(ball.vx,ball.vy));const statsText=t('speed')+' '+speedNow+' • '+t('rally')+' '+rally+' • '+t('best')+' '+bestRally;if(statsText!==drawnStats){$('sakPongSpeed').textContent=t('speed')+': '+speedNow;$('sakPongRally').textContent=t('rally')+': '+rally;$('sakPongBestRally').textContent=t('best')+': '+bestRally;drawnStats=statsText}
  const seconds=Math.max(0,Math.ceil((endAt-(Date.now()+offset))/1000));const timerText=mode?`${Math.floor(seconds/60).toString().padStart(2,'0')}:${(seconds%60).toString().padStart(2,'0')}`:$('sakPongDuration').value+':00';if(timerText!==drawnTimer){$('sakPongTimer').textContent=timerText;drawnTimer=timerText}
 }
 function finish(reason='ended'){if(ended)return;ended=true;paused=false;pausedAt=0;status(reason,reason==='ended'?' — '+t(scores[0]===scores[1]?'draw':scores[0]>scores[1]?'left':'right'):'');controls();}
 function togglePause(){if(mode!=='solo'||ended||!endAt)return;if(!paused){paused=true;pausedAt=Date.now();status('paused')}else{const delta=Date.now()-pausedAt;endAt+=delta;paused=false;pausedAt=0;status('playing');lastFrame=performance.now()}controls();}
 function frame(now){if(!arena.open)return;const dt=Math.min(.025,(now-lastFrame)/1000||0);lastFrame=now;
  if(mode&&!ended&&endAt){
   if(mode==='solo'&&paused){draw();raf=requestAnimationFrame(frame);return}
   const dy=((keys.has('ArrowDown')||keys.has('s')?1:0)-(keys.has('ArrowUp')||keys.has('w')?1:0))*430*dt;
   if(role==='guest')y2=clamp(y2+dy,15,405);else y1=clamp(y1+dy,15,405);
   if(Date.now()+offset>=endAt)finish();
   else if(mode==='solo'||role==='host'){if(mode==='solo')moveComputer(dt);simulate(dt);}
   else if(mode==='online'&&role==='guest'&&netTarget){const k=Math.min(1,dt*18);ball.x+=(netTarget.x-ball.x)*k;ball.y+=(netTarget.y-ball.y)*k;y1+=(netTarget.left-y1)*k;}
   if(mode==='online'&&now-lastSend>STATE_INTERVAL){lastSend=now;sendState();}
  }draw();raf=requestAnimationFrame(frame);
 }
 function move(e){if(!mode||ended)return;const rect=canvas.getBoundingClientRect(),y=clamp((e.clientY-rect.top)/rect.height*500-40,15,405);if(role==='guest')y2=y;else y1=y;}
 canvas.addEventListener('pointerdown',e=>{canvas.setPointerCapture(e.pointerId);canvas.focus();move(e)});canvas.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'||e.buttons)move(e)});
 arena.addEventListener('keydown',e=>{if(/INPUT|SELECT|TEXTAREA/.test(e.target.tagName))return;if((e.key==='p'||e.key==='P')&&mode==='solo'){e.preventDefault();e.stopPropagation();togglePause();return}if(['ArrowUp','ArrowDown','w','s'].includes(e.key)){e.preventDefault();e.stopPropagation();keys.add(e.key)}});arena.addEventListener('keyup',e=>{keys.delete(e.key);e.stopPropagation()});window.addEventListener('blur',()=>keys.clear());
 const accountBar=document.createElement('div');accountBar.className='sp-row';accountBar.innerHTML='<span id="sakPongAccount" role="status"></span><button type="button" id="sakPongLogin"></button>';arena.insertBefore(accountBar,arena.children[1]);
 let authSDK=null,authLoading=null,authListener=null,gameSession=false,authFailure=false;
 function accountLabel(){const en=lang()==='en',user=window.firebaseAuth?.currentUser;$('sakPongLogin').hidden=!!user;$('sakPongLogin').disabled=!authSDK;$('sakPongLogin').textContent=en?'Sign in with Google':'تسجيل الدخول عبر Google';$('sakPongAccount').textContent=user?(en?'Game account: ':'حساب اللعبة: ')+String(user.displayName||user.email||user.uid).slice(0,70):authFailure?(en?'Sign-in could not load. Reopen the game to retry.':'تعذر تجهيز تسجيل الدخول. أعد فتح اللعبة للمحاولة.'):authSDK?(en?'Sign in here to play online.':'سجّل الدخول هنا للعب أونلاين.'):(en?'Restoring your account…':'جارٍ استعادة حسابك…');}
 async function ensureGameAccount(){
  if(authLoading)return authLoading;
  authLoading=(async()=>{authFailure=false;accountLabel();
   const until=Date.now()+10000;while(!window.firebaseAuth&&Date.now()<until)await new Promise(r=>setTimeout(r,100));
   if(!window.firebaseAuth)throw Error('error');
   authSDK=await import('https://www.gstatic.com/firebasejs/12.16.0/firebase-auth.js');
   await window.firebaseAuth.authStateReady();
   if(!authListener)authListener=authSDK.onAuthStateChanged(window.firebaseAuth,user=>{gameSession=arena.open&&!!user;if(!user){stopLobby();if(mode==='online'){release(true);status('login')}}else if(arena.open){startLobby().catch(()=>{})}accountLabel();});
   gameSession=arena.open&&!!window.firebaseAuth.currentUser;accountLabel();
  })().catch(e=>{authFailure=true;accountLabel();throw e}).finally(()=>{authLoading=null});
  return authLoading;
 }
 $('sakPongLogin').onclick=async()=>{
  if(!authSDK)return;
  $('sakPongLogin').disabled=true;
  try{await authSDK.signInWithPopup(window.firebaseAuth,new authSDK.GoogleAuthProvider());gameSession=arena.open;accountLabel();await startLobby();status('idle');}
  catch(e){status(e.code==='auth/popup-closed-by-user'?'login':'error');}
  finally{accountLabel();}
 };
 new MutationObserver(accountLabel).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
 async function connect(){await window.sakFeatureDatabaseReady;await ensureGameAccount();if(!window.firebaseAuth?.currentUser){$('sakPongLogin').focus();throw Error('login')}if(!arena.open||!gameSession)throw Error('error');if(!api)api=await import('https://www.gstatic.com/firebasejs/12.16.0/firebase-database.js');db=window.firebaseRTDB;uid=window.firebaseAuth.currentUser.uid;if(!db)throw Error('error');}
 const path=p=>api.ref(db,'pongRoomsV1/'+room+(p?'/'+p:''));
 const lobbyRoot=()=>api.ref(db,'pongLobbyV1');
 const lobbyPath=code=>api.ref(db,'pongLobbyV1/'+code);
 function renderLobby(){const box=$('sakPongPublicList');if(!box)return;box.replaceChildren();const rooms=Object.entries(lobbyRooms||{}).filter(([code,data])=>/^[A-F0-9]{12}$/.test(code)&&data&&data.status==='waiting').sort((a,b)=>(Number(b[1].created)||0)-(Number(a[1].created)||0)).slice(0,40);$('sakPongPublicCount').textContent=String(rooms.length);if(!rooms.length){const empty=document.createElement('div');empty.id='sakPongPublicEmpty';empty.textContent=t('publicEmpty');box.append(empty);return}for(const [code] of rooms){const item=document.createElement('div');item.className='sp-public-room';const value=document.createElement('code');value.textContent=code;const copy=document.createElement('button');copy.type='button';copy.textContent=t('copyPublic');copy.onclick=async()=>{try{await navigator.clipboard.writeText(code);$('sakPongCode').value=code;status('copied')}catch(e){$('sakPongCode').value=code;$('sakPongCode').focus();$('sakPongCode').select();status('copyFail')}};item.append(value,copy);box.append(item)}}
 function stopLobby(){if(lobbyUnsub){try{lobbyUnsub()}catch(e){}lobbyUnsub=null}lobbyRooms={};renderLobby();}
 function renderPrivateChat(){const box=$('sakPongMessages');if(!box)return;box.replaceChildren();const allowed=new Set([roomData?.host,roomData?.guest].filter(Boolean));Object.values(chatCache||{}).forEach(m=>{if(!allowed.has(m.uid))return;const p=document.createElement('p');p.textContent=String(m.name||'Player').slice(0,40)+': '+String(m.text||'').slice(0,240);box.append(p)});box.scrollTop=box.scrollHeight;}
 async function startLobby(){await connect();if(lobbyUnsub)return;lobbyUnsub=api.onValue(api.query(lobbyRoot(),api.limitToLast(50)),snap=>{lobbyRooms=snap.val()||{};renderLobby()},()=>{lobbyRooms={};renderLobby();status('lobbyError')});}
 async function removeLobbyCode(code){if(!api||!db||!/^[A-F0-9]{12}$/.test(code))return;try{await api.remove(lobbyPath(code))}catch(e){}}
 async function sendState(){if(!room||!api||stateWritePending)return;stateWritePending=true;const state=role==='host'?{x:ball.x,y:ball.y,left:y1,right:y2,a:scores[0],b:scores[1]}:{y:y2};try{await api.set(path(role==='host'?'state':'paddle'),state)}catch(e){finish('offline')}finally{stateWritePending=false}}
 async function release(closeRemote=true){generation++;clearInterval(heartbeat);unsubs.forEach(fn=>fn());unsubs=[];const leavingRoom=room,leavingRole=role;if(disconnectHook){try{await disconnectHook.cancel()}catch(e){}disconnectHook=null}if(lobbyDisconnectHook){try{await lobbyDisconnectHook.cancel()}catch(e){}lobbyDisconnectHook=null}if(closeRemote&&leavingRoom&&api){if(leavingRole==='host')await removeLobbyCode(leavingRoom);try{await api.set(api.ref(db,'pongRoomsV1/'+leavingRoom+'/meta/status'),'closed')}catch(e){}}room='';mode='';role='';endAt=0;roomData=null;chatCache={};stateWritePending=false;$('sakPongMessages').replaceChildren();keys.clear();controls();}
 async function watch(token){
  unsubs.push(api.onValue(api.ref(db,'.info/serverTimeOffset'),s=>{offset=Number(s.val())||0}));
  disconnectHook=api.onDisconnect(path('meta/status'));await disconnectHook.set('closed');
  if(token!==generation)return;
  unsubs.push(api.onValue(path('meta'),snap=>{if(token!==generation)return;const data=snap.val();if(!data){finish('offline');return}roomData=data;if(data.status==='closed'){finish('offline');return}if(data.guest&&data.start){endAt=data.start+data.minutes*60000;$('sakPongDuration').value=String(data.minutes);if(role==='host')removeLobbyCode(room);status('playing')}else status('waiting',room);renderPrivateChat();controls();},()=>finish('offline')));
  unsubs.push(api.onValue(path(role==='host'?'paddle':'state'),snap=>{const s=snap.val();if(!s||token!==generation)return;if(role==='host'){if(Number.isFinite(s.y))y2=clamp(s.y,15,405)}else if([s.x,s.y,s.left,s.a,s.b].every(Number.isFinite)){netTarget={x:clamp(s.x,-10,810),y:clamp(s.y,0,500),left:clamp(s.left,15,405)};scores=[Math.max(0,s.a),Math.max(0,s.b)];}},()=>finish('offline')));
  unsubs.push(api.onValue(api.query(path('chat'),api.limitToLast(50)),snap=>{chatCache=snap.val()||{};renderPrivateChat()},()=>status('error')));
  unsubs.push(api.onValue(api.ref(db,'.info/connected'),s=>{if(s.val()===false&&endAt)finish('offline')}));
 }
 async function online(join){if(busy||mode)return;busy=true;controls();status('busy');let token=++generation,remoteSession=false;
  try{await connect();if(token!==generation)return;reset();
   if(join){
    const candidate=$('sakPongCode').value.replace(/[^A-Fa-f0-9]/g,'').slice(0,12).toUpperCase();
    $('sakPongCode').value=candidate;
    if(!/^[A-F0-9]{12}$/.test(candidate))throw Error('invalid');
    const metaRef=api.ref(db,'pongRoomsV1/'+candidate+'/meta');
    const result=await api.runTransaction(metaRef,m=>{if(!m||m.status!=='waiting'||m.guest||m.host===uid)return;return {...m,guest:uid,status:'playing',start:api.serverTimestamp()};});
    if(!result.committed||result.snapshot.val()?.guest!==uid)throw Error('invalid');
    room=candidate;role='guest';remoteSession=true;
   }else{
    const candidate=Array.from(crypto.getRandomValues(new Uint8Array(6)),n=>n.toString(16).padStart(2,'0')).join('').toUpperCase();
    const metaRef=api.ref(db,'pongRoomsV1/'+candidate+'/meta');
    await api.set(metaRef,{host:uid,status:'waiting',minutes:Number($('sakPongDuration').value),created:api.serverTimestamp()});
    room=candidate;role='host';remoteSession=true;$('sakPongCode').value=room;$('sakPongPublicCode').value='';
   }
   if(token!==generation){await release(true);return;}
   mode='online';$('sakPongMessages').replaceChildren();await watch(token);canvas.focus();
  }catch(e){await release(remoteSession);status(['login','invalid'].includes(e.message)?e.message:'error')}finally{busy=false;controls()}
 }
 $('sakPongSolo').onclick=()=>{if(mode)return;reset();mode='solo';role='host';offset=0;endAt=Date.now()+Number($('sakPongDuration').value)*60000;status('playing');controls();canvas.focus()};
 $('sakPongCreate').onclick=()=>online(false);$('sakPongJoin').onclick=()=>online(true);$('sakPongPause').onclick=togglePause;$('sakPongLeave').onclick=async()=>{await release(true);reset();status('idle')};
 const normalizeRoomCode=input=>{input.value=input.value.replace(/[^A-Fa-f0-9]/g,'').slice(0,12).toUpperCase();};
 $('sakPongCode').addEventListener('input',()=>normalizeRoomCode($('sakPongCode')));
 $('sakPongPublicCode').addEventListener('input',()=>normalizeRoomCode($('sakPongPublicCode')));
 $('sakPongCode').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();if(!busy&&!mode)online(true)}});
 $('sakPongPublicForm').onsubmit=async e=>{e.preventDefault();const code=$('sakPongPublicCode').value.trim().toUpperCase();if(!/^[A-F0-9]{12}$/.test(code)){status('invalid');return}try{await connect();const metaSnap=await api.get(api.ref(db,'pongRoomsV1/'+code+'/meta'));const meta=metaSnap.val();if(!meta||meta.host!==uid||meta.status!=='waiting'||meta.guest){status('ownRoomOnly');return}await api.set(lobbyPath(code),{code,status:'waiting',created:api.serverTimestamp()});if(room===code&&role==='host'){if(lobbyDisconnectHook){try{await lobbyDisconnectHook.cancel()}catch(err){}}lobbyDisconnectHook=api.onDisconnect(lobbyPath(code));await lobbyDisconnectHook.remove()}$('sakPongPublicCode').value='';status('roomPublished')}catch(err){status('lobbyError')}};
 const shareButton=document.createElement('button');shareButton.type='button';shareButton.id='sakPongShare';shareButton.setAttribute('aria-expanded','false');shareButton.setAttribute('aria-controls','sakPongSharePanel');$('sakPongCopy').after(shareButton);
 const sharePanel=document.createElement('div');sharePanel.id='sakPongSharePanel';sharePanel.hidden=true;sharePanel.style.cssText='padding:10px;border:1px solid #8fc9b6;border-radius:12px;margin-bottom:10px;background:#123b35';
 sharePanel.innerHTML='<div class="sp-row"><button type="button" data-network="whatsapp">WhatsApp</button><button type="button" data-network="facebook">Facebook</button><button type="button" data-network="x">X / Twitter</button><button type="button" id="sakPongNativeShare"></button><button type="button" id="sakPongCopyLink"></button></div><input id="sakPongInviteURL" readonly dir="ltr" style="width:100%"><p id="sakPongShareNote"></p>';
 $('sakPongStatus').after(sharePanel);
 function inviteURL(code){if(!/^[A-F0-9]{12}$/.test(code))return '';const base=location.protocol==='https:'||location.protocol==='http:'?location.origin+location.pathname:'https://business.sakaker.co/';const url=new URL(base);url.searchParams.set('pongRoom',code);return url.href;}
 function inviteText(){return lang()==='en'?`Join my Pong match! Room: ${room}. Open the link, sign in and select Join.`:`انضم إلى مباراتي في بونج! رمز الغرفة: ${room}. افتح الرابط وسجّل الدخول ثم اضغط انضمام.`;}
 function updateShare(){
  if(!$('sakPongShare'))return;const en=lang()==='en',available=role==='host'&&!!room&&!ended&&mode==='online'&&(!roomData||roomData.status==='waiting');
  shareButton.disabled=!available;shareButton.textContent=en?'↗ Share room':'↗ مشاركة الغرفة';
  $('sakPongNativeShare').textContent=en?'More apps…':'تطبيقات أخرى…';$('sakPongCopyLink').textContent=en?'Copy invitation link':'نسخ رابط الدعوة';
  $('sakPongInviteURL').setAttribute('aria-label',en?'Room invitation link':'رابط دعوة الغرفة');$('sakPongInviteURL').value=available?inviteURL(room):'';
  $('sakPongShareNote').textContent=en?'Keep this game open while your friend joins. Anyone with the invitation can take the second seat; share privately.':'أبقِ اللعبة مفتوحة حتى ينضم صديقك. أي شخص لديه الدعوة يمكنه أخذ المقعد الثاني؛ شاركها بشكل خاص.';
  if(!available){sharePanel.hidden=true;shareButton.setAttribute('aria-expanded','false');}
 }
 function showShare(){updateShare();if(shareButton.disabled)return;sharePanel.hidden=false;shareButton.setAttribute('aria-expanded','true');}
 shareButton.onclick=()=>{if(sharePanel.hidden)showShare();else{sharePanel.hidden=true;shareButton.setAttribute('aria-expanded','false')}};
 $('sakPongCopy').onclick=async()=>{showShare();try{await navigator.clipboard.writeText(room);status('copied')}catch(e){status('copyFail')}};
 $('sakPongCopyLink').onclick=async()=>{if(shareButton.disabled)return;try{await navigator.clipboard.writeText(inviteURL(room));status('copied')}catch(e){$('sakPongInviteURL').focus();$('sakPongInviteURL').select();status('copyFail')}};
 $('sakPongNativeShare').onclick=async()=>{if(shareButton.disabled)return;if(!navigator.share){$('sakPongCopyLink').click();return}try{await navigator.share({title:'Sakaker Pong',text:inviteText(),url:inviteURL(room)})}catch(e){if(e.name!=='AbortError')$('sakPongCopyLink').click()}};
 sharePanel.querySelectorAll('[data-network]').forEach(button=>button.onclick=()=>{
  if(shareButton.disabled)return;const link=inviteURL(room),message=inviteText();let target;
  if(button.dataset.network==='whatsapp'){target=new URL('https://wa.me/');target.searchParams.set('text',message+'\n'+link)}
  else if(button.dataset.network==='facebook'){target=new URL('https://www.facebook.com/sharer/sharer.php');target.searchParams.set('u',link)}
  else{target=new URL('https://twitter.com/intent/tweet');target.searchParams.set('text',message);target.searchParams.set('url',link)}
  window.open(target.href,'_blank','noopener,noreferrer');
 });
 const invitation=(new URL(location.href).searchParams.get('pongRoom')||'').toUpperCase();
 if(/^[A-F0-9]{12}$/.test(invitation)){
  $('sakPongCode').value=invitation;
  let handled=false;
  const onAccess=()=>{
    if(handled||document.body.classList.contains('locked'))return;
    handled=true;
    accessObserver.disconnect();
    document.dispatchEvent(new Event('business-open-pong'));
  };
  const accessObserver=new MutationObserver(onAccess);
  accessObserver.observe(document.body,{attributes:true,attributeFilter:['class']});
  document.addEventListener('DOMContentLoaded',onAccess,{once:true});
  const hint=document.createElement('p');hint.id='sakPongInviteHint';$('sakPongCode').parentElement.after(hint);
  const hintLabel=()=>{hint.textContent=lang()==='en'?'Invitation loaded. Sign in, then select Join.':'تم إدخال رمز الدعوة. سجّل الدخول ثم اضغط انضمام.'};hintLabel();new MutationObserver(hintLabel).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
 }
 new MutationObserver(updateShare).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
 $('sakPongSendForm').onsubmit=async e=>{e.preventDefault();const message=$('sakPongMessage').value.trim();const me=window.firebaseAuth?.currentUser?.uid,allowed=me&&(me===roomData?.host||me===roomData?.guest);if(mode!=='online'||ended||!endAt||!allowed||!message||Date.now()-lastChat<1000)return;lastChat=Date.now();try{await api.push(path('chat'),{uid:me,name:String(window.firebaseAuth.currentUser.displayName||'Player').slice(0,40),text:message.slice(0,240),time:api.serverTimestamp()});$('sakPongMessage').value=''}catch(e){status('error')}};
 const audioFrame=$('pongGame-video');if(audioFrame){audioFrame.id='sakPongAudioFrame';arena.append(audioFrame)}
 $('sakPongAudio').onclick=()=>{audio=!audio;if(audioFrame){if(audio)audioFrame.src=audioFrame.dataset.audioSrc;else audioFrame.removeAttribute('src')}labels()};
 $('sakPongExit').onclick=()=>arena.close();
 arena.addEventListener('close',()=>{gameSession=false;cancelAnimationFrame(raf);stopLobby();release(true);if(audioFrame)audioFrame.removeAttribute('src');audio=false;labels();status('idle');$('pongGame-btn')?.focus()});
 document.addEventListener('business-open-pong',()=>{if(!document.body.classList.contains('locked')&&!arena.open){arena.showModal();reset();labels();controls();ensureGameAccount().then(()=>{if(window.firebaseAuth?.currentUser)return startLobby()}).catch(()=>status('error'));raf=requestAnimationFrame(frame)}},true);
 new MutationObserver(labels).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
 labels();controls();draw();$('sakPongDifficulty').addEventListener('change',refreshAiOffset);$('sakPongDuration').addEventListener('change',()=>{drawnTimer='';});
})();
