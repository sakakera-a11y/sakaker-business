const {chromium}=require('playwright');
const fs=require('node:fs'),assert=require('node:assert/strict');
const html=fs.readFileSync('index.html','utf8');
const extract=(tag,id)=>html.match(new RegExp('<'+tag+' id="'+id+'">[\\s\\S]*?<\\/'+tag+'>'))[0];
const fixture='<!doctype html><html lang="en"><head><meta charset="utf-8">'+extract('style','sakaker-global-live-directory-final')+extract('style','sakaker-business-smart-tv')+'<style>body{background:#09242a;color:white}#livePopup{display:none}#sakGlobalPlayerOverlay{display:none;position:fixed;inset:0;background:#082126;z-index:999}#sakGlobalPlayerBox{max-height:95vh;overflow:auto;background:#09242a}#sakGlobalVideoWrap{position:relative;min-height:130px}</style></head><body><button id="liveFlasher" onclick="document.getElementById(\'livePopup\').style.display=\'block\'">TV</button><div id="livePopup"><div id="liveVideosContainer"></div></div>'+extract('script','sakaker-global-live-directory-js')+'</body></html>';
(async()=>{
 const browser=await chromium.launch({headless:true});
 try{
 for(const [width,height] of [[320,720],[844,390],[1366,768],[1920,1080]]){
 const page=await browser.newPage({viewport:{width,height}});page.setDefaultTimeout(8000);
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 let search=0,details=0;
 await page.route('**/*',r=>r.abort());
 await page.route('**/fixture.html',r=>r.fulfill({contentType:'text/html; charset=utf-8',body:fixture}));
 await page.route('**/api/v1/search.json',r=>{search++;return r.fulfill({json:{fields:['id','name','country','categories','languages','online','score','is_nsfw'],channels:[['sport','Sport','SA','sports','ara',1,100,false],['dw','DW English','DE','news','eng',1,91,false],['adult','Restricted channel','US','adult','eng',1,100,true],['other','Other','US','news','eng',0,0,false]]}})});
 await page.route('**/api/v1/index.json',r=>r.fulfill({json:{counts:{channels:4}}}));
 await page.route('**/api/channels.json',r=>r.fulfill({json:[{id:'official',name:'Official source',country:'GB',categories:['news'],website:'https://example.org/',is_nsfw:false}]}));
 await page.route('**/api/v1/channels/*.json',r=>{details++;return r.fulfill({json:{streams:[]}})});
 await page.goto('https://sakaker.local/fixture.html');
 assert.equal(search,0);assert.match(await page.locator('#sakBusinessTvPreviewName').textContent(),/#1/);
 await page.locator('#liveFlasher').click();
 await page.waitForFunction(()=>document.querySelectorAll('[data-channel-number]').length===5);
 assert.equal(search,1);
 assert.deepEqual(await page.locator('[data-channel-number]').evaluateAll(xs=>xs.map(x=>x.dataset.channelId)),['sakaker-primary-tv','dw','sport','other','official']);
 const input=page.locator('#sakGlobalLiveSearch');
 await input.fill('٣');await input.press('Enter');
 await page.waitForFunction(()=>document.querySelectorAll('[data-channel-number]').length===1);
 assert.equal(await page.locator('[data-channel-number]').getAttribute('data-channel-id'),'sport');
 await page.locator('.sak-business-tv-preview').click();assert.match(await page.locator('#sakBusinessTvPreviewName').textContent(),/#3.*Sport/);assert.equal(details,0);
 await input.fill('');await input.press('Enter');await page.locator('#sakBusinessTvCategory').selectOption('sports');
 assert.equal(await page.locator('[data-channel-number]').count(),1);await page.locator('#sakBusinessTvCategory').selectOption('');
 await page.locator('#sakBusinessTvWatch').click();
 await page.waitForFunction(()=>document.querySelector('#sakGlobalPlayerMessage').textContent.includes('No playable'));
 assert.match(await page.locator('#sakGlobalPlayerTitle').textContent(),/#3.*Sport/);
 await page.locator('#sakBusinessTvPrevious').click();await page.waitForFunction(()=>document.querySelector('#sakGlobalPlayerTitle').textContent.includes('#2'));
 await page.keyboard.press('PageUp');await page.waitForFunction(()=>document.querySelector('#sakGlobalPlayerTitle').textContent.includes('#3'));
 await page.locator('#sakBusinessTvFavorite').click();
 assert.equal(await page.locator('#sakBusinessTvFavorite').getAttribute('aria-pressed'),'true');
 await page.locator('#sakBusinessTvControls').click();assert.equal(await page.locator('#sakBusinessTvRemote').isVisible(),false);
 await page.locator('#sakBusinessTvControls').press('Enter');assert.equal(await page.locator('#sakBusinessTvRemote').isVisible(),true);
 await page.locator('#sakGlobalPlayerClose').click();
 await page.locator('#sakBusinessTvResume').click();await page.waitForFunction(()=>document.querySelector('#sakGlobalPlayerTitle').textContent.includes('#3'));
 assert.equal(await page.evaluate(()=>localStorage.getItem('sakaker-tv-last-channel-v1')),'sport');
 await page.locator('#sakGlobalPlayerClose').click();
 await page.locator('#sakBusinessTvNumber').fill('1');await page.locator('#sakBusinessTvNumber').press('Enter');
 await page.locator('#sakBusinessTvSavedFrame').waitFor({state:'attached'});assert.match(await page.locator('#sakGlobalPlayerTitle').textContent(),/#1/);
 await page.locator('#sakGlobalPlayerClose').click();assert.equal(await page.locator('#sakBusinessTvSavedFrame').count(),0);
 assert.deepEqual(errors,[]);
 console.log('PASS Smart TV',width,height,'numbering, DW, family filter, preview, category, remote, favorite, resume, primary');await page.close();
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
