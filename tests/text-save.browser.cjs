'use strict';
const {chromium, webkit} = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const root = process.env.CANVAS_ROOT || path.resolve(__dirname, '..');
const live = process.env.SITE_URL;
if (live) assert.equal(live, 'https://yuge-u.github.io/basketball-tactics-board/');
const baseline = process.env.CANVAS_BASELINE === '1';
const results = [], errors = [];
fs.mkdirSync(path.join(root,'reports','text-save'),{recursive:true});
const server = http.createServer((req, res) => {
  const pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
  const relative = pathname.replace(/^\/basketball-tactics-board\//, '') || 'index.html';
  const file = path.resolve(root, relative);
  if (!file.startsWith(root + path.sep) || !fs.existsSync(file)) { res.writeHead(404); res.end(); return; }
  const type = {'.html':'text/html', '.js':'text/javascript', '.css':'text/css', '.png':'image/png', '.svg':'image/svg+xml', '.webmanifest':'application/manifest+json'}[path.extname(file)] || 'application/octet-stream';
  res.setHeader('Content-Type', type); res.end(fs.readFileSync(file));
});
const adapter = `
window.saveFixture = {connected:false, calls:[], mode:'pending'};
window.OneDriveStorage = {
 isConfigured:()=>true, isConnected:()=>saveFixture.connected,
 status:()=>({configured:true, connected:saveFixture.connected, state:saveFixture.connected?'connected':'disconnected', username:saveFixture.connected?'synthetic@example.invalid':''}),
 init:async()=>{}, onStatusChange:()=>{}, list:async()=>[],
 save:(folder,name,data)=>{saveFixture.calls.push({folder,name,data}); return new Promise((resolve,reject)=>{saveFixture.finish=()=>saveFixture.mode==='error'?reject(new Error('synthetic save failure')):resolve({id:'synthetic-'+saveFixture.calls.length,relativePath:folder+'/'+name+'.json'});});}
};`;
async function check(label, name, fn) { await fn(); results.push({label,name,pass:true}); console.log('PASS',label,name); }
async function visibleApp(page) { await page.waitForFunction(()=>{const splash=document.querySelector('.zeroone-splash');return !splash||Number(getComputedStyle(splash).opacity)===0;}); }
async function courtPoint(page, item) {
  return page.evaluate(item => { const r=canvas.getBoundingClientRect(); const p=item || {x:400,y:400}; return {x:r.left+viewport.offsetX+(p.x+COURT_OUTER_MARGIN)*viewport.scale,y:r.top+viewport.offsetY+(p.y+COURT_OUTER_MARGIN)*viewport.scale}; }, item);
}
(async () => {
 await new Promise(resolve => server.listen(0,'127.0.0.1',resolve));
 const base = live || `http://127.0.0.1:${server.address().port}/basketball-tactics-board/`;
 for (const [engine,type] of Object.entries({chromium,webkit}).filter(([engine])=>!process.env.CANVAS_ENGINE||process.env.CANVAS_ENGINE===engine)) {
  const browser = await type.launch({headless:true});
  try { for (const config of baseline ? [{name:'desktop',width:1280,height:850,dpr:2,entry:'index.html'}] : [
    {name:'desktop',width:1280,height:850,dpr:2,entry:'index.html'},
    {name:'touch',width:390,height:844,dpr:3,entry:'index.html'},
    {name:'legacy-entry',width:1024,height:768,dpr:2,entry:'Basketball_Tactics_Board.html'}
  ].filter(config=>!process.env.CANVAS_CONFIG||process.env.CANVAS_CONFIG===config.name)) {
   const label=engine+' '+config.name;
   const context = await browser.newContext({viewport:{width:config.width,height:config.height},deviceScaleFactor:config.dpr,hasTouch:config.name!=='desktop',isMobile:config.name==='touch',serviceWorkers:'block'});
   await context.addInitScript(() => {
    localStorage.setItem('basketball-tactics-terms-v1',JSON.stringify({version:'1.0',acceptedAt:'2026-10-01T00:00:00Z'}));
    localStorage.setItem('basketball-tactics-guide-v1',JSON.stringify({version:'1.0',completedAt:'2026-10-01T00:00:00Z'}));
    localStorage.setItem('synthetic-auth-preserve','unchanged');
    window.canvasAllocations=0;
    window.textKeyEvents=[];window.addEventListener('keydown',event=>textKeyEvents.push({key:event.key,target:event.target.id,composing:event.isComposing}),true);
    for(const key of ['width','height']) { const d=Object.getOwnPropertyDescriptor(HTMLCanvasElement.prototype,key); Object.defineProperty(HTMLCanvasElement.prototype,key,{...d,set(value){if(this.id==='tacticsCanvas')window.canvasAllocations++;return d.set.call(this,value);}}); }
   });
   await context.route('**/*', route => {
    const u=new URL(route.request().url());
    if(u.origin!==new URL(base).origin)return route.abort();
    if(u.pathname.endsWith('/1_App/js/onedrive-storage.js'))return route.fulfill({contentType:'text/javascript',body:adapter});
    return route.continue();
   });
   const page=await context.newPage(); page.setDefaultTimeout(15000);
   const touch = config.name === 'touch';
   const tapCourt = point => touch ? page.touchscreen.tap(point.x,point.y) : page.mouse.click(point.x,point.y);
   const textPoint = async item => courtPoint(page, touch ? await page.evaluate(item => ({x:item.x-getTextBounds(item).width/4,y:item.y}),item) : item);
   const editText = async item => {const point=await textPoint(item);if(touch)await page.touchscreen.tap(point.x,point.y);else await page.mouse.dblclick(point.x,point.y);};
   // Keep native touch down/up and active pointer capture; insert deterministic jitter,
   // drag or cancellation before release so the same checks run in both engines.
   const touchGesture = async (point,moves=[],cancel=false,extraTouch=false) => {
    await page.evaluate(({moves,cancel,extraTouch}) => {
     // The browser cannot see injected movement/cancellation; prevent the native
     // tap recognizer from inventing a mouse double-click for these fixtures.
     window.ignoreInjectedTouchDoubleClick=event=>{event.preventDefault();event.stopImmediatePropagation();};
     canvas.addEventListener('dblclick',window.ignoreInjectedTouchDoubleClick,true);
     canvas.addEventListener('pointerup',event => {
      if(extraTouch)canvas.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,cancelable:true,pointerId:event.pointerId+1,pointerType:'touch',isPrimary:false,buttons:1,clientX:event.clientX+20,clientY:event.clientY}));
      for(const move of moves)canvas.dispatchEvent(new PointerEvent('pointermove',{bubbles:true,cancelable:true,pointerId:event.pointerId,pointerType:'touch',isPrimary:true,buttons:1,clientX:event.clientX+move.dx,clientY:event.clientY+move.dy}));
      if(cancel){event.stopImmediatePropagation();canvas.dispatchEvent(new PointerEvent('pointercancel',{bubbles:true,pointerId:event.pointerId,pointerType:'touch',isPrimary:true,clientX:event.clientX,clientY:event.clientY}));}
     },{once:true,capture:true});
    },{moves,cancel,extraTouch});
    await page.touchscreen.tap(point.x,point.y);
    await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>{canvas.removeEventListener('dblclick',window.ignoreInjectedTouchDoubleClick,true);delete window.ignoreInjectedTouchDoubleClick;resolve();})));
   };
   let prompts=0;
   page.on('pageerror',e=>errors.push({label,message:e.message}));
   page.on('crash',()=>errors.push({label,message:'browser page crashed'}));
   page.on('dialog',d=>{if(d.type()==='prompt'){prompts++;void d.accept('baseline text');}else void d.accept();});
   try {
    await page.goto(base+config.entry+'?brand=20261007k');
    await page.waitForFunction(()=>document.documentElement.dataset.appReady==='true'&&!document.querySelector('dialog[open]'));
    await visibleApp(page);
    if(config.name==='touch')await check(label,'拡大中の開閉・両方向の回転と鉛筆のタップ',async()=>{ // 画面の回転中も同じ作戦を使う。
     await page.evaluate(()=>{ // WKWebViewが提供する全画面切替の呼び出しを記録する。
      Object.defineProperty(navigator,'userAgent',{configurable:true,value:'Mozilla/5.0 (iPhone; CPU iPhone OS 27_4 like Mac OS X) AppleWebKit/605.1.15 Mobile'}); // テスト画面だけiPhoneとして判定する。
      window.fullscreenCalls=0; // OS全画面への遷移回数を測る。
      Object.defineProperty(document.documentElement,'requestFullscreen',{configurable:true,value:async()=>{window.fullscreenCalls++}}); // 呼び出した時点で記録する。
     }); // テスト環境の設定を終える。
     await page.locator('#maximizeCourtButton').tap(); // 実際の拡大ボタンから開始する。
     await page.waitForSelector('body.board-focus #focusEditorToggleButton'); // フォーカスモードに入るまで待つ。
     const cases=[[440,705,0,0,0,0],[669,951,0,84,0,52],[951,669,0,84,0,52],[951,669,84,0,0,52],[867,617,0,0,0,0],[951,669,0,0,0,0],[951,669,0,84,0,52],[460,674,0,0,52,72],[674,460,84,84,0,36],[506,424,0,0,0,0],[418,424,0,0,0,0],[382,330,0,0,0,0],[360,570,0,0,0,0],[390,844,0,0,0,0]]; // 大画面・外画面・アプリ枠・分割・遅れて確定する余白を再現する。
     for(const [width,height,l,r,t,b] of cases){ // 画面の再読み込みを挟まず順に切り替える。
      await page.setViewportSize({width,height}); // 表示領域を変更する。
      await page.evaluate(insets=>{for(const [k,v] of Object.entries(insets))document.body.style.setProperty('--zo-'+k,v+'px')},{l,r,t,b}); // システムの余白を模擬する。
      await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))))); // 画面と描画領域の再配置を待つ。
      const m=await page.evaluate(()=>{ // 物理的なタップ位置と描画面の一致を調べる。
       const q=canvas.getBoundingClientRect(),p=focusEditorToggleButton.getBoundingClientRect(); // 表示位置を取得する。
       const x=p.left+p.width/2,y=p.top+p.height/2; // 鉛筆の中央を求める。
       const buttons=[...document.querySelectorAll('.focus-controls button,.focus-visibility-controls button,#focusEditorToggleButton')].filter(el=>el.offsetWidth&&!el.disabled); // ボタン単位で覆われていないことを調べる。
       const misses=buttons.flatMap(el=>{const a=el.getBoundingClientRect(),hit=document.elementFromPoint(a.left+a.width/2,a.top+a.height/2);return el.contains(hit)?[]:[[innerWidth,innerHeight,el.id,hit?.id,hit?.className]]}); // 前面の受け取り先を確認する。
       return {rect:[q.left,q.top,q.width,q.height].map(Math.round),size:[canvas.width,canvas.height],ratio:devicePixelRatio,x,y,misses,calls:window.fullscreenCalls}; // 判定に使う寸法を返す。
      }); // 計測を終える。
      assert.deepEqual(m.rect,[l,t,width-l-r,height-t-b]); // 画面の外へコートがはみ出さないことを検証する。
      assert.deepEqual(m.size,m.rect.slice(2).map(n=>Math.round(n*m.ratio))); // 回転後の描画バッファの一致を確認する。
      assert.equal(m.calls,0);assert.deepEqual(m.misses,[]); // アプリ外の全面表示や操作の重なりを検出する。
      assert(m.x<=width-r-36&&m.y<=height-b-36); // 物理的な画面端の操作を避ける。
      for(const opened of [true,false]){ // 鉛筆と同じ位置で開閉できることを調べる。
       await page.touchscreen.tap(m.x,m.y); // 要素へ直接命令せず実座標をタップする。
       await page.waitForFunction(expected=>focusEditorToggleButton.getAttribute('aria-expanded')===String(expected),opened,{timeout:2000}); // 操作が反映されたことを確認する。
       assert.equal(await page.locator('#focusEditorPanel').isVisible(),opened); // 編集パネルの表示も確認する。
      } // 1画面分の検証を終える。
     } // 回転試験を終える。
     await page.locator('#exitFocusButton').tap(); // 通常表示に戻す。
     await page.waitForFunction(()=>!isFocusMode); // 解除を確認する。
     await page.evaluate(()=>{delete navigator.userAgent;delete document.documentElement.requestFullscreen;for(const k of ['l','r','t','b'])document.body.style.removeProperty('--zo-'+k)}); // テスト専用設定を取り除く。
    }); // 既存の描画・保存試験へ戻る。
    await page.locator('#maximizeCourtButton').click();
    await page.waitForFunction(()=>document.body.classList.contains('board-focus')&&canvas.width>0);
    await page.locator('#focusEditorToggleButton').click();
    await page.locator('.focus-tool-button[data-tool="text"]').click();
    await page.locator('#focusEditorToggleButton').click();
    const p=await courtPoint(page);
    await tapCourt(p);
    if(baseline) {
      await page.waitForFunction(()=>getActiveStep().texts.length===1);
      await page.evaluate(()=>{window.canvasAllocations=0;for(let i=0;i<20;i++)resizeCanvas();});
      console.log('BASELINE',label,JSON.stringify({nativePrompts:prompts,unchangedSizeAllocations:await page.evaluate(()=>canvasAllocations)}));
      continue;
    }
    await check(label,'T01 expanded text uses in-app input',async()=>{await page.locator('#courtTextDialog').waitFor({state:'visible'});assert.equal(prompts,0);assert(await page.evaluate(()=>isFocusMode));assert.equal(await page.locator('#currentAppVersion').textContent(),'v66');}); // 新版の表示番号を検証する。
    if(config.name==='desktop')await page.screenshot({path:path.join(root,'reports','text-save',engine+'-text-entry.png')});
    const input=page.locator('#courtTextInput');
    await input.fill('スクリーン ');await input.pressSequentially('123');
    await page.evaluate(()=>{const i=document.getElementById('courtTextInput');i.dispatchEvent(new CompositionEvent('compositionstart',{data:'すく'}));i.dispatchEvent(new InputEvent('input',{inputType:'insertCompositionText',data:'スクリーン',isComposing:true}));});
    await input.press('Enter');await page.locator('#courtTextDialog').waitFor({state:'visible'});
    await check(label,'T02 IME and numeric input do not change the court',async()=>{assert.equal(await page.evaluate(()=>getActiveStep().texts.length),0);assert.equal(await page.evaluate(()=>state.activeTool),'text');});
    await page.evaluate(()=>document.getElementById('courtTextInput').dispatchEvent(new CompositionEvent('compositionend',{data:'スクリーン'})));
    await page.locator('#applyCourtTextButton').click();
    await check(label,'T03 submit draws and autosaves Japanese text',async()=>{assert.equal(await page.evaluate(()=>getActiveStep().texts[0].text),'スクリーン 123');assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem(AUTOSAVE_KEY)).steps[0].texts[0].text),'スクリーン 123');assert(await page.evaluate(()=>isFocusMode));});
    await page.evaluate(()=>{window.canvasAllocations=0;for(let i=0;i<20;i++)resizeCanvas();});
    await check(label,'T04 unchanged viewport does not reallocate the canvas',async()=>assert.equal(await page.evaluate(()=>canvasAllocations),0));
    const item=await page.evaluate(()=>({...getActiveStep().texts[0]}));
    await editText(item);
    await page.locator('#courtTextDialog').waitFor({state:'visible'});
    await input.fill('変更後のテキスト');
    const beforeUndo=await page.evaluate(()=>undoStack.length);
    await input.press('ControlOrMeta+z');
    await check(label,'T05 input undo leaves court history intact',async()=>{assert.equal(await page.evaluate(()=>undoStack.length),beforeUndo);assert.equal(await page.evaluate(()=>getActiveStep().texts[0].text),'スクリーン 123');});
    await input.fill('変更後のテキスト');await page.locator('#applyCourtTextButton').click();
    await check(label,'T06 existing text edit keeps its position and style',async()=>{const edited=await page.evaluate(()=>({...getActiveStep().texts[0]}));assert.equal(edited.text,'変更後のテキスト');for(const key of ['id','x','y','font','color','outline','scale','rotation'])assert.equal(edited[key],item[key]);});
    await page.evaluate(()=>undo());await check(label,'T07 court undo restores previous text',async()=>assert.equal(await page.evaluate(()=>getActiveStep().texts[0].text),'スクリーン 123'));
    await editText(item);await input.fill('破棄する入力');await page.locator('#cancelCourtTextButton').click();
    await check(label,'T08 cancel does not mutate or save text',async()=>assert.equal(await page.evaluate(()=>getActiveStep().texts[0].text),'スクリーン 123'));
    await editText(item);await input.fill('   ');await page.locator('#applyCourtTextButton').click();
    await check(label,'T09 blank input does not mutate text',async()=>assert.equal(await page.evaluate(()=>getActiveStep().texts[0].text),'スクリーン 123'));
    await editText(item);await page.locator('#courtTextDialog').waitFor({state:'visible'});const nativeFullscreen=await page.evaluate(()=>Boolean(document.fullscreenElement));await input.press('Escape');
    await page.waitForFunction(()=>!document.getElementById('courtTextDialog').open||!document.fullscreenElement);
    await check(label,'T10 Escape preserves text across native fullscreen handling',async()=>{if(await page.locator('#courtTextDialog').isVisible()){assert(nativeFullscreen);assert.equal(await page.evaluate(()=>Boolean(document.fullscreenElement)),false);assert.equal(await input.inputValue(),'スクリーン 123');await page.locator('#cancelCourtTextButton').click();}await page.locator('#courtTextDialog').waitFor({state:'hidden'});assert.equal(await page.evaluate(()=>getActiveStep().texts[0].text),'スクリーン 123');});
    if(touch) {
     const point=await textPoint(item), history=await page.evaluate(()=>undoStack.length);
     await touchGesture(point,[{dx:3,dy:2},{dx:-2,dy:1}]);
     await page.locator('#courtTextDialog').waitFor({state:'visible'});
     await check(label,'T20 touch jitter opens a focused editor without moving text or history',async()=>{
      assert.equal(await page.evaluate(()=>document.activeElement.id),'courtTextInput');
      assert.deepEqual(await page.evaluate(()=>({...getActiveStep().texts[0]})),item);
      assert.equal(await page.evaluate(()=>undoStack.length),history);
      assert.equal(await page.evaluate(()=>Boolean(dragSession)),false);
     });
     await page.locator('#cancelCourtTextButton').click();
     await touchGesture(point,[{dx:40,dy:0}]);
     await check(label,'T21 touch drag moves and autosaves text without opening the editor',async()=>{
      assert.equal(await page.locator('#courtTextDialog').isVisible(),false);
      assert.notEqual(await page.evaluate(()=>getActiveStep().texts[0].x),item.x);
      assert.equal(await page.evaluate(()=>undoStack.length),history+1);
      assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem(AUTOSAVE_KEY)).steps[0].texts[0].x),await page.evaluate(()=>getActiveStep().texts[0].x));
     });
     await page.evaluate(()=>undo());
     await touchGesture(point,[{dx:40,dy:0},{dx:0,dy:0}]);
     await check(label,'T22 a drag returning to its start still does not open the editor',async()=>assert.equal(await page.locator('#courtTextDialog').isVisible(),false));
     await page.evaluate(()=>undo());
     await touchGesture(point,[],true);
     await check(label,'T23 cancelled touch never opens the editor or changes text',async()=>{
      assert.equal(await page.locator('#courtTextDialog').isVisible(),false);
      assert.deepEqual(await page.evaluate(()=>({...getActiveStep().texts[0]})),item);
      assert.equal(await page.evaluate(()=>Boolean(dragSession)),false);
     });
     await touchGesture(point,[],false,true);
     await check(label,'T26 multi-touch does not open an editor or replace the primary drag',async()=>{
      assert.equal(await page.locator('#courtTextDialog').isVisible(),false);
      assert.deepEqual(await page.evaluate(()=>({...getActiveStep().texts[0]})),item);
      assert.equal(await page.evaluate(()=>Boolean(dragSession)),false);
     });
     for(const transform of ['resize','rotate']) {
      const handle=await page.evaluate(transform=>{const target={type:'text',id:getActiveStep().texts[0].id};selectedCanvasItem=target;const text=getSelectedCanvasItem(target),size=getCanvasItemSize(target,text);render();return itemLocalToCourt(text,transform==='resize'?size.width/2:0,transform==='resize'?size.height/2:-size.height/2-28/Math.max(0.01,viewport.scale));},transform);
      const handlePoint=await courtPoint(page,handle);await page.touchscreen.tap(handlePoint.x,handlePoint.y);
      await check(label,`T24 ${transform} handle tap preserves manipulation without opening text`,async()=>assert.equal(await page.locator('#courtTextDialog').isVisible(),false));
     }
     await page.evaluate(()=>setTool('text'));await tapCourt(await courtPoint(page,{x:650,y:650}));
     await input.fill('A');await page.locator('#applyCourtTextButton').click();
     const shortText=await page.evaluate(()=>({...getActiveStep().texts.at(-1)}));
     const shortPoint=await courtPoint(page,shortText);await page.touchscreen.tap(shortPoint.x,shortPoint.y);
     await page.locator('#courtTextDialog').waitFor({state:'visible'});
     await check(label,'T27 selected short text edits at its center despite overlapping handle hit areas',async()=>{
      assert.equal(await input.inputValue(),'A');
      assert.equal(await page.locator('#courtTextTitle').textContent(),'テキストを編集');
      assert.equal(await page.evaluate(()=>document.activeElement.id),'courtTextInput');
     });
     await page.locator('#cancelCourtTextButton').click();await page.evaluate(()=>undo());
    }
    await page.evaluate(()=>setFocusMode(false));await page.waitForFunction(()=>!isFocusMode);
    await page.locator('#playName').fill('合成保存テスト');
    await page.evaluate(()=>{saveFixture.connected=true;updateOneDriveInterface();});
    await page.locator('#savePlayButton').click();await page.waitForFunction(()=>saveFixture.calls.length===1);
    await check(label,'T11 saving status and disabled button stay visible',async()=>{assert.equal(await page.locator('#saveProgress').innerText(),'保存中…');assert(await page.locator('#saveProgress').isVisible());assert(await page.locator('#savePlayButton').isDisabled());assert.equal(await page.locator('#savePlayButton').getAttribute('aria-busy'),'true');});
    if(config.name==='desktop')await page.screenshot({path:path.join(root,'reports','text-save',engine+'-saving.png')});
    await page.evaluate(()=>{savePlayToLibrary();savePlayToLibrary();});
    await page.waitForTimeout(2100);
    await check(label,'T12 slow save and repeated calls remain single-flight',async()=>{assert.equal(await page.evaluate(()=>saveFixture.calls.length),1);assert(await page.locator('#saveProgress').isVisible());});
    await page.evaluate(()=>saveFixture.finish());await page.waitForFunction(()=>!document.getElementById('savePlayButton').disabled);
    await check(label,'T13 successful save hides progress and retains payload',async()=>{assert.equal(await page.locator('#saveProgress').isVisible(),false);const payload=await page.evaluate(()=>saveFixture.calls[0].data);assert.equal(payload.snapshot.steps[0].texts[0].text,'スクリーン 123');assert.match(await page.locator('#toast').innerText(),/保存しました/);});
    await page.locator('#playName').fill('合成失敗テスト');await page.evaluate(()=>{saveFixture.mode='error';});
    await page.locator('#savePlayButton').click();await page.waitForFunction(()=>saveFixture.calls.length===2);await page.evaluate(()=>saveFixture.finish());await page.waitForFunction(()=>!document.getElementById('savePlayButton').disabled);
    await check(label,'T14 failure clears progress and keeps local text',async()=>{assert.equal(await page.locator('#saveProgress').isVisible(),false);assert.equal(await page.evaluate(()=>getActiveStep().texts[0].text),'スクリーン 123');});
    await page.evaluate(()=>{saveFixture.connected=false;});await page.locator('#savePlayButton').click();await page.waitForFunction(()=>!document.getElementById('savePlayButton').disabled);
    await check(label,'T15 disconnected save makes no cloud write',async()=>{assert.equal(await page.evaluate(()=>saveFixture.calls.length),2);assert.equal(await page.locator('#saveProgress').isVisible(),false);assert.equal(await page.evaluate(()=>localStorage.getItem('synthetic-auth-preserve')),'unchanged');});
    await page.reload();await page.waitForFunction(()=>document.documentElement.dataset.appReady==='true');
    await visibleApp(page);
    await check(label,'T16 reopen retains text and auth marker',async()=>{assert.equal(await page.evaluate(()=>getActiveStep().texts[0].text),'スクリーン 123');assert.equal(await page.evaluate(()=>localStorage.getItem('synthetic-auth-preserve')),'unchanged');assert.equal(prompts,0);});
    await page.locator('[data-tool="text"]').first().click();const normal=await courtPoint(page,{x:550,y:550});await tapCourt(normal);await input.fill('通常画面の文字');await page.locator('#applyCourtTextButton').click();
    await check(label,'T17 normal view uses the same text entry and preserves existing text',async()=>{assert.deepEqual(await page.evaluate(()=>getActiveStep().texts.map(t=>t.text)),['スクリーン 123','通常画面の文字']);});
    if(touch) {
     const normalText=await page.evaluate(()=>({...getActiveStep().texts[1]}));
     await editText(normalText);await page.locator('#courtTextDialog').waitFor({state:'visible'});
     await input.fill('通常画面で編集');await page.locator('#applyCourtTextButton').click();
     await check(label,'T25 normal view text opens and edits with a real touch tap',async()=>assert.equal(await page.evaluate(()=>getActiveStep().texts[1].text),'通常画面で編集'));
     await page.evaluate(()=>undo());
    }
    await page.locator('#addStepButton').click();await page.locator('#previousFrameButton').click();await page.locator('#nextFrameButton').click();
    await check(label,'T18 step copy and frame controls retain text',async()=>{assert.equal(await page.evaluate(()=>state.steps.length),2);assert.deepEqual(await page.evaluate(()=>getActiveStep().texts.map(t=>t.text)),['スクリーン 123','通常画面の文字']);assert.equal(await page.evaluate(()=>localStorage.getItem('synthetic-auth-preserve')),'unchanged');});
    const racePoint=await courtPoint(page,await page.evaluate(()=>({...getActiveStep().texts[0]})));
    await page.evaluate(async p=>{const closed=new Promise(resolve=>courtTextDialog.addEventListener('close',resolve,{once:true}));const edit=()=>canvas.dispatchEvent(new MouseEvent('dblclick',{clientX:p.x,clientY:p.y,bubbles:true}));edit();courtTextDialog.close();edit();await closed;},racePoint);
    await input.fill('開き直した入力');await page.locator('#applyCourtTextButton').click();
    await check(label,'T19 delayed close does not discard a reopened text edit',async()=>{assert.equal(await page.evaluate(()=>getActiveStep().texts[0].text),'開き直した入力');assert.equal(await page.evaluate(()=>state.steps[0].texts[0].text),'スクリーン 123');});
    if (touch) {
     await check(label,'T28 phone recording destinations fill the viewport and keep the save button reachable',async()=>{
      await page.evaluate(()=>{
       saveFixture.connected=true;
       Object.defineProperty(navigator,'canShare',{configurable:true,value:({files})=>files[0].type==='video/mp4'});
       Object.defineProperty(navigator,'share',{configurable:true,value:async({files})=>{
        window.sharedName=files[0].name;
        throw new DOMException('cancelled','AbortError');
       }});
       OneDriveStorage.saveRecording=async(folder,file)=>{
        window.uploaded=[folder,file.name,file.type,await file.text()];
        if(!window.retryUpload) throw new Error('保存エラー');
       };
       presentRecording(new Blob(['clip']),'mp4',true);
      });
      assert(await page.locator('#recordingDialog').isVisible());
      assert.notEqual(await page.evaluate(()=>document.activeElement.id),'recordingName');
      const fit=async()=>{
       const bounds=await page.evaluate(()=>{
        const dialog=recordingDialog.getBoundingClientRect(),button=saveRecording.getBoundingClientRect();
        const list=recordingDialog.querySelector('.recording-content');
        return [Math.abs(dialog.width-innerWidth)<1,Math.abs(dialog.height-innerHeight)<1,
         button.bottom<=innerHeight,button.height>=44,list.scrollWidth<=list.clientWidth,list.clientHeight>=innerHeight*0.6];
       });
       assert(bounds.every(Boolean),JSON.stringify(bounds));
      };
      await fit();
      await page.fill('#recordingName','守備の練習');
      await page.click('#saveRecording');
      await page.waitForFunction(()=>recordingStatus.textContent.includes('キャンセル'));
      assert.equal(await page.evaluate(()=>sharedName),'守備の練習.mp4');
      await page.setViewportSize({width:844,height:390});
      await page.locator('#recordingFolders label').last().click();
      await fit();
      await page.setViewportSize({width:390,height:844});
      await page.locator('#recordingFolders label').last().scrollIntoViewIfNeeded();
      await fit();
      await page.screenshot({path:path.join(root,'reports','text-save',engine+'-recording.png')});
      await page.click('#saveRecording');
      await page.waitForFunction(()=>recordingStatus.textContent.includes('保存エラー'));
      const last=await page.locator('#recordingFolders input').last().getAttribute('data-folder');
      assert.deepEqual(await page.evaluate(()=>uploaded),[last,'守備の練習.mp4','video/mp4','clip']);
      await page.evaluate(()=>{window.retryUpload=true;});
      await page.click('#saveRecording');
      await page.locator('#recordingDialog').waitFor({state:'hidden'});
     });
     await check(label,'T29 phone recording download remains available without sharing or OneDrive',async()=>{
      await page.evaluate(()=>{
       saveFixture.connected=false;
       Object.defineProperty(navigator,'canShare',{configurable:true,value:()=>false});
       presentRecording(new Blob(['clip']),'webm',false);
      });
      assert(await page.locator('#recordingShareOption').isHidden());
      assert.equal(await page.locator('#recordingFolders label').count(),0);
      await page.fill('#recordingName','停止位置');
      const [download]=await Promise.all([page.waitForEvent('download'),page.click('#saveRecording')]);
      assert.equal(download.suggestedFilename(),'停止位置.webm');
      assert.equal(fs.readFileSync(await download.path(),'utf8'),'clip');
      await page.click('#closeRecording');
     });
    }
    await page.screenshot({path:path.join(root,'reports','text-save',label.replaceAll(' ','-')+'.png'),fullPage:true});
   } catch(e) {const diagnostics=await page.evaluate(()=>({active:document.activeElement?.id,fullscreen:document.fullscreenElement?.tagName,focus:isFocusMode,dialog:document.getElementById('courtTextDialog')?.open,composing:courtTextComposing,keys:textKeyEvents.slice(-6)})).catch(()=>null);errors.push({label,message:e.stack,diagnostics});console.error('FAIL',label,e.message,JSON.stringify(diagnostics));} finally {await context.close();}
  } } finally {await browser.close();}
 }
})().catch(e=>errors.push({message:e.stack})).finally(()=>{
 server.close();const dir=path.join(root,'reports','text-save');fs.mkdirSync(dir,{recursive:true});fs.writeFileSync(path.join(dir,baseline?'baseline.json':'results.json'),JSON.stringify({baseline,results,errors},null,2));if(errors.length)process.exitCode=1;
});
