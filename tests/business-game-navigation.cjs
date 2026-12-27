const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const root=process.cwd(),mockLegacy=process.argv.includes('--mock-legacy');
const fixture=(lang='ar')=>`<!doctype html><html lang="${lang}"><body><div id="sakakerAllIconsDock"></div>
<dialog id="sakPongArena"><button id="pongClose" onclick="this.parentElement.close()">Exit</button></dialog>
<dialog id="sakStudio"><button id="studioClose" onclick="this.parentElement.close()">Exit studio</button></dialog>
<script>document.addEventListener('business-open-pong',()=>document.getElementById('sakPongArena').showModal());document.addEventListener('business-open-creative',()=>document.getElementById('sakStudio').showModal());</script>
<script src="/assets/business-game-host.js?v=1"></script><script src="/assets/business-entertainment.js?v=1"></script></body></html>`;
const types={'.js':'text/javascript','.html':'text/html','.json':'application/json','.css':'text/css','.png':'image/png','.webp':'image/webp'};
const server=http.createServer((req,res)=>{
 const url=new URL(req.url,'http://localhost'),p=url.pathname;
 if(p==='/'||p==='/index.html'){res.setHeader('content-type','text/html; charset=utf-8');return res.end(fixture(url.searchParams.get('lang')||'ar'));}
 if(mockLegacy&&['/football.html','/billiards.html'].includes(p)){
  res.setHeader('content-type','text/html; charset=utf-8');const football=p==='/football.html';
  return res.end(`<button ${football?'class="back"':'id="exit"'} onclick="parent.postMessage('${football?'sak-football-close':'sak-pool-close'}',location.origin)">Exit</button>`);
 }
 const target=path.resolve(root,'.'+p);
 if(!target.startsWith(root+path.sep)||!fs.existsSync(target)||!fs.statSync(target).isFile()){res.writeHead(404);return res.end();}
 res.setHeader('content-type',(types[path.extname(target)]||'application/octet-stream')+'; charset=utf-8');fs.createReadStream(target).pipe(res);
});
const specs={football:['sakFootballDialog','.back'],billiards:['sakPoolDialog','#exit'],pong2:['sakBusinessPongDialog','#sakPongExit'],solitaire:['sakBusinessSolitaireDialog','#home']};
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port;
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM||undefined,args:['--no-sandbox','--disable-webgl']});
 try{
  for(const [lang,width,height] of [['ar',390,844],['en',1280,720],['ar',844,390]]){
   const page=await browser.newPage({viewport:{width,height}});page.setDefaultTimeout(20000);
   const externalGameRequests=[];await page.route('**/*',route=>{
    const u=new URL(route.request().url());if(u.origin===base||u.protocol==='data:')return route.continue();
    if(/(^|\.)sakaker\.co$/.test(u.hostname)&&/\/(pong|solitaire|football|billiards)\.html/.test(u.pathname))externalGameRequests.push(u.href);
    return route.abort();
   });
   page.on('dialog',d=>d.accept());
   await page.goto(base+'/?lang='+lang);
   const original=page.url(),station=page.locator('#sakEntertainmentStation[open]');
   await page.locator('#sakEmeraldChessIcon').click();await station.waitFor();
   for(const [action,[id,exit]] of Object.entries(specs)){
    for(const viaHost of [false,true]){
     await page.locator('[data-action="'+action+'"]').click();
     const modal=page.locator('#'+id+'[open]');await modal.waitFor();
     const frame=modal.frameLocator('iframe');
     await frame.locator(exit).waitFor({state:'visible'});
     const current=await modal.locator('iframe').getAttribute('src');
     assert.equal(new URL(current).origin,base);assert.equal(new URL(current).searchParams.get('lang'),lang);
     // Ignore messages from the host or an unrelated window.
     await page.evaluate(()=>window.postMessage({type:'sak-business-game-close'},location.origin));
     assert(await modal.isVisible());
     if(viaHost)await modal.locator('#sakBusinessGameBack').click();else await frame.locator(exit).click();
     await station.waitFor();await modal.waitFor({state:'detached'});
     assert.equal(page.url(),original);assert.equal(page.context().pages().length,1);assert.equal(page.frames().length,1);
    }
    console.log('PASS frame return',lang,width,height,action);
   }
   const inline={pong:['sakPongArena','#pongClose'],creative:['sakStudio','#studioClose'],chess:['sakEmeraldChess',null],checkers:['sakCastleGameModal','#cg-close'],snake:['sakCastleGameModal','#cg-close']};
   for(const [action,[id,exit]] of Object.entries(inline)){
    await page.locator('[data-action="'+action+'"]').click();await page.locator('#'+id).waitFor({state:'visible'});
    if(action==='chess'){
     await page.locator('#'+id).locator('button[id="close"]').click();
    }else if(action==='snake')await page.keyboard.press('Escape');
    else await page.locator(exit).click();
    await station.waitFor();assert.equal(page.url(),original);
    console.log('PASS inline return',lang,width,height,action);
   }
   // A future game can navigate to its local home, even without a close-message integration.
   await page.route('**/football.html?*',route=>route.fulfill({contentType:'text/html',body:'<button class="back" onclick="location.assign(\'/\')">Return</button>'}));
   await page.locator('[data-action="football"]').click();
   await page.frameLocator('#sakFootballDialog iframe').locator('.back').click();await station.waitFor();
   assert.equal(page.url(),original);
   await page.unroute('**/football.html?*');
   await page.route('**/football.html?*',route=>route.fulfill({contentType:'text/html',body:'<p id="updated">Updated game without its own exit</p>'}));
   await page.locator('[data-action="football"]').click();await page.frameLocator('#sakFootballDialog iframe').locator('#updated').waitFor();
   await page.locator('#sakBusinessGameBack').click();await station.waitFor();assert.equal(page.url(),original);
   await page.unroute('**/football.html?*');
   assert.deepEqual(externalGameRequests,[]);
   await page.locator('[data-action="solitaire"]').click();await page.frameLocator('#sakBusinessSolitaireDialog iframe').locator('#home').waitFor();
   await page.evaluate(()=>document.body.classList.add('locked'));
   await page.locator('#sakBusinessSolitaireDialog').waitFor({state:'detached'});
   assert(!(await station.isVisible()),'logout must not reopen station');
   await page.close();
  }
  // Direct invite or standalone visit still returns to the Business home and reopens the station.
  const page=await browser.newPage();await page.route('**/*',route=>new URL(route.request().url()).origin===base?route.continue():route.abort());
  await page.goto(base+'/solitaire.html?lang=en');await page.locator('#home').click();
  await page.locator('#sakEntertainmentStation[open]').waitFor();assert.equal(new URL(page.url()).origin,base);await page.close();
 }finally{await browser.close();server.close();}
 console.log('PASS Business-only game navigation');
})().catch(error=>{console.error(error);server.close();process.exitCode=1});
