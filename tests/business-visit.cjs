const {chromium}=require('playwright');
const fs=require('node:fs'),assert=require('node:assert/strict'),http=require('node:http');
const html=fs.readFileSync('index.html','utf8');
const extract=(tag,id)=>html.match(new RegExp('<'+tag+' id="'+id+'">[\\s\\S]*?<\\/'+tag+'>'))[0];
const offer=html.match(/<aside id="sakBusinessAppOffer"[\s\S]*?<\/aside>/)[0];
const video=html.match(/<video id="sakakerLoginVideo"[\s\S]*?<\/video>/)[0];
assert.doesNotMatch(video,/<source src=/);
assert.ok(fs.statSync('business.apk').size>10000000);
const fixture='<!doctype html><html lang="ar"><head><meta charset="utf-8">'+extract('style','sak-business-app-offer-style')+'<style>body.locked > *:not(#loginOverlay){visibility:hidden!important}body:not(.locked) #loginOverlay{display:none}#memberLanding{width:min(330px,90vw)}#loginOverlay:not([data-auth-view=home]) #memberLanding{display:none}</style></head><body class="locked">'+video+'<div id="loginOverlay" data-auth-view="home"><div id="memberLanding">Login</div></div>'+extract('script','sakaker-login-video-only-script')+offer+extract('script','sak-business-app-offer')+'</body></html>';
(async()=>{
 let apkRequests=0;const server=http.createServer((req,res)=>{if(req.url==='/fixture.html'){res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'});res.end(fixture);}else if(req.url==='/business.apk'){apkRequests++;res.writeHead(200,{'Content-Type':'application/vnd.android.package-archive','Content-Disposition':'attachment; filename="business.apk"'});res.end('test APK response');}else{res.writeHead(404);res.end();}});await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port+'/fixture.html';
 const browser=await chromium.launch({headless:true});
 try{
 for(const mobile of [true,false]){
 const page=await browser.newPage({viewport:{width:mobile?390:1366,height:mobile?844:768},userAgent:mobile?'Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 Chrome/136.0.0.0 Mobile Safari/537.36':'Mozilla/5.0 (X11; Linux x86_64) Chrome/136.0.0.0 Safari/537.36',acceptDownloads:true});
 apkRequests=0;
 await page.addInitScript(()=>{window.__played=0;HTMLMediaElement.prototype.play=function(){window.__played++;return Promise.resolve()};HTMLMediaElement.prototype.pause=function(){};HTMLMediaElement.prototype.load=function(){}});
 await page.goto(url);
 const banner=page.locator('#sakBusinessAppOffer'),src=page.locator('#sakakerLoginVideo source'),sound=page.locator('#sakakerLoginVideoSound');
 assert.equal(await banner.isVisible(),mobile);assert.equal(await src.getAttribute('src'),null);assert.equal(await page.evaluate(()=>window.__played),0);assert.equal(apkRequests,0);
 await sound.click();assert.equal(await src.getAttribute('src'),'/gemini_generated_video_c4ac39f9.mp4');assert.equal(await page.evaluate(()=>window.__played),1);
 await page.evaluate(()=>document.body.classList.remove('locked'));await page.waitForFunction(()=>!document.querySelector('#sakakerLoginVideo source').hasAttribute('src'));
 assert.equal(await banner.isVisible(),mobile);
 if(mobile){
 await page.evaluate(()=>{document.documentElement.lang='en';document.body.classList.add('locked');document.querySelector('#loginOverlay').dataset.authView='signup'});
 await page.waitForFunction(()=>document.querySelector('#sakBusinessAppOffer').hidden);
 await page.evaluate(()=>document.querySelector('#loginOverlay').dataset.authView='home');
 await banner.waitFor({state:'visible'});
 assert.equal(await page.locator('#sakBusinessAppDownload').innerText(),'Download app');
 assert.equal(await page.locator('#sakBusinessAppDownload').getAttribute('href'),'/business.apk');
 const [download]=await Promise.all([page.waitForEvent('download'),page.locator('#sakBusinessAppDownload').click()]);
 assert.equal(download.suggestedFilename(),'business.apk');assert.equal(await download.failure(),null);assert.equal(apkRequests,1);
 await banner.waitFor({state:'hidden'});await page.reload();assert.equal(await banner.isVisible(),false);
 }
 console.log('PASS',mobile?'Android app offer, consent-based download, session dismissal':'Desktop excludes APK prompt','hidden login video stays unloaded and releases on unlock');
 await page.close();
 }
 }finally{await browser.close();await new Promise(r=>server.close(r));}
})().catch(e=>{console.error(e);process.exitCode=1});
