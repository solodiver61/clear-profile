/* Clear Profile screens. Uses engine.js for all rules and words.js for all screen text. */
(function () {
  'use strict';
  var E = window.ClearProfileEngine, W = window.ClearProfileWords, J = window.ClearProfileStarters, X = window.ClearProfileExample, D = window.ClearProfileAddons;
  var AI = { claude: 'Claude', chatgpt: 'ChatGPT', gemini: 'Gemini' };
  var REPO = 'https://github.com/solodiver61/clear-profile'; // the public repository
  var KEY = 'clear-profile-draft';
  var SAMPLE = { name: 'Sam Taylor', role: 'site manager at Example Builders', length: 'short', order: 'answer', unsure: 'say', tone: 'direct', initiative: 'mixed', units: 'metricdmy', avoid: ['filler', 'invent'] };

  var S = { lang: /^bg/i.test(navigator.language || '') ? 'bg' : 'en', view: 'start', group: 'who', target: 'claude', tab: 'text', a: {}, bases: {}, was: null, seen: {}, starter: '', jobRole: '', allWork: false, side: 'file', addAi: '' };
  var undo = null, io = null, toastTimer;
  var main = document.getElementById('main'), dlg = document.getElementById('dlg'), toast = document.getElementById('toast');

  function T() { return W[S.lang]; }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function fill(s, v) { return s.replace(/\{(\w+)\}/g, function (_, k) { return v[k] == null ? '' : typeof v[k] === 'number' ? v[k].toLocaleString(S.lang === 'bg' ? 'bg-BG' : 'en-NZ') : v[k]; }); }
  function $(s, r) { return (r || document).querySelector(s); }
  function any() { return E.rules(S.a).length > 0 || E.QUESTIONS.some(function (x) { return E.filled(S.a[x.id]); }); }
  function copyOf(x) { return JSON.parse(JSON.stringify(x)); }

  /* ---- the draft: this tab only ---- */
  function keep() { try { sessionStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* the page works without it */ } }
  function restore(d) {
    if (!d || typeof d !== 'object') return;
    S.a = E.tidy(d.a); S.bases = d.bases || {}; S.was = d.was || null;
    S.seen = {};
    E.GROUPS.forEach(function (g) { if (d.seen ? d.seen[g] : E.visibleQuestions(S.a, g).some(function (x) { return E.filled(S.a[x.id]); })) S.seen[g] = true; });
    if (W[d.lang]) S.lang = d.lang;
    if (['start', 'ask', 'files', 'privacy'].indexOf(d.view) >= 0) S.view = d.view;
    if (E.GROUPS.indexOf(d.group) >= 0) S.group = d.group;
    if (E.TARGETS[d.target]) S.target = d.target;
    if (d.tab === 'diff') S.tab = 'diff';
    S.starter = J.BY[d.starter] ? d.starter : ''; S.jobRole = typeof d.jobRole === 'string' ? d.jobRole : ''; S.allWork = !!d.allWork; if (d.side === 'example') S.side = 'example'; if (D.AIS.indexOf(d.addAi) >= 0) S.addAi = d.addAi;
  }
  function remember() { undo = copyOf({ starter: S.starter, jobRole: S.jobRole, allWork: S.allWork, seen: S.seen, a: S.a, bases: S.bases, was: S.was, view: S.view, group: S.group, target: S.target, tab: S.tab }); }
  function say(text, canUndo) {
    toast.innerHTML = '<span>' + esc(text) + '</span>' + (canUndo && undo ? '<button type="button" data-do="undo">' + esc(T().undo) + '</button>' : '');
    toast.hidden = false; clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.hidden = true; }, canUndo ? 12000 : 5000);
  }

  /* ---- question cards ---- */
  function label(x, v) { var o = T().o[x.id][v]; return Array.isArray(o) ? o : [o, '']; }
  function toolChips() {
    var mine = E.toolList(S.a.tools).map(function (t) { return t.toLowerCase(); });
    return '<div class="chips">' + E.suggestTools(S.a).map(function (t, i) { return '<button type="button" id="tool-' + i + '" data-do="tool" data-id="' + esc(t) + '" aria-pressed="' + (mine.indexOf(t.toLowerCase()) >= 0) + '">' + esc(t) + '</button>'; }).join('') + '</div>';
  }
  function card(x) {
    var t = T().q[x.id], v = S.a[x.id], id = 'q-' + x.id, own = x.type !== 'one' && x.type !== 'many', body;
    var hint = x.type === 'many' ? t[1] : t[2];
    if (own) {
      var attrs = ' id="' + id + '" data-q="' + x.id + '" placeholder="' + esc(t[1]) + '"' + (hint ? ' aria-describedby="' + id + '-h"' : '');
      body = x.type === 'text' ? '<input type="text" autocomplete="off" maxlength="400"' + attrs + ' value="' + esc(v || '') + '">' : '<textarea rows="3" maxlength="20000"' + attrs + '>' + esc(v || '') + '</textarea>';
      return '<div class="q" data-card="' + x.id + '"><label for="' + id + '">' + esc(t[0]) + '</label>' + (hint ? '<p class="hint" id="' + id + '-h">' + esc(hint) + '</p>' : '') + (x.id === 'tools' ? toolChips() : '') + body + '</div>';
    }
    var set = '';
    /* After a type of work is chosen, only that work shows; the rest is one tap away. */
    var few = x.id === 'work' && S.starter && !S.allWork, less = few ? x.options.filter(function (o) { return (v || []).indexOf(o.v) >= 0; }) : x.options;
    body = less.map(function (o) {
      var l = label(x, o.v), on = x.type === 'many' ? (v || []).indexOf(o.v) >= 0 : v === o.v;
      var head = o.set && o.set !== set && !few ? '<h3 class="set">' + esc(T().sets[o.set]) + '</h3>' : ''; set = o.set;
      return head + '<label class="opt"><input type="' + (x.type === 'many' ? 'checkbox' : 'radio') + '" name="' + x.id + '" id="' + id + '-' + o.v + '" value="' + o.v + '" data-q="' + x.id + '"' + (on ? ' checked' : '') + '><span><b>' + esc(l[0]) + '</b>' + (l[1] ? '<small>' + esc(l[1]) + '</small>' : '') + '</span></label>';
    }).join('');
    var clear = x.type === 'one' && v ? '<button type="button" class="link" data-do="clear" data-id="' + x.id + '">' + esc(T().clear) + '</button>' : '';
    return '<fieldset class="q ' + x.type + '" data-card="' + x.id + '"><legend>' + esc(t[0]) + '</legend>' + clear + (hint ? '<p class="hint">' + esc(hint) + '</p>' : '') + '<div class="opts">' + body + '</div>' + (few ? '<button type="button" class="btn small more" data-do="allwork">' + esc(T().job.more) + '</button>' : '') + '</fieldset>';
  }

  /* ---- the file panel ---- */
  function level(n) { return n == null ? 'none' : n >= 85 ? 'good' : n >= 60 ? 'fair' : 'poor'; }
  function dial(cls, share, text, head, small) {
    var c = 2 * Math.PI * 24;
    return '<div class="score ' + cls + '"><svg viewBox="0 0 60 60" width="60" height="60" aria-hidden="true"><circle cx="30" cy="30" r="24" class="r0"/><circle cx="30" cy="30" r="24" class="r1" stroke-dasharray="' + (c * share).toFixed(1) + ' ' + c.toFixed(1) + '" transform="rotate(-90 30 30)"/><text x="30" y="36" text-anchor="middle">' + text + '</text></svg><div><b>' + esc(head) + '</b>' + (small ? '<small>' + esc(small) + '</small>' : '') + '</div></div>';
  }
  /* The score with its main reason beside it, such as "90 out of 100: only 4 rules so far". */
  function ring(check) {
    var t = T(), n = check.score, f = check.findings[0], why = '';
    if (n == null) return dial('none', 0, '?', t.noScore, '');
    if (f) {
      why = ': ' + fill(t.short[f.code === 'thin' && f.n === 1 ? 'thin1' : f.code], f);
      if (check.findings.length > 1) why += fill(t.short.more, { n: check.findings.length - 1 });
    }
    return dial(level(n), n / 100, n, t[level(n)], n + ' ' + t.of + why);
  }
  /* While someone is still going through the questions, page progress shows in place of the score.
     An opened file or a ready-made job is scored at once. */
  function scored() { return !!S.was || !!S.starter || E.GROUPS.every(function (g) { return S.seen[g]; }); }
  function progress() {
    var t = T(), max = E.GROUPS.length, n = S.view === 'ask' ? E.GROUPS.indexOf(S.group) + 1 : E.GROUPS.filter(function (g) { return S.seen[g]; }).length;
    return dial('prog', n / max, n + '/' + max, fill(S.view === 'ask' ? t.page : t.pages, { n: n, max: max }), t.later);
  }
  function owner(line) {
    var r = E.rules(S.a).find(function (r) { return r.text === line; });
    return r && E.q(r.q);
  }
  function findings(list, links) {
    var t = T();
    return '<ul class="finds">' + list.map(function (f) {
      var x = links && f.line && owner(f.line);
      return '<li class="' + (f.cost >= 15 && f.code !== 'thin' ? 'bad' : 'warn') + '"><p>' + esc(fill(t.f[f.code], f)) + ' <span class="cost">-' + f.cost + '</span></p>' + (f.line ? '<q>' + esc(f.line) + '</q>' : '') + (f.other ? ' ' + esc(t.or) + ' <q>' + esc(f.other) + '</q>' : '') +
        (x ? ' <button type="button" class="link" data-do="goto" data-id="' + x.id + '">' + esc(t.edit) + '</button>' : '') + '</li>';
    }).join('') + '</ul>';
  }
  function result(target) { var parts = E.build(target, S.a, S.bases[target]); return { parts: parts, check: E.check(target, parts) }; }
  function tabs() {
    return '<div class="ftabs" role="tablist">' + E.ORDER.map(function (k) {
      var on = k === S.target, n = scored() ? result(k).check.score : null;
      return '<button type="button" role="tab" id="tab-' + k + '" aria-selected="' + on + '" tabindex="' + (on ? 0 : -1) + '" aria-controls="panel" data-do="target" data-id="' + k + '">' + esc(T().t[k]) + '<i class="' + level(n) + '">' + (n == null ? '' : n) + '</i></button>';
    }).join('') + '</div>';
  }
  function md(text) {
    return text.split('\n').map(function (l) {
      var c = /^#{1,6} /.test(l) || /^[A-Z][A-Za-z ]+:$/.test(l) ? 'h' : /^<!--.*-->$/.test(l) ? 'm' : '';
      return c ? '<span class="' + c + '">' + esc(l) + '</span>' : esc(l);
    }).join('\n');
  }
  function diffView(target, text) {
    var t = T(), d = E.diff(S.was[target], text), plus = 0, minus = 0, out = [], run = [];
    function flush(last) {
      if (run.length > 7) { var a = out.length ? 3 : 0, b = last ? 0 : 3; out = out.concat(run.slice(0, a)); out.push('<div class="fold">' + (run.length - a - b) + ' ' + esc(t.same) + '</div>'); out = out.concat(b ? run.slice(-b) : []); }
      else out = out.concat(run);
      run = [];
    }
    d.forEach(function (x) {
      if (x[0] === ' ') { run.push('<div><span>&nbsp;</span>' + esc(x[1]) + '</div>'); return; }
      flush(); if (x[0] === '+') plus++; else minus++;
      out.push('<div class="' + (x[0] === '+' ? 'plus' : 'minus') + '"><span>' + x[0] + '</span>' + (esc(x[1]) || '&nbsp;') + '</div>');
    });
    if (!plus && !minus) return '<p class="empty">' + esc(t.noDiff) + '</p>';
    flush(true);
    return '<p class="sum"><b class="p">+' + plus + ' ' + esc(t.added) + '</b> <b class="n">-' + minus + ' ' + esc(t.removed) + '</b></p><div class="diff">' + out.join('') + '</div>';
  }
  function panel(full) {
    var t = T(), k = S.target, r = result(k), text = E.asText(r.parts), old = S.was && S.was[k], showDiff = old && S.tab === 'diff', h = '';
    h += '<div class="pbar"><div><b>' + esc(E.TARGETS[k].md ? E.TARGETS[k].file : t.t[k]) + '</b><small>' + esc(t.td[k]) + '</small></div>' + (scored() ? ring(r.check) : progress()) + '</div>';
    if (!scored() && full) h += '<div class="acts"><button type="button" class="btn green" data-do="unseen">' + esc(t.goOn) + '</button></div>';
    if (old) h += '<div class="seg"><button type="button" data-do="tab" data-id="text" aria-pressed="' + !showDiff + '">' + esc(t.textTab) + '</button><button type="button" data-do="tab" data-id="diff" aria-pressed="' + !!showDiff + '">' + esc(t.diffTab) + '</button></div>';
    if (!text) h += '<p class="empty">' + esc(t.empty) + '</p>';
    else if (showDiff) h += diffView(k, text);
    else r.parts.forEach(function (p) {
      if (!p.text) return;
      var id = 'out-' + p.id;
      if (p.id !== 'file') h += '<div class="boxh"><b>' + esc(t.box[p.id]) + '</b><small>' + Array.from(p.text).length.toLocaleString('en-NZ') + ' ' + esc(t.chars) + '</small><button type="button" class="btn small" data-do="copy" data-id="' + p.id + '">' + esc(t.copy) + '</button></div>';
      h += '<pre id="' + id + '" tabindex="0">' + md(p.text.replace(/\r\n/g, '\n')) + '</pre>';
    });
    if (text) h += '<div class="acts">' + (r.parts.length === 1 ? '<button type="button" class="btn blue" data-do="copy" data-id="file">' + esc(t.copy) + '</button>' : '') + '<button type="button" class="btn' + (r.parts.length > 1 ? ' blue' : '') + '" data-do="download">' + esc(t.download) + '</button></div>';
    /* Before the score shows, real problems are still listed; "too few rules" is not one yet. */
    var list = r.check.findings.filter(function (f) { return scored() || f.code !== 'thin'; });
    if (list.length && r.check.score !== null) h += '<section class="fix"><h3>' + esc(t.toFix) + '</h3>' + findings(list, true) + '</section>';
    else if (r.check.score !== null && full && scored()) h += '<section class="fix ok"><p>' + esc(t.allGood) + '</p></section>';
    if (full) h += '<section class="where"><h3>' + esc(t.where) + '</h3><ul>' + t.w[k].map(function (l) { return '<li>' + esc(l) + '</li>'; }).join('') + '</ul></section>';
    return h;
  }

  /* ---- before and after ---- */
  function pieces(list) {
    return list.map(function (x) {
      if (x.p) return '<p>' + esc(x.p).replace(/\n/g, '<br>') + '</p>';
      if (x.table) return '<table>' + x.table.map(function (r) { return '<tr><th scope="row">' + esc(r[0]) + '</th><td>' + esc(r[1]) + '</td><td>' + esc(r[2]) + '</td></tr>'; }).join('') + '</table>';
      var tag = x.ol ? 'ol' : 'ul'; return '<' + tag + '>' + (x.ol || x.list).map(function (l) { return '<li>' + esc(l) + '</li>'; }).join('') + '</' + tag + '>';
    }).join('');
  }
  function example(a, sample) {
    var t = T().ex, e = X.example(a, S.lang, E.setOf, !sample && S.starter ? J.BY[S.starter].work[0] : ''), same = JSON.stringify(e.with) === JSON.stringify(e.without);
    return '<p class="asked"><small>' + esc(t.asked) + '</small>' + esc(e.ask) + '</p><div class="ba"><section class="before"><h3>' + esc(t.without) + '</h3><div class="chat">' + pieces(e.without) + '</div></section><section class="after"><h3>' + esc(sample ? t.withSample : t.with) + '</h3><div class="chat" lang="' + e.lang + '">' + (same ? '<p class="hint">' + esc(t.none) + '</p>' : pieces(e.with)) + '</div></section></div><p class="hint">' + esc(sample ? t.noteStart : t.note) + '</p>';
  }
  function side() {
    var t = T(), ex = S.side === 'example';
    return '<div class="seg views"><button type="button" data-do="side" data-id="file" aria-pressed="' + !ex + '">' + esc(t.ex.file) + '</button><button type="button" data-do="side" data-id="example" aria-pressed="' + ex + '">' + esc(t.ex.tab) + '</button></div>' +
      (ex ? '<div id="example">' + example(S.a) + '</div>' : '<div id="tabs">' + tabs() + '</div><div id="panel" role="tabpanel" aria-labelledby="tab-' + S.target + '">' + panel(false) + '</div>');
  }

  /* ---- ready-made jobs and prompts ---- */
  function typeOf(id) { return J.BY[J.BY[id].type]; }
  function jobBar() {
    var t = T().job;
    if (S.starter) return '<div class="job on"><div><b>' + esc(fill(t.from, { job: typeOf(S.starter)[S.lang] })) + '</b><small>' + esc(t.fromNote) + '</small></div><button type="button" class="btn small" data-do="jobs">' + esc(t.change) + '</button></div>';
    return S.group !== 'who' || S.was ? '' : '<div class="job"><div><b>' + esc(t.ask) + '</b><small>' + esc(t.askNote) + '</small></div><button type="button" class="btn green" data-do="jobs">' + esc(t.btn) + '</button></div>';
  }
  /* Jobs that match the typed word, then always the general types. A job nobody listed goes in with the closest type. */
  function jobList(text) {
    var t = T(), l = S.lang, said = text.trim(), hits = J.search(said), h = '';
    if (hits.length) h += '<ul class="hits">' + hits.map(function (s) { return '<li><button type="button" data-do="job" data-id="' + s.key + '"><b>' + esc(s[l]) + '</b><small>' + esc(J.BY[s.type][l]) + '</small></button></li>'; }).join('') + '</ul>';
    else if (said) h += '<p class="none">' + esc(fill(t.job.none, { x: t.quote.join(said) })) + '</p>';
    h += '<h3>' + esc(said ? t.job.closest : t.job.all) + '</h3><div class="types">' + J.TYPES.map(function (s) { return '<button type="button" data-do="jobtype" data-id="' + s.id + '"' + (S.starter && typeOf(S.starter) === s ? ' aria-pressed="true"' : '') + '><b>' + esc(s[l]) + '</b><small>' + esc(s.eg[l]) + '</small></button>'; }).join('') + '</div>';
    return h;
  }
  function useJob(id, job, typed) {
    remember();
    var r = J.apply(id, S.a, { job: job, role: typed, last: S.starter, lastRole: S.jobRole });
    S.a = E.tidy(r.answers); S.starter = id; S.jobRole = r.role; S.allWork = false; dlg.close();
    S.view = 'ask'; S.group = 'who'; draw(true);
    var n = E.visibleQuestions(S.a).filter(function (x) { return x.id !== 'name' && E.filled(S.a[x.id]); }).length;
    say(fill(T().job.done, { job: job ? J.JOB[job][S.lang] : typed || J.BY[id][S.lang], n: n }), true);
    if (id === 'type-other' && !r.role) $('#q-workOther').focus({ preventScroll: true });
  }
  function myPrompts() { return J.prompts(S.starter, S.a.work).map(function (p) { return p[S.lang]; }); }
  function prompts() {
    var t = T(), list = myPrompts();
    return '<section class="prompts"><div class="phead"><div><h2>' + esc(t.pr.h) + '</h2><p class="hint">' + esc(t.pr.note) + '</p></div><button type="button" class="btn small" data-do="allprompts">' + esc(t.pr.get) + '</button></div><ol>' + list.map(function (p, i) {
      return '<li><p id="prompt-' + i + '">' + esc(p).replace(/\[[^\]]+\]/g, '<mark>$&</mark>') + '</p><button type="button" class="btn small" data-do="copyprompt" data-id="' + i + '" aria-label="' + esc(fill(t.pr.copyOne, { n: i + 1 })) + '">' + esc(t.copy) + '</button></li>';
    }).join('') + '</ol></section>';
  }

  /* Add-ons that fit the answers. The list and its rules are in addons.js. Plain links: nothing from the profile goes with them. */
  function addAi() { return D.AIS.indexOf(S.addAi) >= 0 ? S.addAi : D.FOR[S.target]; }
  function addons() {
    var t = T().add, ai = addAi(), name = AI[ai];
    return '<div class="phead"><div><h2>' + esc(t.h) + '</h2><p class="hint">' + esc(t.note) + '</p></div><div class="seg" role="group" aria-label="' + esc(t.which) + '">' + D.AIS.map(function (k) { return '<button type="button" data-do="addai" data-id="' + k + '" aria-pressed="' + (k === ai) + '">' + AI[k] + '</button>'; }).join('') + '</div></div><ul class="addlist">' +
      D.pick(ai, S.a).map(function (x) {
        var can = x.access === 'change' ? fill(t.change, { x: x.change[S.lang] }) : x.access === 'read' ? t.read : fill(t.ask, { ai: name });
        return '<li><div><h3>' + esc(x.name) + '</h3><p>' + esc(x.why[S.lang]) + '</p><small>' + esc(fill(t.reads, { x: x.reads[S.lang] }) + ' ' + can + (x.note ? ' ' + t.notes[x.note] : '')) + '</small></div><a class="btn small" href="' + esc(x.url) + '" target="_blank" rel="noopener noreferrer" aria-label="' + esc(fill(t.openOne, { x: x.name, ai: name })) + '">' + esc(fill(t.open, { ai: name })) + '</a></li>';
      }).join('') + '</ul><div class="warn"><h3>' + esc(t.warnH) + '</h3>' + (D.secret(S.a) ? '<p><b>' + esc(t.secret) + '</b></p>' : '') + '<p>' + esc(t.warn) + ' ' + esc(t.foot[ai]) + '</p></div><p class="hint">' + esc(fill(t.fair, { d: D.CHECKED })) + '</p>';
  }

  /* One quiet offer at the end of "Your files". Plain links: nothing from the profile goes with them. */
  function moreHelp() {
    var t = T().more;
    return '<section class="offer"><div><h2>' + esc(t.h) + '</h2><p>' + esc(t.text) + '</p><small>' + esc(t.note) + '</small></div><div class="links"><a class="btn blue" href="/#contact" target="_blank" rel="noopener noreferrer">' + esc(t.ask) + '</a><a class="btn" href="/business/clear-flow/" target="_blank" rel="noopener noreferrer">' + esc(t.see) + '</a></div></section>';
  }

  /* ---- views ---- */
  function steps() {
    var t = T();
    return '<nav class="steps" aria-label="' + esc(t.questions) + '">' + E.GROUPS.map(function (g) {
      var list = E.visibleQuestions(S.a, g), n = list.filter(function (x) { return E.filled(S.a[x.id]); }).length;
      return '<button type="button" data-do="group" data-id="' + g + '"' + (S.view === 'ask' && S.group === g ? ' aria-current="step"' : '') + '>' + esc(t.g[g]) + '<small>' + n + '/' + list.length + '</small></button>';
    }).join('') + '<button type="button" class="last" data-do="files"' + (S.view === 'files' ? ' aria-current="step"' : '') + '>' + esc(t.filesStep) + '</button></nav>';
  }
  function bar() {
    var t = T();
    return '<div class="appbar"><div class="wrap"><div class="home"><button type="button" class="btn small" data-do="start"><span aria-hidden="true">&larr;</span> ' + esc(t.startPage) + '</button><b class="name">Clear Profile</b></div><div class="tools"><button type="button" class="btn small red" data-do="again">' + esc(t.again) + '</button><button type="button" class="btn small" data-do="open">' + esc(t.openBtn) + '</button><button type="button" class="btn small blue" data-do="save">' + esc(t.saveBtn) + '</button></div></div></div>';
  }
  /* Questions that depend on an earlier answer sit in a box that says which answer brought them up. */
  function reason(x) {
    if (!x.why) return '';
    function name(k, v) { return T().quote.join(label(E.q(k), v)[0].replace(/\.+$/, '')); }
    if (!Array.isArray(x.why)) return fill(T().because, { x: E.causes(x, S.a).map(function (v) { return name('work', v); }).join(', ') });
    var v = S.a[x.why[0]], on = Array.isArray(v) ? v.indexOf(x.why[1]) >= 0 : v === x.why[1];
    return on ? fill(T().because, { x: name(x.why[0], x.why[1]) }) : T().becauseNotes;
  }
  function askCards() {
    var out = '', open = '';
    E.visibleQuestions(S.a, S.group).forEach(function (x) {
      var r = reason(x);
      if (r !== open) { out += (open ? '</section>' : '') + (r ? '<section class="because"><h2>' + esc(r) + '</h2>' : ''); open = r; }
      out += card(x);
    });
    return out + (open ? '</section>' : '');
  }
  var VIEWS = {
    start: function () {
      var t = T(), p = E.build('claude', SAMPLE);
      return '<section class="hero"><div class="wrap"><div class="say"><p class="pname">Clear Profile</p><h1>' + esc(t.h1) + '</h1><p class="lede">' + esc(t.lede) + '</p><div class="ctas">' + (any() ? '<button type="button" class="btn blue big" data-do="begin">' + esc(t.cont) + '</button><button type="button" class="btn big" data-do="jobs">' + esc(t.job.btn) + '</button>' : '<button type="button" class="btn blue big" data-do="jobs">' + esc(t.job.btn) + '</button><button type="button" class="btn big" data-do="begin">' + esc(t.start) + '</button>') + '<button type="button" class="btn big" data-do="open">' + esc(t.bring) + '</button></div><p class="hint">' + esc(t.bringNote) + '</p></div>' +
        '<figure class="sample"><div class="pbar"><div><b>CLAUDE.md</b><small>' + esc(t.td.claude) + '</small></div>' + ring(E.check('claude', p)) + '</div><pre>' + md(p[0].text.split('\n').slice(1, 28).join('\n')) + '</pre><figcaption>' + esc(t.sampleNote) + '</figcaption></figure></div></section>' +
        '<section class="compare"><div class="wrap"><h2>' + esc(t.ex.h) + '</h2>' + example(Object.assign({}, J.BY.finishing.answers, { helpTrades: ['waste', 'quote'] }), true) + '</div></section>' +
        '<section class="points"><div class="wrap">' + [1, 2, 3].map(function (n) { return '<div><h2>' + esc(t['p' + n + 'h']) + '</h2><p>' + esc(t['p' + n]) + '</p></div>'; }).join('') + '</div></section>';
    },
    ask: function () {
      var t = T(), i = E.GROUPS.indexOf(S.group), last = i === E.GROUPS.length - 1;
      return bar() + '<div class="wrap work">' + steps() + '<div class="cols"><section class="ask"><h1 tabindex="-1">' + esc(t.gd[S.group]) + '</h1><p class="hint">' + esc(t.skip) + (t.ownWords ? ' ' + esc(t.ownWords) : '') + '</p>' + jobBar() + '<div id="cards">' + askCards() + '</div><div class="nav"><button type="button" class="btn" data-do="prev">' + esc(t.back) + '</button><button type="button" class="btn ' + (last ? 'green' : 'blue') + '" data-do="next">' + esc(last ? t.seeFiles : t.next) + '</button></div><p class="hint">' + esc(t.keep) + '</p></section>' +
        '<aside class="side">' + side() + '</aside></div></div>' + phoneBar();
    },
    files: function () {
      return bar() + '<div class="wrap work">' + steps() + '<div class="allfiles"><h1 tabindex="-1">' + esc(T().filesStep) + '</h1><p class="hint">' + esc(T().keep) + '</p><div id="tabs">' + tabs() + '</div><div id="panel" class="full" role="tabpanel" aria-labelledby="tab-' + S.target + '">' + panel(true) + '</div>' + prompts() + '<section class="addons" id="addons">' + addons() + '</section><section class="compare"><h2>' + esc(T().ex.h) + '</h2><div id="example">' + example(S.a) + '</div></section>' + moreHelp() + '</div></div>' + phoneBar();
    },
    privacy: function () {
      var t = T().priv, src = REPO ? esc(t.srcNow) + ' <a href="' + esc(REPO) + '">' + esc(REPO.replace('https://', '')) + '</a>' : esc(t.srcSoon);
      return '<article class="wrap privacy"><h1 tabindex="-1">' + esc(t.h) + '</h1><p class="lede">' + esc(t.lede) + '</p><div class="ptext">' + t.b.map(function (b) { return '<section><h2>' + esc(b[0]) + '</h2><p>' + esc(b[1]) + '</p></section>'; }).join('') + '<section class="proof"><h2>' + esc(t.checkH) + '</h2><ul>' + t.check.map(function (c) { return '<li>' + esc(c).replace('{src}', src) + '</li>'; }).join('') + '</ul></section><p>' + esc(t.after) + '</p></div><button type="button" class="btn blue" data-do="leaveprivacy">' + esc(t.back) + '</button></article>';
    }
  };
  function phoneBar() {
    var t = T();
    return '<div class="phonebar"><button type="button" data-do="questions"' + (S.view === 'ask' ? ' aria-current="page"' : '') + '>' + esc(t.questions) + '</button><button type="button" data-do="example">' + esc(t.ex.phone) + '</button><button type="button" data-do="files"' + (S.view === 'files' ? ' aria-current="page"' : '') + '>' + esc(t.filesStep) + '</button></div>';
  }
  function draw(top) {
    document.documentElement.lang = S.lang; document.title = T().title;
    document.body.dataset.view = S.view;
    document.querySelectorAll('[data-t]').forEach(function (el) { el.textContent = T()[el.dataset.t]; });
    document.querySelectorAll('[data-lang]').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.lang === S.lang); });
    if (S.view === 'ask') S.seen[S.group] = true;
    main.innerHTML = VIEWS[S.view]();
    keep(); if (top) mark();
    if (top) { toast.hidden = true; window.scrollTo(0, 0); var h = $('h1[tabindex]', main); if (h) h.focus({ preventScroll: true }); }
    centre();
  }
  /* The browser's Back and Forward move between the pages of the tool. Answers stay as they are. */
  function mark(first) {
    var h = null, now = { view: S.view, group: S.group };
    try { h = history.state; if (first) history.replaceState(now, ''); else if (!h || h.view !== now.view || (now.view === 'ask' && h.group !== now.group)) history.pushState(now, ''); } catch (e) { /* the buttons on the page still work */ }
  }
  addEventListener('popstate', function (e) {
    var s = e.state; if (!s || !VIEWS[s.view]) return;
    if (dlg.open) { dlg.close(); try { history.pushState({ view: S.view, group: S.group }, ''); } catch (x) { /* stays on this page */ } return; } // Back closes an open window first
    S.view = s.view; S.group = s.group; draw(true);
  });
  function centre() {
    [$('.steps', main), $('.ftabs', main)].forEach(function (n) {
      var on = n && $('[aria-current],[aria-selected=true]', n);
      if (on) n.scrollLeft = on.offsetLeft - n.offsetLeft - (n.clientWidth - on.offsetWidth) / 2;
    });
  }
  function refresh() {
    var p = $('#panel'), e = $('#example'), d = $('#addons');
    if (d) d.innerHTML = addons();
    if (e) { var chat = $('.after .chat', e), at = chat ? chat.scrollTop : 0; e.innerHTML = example(S.a); $('.after .chat', e).scrollTop = at; }
    if (!p) { $('.steps').outerHTML = steps(); centre(); keep(); return; }
    var pre = $('pre,.diff', p), y = pre ? pre.scrollTop : 0;
    $('#tabs').innerHTML = tabs(); p.innerHTML = panel(S.view === 'files'); p.setAttribute('aria-labelledby', 'tab-' + S.target);
    pre = $('pre,.diff', p); if (pre) pre.scrollTop = y;
    $('.steps').outerHTML = steps(); centre(); keep();
  }
  function redrawCards() {
    var id = document.activeElement && document.activeElement.id;
    $('#cards').innerHTML = askCards();
    var el = id && document.getElementById(id); if (el) el.focus({ preventScroll: true });
  }

  /* ---- copy and download ---- */
  function copy(btn, id) { copyText(btn, E.build(S.target, S.a, S.bases[S.target]).find(function (p) { return p.id === id; }).text, 'out-' + id); }
  function copyText(btn, text, from) {
    var t = T();
    function done(w) { btn.textContent = w; setTimeout(function () { btn.textContent = t.copy; }, 1800); }
    function pick() { var el = document.getElementById(from); if (!el) return; var r = document.createRange(); r.selectNodeContents(el); var s = getSelection(); s.removeAllRanges(); s.addRange(r); done(t.selected); }
    try { navigator.clipboard.writeText(text).then(function () { done(t.copied); }, pick); } catch (e) { pick(); }
  }
  function download(name, text, okText) {
    if (window.ClearProfileSaveFile) { window.ClearProfileSaveFile(name, text).then(function (ok) { say(ok ? okText : T().saveFail); }); return; }
    var url = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' })), a = document.createElement('a');
    a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 2000); say(okText);
  }
  function downloadFile() {
    var parts = E.build(S.target, S.a, S.bases[S.target]).filter(function (p) { return p.text; });
    var text = parts.length > 1 ? parts.map(function (p) { return '=== ' + W.en.box[p.id] + ' ===\n\n' + p.text; }).join('\n\n') + '\n' : parts[0].text;
    download(E.TARGETS[S.target].file, text, T().savedPlain);
  }

  /* ---- windows ---- */
  function show(title, body, buttons) {
    dlg.innerHTML = '<form method="dialog" class="win"><header><h2 id="dlg-t">' + esc(title) + '</h2><button type="button" class="x" data-do="close" aria-label="' + esc(T().close) + '">&times;</button></header><div class="body">' + body + '</div><footer>' + buttons + '</footer></form>';
    if (!dlg.open) dlg.showModal();
  }
  function btn(todo, text, cls) { return '<button type="button" class="btn ' + (cls || '') + '" data-do="' + todo + '">' + esc(text) + '</button>'; }
  function openIo(kind) { io = { kind: kind || 'file', text: '', name: '', target: 'plain', error: '' }; drawIo(); }
  function drawIo() {
    var t = T().io, f = io.kind === 'file';
    show(t.title, '<div class="seg"><button type="button" data-do="iokind" data-id="file" aria-pressed="' + f + '">' + esc(t.kindFile) + '</button><button type="button" data-do="iokind" data-id="sample" aria-pressed="' + !f + '">' + esc(t.kindSample) + '</button></div><p>' + esc(f ? t.fileHint : t.sampleHint) + '</p>' +
      '<div class="drop" id="drop"><span>' + esc(t.drop) + '</span><label class="btn small" for="io-file">' + esc(t.choose) + '</label><input type="file" id="io-file" class="vh" accept=".md,.txt,.json,.markdown,text/*"></div>' +
      '<label for="io-text">' + esc(t.paste) + '</label><textarea id="io-text" rows="8">' + esc(io.text) + '</textarea>' +
      (f ? '<label for="io-target">' + esc(t.isWhat) + '</label><select id="io-target">' + ['plain', 'claude', 'agents', 'gemini'].map(function (k) { return '<option value="' + k + '"' + (io.target === k ? ' selected' : '') + '>' + esc(k === 'plain' ? t.plain : E.TARGETS[k].file) + '</option>'; }).join('') + '</select>' : '') +
      (io.error ? '<p class="err" role="alert">' + esc(io.error) + '</p>' : ''),
      btn('close', T().cancel) + btn('iocheck', t.check, 'blue'));
  }
  function guess(name, text) {
    if (/claude/i.test(name) && /\.md$/i.test(name)) return 'claude';
    if (/agents/i.test(name)) return 'agents';
    if (/gemini/i.test(name)) return 'gemini';
    return /^#{1,3} /m.test(text) ? 'claude' : 'plain';
  }
  function takeFile(file) {
    if (!file) return;
    if (file.size > 1048576) { io.error = T().io.big; drawIo(); return; }
    file.text().then(function (text) {
      if (text.indexOf('\u0000') >= 0) { io.error = T().io.notText; drawIo(); return; }
      io.text = text; io.name = file.name; io.target = guess(file.name, text); io.error = ''; checkIo();
    }, function () { io.error = T().io.notText; drawIo(); });
  }
  function baseline(a, target, original) {
    var was = {};
    E.ORDER.forEach(function (k) { was[k] = E.asText(E.build(k, a, k === target ? S.bases[k] : null)); });
    if (target) was[target] = original;
    return was;
  }
  function openedWhole(a, name, target, original, base) {
    remember();
    S.a = E.tidy(a); S.bases = {}; if (base) S.bases[target] = base;
    S.was = baseline(S.a, target, original); if (target) S.target = target;
    S.starter = S.jobRole = ''; S.allWork = false; S.view = 'ask'; S.group = 'who'; S.tab = 'text'; dlg.close(); draw(true);
    var n = E.QUESTIONS.filter(function (x) { return E.filled(S.a[x.id]); }).length;
    var m = base ? (base.before + base.after).split(/\r?\n/).filter(function (l) { return l.trim(); }).length : 0;
    say(fill(m ? T().io.loadedOwn : T().io.loaded, { f: name, n: n, m: m }), true);
  }
  function checkIo() {
    var t = T().io, text = io.text;
    if (!text.trim()) { io.error = t.empty; drawIo(); return; }
    if (io.kind === 'sample') { io.study = E.studySample(text); if (!io.study.hints.length) { io.error = t.needMore; drawIo(); } else drawStudy(); return; }
    if (/^\uFEFF?\s*\{/.test(text)) {
      var a = E.load(text);
      if (!a) { io.error = t.badJson; drawIo(); } else openedWhole(a, io.name || 'Profile', null, null, null);
      return;
    }
    var m = E.readMarked(text);
    if (m && m.error) { io.error = fill(t.noEnd, { e: E.END }); drawIo(); return; }
    if (m) {
      var k = io.target === 'plain' ? 'claude' : io.target;
      openedWhole(m.answers, io.name || E.TARGETS[k].file, k, text, m.base); return;
    }
    io.isFile = io.target !== 'plain'; io.items = E.readPlain(text, io.isFile);
    drawReview();
  }
  function meaning(m) {
    var x = E.q(m.q), title = T().q[x.id][0];
    if (x.type === 'one') return title + ' ' + label(x, m.v)[0];
    if (x.type === 'many') return title + ' ' + m.v.map(function (v) { return label(x, v)[0]; }).join(', ');
    return title + ' ' + m.v;
  }
  function drawReview() {
    var t = T().io, k = io.isFile ? io.target : 'claudeapp', c = E.check(k, [{ id: 'file', text: io.text }]), order = io.items.map(function (it, i) { return i; }).sort(function (a, b) { return !!io.items[b].match - !!io.items[a].match || a - b; });
    var rows = order.map(function (i) {
      var it = io.items[i];
      return '<li><label for="it-' + i + '"><input type="checkbox" id="it-' + i + '" data-item="' + i + '"' + (it.on ? ' checked' : '') + '><span>' + esc(it.text) + '<small class="' + (it.match ? 'hit' : '') + '">' + esc(it.match ? meaning(it.match) : t.own) + '</small></span></label></li>';
    }).join('');
    show(t.title + (io.name ? ' · ' + io.name : ''),
      '<section class="today"><div class="pbar"><b>' + esc(t.today) + '</b>' + ring(c) + '</div>' + (c.findings.length ? '<details' + (c.findings.length < 4 ? ' open' : '') + '><summary>' + c.findings.length + ' ' + esc(t.issues) + '</summary>' + findings(c.findings, false) + '</details>' : '<p>' + esc(T().allGood) + '</p>') + '</section>' +
      (rows ? '<h3>' + esc(t.found) + '</h3><p>' + esc(t.foundNote) + ' ' + esc(io.isFile ? t.stays : t.left) + '</p><ul class="items">' + rows + '</ul>' : '<p>' + esc(t.none) + '</p>'),
      btn('ioback', T().back) + (rows ? btn('ioadd', t.add, 'green') : ''));
  }
  function drawStudy() {
    var t = T().io;
    show(t.style, '<p>' + esc(t.styleNote) + '</p><ul class="items hints">' + io.study.hints.map(function (h, i) {
      return '<li><input type="checkbox" id="h-' + i + '" checked aria-label="' + esc(h) + '"><input type="text" id="ht-' + i + '" value="' + esc(h) + '" aria-label="' + esc(t.style) + '"></li>';
    }).join('') + '</ul>', btn('ioback', T().back) + btn('iostyle', t.add, 'green'));
  }
  function addReview() {
    remember();
    var r = E.applyPlain(io.items, S.a, io.isFile ? io.text : null);
    S.a = E.tidy(r.answers);
    if (r.base) { S.bases = {}; S.bases[io.target] = r.base; S.target = io.target; S.was = {}; S.was[io.target] = io.text; }
    S.view = 'ask'; S.group = 'who'; S.tab = 'text'; dlg.close(); draw(true); say(T().io.added, true);
  }
  function addStyle() {
    remember();
    var add = io.study.hints.map(function (h, i) { return $('#h-' + i).checked ? $('#ht-' + i).value.trim() : ''; }).filter(Boolean);
    S.a.voice = [S.a.voice || ''].concat(add).filter(Boolean).join('\n');
    S.view = 'ask'; S.group = 'tone'; dlg.close(); draw(true); say(T().io.added, true);
  }

  /* ---- what the buttons do ---- */
  function go(view, group) { S.view = view; if (group) S.group = group; draw(true); }
  var DO = {
    start: function () { go('start'); }, begin: function () { go('ask'); }, questions: function () { go('ask'); }, files: function () { go('files'); },
    privacy: function () { if (S.view !== 'privacy') S.from = S.view; go('privacy'); }, leaveprivacy: function () { go(S.from || 'start'); },
    group: function (b) { go('ask', b.dataset.id); },
    next: function () { var i = E.GROUPS.indexOf(S.group); if (i < E.GROUPS.length - 1) go('ask', E.GROUPS[i + 1]); else go('files'); },
    unseen: function () { go('ask', E.GROUPS.find(function (g) { return !S.seen[g]; })); },
    prev: function () { var i = E.GROUPS.indexOf(S.group); if (i > 0) go('ask', E.GROUPS[i - 1]); else go('start'); },
    tool: function (b) { S.a.tools = E.toggleTool(S.a.tools, b.dataset.id); redrawCards(); refresh(); },
    clear: function (b) { delete S.a[b.dataset.id]; redrawCards(); refresh(); },
    goto: function (b) { var x = E.q(b.dataset.id); go('ask', x.group); var c = $('[data-card="' + x.id + '"]'); c.scrollIntoView({ block: 'center' }); var i = $('input:checked,input,textarea', c); if (i) i.focus({ preventScroll: true }); },
    target: function (b) { S.target = b.dataset.id; refresh(); var n = document.getElementById('tab-' + S.target); if (n) n.focus({ preventScroll: true }); },
    tab: function (b) { S.tab = b.dataset.id; refresh(); },
    side: function (b) { S.side = b.dataset.id; $('.side').innerHTML = side(); keep(); centre(); $('.side [data-id=' + S.side + ']').focus({ preventScroll: true }); },
    example: function () { show(T().ex.title, '<div class="exwin">' + example(S.a) + '</div>', btn('close', T().close)); },
    jobs: function () { var t = T().job; show(t.title, '<p>' + esc(t.note) + '</p><label for="io-job">' + esc(t.find) + '</label><input type="text" id="io-job" maxlength="80" autocomplete="off" placeholder="' + esc(t.ph) + '"><div id="joblist" aria-live="polite">' + jobList('') + '</div>', btn('close', T().cancel)); $('#io-job').focus(); },
    job: function (b) { useJob(J.JOB[b.dataset.id].start, b.dataset.id, ''); },
    jobtype: function (b) { useJob(b.dataset.id, '', $('#io-job').value.trim()); },
    allwork: function () { S.allWork = true; redrawCards(); keep(); $('[data-card=work] input').focus({ preventScroll: true }); },
    addai: function (b) { S.addAi = b.dataset.id; $('#addons').innerHTML = addons(); keep(); $('#addons [aria-pressed=true]').focus({ preventScroll: true }); },
    copyprompt: function (b) { copyText(b, myPrompts()[b.dataset.id], 'prompt-' + b.dataset.id); },
    allprompts: function () { download('prompts.txt', myPrompts().map(function (p, i) { return i + 1 + '. ' + p; }).join('\n\n') + '\n', T().savedPlain); },
    copy: function (b) { copy(b, b.dataset.id); }, download: downloadFile,
    save: function () { download('clear-profile.json', E.save(S.a), T().saved); },
    open: function () { openIo('file'); },
    again: function () { show(T().againTitle, '<p>' + esc(T().againText) + '</p>', btn('close', T().cancel) + btn('againok', T().againOk, 'solidred')); },
    againok: function () { remember(); S.a = {}; S.bases = {}; S.was = null; S.seen = {}; S.starter = S.jobRole = ''; S.allWork = false; S.tab = 'text'; dlg.close(); go('ask', 'who'); say(T().cleared, true); },
    undo: function () { if (!undo) return; Object.assign(S, undo); undo = null; draw(true); say(T().undone); },
    close: function () { dlg.close(); },
    iokind: function (b) { io.text = $('#io-text').value; io.kind = b.dataset.id; io.error = ''; drawIo(); },
    iocheck: function () { io.text = $('#io-text').value; checkIo(); }, ioback: function () { io.error = ''; drawIo(); }, ioadd: addReview, iostyle: addStyle
  };
  document.addEventListener('click', function (e) {
    var l = e.target.closest('[data-lang]');
    if (l) { S.lang = l.dataset.lang; draw(); return; }
    var b = e.target.closest('[data-do]');
    if (b) { e.preventDefault(); DO[b.dataset.do](b); }
  });
  main.addEventListener('input', function (e) {
    var id = e.target.dataset.q; if (!id) return;
    var x = E.q(id);
    if (x.type === 'many') S.a[id] = Array.from(main.querySelectorAll('[data-q="' + id + '"]:checked')).map(function (i) { return i.value; });
    else S.a[id] = e.target.value;
    if (x.options) redrawCards();
    if (id === 'tools') $('.chips').outerHTML = toolChips();
    refresh();
  });
  document.addEventListener('keydown', function (e) {
    var tab = e.target.closest && e.target.closest('[role=tab]'), n = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (tab && n) { e.preventDefault(); DO.target({ dataset: { id: E.ORDER[(E.ORDER.indexOf(S.target) + n + E.ORDER.length) % E.ORDER.length] } }); }
  });
  dlg.addEventListener('submit', function (e) { e.preventDefault(); });
  dlg.addEventListener('input', function (e) {
    if (e.target.id === 'io-job') $('#joblist').innerHTML = jobList(e.target.value);
    if (e.target.id === 'io-text') { io.text = e.target.value; io.name = ''; }
    if (e.target.dataset.item) io.items[e.target.dataset.item].on = e.target.checked;
  });
  dlg.addEventListener('change', function (e) {
    if (e.target.id === 'io-file') takeFile(e.target.files[0]);
    if (e.target.id === 'io-target') io.target = e.target.value;
  });
  dlg.addEventListener('paste', function (e) { if (e.target.id === 'io-text') setTimeout(function () { var s = $('#io-target'); if (s && s.value === 'plain') { io.target = s.value = guess('', $('#io-text').value); } }, 0); });
  ['dragover', 'drop'].forEach(function (n) {
    dlg.addEventListener(n, function (e) { e.preventDefault(); if (n === 'drop' && $('#drop')) takeFile(e.dataTransfer.files[0]); });
    document.addEventListener(n, function (e) { if (e.dataTransfer && Array.from(e.dataTransfer.types).indexOf('Files') >= 0) e.preventDefault(); });
  });

  var nz = !/\.co\.za$/i.test(location.hostname);
  document.querySelectorAll('[data-mail]').forEach(function (el) { el.textContent = nz ? 'info@answer42.co.nz' : 'info@answer42.co.za'; });
  try { restore(JSON.parse(sessionStorage.getItem(KEY))); } catch (e) { /* no draft */ }
  window.ClearProfileApp = { state: function () { return copyOf(S); }, restore: function (d) { restore(d); draw(); } };
  draw(); mark(true);
})();
