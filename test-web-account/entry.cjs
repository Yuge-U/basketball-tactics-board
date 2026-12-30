const {webkit}=require('playwright'),fs=require('node:fs'),assert=require('node:assert/strict'); // 実際の4画面を合成データで試験する。
const names=['basketball-tactics-board','zero-one-roster','zero-one-practice-lab','zero-one-terminology']; // 公開パスを対応付ける。
(async()=>{ // アプリの起動と接続ボタンを確認する。
  const server=require('node:http').createServer((req,res)=>{ // WebKitの専用ワーカーに実際のローカル応答を届ける。
    const url=new URL(req.url,'http://127.0.0.1'),path=url.pathname; // 公開パスをローカルに限定する。
    if(!path.startsWith('/zero-one-practice-lab/')){res.writeHead(404).end();return} // 試験対象の練習画面だけを提供する。
    const file='w3/'+(path.slice('/zero-one-practice-lab/'.length)||'index.html'); // 取得済みの配信候補を使う。
    if(!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404).end();return} // 対象外のパスを拒否する。
    const mime={js:'text/javascript',mjs:'text/javascript',wasm:'application/wasm',html:'text/html',css:'text/css',json:'application/json'}; // 各リソースの種別を決める。
    res.setHeader('Cross-Origin-Opener-Policy','same-origin');res.setHeader('Cross-Origin-Embedder-Policy','require-corp'); // 既存テストと同じWorkerの隔離条件にする。
    res.setHeader('Content-Type',mime[file.split('.').pop()]||'application/octet-stream');fs.createReadStream(file).pipe(res); // 資産のバイト列は変更しない。
  }); // ローカルサーバーを準備する。
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve)); // 外部から接続させない。
  let failures=0; // 実ユーザーとは独立した環境を開始する。
  try{for(const [i,name] of names.entries()){ // 各タブで別の保存領域を使用する。
    const profile=fs.mkdtempSync(require("node:path").join(require("node:os").tmpdir(),"coach-auth-")); // 個別の永続ストレージ領域を用意する。
    const context=await webkit.launchPersistentContext(profile,{headless:true,viewport:{width:382,height:592},hasTouch:true,isMobile:true,serviceWorkers:'block'}); // 折りたたみ時の縦画面を再現する。
    const page=context.pages()[0]||await context.newPage(); // OPFSが利用できる通常の保存方式を使う。
    const origin=i===2?'http://127.0.0.1:'+server.address().port:'https://yuge-u.github.io',base=origin+'/'+name+'/';let signed=false,count=0; // 実在の利用者を使わない。
    await page.context().route('**/*',route=>{ // ブラウザーからネットワークに接続させない。
      const u=new URL(route.request().url());if(!u.href.startsWith(base))return route.abort(); // 外部へのデータの送信を拒否する。
      if(i===2)return route.continue(); // 練習のWorkerとOPFSの検査はループバック上で行う。
      const rel=u.pathname.slice(name.length+2)||'index.html',file='w'+(i+1)+'/'+rel; // ローカルの候補ファイルへ割り当てる。
      if(rel.includes('..')||!fs.existsSync(file)||!fs.statSync(file).isFile())return route.fulfill({status:404}); // 未登録ファイルを拒否する。
      const mime={js:'text/javascript',mjs:'text/javascript',wasm:'application/wasm',html:'text/html',css:'text/css',json:'application/json'}; // モジュールの応答種別を固定する。
      return route.fulfill({path:file,contentType:mime[rel.split('.').pop()]}); // 対応するファイルだけを読み込む。
    }); // 通信の隔離を終える。
    page.on("pageerror",e=>console.log("SCRIPT",i,e.message.slice(0,130))); // アプリ起動時の不具合を検出する。
    page.on("console",m=>{if(m.type()==="error")console.log("SCRIPT",i,m.text().slice(0,100))}); // 合成環境での起動障害だけを調査する。
    await page.exposeFunction('sampleLogin',()=>{signed=true;count++}); // 合成ユーザーのログイン回数だけを記録する。
    await page.exposeFunction('sampleActive',()=>signed); // ページ再読込後の合成サインイン状態を読み取る。
    await page.addInitScript(()=>{ // 公開Web版のクライアント選択だけをテストする。
      window.ZeroOneNativeClient=class { // 実際の通信を伴わないテストダブルを使う。
        async initialize(){this.user=(await window.sampleActive())?{username:'test@example.invalid',homeAccountId:'fixture-account'}:null} // 実在しない利用者を返す。
        async handleRedirectPromise(){return this.user&&location.pathname.includes('practice')?{account:this.user}:null} // 練習用の本人領域を確認する。
        getAllAccounts(){return this.user?[this.user]:[]} // アカウント一覧を返す。
        getActiveAccount(){return this.user} // 選択状態を返す。
        setActiveAccount(value){this.user=value} // 試験環境にのみ反映する。
        async loginRedirect(){await window.sampleLogin();location.reload()} // 画面の再初期化を試す。
        async acquireTokenSilent(){return {accessToken:'no-network',account:this.user}} // テスト用文字列を返す。
      }; // テストダブルの定義を終える。
    }); // 実際の認証先には接続しない。
    if(i===0)await page.addInitScript(()=>{ // 既存の自動テストと同じ架空の初期化済み端末を用意する。
      localStorage.setItem('basketball-tactics-terms-v1',JSON.stringify({version:'1.0',acceptedAt:'2026-10-01T00:00:00Z'})); // 合成ユーザーの規約表示状態を設定する。
      localStorage.setItem('basketball-tactics-guide-v1',JSON.stringify({version:'1.0',completedAt:'2026-10-01T00:00:00Z'})); // 使い方の案内を終了済みにする。
    }); // テスト用の保存領域のみに適用する。
    page.on('dialog',d=>d.accept()); // 合成環境だけで共通利用を確認する。
    try{ // 1画面での失敗が別画面の検査を妨げないようにする。
      await page.goto(base,{waitUntil:'domcontentloaded'}); // 既存UIをそのまま初期化する。
      await page.waitForFunction(()=>document.querySelector('.zoc-primary:enabled')&&window.ZeroOneUpdateGuard?.()?.ready,null,{timeout:15000}); // 保存準備を待つ。
      await page.waitForTimeout(2200); // 利用開始直後の起動画面の終了を待つ。
      console.log('INITIAL',name,await page.evaluate(()=>[...document.querySelectorAll('dialog[open]')].map(d=>d.id))); // 初回表示時のダイアログを確認する。
      await page.evaluate(()=>document.querySelector('.zoc-primary').click()); // 実際の接続メニューを開く。
      await page.locator('.zoc-connect').click({timeout:5000}); // ボタンから接続を開始する。
      await page.waitForFunction(()=>document.querySelector('.zoc-dialog-account')?.textContent.includes('test@example.invalid'),null,{timeout:12000}); // 画面を復元して利用者が一致したことを確認する。
      assert.equal(count,1);console.log('PASS LOGIN',name); // 自動再認証のループを検出する。
    }catch(e){failures++;console.log('FAIL LOGIN',name,count,e.message.slice(0,130),await page.evaluate(()=>[typeof window.ZeroOneNativeClient,document.querySelector('.zoc-dialog-status')?.textContent,window.ZeroOneUpdateGuard?.(),window.PracticeStartup?.state,document.querySelector('dialog[open]')?.id,window.crossOriginIsolated,document.getElementById("environment")?.textContent?.slice(0,80)]));} // テスト画面の状態だけを調べる。
    await context.close();fs.rmSync(profile,{recursive:true,force:true}); // 次のタブへ進む。
  }}finally{server.close()} // ブラウザーを閉じる。
  assert.equal(failures,0); // 全タブでの合格を求める。
})(); // 試験を終了する。
