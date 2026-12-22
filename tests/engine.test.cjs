const test = require('node:test'), assert = require('node:assert');
const E = require('../src/engine.js'), J = require('../src/starters.js'), X = require('../src/example.js');
globalThis.window = {}; require('../src/words.js'); const W = globalThis.window.ClearProfileWords; delete globalThis.window;
const FULL = { name: 'Sam Taylor', work: ['business', 'electrical', 'engineering', 'coding', 'writing', 'retail'], helpOffice: ['email'], helpTrades: ['waste', 'rules', 'safety'], helpTech: ['calc'], helpCreative: ['ideas', 'aim'], helpService: ['local'], role: 'site manager', context: 'We tile bathrooms.\nTeam of six', customers: 'home owners', length: 'short', order: 'answer', format: ['prose', 'steps'], unsure: 'say', tone: 'direct', language: 'same', spelling: 'anz', voice: 'use short sentences.', tools: 'Excel, VS Code', level: 'mid', initiative: 'mixed', units: 'metricdmy', langs: 'TypeScript', code: ['small', 'match'], tests: 'always', git: 'ask', commands: '`npm test` runs the tests', avoid: ['filler', 'emoji'], extra: 'Prices include GST.\nKeep my hyphens-in-words.' };
const codes = (t, text) => E.check(t, [{ id: 'file', text }]).findings.map(f => f.code);

