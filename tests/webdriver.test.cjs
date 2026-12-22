// The main journey in other browser engines, through WebDriver. Run after a build:
//   node tests/webdriver.test.cjs firefox <geckodriver> <firefox>
//   node tests/webdriver.test.cjs webkit <WebKitWebDriver> <MiniBrowser>      (Safari's engine, on Linux, needs a display: xvfb-run)
const { spawn } = require('child_process'), http = require('http'), fs = require('fs'), path = require('path'), os = require('os'), assert = require('assert');
const [engine, driver, binary] = process.argv.slice(2), E = require('../src/engine.js'), shots = process.env.SHOTS;
const html = fs.readFileSync(path.join(__dirname, '../dist/index.html')), KEY = 'element-6066-11e4-a52e-4f735466cecf';
const wait = ms => new Promise(r => setTimeout(r, ms)); let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; console.log('ok  ' + m); };
(async () => {
  const srv = http.createServer((q, r) => { r.setHeader('content-type', 'text/html; charset=utf-8'); r.end(q.url === '/phone' ? '<!doctype html><body style="margin:0"><iframe id="f" src="/tools/clear-profile/" style="width:390px;height:844px;border:0"></iframe>' : html); }).listen(0);
  const base = `http://localhost:${srv.address().port}`, port = 4500 + Math.floor(Math.random() * 400), dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cp-'));
  const d = spawn(driver, engine === 'webkit' ? ['--port=' + port] : ['--port', port], { stdio: 'ignore' }); await wait(1500);
  const call = async (m, p, b) => { const r = await fetch(`http://127.0.0.1:${port}${p}`, { method: m, headers: { 'content-type': 'application/json' }, body: b && JSON.stringify(b) }), j = await r.json(); if (!r.ok) throw new Error(p.replace(/session\/[^/]+/, '') + ' ' + JSON.stringify(j.value).slice(0, 400)); return j.value; };
  try {
    for (const lang of ['en', 'bg']) for (const w of [1366, 390]) {
      const tag = `${engine} ${w} ${lang}`, loc = lang === 'bg' ? 'bg-BG' : 'en-NZ';
      const caps = engine === 'webkit' ? { 'webkitgtk:browserOptions': { binary, args: ['--automation'] } }
        : { 'moz:firefoxOptions': { binary, args: ['-headless'], prefs: { 'intl.accept_languages': loc, 'browser.download.folderList': 2, 'browser.download.dir': dir, 'browser.helperApps.neverAsk.saveToDisk': 'text/plain' } } };
      const s = await call('POST', '/session', { capabilities: { alwaysMatch: caps } }), S = '/session/' + s.sessionId;
      const js = (f, ...a) => call('POST', S + '/execute/sync', { script: `return (${f}).apply(null, arguments)`, args: a });
      const find = async (q, last) => { for (let i = 0; i < 40; i++) { const l = await call('POST', S + '/elements', { using: 'css selector', value: q }); const v = []; for (const e of l) if (/type="?(file|radio|checkbox)/.test(q) || await js(e => !!e.getClientRects().length, e)) v.push(e); if (v.length) return v[last ? v.length - 1 : 0]; await wait(100); } throw new Error('not found ' + q); };
      const click = async (q, last) => { const e = await find(q, last); await js(e => e.scrollIntoView({ block: 'center' }), e); await call('POST', `${S}/element/${e[KEY]}/click`, {}); };
      const type = async (q, t) => { const e = await find(q); await call('POST', `${S}/element/${e[KEY]}/clear`, {}); await call('POST', `${S}/element/${e[KEY]}/value`, { text: t }); };
      const act = a => click(`main [data-do="${a}"], dialog[open] [data-do="${a}"]`, true);
      const wide = async v => ok(await js(() => document.documentElement.scrollWidth <= innerWidth), `${tag} ${v}: no sideways scroll`);
      const shot = async v => shots && fs.writeFileSync(`${shots}/${engine}-${w}-${lang}-${v}.png`, Buffer.from(await call('GET', S + '/screenshot'), 'base64'));
      const go = async () => { await call('POST', S + '/url', { url: base + (w === 390 ? '/phone' : '/tools/clear-profile/') }); if (w === 390) { await wait(500); const f = await find('#f'); await call('POST', S + '/frame', { id: f }); } await find('#main h1'); await js(() => { window.errs = []; addEventListener('error', e => window.errs.push(e.message)); addEventListener('unhandledrejection', e => window.errs.push(String(e.reason))); addEventListener('securitypolicyviolation', e => window.errs.push('policy ' + e.violatedDirective)); }); };
      await call('POST', S + '/window/rect', { width: 1366, height: 900 }); await go();
      if (await js(() => document.documentElement.lang) !== lang) { await click(`[data-lang=${lang}]`); }
      ok(await js(() => document.documentElement.lang) === lang, `${tag}: language`); ok(await js(() => document.fonts.ready.then ? [...document.fonts].some(f => f.status === 'loaded') : true), `${tag}: own fonts load`);
      ok(w !== 390 || await js(() => innerWidth) === 390, `${tag}: width ${await js(() => innerWidth)}`); await wide('start'); await shot('start');
      await act('jobs'); await type('#io-job', lang === 'bg' ? 'готвач' : 'cheff'); await wait(100); await shot('jobs'); await click('.hits [data-id=food]');
      ok(await js(() => document.querySelector('#q-work-food').checked && !document.querySelector('dialog').open), `${tag}: a job fills in the answers and the window closes`); await wide('who');
      await type('#q-name', 'Sam Taylor <b>'); await act('next'); await click('label[for=q-length-short], label:has(#q-length-short)'); await wide('answers'); await shot('answers');
      ok(await js(() => document.querySelector('#q-length-short').checked), `${tag}: one tap answers a question`);
      if (w === 390) { await click('.phonebar [data-do=example]'); ok(await js(() => document.querySelectorAll('dialog[open] .chat').length) === 2, `${tag}: example opens`); await wide('example'); await shot('example'); await act('close'); }
      await click('.steps .last'); await wide('files'); await shot('files'); ok(await js(() => document.querySelector('#panel').innerText.length) > 300, `${tag}: file is written`);
      await click('.addons [data-id=gemini]'); ok(await js(() => document.querySelectorAll('.addlist li').length) >= 2, `${tag}: add-ons for the chosen AI`); await wide('add-ons');
      for (const k of E.ORDER) { await click('#tab-' + k); await wide('file ' + k); }
      ok(await js(() => { window.blobs = []; const o = URL.createObjectURL; URL.createObjectURL = b => { window.blobs.push(b); return o.call(URL, b); }; return true; }), `${tag}: ready to download`);
      await click('#tab-claude'); await act('download'); await wait(800);
      if (engine === 'firefox') { const f = path.join(dir, 'CLAUDE.md'); for (let i = 0; i < 20 && !fs.existsSync(f); i++) await wait(200); ok(/Sam Taylor/.test(fs.readFileSync(f, 'utf8')), `${tag}: CLAUDE.md downloads`); fs.rmSync(f); }
      else ok(await js(() => window.blobs.length) === 1, `${tag}: the download starts`);
      await act('copy'); await wait(300); ok(await js(() => !document.querySelector('#toast').hidden), `${tag}: copy answers`);
      await go(); ok(await js(() => { const b = document.querySelector('.steps [data-id=who]'); if (b) b.click(); return document.querySelector('#q-name').value; }) === 'Sam Taylor <b>', `${tag}: a reload keeps the draft`);
      const mine = path.join(dir, 'mine.md'); fs.writeFileSync(mine, '# Mine\n\n' + E.build('claude', { name: 'Alex', length: 'short' })[0].text + '\nKeep this.\n');
      await act('open'); await call('POST', `${S}/element/${(await find('#io-file[type="file"], [type="file"]'))[KEY]}/value`, { text: mine }); await wait(600);
      ok(await js(() => document.querySelector('#q-name') && document.querySelector('#q-name').value) === 'Alex', `${tag}: own file opens`);
      await click('.steps [data-id=answers]'); await click('label:has(#q-length-long)'); await click('.steps .last'); await click('#panel [data-id=diff]'); ok(await js(() => document.querySelectorAll('.diff .plus').length) === 1, `${tag}: one changed line`); await wide('compare');
      await js(() => { history.back(); }); await wait(500); ok(await js(() => window.ClearProfileApp ? window.ClearProfileApp.state().view + window.ClearProfileApp.state().group : 'left') === 'askanswers', `${tag}: browser Back stays in the tool`); await click('.appbar [data-do=start]'); ok(await js(() => !!document.querySelector('.hero')), `${tag}: Start page opens`);
      await click('.foot [data-do=privacy]'); await wide('privacy'); const errs = await js(() => window.errs); ok(!errs.length, `${tag}: no errors ${errs}`);
      ok(await js(() => { let bad = false; try { const x = new XMLHttpRequest(); x.open('GET', '/x', false); x.send(); } catch (e) { bad = true; } return bad; }), `${tag}: the page cannot connect out`);
      await call('DELETE', S); await wait(400);
    }
    console.log(n + ' checks passed');
  } finally { d.kill(); srv.close(); }
})().catch(e => { console.error(e); process.exit(1); });
