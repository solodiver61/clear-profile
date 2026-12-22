// Run after a build: node tests/browser.test.cjs   (needs Playwright with Chromium)
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), assert = require('assert');
const shots = process.env.SHOTS, E = require('../src/engine.js');
const html = fs.readFileSync(path.join(__dirname, '../dist/index.html'));
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; console.log('ok  ' + m); };
(async () => {
  const srv = http.createServer((q, r) => { r.setHeader('content-type', 'text/html; charset=utf-8'); r.end(html); }).listen(0);
  const url = `http://localhost:${srv.address().port}/tools/clear-profile/`, b = await chromium.launch();
  await Promise.all([[1366, 768], [390, 844]].flatMap(([w, h]) => ['en', 'bg'].map(async lang => {
    const tag = `${w} ${lang}`, ctx = await b.newContext({ viewport: { width: w, height: h }, locale: lang === 'bg' ? 'bg-BG' : 'en-NZ', acceptDownloads: true });
    ctx.setDefaultTimeout(8000);
    const p = await ctx.newPage(), errors = [], reqs = [];
    p.on('pageerror', e => errors.push(e.message)); p.on('console', m => m.type() === 'error' && errors.push(m.text()));
    await p.goto(url); await p.waitForLoadState('networkidle');
    p.on('request', r => { if (!r.url().startsWith('blob:')) reqs.push(r.url()); });
    const wide = async v => ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${tag} ${v}: no sideways scroll`);
    const shot = v => shots && p.screenshot({ path: `${shots}/${w}-${lang}-${v}.png` });
    const act = a => p.locator(`main [data-do="${a}"]:visible, dialog [data-do="${a}"]:visible`).last().click();
    ok(await p.evaluate(() => document.documentElement.lang) === lang, `${tag}: language follows the browser`);
    await wide('start'); await shot('start');
    await ctx.setOffline(true);
    ok(await p.locator('.compare .chat').count() === 2, `${tag}: before and after on the first page`);
    if (shots) await p.screenshot({ path: `${shots}/${w}-${lang}-startfull.png`, fullPage: true });
    // ready-made jobs
    await act('jobs'); ok(await p.locator('#joblist .types button').count() === 17, `${tag}: 17 general types to choose from`); await shot('jobs'); await wide('jobs');
    await p.fill('#io-job', 'zzzz'); ok(await p.locator('#joblist .none').count() === 1 && await p.locator('#joblist button').count() === 17, `${tag}: an unknown job is explained and the types stay`); await shot('unknown');
    await p.fill('#io-job', lang === 'bg' ? 'готвач' : 'cheff'); ok(await p.locator('.hits [data-id=food]').count() === 1, `${tag}: chef is found`); await shot('chef'); await p.fill('#io-job', lang === 'bg' ? 'адвокат' : 'lowayer'); await shot('jobsearch'); await p.click('#joblist [data-id=legal]');
    ok(await p.isChecked('#q-work-legal') && await p.inputValue('#q-role') === 'lawyer' && await p.locator('.job.on').count() === 1, `${tag}: one tap fills in the answers`); await shot('jobdone'); await wide('job');
    await p.locator('.steps [data-id=work]').click(); ok(await p.isChecked('#q-care-real') && await p.isChecked('#q-care-nameless'), `${tag}: strict rules are on for a lawyer`); await p.locator('[data-card=care]').scrollIntoViewIfNeeded(); await shot('care');
    if (w > 900) { await p.click('.side [data-id=example]'); const was = await p.innerText('.side .after .chat'); await p.click('label:has(#q-care-real)'); ok(await p.innerText('.side .after .chat') !== was, `${tag}: the example changes with an answer`); await p.click('label:has(#q-care-real)'); ok(await p.innerText('.side .after .chat') === was, `${tag}: and back`); await shot('example'); await p.click('.side [data-id=file]'); ok(/100/.test(await p.innerText('.side .score')), `${tag}: a starter is scored at once`); }
    else { await p.click('.phonebar [data-do=example]'); ok(await p.locator('dialog .chat').count() === 2, `${tag}: example opens on a phone`); await shot('example'); await wide('example'); await act('close'); }
    await p.locator('.steps .last').click(); ok(await p.locator('.prompts li').count() === 5, `${tag}: five prompts for the job`); await wide('prompts');
    { const l = await p.$$eval('.offer a', a => a.map(x => [x.getAttribute('href'), x.target, x.rel].join(' '))); ok(l.join() === '/#contact _blank noopener noreferrer,/business/clear-flow/ _blank noopener noreferrer', `${tag}: offer of help links to the site and carries nothing`); await p.locator('.offer').scrollIntoViewIfNeeded(); await shot('offer'); }
    { const names = () => p.locator('.addlist h3').allTextContents(), first = await names(); ok(first.length >= 2 && first.length <= 5, `${tag}: ${first.length} add-ons`); ok(await p.locator('.addons .warn b').count() === 1, `${tag}: a lawyer is told to check the confidentiality rules`);
      for (const [ai, host] of [['chatgpt', 'https://openai.com/'], ['gemini', 'https://support.google.com/'], ['claude', 'https://claude.com/']]) { await p.click(`.addons [data-id=${ai}]`); const l = await p.$$eval('.addlist a', x => x.map(e => [e.href, e.target, e.rel].join(' '))); ok(l.length >= 2 && l.every(x => x.startsWith(host) && x.endsWith(' _blank noopener noreferrer')), `${tag}: ${ai} add-ons link to its maker and carry nothing`); await wide('add-ons ' + ai); await p.locator('.addons').scrollIntoViewIfNeeded(); if (shots) await p.locator('.addons').screenshot({ path: `${shots}/${w}-${lang}-addons-${ai}.png` }); } }
    if (shots) await p.screenshot({ path: `${shots}/${w}-${lang}-filesfull.png`, fullPage: true });
    { const [d] = await Promise.all([p.waitForEvent('download'), act('allprompts')]); const t = fs.readFileSync(await d.path(), 'utf8'); ok(d.suggestedFilename() === 'prompts.txt' && /^5\. /m.test(t) && /[а-я]/.test(t) === (lang === 'bg'), `${tag}: prompts download`); }
    await p.evaluate(() => { Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: t => { window.copied = t; return Promise.resolve(); } } }); }); await p.click('.prompts [data-id="1"]'); ok(await p.evaluate(() => window.copied === document.querySelector('#prompt-1').textContent), `${tag}: one prompt copies whole`);
    await p.locator('.steps [data-id=who]').click(); await p.fill('#q-name', 'Sam'); await act('jobs'); await p.fill('#io-job', 'cheese taster'); await p.click('#joblist [data-id=type-food]'); ok(await p.inputValue('#q-role') === 'cheese taster' && await p.isChecked('#q-work-food'), `${tag}: a job of their own goes in with the closest type`); await shot('own'); await act('jobs'); await p.click('#joblist [data-id=type-trades]'); ok(await p.inputValue('#q-name') === 'Sam' && await p.inputValue('#q-role') === '' && !await p.locator('#q-work-legal').count() && await p.isChecked('#q-work-building'), `${tag}: another job replaces the first and keeps the name`);
    await p.click('#toast [data-do=undo]'); ok(await p.isChecked('#q-work-food'), `${tag}: undo returns the job before`);
    await act('allwork'); ok(await p.locator('#q-work-legal').count() === 1 && await p.isChecked('#q-work-food'), `${tag}: other types of work can be shown`);
    await act('jobs'); await p.click('#joblist [data-id=type-other]'); ok(await p.evaluate(() => document.activeElement.id) === 'q-workOther', `${tag}: Something else asks what it is`);
    await act('again'); await act('againok'); ok(await p.locator('.job.on').count() === 0, `${tag}: start again clears the job`); await p.locator('.appbar [data-do=start]').click();
    await act('begin');
    await p.locator('.steps [data-id=work]').click(); ok(!await p.locator('#q-langs, .because').count() && await p.locator('.chips button').count() === 3, `${tag}: no coding questions without Coding`); await p.locator('.steps [data-id=who]').click();
    await p.fill('#q-name', 'Sam Taylor <b>&"'); await p.click('label:has(#q-work-coding)'); await p.click('label:has(#q-work-business)');
    ok(await p.locator('#q-customers').count() === 1, `${tag}: follow-up question appears`);
    ok(await p.evaluate(() => document.activeElement.id) === 'q-work-business', `${tag}: focus stays on the ticked box`);
    await p.click('label:has(#q-work-electrical)'); await p.click('label:has(#q-work-other)'); await p.fill('#q-workOther', 'I restore old furniture'); await shot('other');
    ok(await p.evaluate(() => document.querySelector('#q-workOther').value === 'I restore old furniture'), `${tag}: Other asks for an explanation`);
    await p.fill('#q-customers', 'home owners'); if (w > 900) ok(await p.evaluate(() => { const t = document.querySelector('#toast'), was = [t.hidden, t.innerHTML]; t.hidden = false; t.innerHTML = '<span>' + 'Trades and building: 12 questions answered'.repeat(3) + '</span>'; scrollTo(0, 1e5); const a = t.getBoundingClientRect(), b = document.querySelector('[data-do=next]').getBoundingClientRect(); t.hidden = was[0]; t.innerHTML = was[1]; scrollTo(0, 0); return a.left > b.right || a.top > b.bottom; }), `${tag}: a message does not cover Next`); await wide('questions'); await shot('who');
    ok(await p.locator('#panel .score.prog').count() === 1 && /1.*5/.test(await p.locator('#panel .score b').textContent()) && !(await p.locator('.ftabs i').allTextContents()).join(''), `${tag}: page 1 shows progress, no score`);
    await p.locator('.steps .last').click(); ok(/2.*5/.test(await p.innerText('#panel .score b')), `${tag}: files page shows pages visited`); await shot('early'); await wide('early files'); await act('unseen'); ok(await p.locator('#q-length-short').count() === 1, `${tag}: continue goes to the next page`); await p.locator('.steps [data-id=who]').click();
    if (w > 900) ok((await p.innerText('#panel')).includes('Sam Taylor <b>&"'), `${tag}: file fills in live and text is escaped`);
    await act('next'); await p.click('label:has(#q-length-short)'); await p.click('label:has(#q-order-answer)'); await p.click('label:has(#q-unsure-say)'); await shot('answers');
    await act('next'); await p.click('label:has(#q-language-bg)'); ok(!await p.locator('#q-spelling-uk').count(), `${tag}: spelling hidden for Bulgarian`);
    await act('next'); ok(await p.locator('#q-langs').count() === 1, `${tag}: coding questions shown for coders`); ok(await p.locator('.because').count() === 3 && await p.locator('.because').last().locator('.q').count() === 5 && /Coding|Програмиране/.test(await p.locator('.because h2').last().innerText()), `${tag}: coding questions say why they are there`); await p.fill('#q-tools', 'My own app'); await p.click('.chips [data-id=simPRO]');
    ok(await p.inputValue('#q-tools') === 'My own app, simPRO' && await p.getAttribute('.chips [data-id=simPRO]', 'aria-pressed') === 'true', `${tag}: tapping a tool keeps the typed ones`); await shot('tools');
    await p.click('label:has(#q-helpTrades-waste)'); if (w > 900) ok((await p.innerText('#panel')).includes('waste allowance'), `${tag}: trade rule goes into the file`); await shot('because'); await wide('work');
    await act('next'); await p.fill('#q-extra', 'Be helpful.\nExplain everything in detail.'); await shot('avoid');
    await act('next'); await wide('files'); await shot('files');
    ok(await p.locator('#panel .score.prog').count() === 0 && / 100: .*(clash|противоречат).*1/.test(await p.innerText('#panel .score small')), `${tag}: score comes with its reason ${await p.innerText('#panel .score small')}`);
    ok(await p.locator('.finds li').count() === 2, `${tag}: vague rule and clash reported`);
    await p.locator('.finds [data-do=goto]').last().click(); ok(await p.locator('.ask').isVisible(), `${tag}: "change this answer" goes to the question`);
    await p.fill('#q-extra', 'Prices include GST.');
    await p.reload().catch(() => {});
    await ctx.setOffline(false); await p.goto(url); reqs.length = 0; await p.waitForSelector('.ask');
    ok(await p.inputValue('#q-extra') === 'Prices include GST.', `${tag}: a reload keeps the draft`);
    let [d] = await Promise.all([p.waitForEvent('download'), act('save')]);
    ok(E.load(fs.readFileSync(await d.path(), 'utf8')).length === 'short' && d.suggestedFilename() === 'clear-profile.json', `${tag}: profile file saves`);
    const json = await d.path();
    await p.locator('.steps .last').click();
    for (const k of E.ORDER) { await p.click('#tab-' + k); await wide('file ' + k); [d] = await Promise.all([p.waitForEvent('download'), act('download')]); ok(d.suggestedFilename() === E.TARGETS[k].file, `${tag}: downloads ${d.suggestedFilename()}`); if (k === 'chatgpt') await shot('chatgpt'); }
    // the way back to the first page
    { await p.locator('.steps [data-id=who]').click(); const name = await p.inputValue('#q-name'), at = () => p.evaluate(() => { const s = window.ClearProfileApp.state(); return s.view + ' ' + s.group; });
      await p.locator('.steps [data-id=tone]').click(); await p.goBack(); ok(await at() === 'ask who', `${tag}: browser Back goes to the page before`); await p.goForward(); ok(await at() === 'ask tone', `${tag}: and Forward returns`);
      await act('open'); await p.goBack(); ok(!await p.locator('dialog[open]').count() && await at() === 'ask tone', `${tag}: Back closes an open window first`);
      await p.evaluate(() => scrollTo(0, 0)); ok(await p.locator('.appbar [data-do=start]').isVisible(), `${tag}: Start page button at the top`); await wide('bar'); await shot('bar'); await p.click('.appbar [data-do=start]'); ok(await p.locator('.hero').count() === 1 && await p.locator('.hero [data-do=begin]').innerText() === (lang === 'bg' ? 'Продължете' : 'Continue'), `${tag}: Start page opens and offers to continue`);
      await p.goBack(); ok(await at() === 'ask tone', `${tag}: Back from the start page`); await p.locator('.steps [data-id=who]').click(); ok(await p.inputValue('#q-name') === name && !!name, `${tag}: the answers are kept`); await p.locator('.nav [data-do=prev]').click(); ok(await p.locator('.hero').count() === 1, `${tag}: Back on the first questions opens the start page`); await act('begin'); await p.locator('.steps .last').click(); }
    // update a file with hand-written text round the profile
    const mine = '# Bathroom app\n\nWritten by hand.\n\n' + E.build('claude', { name: 'Sam', length: 'short', tone: 'direct' })[0].text + '\n## Notes\nKeep  this.\n';
    await act('open'); await p.setInputFiles('#io-file', { name: 'CLAUDE.md', mimeType: 'text/markdown', buffer: Buffer.from(mine) });
    await p.waitForSelector('#q-name'); ok(await p.inputValue('#q-name') === 'Sam', `${tag}: own file opens with its answers`); ok(await p.locator('#panel .score.prog').count() === 0, `${tag}: an opened file is scored at once`); await shot('loaded');
    await p.locator('.steps [data-id=answers]').click(); await p.click('label:has(#q-length-long)'); await p.locator('.steps .last').click(); await p.locator('#panel [data-id=diff]').click();
    ok(await p.locator('.diff .plus').count() === 1 && await p.locator('.diff .minus').count() === 1, `${tag}: exactly the changed line shows`); await wide('compare'); await shot('diff');
    [d] = await Promise.all([p.waitForEvent('download'), act('download')]); const out = fs.readFileSync(await d.path(), 'utf8');
    ok(out === mine.replace(/- Keep answers short.*/, '- Give full answers with the background, the steps and an example.'), `${tag}: only that line changed in the file`);
    // undo, start again
    await act('again'); await act('againok'); ok(await p.inputValue('#q-name') === '', `${tag}: start again clears`);
    await p.click('#toast [data-do=undo]'); await p.locator('.steps [data-id=who]').click(); ok(await p.inputValue('#q-name') === 'Sam', `${tag}: undo brings it back`);
    // import a hand-written file
    await act('open'); await p.fill('#io-text', '# Rules\n- Be concise.\n- Follow best practices.\n- API is in /srv\n<img src=x onerror=alert(1)>'); await p.selectOption('#io-target', 'claude'); await act('iocheck');
    ok(await p.locator('.today .finds li').count() >= 1, `${tag}: pasted file is scored`); ok(await p.locator('dialog img').count() === 0, `${tag}: pasted HTML stays text`); await shot('review'); await wide('review');
    await act('ioadd'); ok(!await p.locator('dialog[open]').count(), `${tag}: window closes after adding`);
    // writing samples, bad file, saved profile
    await act('open'); await act('iokind'); await p.fill('#io-text', "It's done. We've fixed the tap and I'll call you soon. ".repeat(8)); await act('iocheck'); await shot('style'); await act('iostyle');
    ok((await p.inputValue('#q-voice')).includes('contractions'), `${tag}: style notes added`);
    await act('open'); await p.fill('#io-text', '{"x":1}'); await act('iocheck'); ok(await p.locator('.err').count() === 1, `${tag}: wrong file is explained`);
    await p.setInputFiles('#io-file', json); await p.waitForFunction(() => !document.querySelector('dialog').open); await p.locator('.steps [data-id=who]').click(); ok((await p.inputValue('#q-name')).startsWith('Sam Taylor'), `${tag}: saved profile reloads`);
    await p.click('.foot [data-do=privacy]'); await wide('privacy'); await shot('privacy');
    await p.click('[data-do=leaveprivacy]'); ok(await p.locator('.ask').count() === 1, `${tag}: back from privacy`); await p.locator('.steps [data-id=answers]').click();
    const hit = await p.evaluate(() => [...document.querySelectorAll('legend')].some(l => { const c = l.parentNode.querySelector('.link'); if (!c) return false; const r = document.createRange(); r.selectNodeContents(l); return [...r.getClientRects()].some(a => { const b = c.getBoundingClientRect(); return a.right > b.left && a.bottom > b.top + 4 && a.top < b.bottom - 4; }); }));
    ok(!hit, `${tag}: Clear does not cover the question`);
    const small = await p.evaluate(() => [...document.querySelectorAll('main button:not(.link),main input,main textarea')].filter(e => e.offsetParent && e.getBoundingClientRect().height < 36).map(e => e.outerHTML.slice(0, 80)));
    ok(!small.length, `${tag}: buttons are big enough ${small}`);
    ok(!reqs.length, `${tag}: no network request after load ${reqs}`); ok(!errors.length, `${tag}: no errors ${errors}`);
    // the policy really blocks
    ok(await p.evaluate(() => fetch('/x').then(() => false, () => true)), `${tag}: the page cannot connect out`);
    await ctx.close();
  })));
  await b.close(); srv.close(); console.log(n + ' checks passed');
})().catch(e => { console.error(e); process.exit(1); });
