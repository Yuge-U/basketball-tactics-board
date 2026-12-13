'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const { chromium, webkit } = require(process.env.PLAYWRIGHT_PATH || 'playwright');
const root = path.resolve(__dirname, '..');
const results = [], errors = [];
const reportDir = path.join(root, 'reports', 'player-step');
fs.mkdirSync(reportDir, { recursive: true });
const server = http.createServer((req, res) => {
  const name = new URL(req.url, 'http://localhost').pathname.replace(/^\/basketball-tactics-board\//, '') || 'index.html';
  const file = path.resolve(root, name);
  if (!file.startsWith(root + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) return res.writeHead(404).end();
  res.setHeader('Content-Type', { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json' }[path.extname(file)] || 'application/octet-stream');
  res.end(fs.readFileSync(file));
});
const storageAdapter = `window.OneDriveStorage={isConfigured:()=>true,isConnected:()=>false,status:()=>({configured:true,connected:false,state:'disconnected'}),init:async()=>{},onStatusChange:()=>{},list:async()=>[]};`;
async function check(label, name, run) {
  await run(); results.push({ label, name, pass: true }); console.log('PASS', label, name);
}
async function ready(page) {
  await page.waitForFunction(() => document.documentElement.dataset.appReady === 'true' && !document.querySelector('dialog[open]'));
  await page.waitForFunction(() => !document.querySelector('.zeroone-splash') || getComputedStyle(document.querySelector('.zeroone-splash')).visibility === 'hidden');
}
async function fixture(page, actions = false) {
  return page.evaluate(actions => {
    if (playbackTimer) stopPlayback(false);
    const snapshot = createInitialState(); snapshot.schemaVersion = SCHEMA_VERSION;
    const step = snapshot.steps[0]; step.id = 'player-step-source'; step.label = 'STEP 1'; step.note = actions ? '元のコーチングポイント' : '';
    step.players = [
      { id: 'p1', label: '1', side: 'offense', x: 200, y: 300 },
      { id: 'p2', label: '2', side: 'offense', x: 650, y: 600 },
      { id: 'p3', label: '3', side: 'offense', x: 800, y: 750 }
    ];
    step.balls = [{ id: 'b1', label: '1', x: 255, y: 275 }, { id: 'b2', label: '2', x: 705, y: 575 }, { id: 'free-ball', label: '3', x: 450, y: 300 }];
    step.ball = step.balls[0];
    step.cones = [{ id: 'cone', x: 850, y: 150, color: 'orange' }]; step.texts = []; step.media = [];
    const line = (id, type, start, end, extra) => ({ id, type, start, end, points: [start, end], color: 'black', ...extra });
    step.lines = actions ? [
      line('move', 'move', { x: 200, y: 300 }, { x: 400, y: 300 }, { playerId: 'p1', playOrder: 1 }),
      line('dribble', 'dribbleStraight', { x: 400, y: 300 }, { x: 600, y: 300 }, { playerId: 'p1', ballId: 'b1', playOrder: 2 }),
      line('pass', 'pass', { x: 705, y: 575 }, { x: 800, y: 550 }, { ballId: 'b2', playOrder: 1 }),
      line('screen', 'screenStraight', { x: 650, y: 600 }, { x: 700, y: 650 }, { playerId: 'p2', playOrder: 1 })
    ] : [];
    snapshot.steps = [step]; snapshot.activeStepId = step.id;
    applySnapshot(snapshot); setTool('select'); undoStack.length = 0; redoStack.length = 0; resizeCanvas(); canvas.focus();
    return createSnapshot();
  }, actions);
}
async function courtPoint(page, point) {
  await page.locator('#tacticsCanvas').scrollIntoViewIfNeeded();
  return page.evaluate(point => {
    const r = canvas.getBoundingClientRect();
    return { x: r.left + viewport.offsetX + (point.x + COURT_OUTER_MARGIN) * viewport.scale,
      y: r.top + viewport.offsetY + (point.y + COURT_OUTER_MARGIN) * viewport.scale };
  }, point);
}
async function drag(page, start, end, release = true) {
  const a = await courtPoint(page, start), b = await courtPoint(page, end);
  await page.mouse.move(a.x, a.y); await page.mouse.down();
  await page.mouse.move(b.x, b.y, { steps: 12 });
  if (release) await page.mouse.up();
}
async function snapshot(page) { return page.evaluate(() => createSnapshot()); }
let inputTolerance = 1.5;
// WebKit rounds pointer coordinates to CSS pixels on narrow touch viewports.
const near = (actual, expected) => { assert(Math.abs(actual.x - expected.x) < inputTolerance, `x ${actual.x} != ${expected.x}`); assert(Math.abs(actual.y - expected.y) < inputTolerance, `y ${actual.y} != ${expected.y}`); };
(async () => {
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const base = process.env.SITE_URL || `http://127.0.0.1:${server.address().port}/basketball-tactics-board/`;
  if (process.env.SITE_URL) assert.equal(base, 'https://yuge-u.github.io/basketball-tactics-board/');
  for (const [engine, type] of Object.entries({ chromium, webkit }).filter(([name]) => !process.env.CANVAS_ENGINE || name === process.env.CANVAS_ENGINE)) {
    const browser = await type.launch({ headless: true });
    try {
      for (const config of [
        { name: 'desktop', width: 1440, height: 1000, entry: 'index.html' },
        { name: 'touch', width: 390, height: 844, entry: 'index.html' },
        { name: 'tablet-legacy', width: 1024, height: 900, entry: 'Basketball_Tactics_Board.html' }
      ].filter(config => !process.env.CANVAS_CONFIG || config.name === process.env.CANVAS_CONFIG)) {
        const label = engine + ' ' + config.name;
        const context = await browser.newContext({ viewport: { width: config.width, height: config.height }, hasTouch: config.name !== 'desktop', serviceWorkers: 'block' });
        await context.addInitScript(() => {
          localStorage.setItem('basketball-tactics-terms-v1', JSON.stringify({ version: '1.0', acceptedAt: '2026-10-01' }));
          localStorage.setItem('basketball-tactics-guide-v1', JSON.stringify({ version: '1.0', completedAt: '2026-10-01' }));
          localStorage.setItem('player-step.auth-sentinel', 'keep');
        });
        await context.route('**/*', route => {
          const url = new URL(route.request().url());
          if (url.origin !== new URL(base).origin) return route.abort();
          if (url.pathname.endsWith('/onedrive-storage.js')) return route.fulfill({ contentType: 'text/javascript', body: storageAdapter });
          return route.continue();
        });
        const page = await context.newPage(); page.setDefaultTimeout(15000);
        page.on('pageerror', error => errors.push({ label, message: error.message }));
        try {
          await page.goto(base + config.entry); await ready(page);
          inputTolerance = await page.evaluate(() => Math.max(1.5, 1.5 / viewport.scale));
          await check(label, 'P00a default carrier center remains draggable beside its ball', async () => {
            const initial = await page.evaluate(() => {
              const initial = createInitialState(); initial.schemaVersion = SCHEMA_VERSION;
              applySnapshot(initial); setTool('select'); undoStack.length = 0; redoStack.length = 0; resizeCanvas();
              return createSnapshot();
            });
            const player = initial.steps[0].players[0], ball = initial.steps[0].balls[0];
            await drag(page, { x: player.x, y: player.y }, { x: 700, y: 700 });
            const moved = (await snapshot(page)).steps[0];
            near(moved.players[0], { x: 700, y: 700 });
            assert(Math.abs((moved.balls[0].x - moved.players[0].x) - (ball.x - player.x)) < 0.0001);
            assert(Math.abs((moved.balls[0].y - moved.players[0].y) - (ball.y - player.y)) < 0.0001);
            assert.deepEqual(moved.players.slice(1), initial.steps[0].players.slice(1));
          });
          await check(label, 'P00b visible ball center still drags the ball without moving players', async () => {
            const before = (await snapshot(page)).steps[0], ball = before.balls[0];
            await drag(page, { x: ball.x, y: ball.y }, { x: 800, y: 600 });
            const moved = (await snapshot(page)).steps[0];
            assert.deepEqual(moved.players, before.players); near(moved.balls[0], { x: 800, y: 600 });
          });
          let original = await fixture(page);
          await check(label, 'P01 manual carrier drag preserves ball offset and unrelated balls', async () => {
            await drag(page, { x: 185, y: 315 }, { x: 500, y: 300 });
            const moved = (await snapshot(page)).steps[0];
            near(moved.players[0], { x: 500, y: 300 }); near(moved.balls[0], { x: 555, y: 275 });
            assert(Math.abs((moved.balls[0].x - moved.players[0].x) - 55) < 0.0001);
            assert(Math.abs((moved.balls[0].y - moved.players[0].y) + 25) < 0.0001);
            assert.deepEqual(moved.balls.slice(1), original.steps[0].balls.slice(1));
            assert.equal(await page.evaluate(() => undoStack.length), 1);
          });
          await check(label, 'P02 drag undo and redo restore both carrier and ball once', async () => {
            await page.keyboard.press('ControlOrMeta+z'); assert.deepEqual((await snapshot(page)).steps[0], original.steps[0]);
            await page.keyboard.press('ControlOrMeta+Shift+z');
            const moved = (await snapshot(page)).steps[0]; near(moved.players[0], { x: 500, y: 300 }); near(moved.balls[0], { x: 555, y: 275 });
          });
          await check(label, 'P03 non-carrier drag leaves all balls in place', async () => {
            original = await fixture(page); await drag(page, { x: 800, y: 750 }, { x: 850, y: 700 });
            assert.deepEqual((await snapshot(page)).steps[0].balls, original.steps[0].balls);
          });
          await check(label, 'P04 independent ball drag leaves players unchanged', async () => {
            original = await fixture(page); await drag(page, { x: 450, y: 300 }, { x: 500, y: 450 });
            const moved = (await snapshot(page)).steps[0]; assert.deepEqual(moved.players, original.steps[0].players); near(moved.balls[2], { x: 500, y: 450 });
          });
          await check(label, 'P05 Escape during carrier drag restores ball and player without history', async () => {
            original = await fixture(page); await drag(page, { x: 185, y: 315 }, { x: 350, y: 400 }, false);
            await page.keyboard.press('Escape'); await page.mouse.up();
            assert.deepEqual((await snapshot(page)).steps[0], original.steps[0]); assert.equal(await page.evaluate(() => undoStack.length), 0);
          });
          await check(label, 'P06 duplicate choice cancel and Escape preserve source and autosave', async () => {
            original = await fixture(page, true); const saved = await page.evaluate(() => localStorage.getItem(AUTOSAVE_KEY));
            await page.locator('#addStepButton').click(); await page.locator('#duplicateStepDialog').waitFor({ state: 'visible' });
            await page.screenshot({ path: path.join(reportDir, label.replaceAll(' ', '-') + '-choice.png') });
            await page.locator('#cancelDuplicateStepButton').click(); assert.deepEqual(await snapshot(page), original);
            await page.locator('#addStepButton').click(); await page.keyboard.press('Escape');
            await page.locator('#duplicateStepDialog').waitFor({ state: 'hidden' }); assert.deepEqual(await snapshot(page), original);
            assert.equal(await page.evaluate(() => undoStack.length), 0); assert.equal(await page.evaluate(() => localStorage.getItem(AUTOSAVE_KEY)), saved);
          });
          await check(label, 'P07 before movement copies start positions without changing source', async () => {
            await page.locator('#addStepButton').click(); await page.locator('#duplicateStepBeforeButton').click();
            const result = await snapshot(page); assert.equal(result.steps.length, 2); assert.equal(result.activeStepId, result.steps[1].id);
            assert.deepEqual(result.steps[0], original.steps[0]); assert.deepEqual(result.steps[1].players, original.steps[0].players);
            assert.deepEqual(result.steps[1].balls, original.steps[0].balls); assert.deepEqual(result.steps[1].cones, original.steps[0].cones);
            assert.deepEqual(result.steps[1].lines, []); assert.equal(result.steps[1].note, '');
            assert.equal(await page.evaluate(() => undoStack.length), 1);
            await page.keyboard.press('ControlOrMeta+z'); assert.deepEqual(await snapshot(page), original);
            await page.keyboard.press('ControlOrMeta+Shift+z'); assert.deepEqual(await snapshot(page), result);
          });
          await check(label, 'P08 focus-view after movement includes ordered moves dribble pass and screen', async () => {
            original = await fixture(page, true); await page.locator('#maximizeCourtButton').click(); await page.waitForFunction(() => isFocusMode);
            await page.locator('#focusStepsVisibilityButton').click();
            await page.locator('#focusDuplicateStepButton').click(); await page.locator('#duplicateStepDialog').waitFor({ state: 'visible' });
            assert.equal(await page.locator('#duplicateStepAfterButton').isVisible(), true); await page.locator('#duplicateStepAfterButton').click();
            const result = await snapshot(page); const copied = result.steps[1];
            assert.deepEqual(result.steps[0], original.steps[0]); near(copied.players[0], { x: 600, y: 300 }); near(copied.players[1], { x: 700, y: 650 });
            const ballRadius = await page.evaluate(() => getBallRadius()); near(copied.balls[0], { x: 600 + ballRadius + 8, y: 300 - ballRadius - 4 });
            near(copied.balls[1], { x: 800, y: 550 }); near(copied.balls[2], { x: 450, y: 300 });
            assert.deepEqual(copied.lines, []); assert.equal(copied.note, '');
            await page.evaluate(() => setFocusMode(false)); await page.waitForFunction(() => !isFocusMode);
            await page.reload(); await ready(page); assert.deepEqual(await snapshot(page), result);
            assert.equal(await page.evaluate(() => localStorage.getItem('player-step.auth-sentinel')), 'keep');
          });
          await check(label, 'P09 a static step duplicates immediately with no choice', async () => {
            original = await fixture(page); await page.locator('#addStepButton').click();
            assert.equal(await page.locator('#duplicateStepDialog').isVisible(), false);
            const result = await snapshot(page); assert.equal(result.steps.length, 2); assert.deepEqual(result.steps[1].players, original.steps[0].players);
          });
          await check(label, 'P10 copy all keeps the entire STEP and independent editable lines', async () => {
            await fixture(page, true);
            original = await page.evaluate(() => {
              getActiveStep().texts.push({ id: 'tip', text: 'カット', x: 350, y: 400, color: 'red', fontSize: 30 });
              applySnapshot(createSnapshot());
              return createSnapshot();
            });
            await page.locator('#addStepButton').click();
            await page.locator('#duplicateStepAllButton').click();
            const result = await snapshot(page), [source, copy] = result.steps;
            assert.deepEqual(source, original.steps[0]);
            assert.notEqual(copy.id, source.id);
            assert.equal(result.activeStepId, copy.id);
            assert.deepEqual(copy, { ...source, id: copy.id, label: 'STEP 2' });
            assert.equal(await page.evaluate(() => undoStack.length), 1);
            await page.keyboard.press('ControlOrMeta+z'); assert.deepEqual(await snapshot(page), original);
            await page.keyboard.press('ControlOrMeta+Shift+z'); assert.deepEqual(await snapshot(page), result);
            await page.reload(); await ready(page); assert.deepEqual(await snapshot(page), result);
          });
          await check(label, 'P11 focus copy and deletion preserve the original and protect the final STEP', async () => {
            const press = selector => config.name === 'desktop' ? page.locator(selector).click() : page.locator(selector).tap();
            await press('#maximizeCourtButton'); await page.waitForFunction(() => isFocusMode);
            if (!await page.locator('#focusStepDock').isVisible()) await press('#focusStepsVisibilityButton');
            await press('#focusDeleteStepButton');
            assert.deepEqual((await snapshot(page)).steps, original.steps);
            assert(await page.locator('#focusDeleteStepButton').isDisabled());
            assert(await page.locator('#deleteStepButton').isDisabled());
            await press('#focusDuplicateStepButton'); await press('#duplicateStepAllButton');
            const result = await snapshot(page), [source, copy] = result.steps;
            assert.deepEqual(copy, { ...source, id: copy.id, label: 'STEP 2' });
            await page.evaluate(() => { getActiveStep().lines[0].points[0].x += 50; getActiveStep().texts[0].text = '変更'; });
            assert.deepEqual((await snapshot(page)).steps[0], original.steps[0]);
            const edited = await snapshot(page);
            await page.screenshot({ path: path.join(reportDir, label.replaceAll(' ', '-') + '-focus.png') });
            await press('#focusDeleteStepButton');
            assert.equal(await page.evaluate(() => isFocusMode), true);
            assert.deepEqual((await snapshot(page)).steps, original.steps);
            await page.keyboard.press('ControlOrMeta+z'); assert.deepEqual(await snapshot(page), edited);
            await page.keyboard.press('ControlOrMeta+Shift+z'); assert.deepEqual((await snapshot(page)).steps, original.steps);
            await press('#exitFocusButton'); await page.waitForFunction(() => !isFocusMode);
          });
          await check(label, 'P12 freehand-only and note-only STEPs offer full copy without redundant positions', async () => {
            for (const noteOnly of [false, true]) {
              await fixture(page);
              const source = await page.evaluate(noteOnly => {
                const step = getActiveStep();
                if (noteOnly) step.note = '守備の位置';
                else {
                  const start = { x: 100, y: 200 }, end = { x: 300, y: 250 };
                  step.lines.push({ id: 'drawing', type: 'free', color: 'blue', start, end, points: [start, { x: 240, y: 120 }, end] });
                }
                syncInterface(); return createSnapshot().steps[0];
              }, noteOnly);
              await page.locator('#addStepButton').click();
              assert(await page.locator('#duplicateStepBeforeButton').isHidden());
              await page.locator('#duplicateStepAllButton').click();
              const copy = (await snapshot(page)).steps[1];
              assert.deepEqual(copy, { ...source, id: copy.id, label: 'STEP 2' });
            }
          });
          await check(label, 'P13 the active STEP and actions stay visible in a long list', async () => {
            await fixture(page);
            await page.evaluate(() => { for (let i = 0; i < 29; i++) addStep(); });
            await page.locator('#maximizeCourtButton').click();
            await page.locator('#focusStepsVisibilityButton').click();
            await page.locator('#focusDeleteStepButton').click();
            assert.equal(await page.locator('.focus-step-chip.active').textContent(), '29');
            const bounds = await page.locator('#focusStepDock').boundingBox();
            const active = await page.locator('.focus-step-chip.active').boundingBox();
            const actions = await page.locator('.focus-step-actions').boundingBox();
            assert(active.x >= bounds.x && active.x + active.width <= actions.x);
            for (const selector of ['.focus-visibility-controls', '.focus-editor-toggle', '.shortcut-guide-toggle', '#toast']) {
              const box = await page.locator(selector).boundingBox();
              assert(!box || box.x + box.width <= bounds.x || box.x >= bounds.x + bounds.width ||
                box.y + box.height <= bounds.y || box.y >= bounds.y + bounds.height, selector + ' overlaps the STEP dock');
            }
            await page.locator('#exitFocusButton').click();
          });
          await check(label, 'P14 long text stays at its tapped position and can be moved across the whole canvas', async () => {
            await fixture(page);
            await page.evaluate(() => setTool('text'));
            await page.locator('#tacticsCanvas').scrollIntoViewIfNeeded();
            const box = await page.locator('#tacticsCanvas').boundingBox();
            const x = box.x + 7, y = box.y + box.height / 2;
            if (config.name === 'desktop') await page.mouse.click(x, y);
            else await page.touchscreen.tap(x, y);
            await page.locator('#courtTextInput').fill('ボールを持たない選手の動き'.repeat(3));
            await page.locator('#applyCourtTextButton').click();
            const item = (await snapshot(page)).steps[0].texts[0];
            const pos = await courtPoint(page, item);
            assert(Math.abs(pos.x - x) < 2 && Math.abs(pos.y - y) < 2);
            await page.evaluate(() => editCourtText(getActiveStep().texts[0]));
            await page.locator('#courtTextInput').fill('スクリーンのタイミング'.repeat(6));
            await page.locator('#applyCourtTextButton').click();
            const edited = (await snapshot(page)).steps[0].texts[0];
            assert.equal(edited.x, item.x); assert.equal(edited.y, item.y);
            await page.mouse.move(pos.x, pos.y); await page.mouse.down();
            await page.mouse.move(box.x + box.width - 6, y, { steps: 5 }); await page.mouse.up();
            const moved = (await snapshot(page)).steps[0].texts[0];
            assert(Math.abs((await courtPoint(page, moved)).x - (box.x + box.width - 6)) < 3);
            await page.evaluate(() => undo()); assert.deepEqual((await snapshot(page)).steps[0].texts[0], edited);
            await page.evaluate(() => redo()); assert.deepEqual((await snapshot(page)).steps[0].texts[0], moved);
            await page.reload(); await ready(page); assert.deepEqual((await snapshot(page)).steps[0].texts[0], moved);
          });
          await check(label, 'P15 oversized rotated text, images and videos move to the margin with reachable handles', async () => {
            await page.locator('#maximizeCourtButton').click();
            await page.waitForFunction(() => isFocusMode && Math.abs(viewport.cssHeight - innerHeight) < 2);
            for (const kind of ['text', 'image', 'video']) {
              await fixture(page);
              const point = await page.evaluate(kind => {
                const step = getActiveStep(), item = { id: 'large', x: 460, y: 520, rotation: 0.35 };
                if (kind === 'text') {
                  step.texts.push({ ...item, text: 'ロングパスのタイミング', color: 'black', fontSize: 60, scale: 5 });
                } else {
                  mediaElementCache.set(item.id, { status: 'loading' });
                  step.media.push({ ...item, type: kind, width: 2800, height: 1800 });
                }
                render();
                return item;
              }, kind);
              const start = await courtPoint(page, point), box = await page.locator('#tacticsCanvas').boundingBox();
              await page.mouse.move(start.x, start.y); await page.mouse.down();
              await page.mouse.move(box.x + box.width - 5, box.y + box.height - 6, { steps: 4 }); await page.mouse.up();
              const result = await page.evaluate(() => {
                const item = getSelectedCanvasItem(), handles = getCanvasItemHandles(item, getCanvasItemSize(selectedCanvasItem, item));
                return { item, handles, hits: [findCanvasItemTransformHandle(handles.rotate), findCanvasItemTransformHandle(handles.resize)] };
              });
              const end = await courtPoint(page, result.item);
              assert(Math.abs(end.x - (box.x + box.width - 5)) < 3 && Math.abs(end.y - (box.y + box.height - 6)) < 3, kind);
              assert.deepEqual(result.hits, ['rotate', 'resize']);
              for (const h of Object.values(result.handles)) {
                const pos = await courtPoint(page, h);
                assert(pos.x >= box.x + 9 && pos.y >= box.y + 9 && pos.x <= box.x + box.width - 9 && pos.y <= box.y + box.height - 9);
              }
            }
          });
          await check(label, 'P16 markers and hand-drawn lines use the same visible margins', async () => {
            await fixture(page);
            const box = await page.locator('#tacticsCanvas').boundingBox();
            const step = (await snapshot(page)).steps[0];
            for (const [name, index, fraction] of [['players', 0, 0.3], ['balls', 2, 0.5], ['cones', 0, 0.7]]) {
              const start = await courtPoint(page, step[name][index]);
              const x = box.x + 5, y = box.y + box.height * fraction;
              await page.mouse.move(start.x, start.y); await page.mouse.down();
              await page.mouse.move(x, y, { steps: 4 }); await page.mouse.up();
              const pos = await courtPoint(page, (await snapshot(page)).steps[0][name][index]);
              assert(Math.abs(pos.x - x) < 2 && Math.abs(pos.y - y) < 2, name);
            }
            await page.evaluate(() => setTool('free'));
            await page.mouse.move(box.x + 5, box.y + 100); await page.mouse.down();
            await page.mouse.move(box.x + box.width - 5, box.y + 100, { steps: 6 }); await page.mouse.up();
            const line = (await snapshot(page)).steps[0].lines[0];
            assert(Math.abs((await courtPoint(page, line.start)).x - box.x - 5) < 2);
            assert(Math.abs((await courtPoint(page, line.end)).x - (box.x + box.width - 5)) < 2);
            await page.locator('#exitFocusButton').click();
          });
          await check(label, 'P17 default reset works without a connection and is reversible', async () => {
            original = await fixture(page, true);
            await page.locator('#resetButton').click();
            assert(await page.locator('#addLayoutButton').isDisabled());
            assert(await page.locator('#refreshLayoutsButton').isDisabled());
            assert(await page.locator('#layoutActions').isHidden());
            await page.locator('#closeLayoutButton').click();
            assert.deepEqual(await snapshot(page), original);
            await page.locator('#resetButton').click();
            await page.locator('#applyLayoutButton').click();
            const reset = await snapshot(page);
            assert.equal(reset.steps.length, 1); assert.equal(reset.steps[0].players.length, 5);
            await page.locator('#undoButton').click();
            assert.deepEqual(await snapshot(page), original);
          });
          const connectLayouts = async (tab, stored = []) => tab.evaluate(stored => {
            window.testLayouts = stored;
            window.layoutReads = { list: 0, body: 0 };
            Object.assign(window.OneDriveStorage, {
              isConnected: () => true,
              status: () => ({ connected: true, username: 'test@example.invalid' }),
              listInitialLayouts: async () => {
                layoutReads.list++;
                if (window.failList) throw new Error('一覧エラー');
                return testLayouts.map(({ id, name, eTag }) => ({ id, name, eTag }));
              },
              deleteInitialLayout: async item => {
                if (window.failDelete) throw new Error('削除エラー');
                window.testLayouts = testLayouts.filter(row => row.id !== item.id);
              },
              saveInitialLayout: async (name, snapshot, existing) => {
                if (window.failSave) throw new Error('保存エラー');
                const row = { id: existing?.id || 'layout-1', name, snapshot, eTag: (existing?.eTag || 0) + 1 };
                window.testLayouts = [...testLayouts.filter(other => other.id !== row.id), row];
                return row;
              },
              loadInitialLayout: async id => {
                layoutReads.body++;
                if (window.failRead) throw new Error('読込エラー');
                return testLayouts.find(row => row.id === id).snapshot;
              }
            });
          }, stored);
          await check(label, 'P18 create a named layout in isolation, reject failed saves and restore the play', async () => {
            await connectLayouts(page);
            await page.evaluate(() => { state.playName = '元の作戦'; addStep('all'); });
            original = await snapshot(page);
            const prior = await page.evaluate(() => [localStorage.getItem(AUTOSAVE_KEY), undoStack.length, redoStack.length]);
            await page.locator('#resetButton').click(); await page.locator('#addLayoutButton').click();
            assert.equal((await snapshot(page)).steps.length, 1);
            await page.locator('#defaultLayoutButton').click();
            await page.locator('#cancelLayoutButton').click();
            assert.deepEqual(await snapshot(page), original);
            await page.locator('#resetButton').click(); await page.locator('#addLayoutButton').click();
            await page.locator('#fullCourtButton').click();
            await page.screenshot({ path: path.join(reportDir, label.replaceAll(' ', '-') + '-layout-edit.png') });
            assert.equal(await page.evaluate(() => localStorage.getItem(AUTOSAVE_KEY)), prior[0]);
            await page.locator('#nameLayoutButton').click();
            await page.locator('#layoutName').fill('   '); await page.locator('#saveLayoutButton').click();
            assert(await page.locator('#layoutNameDialog').isVisible());
            await page.locator('#layoutName').fill('ゾーン 2-3');
            await page.evaluate(() => { window.failSave = true; });
            await page.locator('#saveLayoutButton').click();
            await page.waitForFunction(() => document.querySelector('#layoutNameStatus').textContent.includes('保存エラー'));
            await page.evaluate(() => { window.failSave = false; });
            await page.locator('#saveLayoutButton').click();
            await page.locator('#layoutList label').nth(1).waitFor();
            assert(await page.locator('#layoutList input').nth(1).isChecked());
            assert.deepEqual(await snapshot(page), original);
            assert.deepEqual(await page.evaluate(() => [localStorage.getItem(AUTOSAVE_KEY), undoStack.length, redoStack.length]), prior);
            await page.screenshot({ path: path.join(reportDir, label.replaceAll(' ', '-') + '-layouts.png') });
            await page.locator('#closeLayoutButton').click();
          });
          await check(label, 'P19 cached layouts survive reload and refresh invalidates changed content', async () => {
            const saved = await page.evaluate(() => testLayouts);
            assert.equal(saved.length, 1);
            assert.equal(saved[0].snapshot.playName, undefined);
            assert.equal(saved[0].snapshot.libraryMeta, undefined);
            assert.equal(saved[0].snapshot.steps.length, 1);
            await page.reload(); await ready(page); await connectLayouts(page, saved);
            await page.locator('#resetButton').click();
            await page.locator('#layoutList label').nth(1).click();
            assert.deepEqual(await page.evaluate(() => layoutReads), { list: 0, body: 0 });
            await page.locator('#applyLayoutButton').click();
            await page.locator('#undoButton').click();
            assert.deepEqual(await snapshot(page), original);
            await page.locator('#resetButton').click();
            await page.locator('#layoutList label').nth(1).click();
            assert.deepEqual(await page.evaluate(() => layoutReads), { list: 0, body: 0 });
            saved[0].eTag++;
            await page.evaluate(() => { testLayouts[0].eTag++; window.failRead = true; });
            await page.locator('#refreshLayoutsButton').click();
            await page.locator('#applyLayoutButton').click();
            await page.waitForFunction(() => document.querySelector('#layoutStatus').textContent.includes('読み込めません'));
            assert.deepEqual(await snapshot(page), original);
            await page.evaluate(() => { window.failRead = false; });
            await page.locator('#applyLayoutButton').click(); await page.locator('#layoutDialog').waitFor({ state: 'hidden' });
            const restored = await snapshot(page);
            assert.equal(restored.courtMode, 'full'); assert.equal(restored.playName, 'new play');
            assert.deepEqual(restored.steps, saved[0].snapshot.steps);
            await page.locator('#undoButton').click(); assert.deepEqual(await snapshot(page), original);
            await page.locator('#resetButton').click(); await page.locator('#addLayoutButton').click();
            await page.locator('#nameLayoutButton').click(); await page.locator('#layoutName').fill('ゾーン 2-3');
            await page.locator('#saveLayoutButton').click();
            assert.match(await page.locator('#layoutNameStatus').innerText(), /同じ名前/);
            assert.deepEqual(await page.evaluate(() => testLayouts), saved);
            await page.locator('#backToLayoutButton').click(); await page.locator('#cancelLayoutButton').click();
          });
          await check(label, 'P20 edit and rename a saved layout in isolation, reuse the cached body', async () => {
            const before = await page.evaluate(() => ({ ...layoutReads }));
            await page.locator('#resetButton').click();
            assert(await page.locator('#layoutActions').isHidden());
            await page.locator('#layoutList label').nth(1).click();
            await page.locator('#editLayoutButton').click();
            assert.equal((await snapshot(page)).courtMode, 'full');
            await page.locator('#halfCourtButton').click();
            await page.locator('#cancelLayoutButton').click();
            assert.deepEqual(await snapshot(page), original);
            await page.locator('#resetButton').click();
            await page.locator('#layoutList label').nth(1).click();
            await page.locator('#editLayoutButton').click();
            assert.equal((await snapshot(page)).courtMode, 'full');
            assert.deepEqual(await page.evaluate(() => layoutReads), before);
            await page.locator('#halfCourtButton').click();
            await page.locator('#nameLayoutButton').click();
            assert.equal(await page.locator('#layoutName').inputValue(), 'ゾーン 2-3');
            await page.locator('#layoutName').fill('守備');
            await page.locator('#saveLayoutButton').click();
            await page.locator('#layoutList label').filter({ hasText: '守備' }).waitFor();
            assert.deepEqual(await snapshot(page), original);
            assert.deepEqual(await page.evaluate(() => testLayouts.map(item => [item.id, item.name, item.snapshot.courtMode])), [['layout-1', '守備', 'half']]);
            await page.locator('#editLayoutButton').click();
            assert.equal((await snapshot(page)).courtMode, 'half');
            await page.locator('#nameLayoutButton').click();
            await page.locator('#saveLayoutButton').click();
            await page.locator('#layoutDialog').waitFor();
            assert.equal(await page.locator('#layoutList label').count(), 2);
          });
          await check(label, 'P21 refresh failure retains choices, delete requires confirmation and preserves other layouts', async () => {
            await page.evaluate(() => {
              testLayouts.push({ ...testLayouts[0], id: 'layout-2', name: '追加分' });
              window.failList = true;
            });
            await page.locator('#refreshLayoutsButton').click();
            await page.waitForFunction(() => document.querySelector('#layoutStatus').textContent.includes('更新できません'));
            assert.equal(await page.locator('#layoutList label').count(), 2);
            await page.evaluate(() => { window.failList = false; });
            await page.locator('#refreshLayoutsButton').click();
            await page.locator('#layoutList label').nth(2).waitFor();
            await page.locator('#deleteLayoutButton').click();
            assert.match(await page.locator('#deleteLayoutMessage').innerText(), /守備/);
            await page.locator('#cancelDeleteLayoutButton').click();
            assert.equal(await page.evaluate(() => testLayouts.length), 2);
            await page.evaluate(() => { window.failDelete = true; });
            await page.locator('#deleteLayoutButton').click();
            await page.locator('#confirmDeleteLayoutButton').click();
            await page.waitForFunction(() => document.querySelector('#deleteLayoutStatus').textContent.includes('削除エラー'));
            await page.evaluate(() => { window.failDelete = false; });
            await page.locator('#confirmDeleteLayoutButton').click();
            await page.locator('#deleteLayoutDialog').waitFor({ state: 'hidden' });
            assert.deepEqual(await page.evaluate(() => testLayouts.map(row => row.name)), ['追加分']);
            assert.deepEqual(await snapshot(page), original);
            await page.locator('#closeLayoutButton').click();
            const before = await page.evaluate(() => layoutReads.list);
            await page.locator('#resetButton').click();
            assert.equal(await page.locator('#layoutList label').count(), 2);
            assert.equal(await page.evaluate(() => layoutReads.list), before);
            await page.locator('#closeLayoutButton').click();
            await page.evaluate(() => {
              OneDriveStorage.status = () => ({ connected: true, username: 'other@example.invalid' });
              window.testLayouts = [];
            });
            await page.locator('#resetButton').click();
            await page.waitForFunction(() => !document.querySelector('#refreshLayoutsButton').disabled);
            assert.equal(await page.locator('#layoutList label').count(), 1);
            assert.equal(await page.evaluate(() => layoutReads.list), before + 1);
            await page.locator('#closeLayoutButton').click();
          });
          await page.screenshot({ path: path.join(reportDir, label.replaceAll(' ', '-') + '.png'), fullPage: true });
        } catch (error) { errors.push({ label, message: error.stack }); console.error('FAIL', label, error.message); }
        finally { await context.close(); }
      }
    } finally { await browser.close(); }
  }
})().catch(error => errors.push({ message: error.stack })).finally(() => {
  server.close(); fs.writeFileSync(path.join(reportDir, 'results.json'), JSON.stringify({ results, errors }, null, 2)); if (errors.length) process.exitCode = 1;
});