test('every answer survives a trip through each Markdown file', () => {
  for (const t of ['claude', 'agents', 'gemini']) assert.deepStrictEqual(E.tidy(E.readMarked(E.build(t, FULL)[0].text).answers), E.tidy(FULL));
  for (const x of E.QUESTIONS.filter(x => x.options)) for (const o of x.options) {
    if (!o.rule) continue;
    const a = { ...(x.group === 'work' ? { work: ['office', 'building', 'engineering', 'coding', 'writing', 'retail'] } : {}), [x.id]: x.type === 'many' ? [o.v] : o.v };
    const back = E.readMarked(E.build('claude', a)[0].text).answers;
    assert.deepStrictEqual(back[x.id], a[x.id], x.id + ' ' + o.v);
  }
});
test('no single answer, and no full set of compatible answers, loses points for its own wording', () => {
  for (const x of E.QUESTIONS.filter(x => x.options)) for (const o of x.options) if (o.rule) {
    const f = codes('claude', '- ' + o.rule); assert.deepStrictEqual(f, ['thin'], o.rule);
  }
  // A very full profile may pass the free ChatGPT limit. That is a true warning; nothing else may be reported.
  for (const t of E.ORDER) assert.deepStrictEqual(E.check(t, E.build(t, FULL)).findings.map(f => f.code).filter(c => !(t === 'chatgpt' && c === 'overFree')), [], t);
});
test('no pair of offered answers is falsely reported as a repeat', () => {
  const r = E.QUESTIONS.flatMap(x => (x.options || []).map(o => ({ q: x.id, t: o.rule }))).filter(r => r.t && r.q !== 'work');
  for (let i = 0; i < r.length; i++) for (let j = i + 1; j < r.length; j++) if (r[i].q !== r[j].q) assert.ok(!codes('claude', '- ' + r[i].t + '\n- ' + r[j].t).includes('duplicate'), r[i].t + ' / ' + r[j].t);
});
test('every type of work, and Other with its explanation, is written and read back', () => {
  const a = { work: E.q('work').options.map(o => o.v), workOther: 'I restore furniture, and sell it' };
  const t = E.build('claude', a)[0].text;
  assert.match(t, /electrical work/); assert.match(t, /My other work: I restore furniture, and sell it\./); assert.doesNotMatch(t, /undefined/);
  assert.deepStrictEqual(E.tidy(E.readMarked(t).answers), E.tidy(a));
  assert.doesNotMatch(E.build('claude', { work: ['other'], name: 'A' })[0].text, /work/i);
  assert.equal(E.build('claude', { work: ['design'], workOther: 'x' })[0].text.includes('other work'), false);
});
test('every question that depends on an answer names it, and that answer brings it up', () => {
  for (const x of E.QUESTIONS.filter(x => x.when && x.id !== 'spelling')) {
    assert.ok(x.why, x.id); const [k, v] = x.why.any ? ['work', x.why.any[0]] : x.why.set ? ['work', E.q('work').options.find(o => o.set === x.why.set).v] : x.why;
    assert.ok(E.q(k).options.some(o => o.v === v)); assert.ok(!x.when({})); assert.ok(x.when({ [k]: E.q(k).type === 'many' ? [v] : v }), x.id);
  }
});
test('field questions: right ones for the work, none for others, no rule lost, and no full set clashes', () => {
  const seen = work => E.visibleQuestions({ work }, 'work').filter(x => x.why).map(x => x.id);
  assert.deepStrictEqual(seen(['office']), ['helpOffice']); assert.deepStrictEqual(seen(['electrical', 'design']), ['helpTrades', 'helpCreative']);
  assert.deepStrictEqual(seen(['coding']), ['langs', 'code', 'tests', 'git', 'commands']); assert.deepStrictEqual(seen(['other']), []);
  const m = E.readMarked(E.build('claude', { work: ['design'], helpCreative: ['ideas'] })[0].text.replace(/- My work.*\n/, ''));
  assert.match(m.answers.extra, /three different ideas/);
  const all = { work: E.q('work').options.map(o => o.v) }; for (const x of E.QUESTIONS) if (/^help|^care/.test(x.id)) all[x.id] = x.options.map(o => o.v);
  for (const i of ['ask', 'mixed', 'go']) for (const l of ['short', 'medium', 'long']) for (const t of ['direct', 'friendly', 'formal']) assert.equal(E.check('claude', E.build('claude', { ...all, initiative: i, length: l, tone: t })).score, 100, i + l + t);
});
test('tools: suggestions fit the work, and typed tools are kept', () => {
  assert.ok(E.suggestTools({ work: ['design'] }).includes('Figma')); assert.ok(E.suggestTools({}).length);
  for (const o of E.q('work').options) if (o.v !== 'other') assert.ok(E.TOOLS[o.v], o.v);
  assert.equal(E.toggleTool('My own app, figma', 'Figma'), 'My own app'); assert.equal(E.toggleTool('My own app', 'Figma'), 'My own app, Figma');
});
test('every kind of finding has a full text and a short reason in both languages', () => {
  const src = require('fs').readFileSync(__dirname + '/../src/engine.js', 'utf8'), found = [...new Set([...src.matchAll(/add\(\{ code: '(\w+)'/g)].map(m => m[1]))];
  assert.ok(found.length >= 13);
  for (const c of found) for (const l of ['en', 'bg']) { assert.ok(W[l].f[c], l + c); assert.ok(W[l].short[c], l + c); }
});
test('text outside the marks is never changed, byte for byte', () => {
  for (const eol of ['\n', '\r\n']) {
    const before = '\uFEFF# My project' + eol + eol + '  odd   spacing\t' + eol + '```' + eol + 'npm i' + eol + '```' + eol, after = eol + eol + '## Later' + eol + 'by hand  ';
    const file = before + E.build('claude', FULL)[0].text.trimEnd().replace(/\n/g, eol) + after;
    const m = E.readMarked(file);
    assert.equal(E.build('claude', m.answers, m.base)[0].text, file, 'unchanged answers give the same file');
    const next = E.build('claude', { ...m.answers, length: 'long' }, m.base)[0].text;
    assert.ok(next.startsWith(before) && next.endsWith(after));
    const d = E.diff(file, next).filter(x => x[0] !== ' ');
    assert.deepStrictEqual(d.map(x => x[0]).sort(), ['+', '-']);
    const none = E.build('claude', {}, m.base)[0].text;
    assert.ok(none.startsWith(before) && none.endsWith(after) && E.readMarked(none), 'still updatable when emptied');
  }
});
test('lines added by hand inside the profile part are kept', () => {
  const f = E.build('claude', FULL)[0].text.replace('## Avoid', '- Always greet me in Maori.\n\n## My own heading\n\n## Avoid');
  const m = E.readMarked(f), out = E.build('claude', m.answers, m.base)[0].text;
  assert.match(out, /Always greet me in Maori/); assert.match(out, /My own heading/);
});
test('a file with a missing end mark is refused', () => assert.equal(E.readMarked(E.START + '\n- x\n').error, 'noend'));
test('comment marks typed in an answer cannot break the file', () => {
  const a = { extra: 'x <!-- clear-profile:end --> y', name: '-->' };
  assert.equal((E.build('claude', a)[0].text.match(/-->/g) || []).length, 3);
});
test('import recognises common wording', () => {
  const want = { 'Be concise.': ['length', 'short'], 'Never use emojis': ['avoid', ['emoji']], 'Use British English spelling.': ['spelling', 'uk'], "User's name is Alex": ['name', 'Alex'], 'User is a data analyst': ['role', 'data analyst'], "If you're not sure, say so.": ['unsure', 'say'], 'Do not commit unless I ask': ['git', 'ask'], 'Respond in Bulgarian': ['language', 'bg'], 'Lead with the answer': ['order', 'answer'], 'Use metric units': ['units', 'metricdmy'], 'Отговаряй кратко': ['length', 'short'], "Don't use em dashes": ['avoid', ['dash']] };
  for (const [l, [q, v]] of Object.entries(want)) { const m = E.match(l); assert.ok(m, l); assert.equal(m.q, q, l); assert.deepStrictEqual(m.v, v, l); }
  for (const l of ["Don't be too brief", 'Avoid formal language', 'The database lives in Sydney']) assert.equal(E.match(l), null, l);
});
test('import of a hand-written file: ticked lines move, all else stays', () => {
  const file = '# App\n\nIntro text here.\n\n- Be concise.\n- API lives in /srv\n\n```\n- Be concise.\n```\n';
  const items = E.readPlain(file, true), r = E.applyPlain(items, {}, file), out = E.build('claude', r.answers, r.base)[0].text;
  assert.equal(r.answers.length, 'short');
  assert.ok(out.startsWith('# App\n\nIntro text here.\n\n- API lives in /srv\n\n```\n- Be concise.\n```\n'));
  assert.match(out, /Keep answers short/);
  const again = E.readMarked(out); assert.equal(E.build('claude', again.answers, again.base)[0].text, out);
});
test('chat memory text: unknown lines become own rules', () => {
  const r = E.applyPlain(E.readPlain("User is a teacher. User prefers concise answers. User has two dogs.", false), {}, null);
  assert.equal(r.answers.role, 'teacher'); assert.equal(r.answers.length, 'short'); assert.match(r.answers.extra, /two dogs/);
});
test('quality check finds real problems', () => {
  assert.ok(codes('claude', '- Be helpful.').includes('vague'));
  assert.ok(codes('claude', '- Be brief.\n- Explain everything in detail.').includes('conflict'));
  assert.ok(!codes('claude', '- Be brief unless I ask for detailed answers.\n- Explain in detail.').includes('conflict'));
  assert.ok(codes('claude', '- Reply in English.\n- Always respond in Bulgarian.').includes('conflict'));
  assert.ok(codes('claude', '- Run the linter before every commit.\n- Before every commit, run the linter.').includes('duplicate'));
  assert.ok(codes('claude', '- key ghp_abcdefghijklmnopqrstuvwxyz0123').includes('secret'));
  assert.ok(!JSON.stringify(E.check('claude', [{ id: 'file', text: 'password: hunter2secret' }])).includes('hunter2secret'), 'the secret is not shown again');
  assert.ok(codes('claude', '- a rule here\n'.repeat(201)).includes('longLines'));
  assert.ok(codes('chatgpt', 'x'.repeat(1501)).includes('overFree')); assert.ok(codes('chatgpt', 'x'.repeat(5001)).includes('overPaid')); assert.ok(!codes('chatgpt', 'x'.repeat(1500)).includes('overFree'));
  assert.ok(codes('agents', 'я'.repeat(16500)).includes('overBytes'));
  assert.equal(E.check('claude', [{ id: 'file', text: '' }]).score, null);
});
test('ten sample CLAUDE.md files: most get a useful flag', () => {
  const s = ['- Follow best practices\n- Use tabs\n- Run tests', '- Be concise\n- Give detailed explanations', '- Write clean code\n- TODO add commands', '- IMPORTANT: x a\n- NEVER do b\n- ALWAYS do c\n- MUST do d', '- Use 2 spaces\n- Use tabs for Makefiles\n- Use tabs', '# P\n- run npm test\n- use strict mode\n- prefer const\n- no default exports\n- keep functions small', '- Be professional and accurate', '- Handle errors as needed', '- Do not write tests\n- Always add tests', '- Use pnpm\n- Use pnpm'];
  assert.ok(s.filter(x => codes('claude', x).some(c => c !== 'thin')).length >= 8);
});
test('writing samples give style notes', () => {
  assert.equal(E.studySample('Too short.').hints.length, 0);
  const h = E.studySample("Hi Sam. It's done. We've fixed the tap. I'll call you soon. ".repeat(6)).hints.join(' ');
  assert.match(h, /short sentences/); assert.match(h, /contractions/);
  assert.ok(E.studySample('Здравейте, работата е готова и ще ви пратя снимки утре сутрин. '.repeat(6)).hints.length > 1);
});
test('saved profile: reload, and damaged files do no harm', () => {
  assert.deepStrictEqual(E.load(E.save(FULL)), E.tidy(FULL));
  assert.equal(E.load('{"a":1}'), null); assert.equal(E.load('nope'), null);
  assert.deepStrictEqual(E.load('{"app":"Clear Profile","answers":{"length":"huge","work":"coding","name":5,"x":1,"tone":"direct"}}'), { tone: 'direct' });
});
test('chat outputs leave out commit and command rules', () => { for (const t of ['chatgpt', 'claudeapp']) assert.doesNotMatch(E.asText(E.build(t, FULL)), /Commit or push|Command:/); });
test('generated files are English even though the screens are translated; every screen word exists in both languages', () => {
  const keys = (o, p = '') => Object.entries(o).flatMap(([k, v]) => v && typeof v === 'object' && !Array.isArray(v) ? keys(v, p + k + '.') : [p + k + (Array.isArray(v) ? ':' + v.length : '')]);
  assert.deepStrictEqual(keys(W.bg).sort(), keys(W.en).sort());
  for (const l of ['en', 'bg']) for (const x of E.QUESTIONS) { assert.ok(W[l].q[x.id], l + x.id); for (const o of x.options || []) { assert.ok(W[l].o[x.id][o.v], l + x.id + o.v); if (o.set) assert.ok(W[l].sets[o.set]); } }
  assert.doesNotMatch(E.build('claude', FULL)[0].text, /[\u0400-\u04FF]/);
  assert.doesNotMatch(JSON.stringify(W), /\u2014/);
});

test('63 jobs and 17 types: every choice is real, visible, written, read back, and scores 100 for every AI', () => {
  assert.equal(J.LIST.length, 63); assert.equal(J.TYPES.length, 17); assert.equal(Object.keys(J.BY).length, 80);
  for (const l of ['en', 'bg']) { assert.equal(new Set(J.LIST.map(s => s[l])).size, 63); assert.equal(new Set(J.TYPES.map(s => s[l])).size, 17); }
  for (const o of E.q('work').options) if (o.v !== 'other') assert.ok(J.BY[o.v] && J.BY[o.v].work.includes(o.v), o.v);
  for (const s of [...J.LIST, ...J.TYPES]) {
    assert.ok(J.BY[s.type], s.id);
    const a = E.tidy({ ...s.answers, name: 'Sam Taylor', spelling: 'anz', ...(s.id === 'type-other' ? { workOther: 'I travel' } : {}) });
    for (const [k, v] of Object.entries(s.answers)) { assert.ok(E.visible(E.q(k), a), s.id + k); assert.deepStrictEqual([].concat(a[k]).sort(), [].concat(v).sort(), s.id + ' ' + k); }
    assert.deepStrictEqual(E.tidy(E.readMarked(E.build('claude', a)[0].text).answers), a, s.id);
    for (const t of E.ORDER) assert.deepStrictEqual(E.check(t, E.build(t, a)).findings, [], s.id + ' ' + t);
    assert.doesNotMatch(E.build('claude', a)[0].text, /[\u0400-\u04FF]/, s.id);
  }
});
test('starters for legal, health, accounting and engineering work are strict', () => {
  const need = { legal: ['country', 'real', 'mark', 'nameless'], doctor: ['source', 'figures', 'nameless', 'decide'], finance: ['country', 'mark', 'figures'], engineering: ['mark', 'figures', 'decide'], civil: ['mark', 'figures', 'decide'] };
  for (const [id, l] of Object.entries(need)) for (const v of l) assert.ok(J.BY[id].answers.care.includes(v), id + v);
  for (const s of J.LIST) if (s.work.some(w => ['finance', 'legal', 'engineering', 'health'].includes(w))) assert.ok(s.answers.care, s.id);
  assert.equal(J.BY.doctor.answers.unsure, 'say');
});
test('a starter keeps what was typed, and changing job leaves nothing of the last one', () => {
  const a = { name: 'Sam', context: 'Team of six', language: 'bg', extra: 'Prices include GST.', tools: 'My app', work: ['design'] };
  const one = J.apply('legal', a).answers, two = J.apply('building', one, { last: 'legal', lastRole: 'lawyer' }).answers;
  assert.equal(one.name, 'Sam'); assert.equal(one.language, 'bg'); assert.match(one.extra, /Quote the exact words[^]*Prices include GST/); assert.match(one.tools, /My app/);
  assert.doesNotMatch(two.extra, /Quote the exact/); assert.match(two.extra, /GST/); assert.doesNotMatch(two.tools, /Outlook/); assert.ok(!two.care && !two.helpOffice);
  assert.equal(JSON.stringify(J.apply('building', two, { last: 'building', lastRole: 'builder' }).answers), JSON.stringify(two));
});
test('job search: both languages, part words and typing mistakes', () => {
  const want = { lawyer: 'legal', lowayer: 'legal', 'адвокат': 'legal', doctor: 'doctor', 'лекар': 'doctor', 'доктор': 'doctor', sap: 'sap', electrition: 'electrical', 'електротехник': 'electrical', teach: 'study', 'café': 'cafe', cafe: 'cafe', 'счетоводител': 'finance', plumer: 'plumbing', 'Shop owner': 'retail', cheff: 'food', 'wine maker': 'winemaker', 'wine connesoir': 'wine', 'готвач': 'food', 'винар': 'winemaker', roofer: 'type-trades', 'покривач': 'type-trades' };
  for (const [w, id] of Object.entries(want)) assert.ok(J.search(w).slice(0, 2).some(s => s.start === id), w + ' ' + J.search(w).map(s => s.key));
  for (const s of J.JOBS) for (const l of ['en', 'bg']) assert.equal(J.search(s[l])[0], s, s[l]);
  assert.equal(new Set(J.JOBS.map(j => j.en)).size, J.JOBS.length); assert.equal(new Set(J.JOBS.map(j => j.bg)).size, J.JOBS.length);
  assert.deepStrictEqual(J.search('zzzzz'), []); assert.deepStrictEqual(J.search(' '), []);
});
test('prompts: five for each job in both languages with the same gaps, and never more than ten', () => {
  const all = J.LIST.flatMap(s => { assert.equal(s.prompts.length, 5, s.id); return s.prompts; });
  assert.equal(new Set(all.map(p => p.en)).size, 315);
  for (const t of J.TYPES) { assert.equal(new Set(t.prompts).size, 5, t.id); assert.ok(t.prompts.every(p => p.en && p.bg)); }
  for (const p of all) { assert.match(p.bg, /[а-я]/); assert.equal((p.en.match(/\[/g) || []).length, (p.bg.match(/\[/g) || []).length, p.en); }
  assert.equal(J.prompts('', ['building', 'legal', 'coding']).length, 10); assert.equal(J.prompts('legal', ['legal']).length, 5); assert.equal(J.prompts('', []).length, 5);
  assert.doesNotMatch(JSON.stringify(J.LIST), /\u2014/);
});
test('before and after: starts equal, every pick shows, both languages match', () => {
  const S = (a, l = 'en') => X.example(a, l, E.setOf), text = x => JSON.stringify(x);
  const keys = c => Object.keys(c).sort().join() + Object.keys(c.lines || {}).sort().join() + c.steps.length + c.opts.length;
  for (const c of Object.values(X.CASES)) assert.equal(keys(c.en), keys(c.bg));
  for (const w of ['', 'office', 'legal', 'building', 'engineering', 'coding', 'design', 'retail', 'health']) for (const l of ['en', 'bg']) {
    const base = w ? { work: [w] } : {}; assert.equal(text(S(base, l).with), text(S(base, l).without));
    for (const id of ['length', 'order', 'format', 'unsure', 'tone', 'avoid']) for (const o of E.q(id).options) {
      if (['length:long', 'length:medium', 'format:prose', 'format:tables'].includes(id + ':' + o.v)) continue;
      assert.notEqual(text(S({ ...base, [id]: E.q(id).type === 'many' ? [o.v] : o.v }, l).with), text(S(base, l).with), w + id + o.v);
    }
    for (const key of Object.keys(X.CASES[S(base).id].en.lines || {})) { const [q, v] = key.split(':'); assert.ok(E.q(q).options.some(o => o.v === v), key); }
  }
  for (const [id, want] of Object.entries({ sap: 'computer', civil: 'tech', trainer: 'service', cafe: 'service', legal: 'legal' })) assert.equal(X.example(E.tidy(J.BY[id].answers), 'en', E.setOf, J.BY[id].work[0]).id, want);
  assert.match(text(S({ language: 'bg' }).with), /[а-я]/);
  for (const s of J.LIST) { const e = S(s.answers); assert.ok(text(e.with).length < text(e.without).length * 2.2, s.id); assert.doesNotMatch(text(e.with), /undefined|Great question|\ud83d/i, s.id); }
});
test('any job works: a known name, a name in the person\'s own words, or only a type', () => {
  for (const j of J.JOBS) { const r = J.apply(j.start, {}, { job: j.key }), a = E.tidy(r.answers); assert.ok(r.role, j.en); assert.ok(E.q('work').options.some(o => o.v === a.work[0]), j.en); assert.equal(E.check('claude', E.build('claude', a)).score, 100, j.en); assert.doesNotMatch(E.build('claude', a)[0].text, /[\u0400-\u04FF]/); }
  const own = J.apply('type-food', {}, { role: 'cheese taster' }); assert.match(E.build('claude', own.answers)[0].text, /food and drink[^]*My role: cheese taster\./);
  const moved = J.apply('type-trades', own.answers, { last: 'type-food', lastRole: own.role }).answers; assert.ok(!moved.role); assert.doesNotMatch(moved.extra, /allergens/);
  assert.equal(J.apply('type-trades', { role: 'tent maker' }).answers.role, 'tent maker', 'a role the person typed stays');
  assert.equal(J.apply('type-other', {}, { role: 'astronaut' }).answers.workOther, 'astronaut');
  for (const id of ['type-law', 'type-money', 'type-health', 'type-engineering']) for (const v of ['real', 'mark', 'figures'].filter(v => id !== 'type-law' || v !== 'figures')) assert.ok(J.BY[id].answers.care.includes(v), id + v);
});
test('the "made with" line: in the MD files only, can be deleted, and older files still open and update', () => {
  for (const t of E.ORDER) assert.equal(E.asText(E.build(t, FULL)).split('Made with Clear Profile').length - 1, E.TARGETS[t].md ? 1 : 0, t);
  const now = E.build('claude', FULL)[0].text, gone = now.replace(E.CREDIT + '\n', ''), old = gone.replace(/^<!--.*-->/, '<!-- clear-profile:start v1 (made at Answer 42; text outside these two marks is never changed) -->');
  for (const f of [now, gone, old]) assert.deepStrictEqual(E.tidy(E.readMarked(f).answers), E.tidy(FULL));
  const again = f => { const m = E.readMarked(f); return E.build('claude', m.answers, m.base)[0].text; };
  assert.equal(again(now), now); assert.equal(again(gone), gone, 'a deleted line stays deleted'); assert.equal(again(old), now, 'an older file gets the new line');
  assert.equal(again('Mine\n\n' + old + '\nMore\n'), 'Mine\n\n' + now + '\nMore\n');
  assert.equal(E.check('claude', E.build('claude', FULL)).score, 100);
});

test('add-ons: three rules of the list hold for every job', () => {
  const D = require('../src/addons.js'), J = require('../src/starters.js'), hosts = { claude: 'https://claude.com/', chatgpt: 'https://openai.com/', gemini: 'https://support.google.com/' };
  assert.match(D.CHECKED, /^\d\d\/\d\d\/\d{4}$/);
  for (const x of D.LIST) for (const ai of Object.keys(x.at)) {
    const [url, access, note] = x.at[ai];
    assert.ok(url.startsWith(hosts[ai]), x.id + ' links to the maker of ' + ai); assert.ok(['change', 'read', 'ask'].includes(access)); assert.ok(access !== 'change' || x.change, x.id);
    for (const l of ['en', 'bg']) { assert.ok(x.why[l] && x.reads[l]); assert.ok(!note || W[l].add.notes[note], note); }
    assert.ok(!/[а-я]/i.test(x.why.en + x.reads.en + (x.change ? x.change.en : ''))); assert.ok(/[а-я]/.test(x.why.bg) && (!x.change || /[а-я]/.test(x.change.bg)));
  }
  for (const a of [{}, ...J.LIST.map(j => j.answers), ...J.TYPES.map(t => t.answers)]) for (const ai of D.AIS) { const n = D.pick(ai, a).length; assert.ok(n >= 2 && n <= 5, ai + ' ' + n); }
  const ids = (ai, a) => D.pick(ai, a).map(x => x.id);
  assert.equal(ids('claude', { tools: 'GitHub', work: ['coding'] })[0], 'github');
  assert.deepEqual(ids('claude', { tools: 'Google Workspace' }).slice(0, 3), ['drive', 'gmail', 'calendar']); assert.ok(!ids('claude', { tools: 'Google Workspace' }).includes('microsoft'));
  assert.equal(ids('claude', { tools: 'Microsoft 365' })[0], 'microsoft'); assert.equal(ids('gemini', { tools: 'Xero', work: ['business'] })[0], 'xero');
  assert.ok(ids('claude', { work: ['health'] }).includes('pubmed')); assert.ok(D.secret({ work: ['legal'] }) && D.secret({ work: ['health'] }) && !D.secret({ work: ['retail'] }));
});
