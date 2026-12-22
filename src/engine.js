/* Clear Profile engine: questions, file writing, reading files back, quality check and compare.
   Plain rules only. No AI, no network, no page access, so it can be read and tested on its own. */
(function (root) {
  'use strict';

  var START = '<!-- clear-profile:start v1 (text outside these two marks is never changed) -->';
  /* On its own line, so people can delete it and the file still opens. A deleted line is not put back. */
  var CREDIT = '<!-- Made with Clear Profile, a free tool by Answer 42: https://answer42.co.nz/tools/clear-profile -->';
  var CREDIT_RE = /^\s*<!--\s*Made with Clear Profile\b.*-->\s*$/;
  var END = '<!-- clear-profile:end -->';
  var START_RE = /<!--\s*clear-profile:start\b[^>]*-->/;
  var END_RE = /<!--\s*clear-profile:end\s*-->/;

  var SECTIONS = [
    { id: 'about', title: 'About me' },
    { id: 'answers', title: 'How to answer' },
    { id: 'tone', title: 'Tone and language' },
    { id: 'work', title: 'How to work with me' },
    { id: 'field', title: 'In my line of work' },
    { id: 'coding', title: 'Coding' },
    { id: 'avoid', title: 'Avoid' },
    { id: 'other', title: 'Other rules' }
  ];

  /* Work where a mistake can hurt someone: these people are offered stricter rules. */
  var CAREFUL = ['finance', 'legal', 'engineering', 'health'];

  /* "when" decides if a question shows. "why" names the earlier answer it depends on, so the screen can say so. */
  /* Question types: text, area, lines (one rule per line), one (single choice), many (several choices).
     Choice rules are fixed sentences. Text rules use "pre" + the person's words, so files can be read back. */
  var QUESTIONS = [
    { id: 'name', group: 'who', type: 'text', sec: 'about', pre: 'Call me ' },
    { id: 'work', group: 'who', type: 'many', sec: 'about', pre: 'My work involves ', options: [
      { v: 'office', rule: 'office and admin work', set: 'office' }, { v: 'business', rule: 'running a business', set: 'office' }, { v: 'finance', rule: 'accounting and finance', set: 'office' }, { v: 'sales', rule: 'sales and marketing', set: 'office' }, { v: 'projects', rule: 'project management', set: 'office' }, { v: 'hr', rule: 'people and HR', set: 'office' }, { v: 'legal', rule: 'legal work', set: 'office' },
      { v: 'building', rule: 'building and renovation', set: 'trades' }, { v: 'electrical', rule: 'electrical work', set: 'trades' }, { v: 'plumbing', rule: 'plumbing and gas', set: 'trades' }, { v: 'carpentry', rule: 'carpentry and joinery', set: 'trades' }, { v: 'finishing', rule: 'tiling and painting', set: 'trades' }, { v: 'hvac', rule: 'heating and cooling', set: 'trades' }, { v: 'welding', rule: 'welding and metalwork', set: 'trades' }, { v: 'vehicles', rule: 'vehicle repair', set: 'trades' }, { v: 'garden', rule: 'landscaping and gardening', set: 'trades' },
      { v: 'engineering', rule: 'engineering', set: 'tech' }, { v: 'architecture', rule: 'architecture and drafting', set: 'tech' }, { v: 'manufacturing', rule: 'manufacturing', set: 'tech' }, { v: 'coding', rule: 'coding', set: 'tech' }, { v: 'it', rule: 'IT support and networks', set: 'tech' }, { v: 'data', rule: 'data and reporting', set: 'tech' }, { v: 'science', rule: 'science and research', set: 'tech' },
      { v: 'writing', rule: 'writing and content', set: 'creative' }, { v: 'design', rule: 'design', set: 'creative' }, { v: 'photo', rule: 'photography and video', set: 'creative' }, { v: 'arts', rule: 'music and performing arts', set: 'creative' },
      { v: 'health', rule: 'health and care', set: 'service' }, { v: 'study', rule: 'teaching or studying', set: 'service' }, { v: 'retail', rule: 'retail', set: 'service' }, { v: 'food', rule: 'food and drink', set: 'service' }, { v: 'hospitality', rule: 'hospitality and tourism', set: 'service' }, { v: 'transport', rule: 'transport and logistics', set: 'service' }, { v: 'property', rule: 'real estate', set: 'service' }, { v: 'farming', rule: 'farming', set: 'service' }, { v: 'marine', rule: 'boats and marine work', set: 'service' }, { v: 'beauty', rule: 'beauty and fitness', set: 'service' }, { v: 'safety', rule: 'security and emergency services', set: 'service' }, { v: 'public', rule: 'government and community work', set: 'service' },
      { v: 'other', set: 'more' } ] },
    { id: 'workOther', group: 'who', why: ['work', 'other'], type: 'text', sec: 'about', pre: 'My other work: ', when: function (a) { return has(a.work, 'other'); } },
    { id: 'role', group: 'who', type: 'text', sec: 'about', pre: 'My role: ' },
    { id: 'context', group: 'who', type: 'area', sec: 'about', pre: 'Background: ' },
    { id: 'customers', group: 'who', why: ['work', 'business'], type: 'text', sec: 'about', pre: 'My customers: ', when: function (a) { return has(a.work, 'business'); } },

    { id: 'length', group: 'answers', type: 'one', sec: 'answers', options: [
      { v: 'short', rule: 'Keep answers short: a few sentences, and more only when I ask.' },
      { v: 'medium', rule: 'Match the length to the question: one line for a simple one, a few paragraphs for a hard one.' },
      { v: 'long', rule: 'Give full answers with the background, the steps and an example.' } ] },
    { id: 'order', group: 'answers', type: 'one', sec: 'answers', options: [
      { v: 'answer', rule: 'Start with the answer, then give the reasons.' },
      { v: 'reasons', rule: 'Walk me through the reasoning first, then conclude.' },
      { v: 'options', rule: 'When there is a choice, compare two or three options and recommend one.' } ] },
    { id: 'format', group: 'answers', type: 'many', sec: 'answers', options: [
      { v: 'prose', rule: 'Write in plain paragraphs, and use a list only for steps or real lists.' },
      { v: 'bullets', rule: 'Use bullet points to break up anything longer than a paragraph.' },
      { v: 'tables', rule: 'Use a table when comparing three or more things.' },
      { v: 'steps', rule: 'Number the steps when I have to do something in order.' },
      { v: 'examples', rule: 'Show a short example when you explain something new.' } ] },
    { id: 'unsure', group: 'answers', type: 'one', sec: 'answers', options: [
      { v: 'say', rule: 'When you are not sure, say so and tell me how I can check.' },
      { v: 'guess', rule: 'When you are not sure, give your best guess and mark it as a guess.' },
      { v: 'ask', rule: 'When something important is missing, ask me one question before you answer.' } ] },

    { id: 'tone', group: 'tone', type: 'one', sec: 'tone', options: [
      { v: 'direct', rule: 'Be direct: tell me plainly when I am wrong or when a plan is weak.' },
      { v: 'friendly', rule: 'Use a warm, conversational tone, like a colleague I know well.' },
      { v: 'formal', rule: 'Use a formal, businesslike tone.' } ] },
    { id: 'language', group: 'tone', type: 'one', sec: 'tone', options: [
      { v: 'same', rule: 'Reply in the language I write in.' },
      { v: 'en', rule: 'Always reply in English, whatever language I write in.' },
      { v: 'bg', rule: 'Always reply in Bulgarian, whatever language I write in.' },
      { v: 'other' } ] },
    { id: 'languageOther', group: 'tone', why: ['language', 'other'], type: 'text', sec: 'tone', pre: 'Reply language: ', when: function (a) { return a.language === 'other'; } },
    { id: 'spelling', group: 'tone', type: 'one', sec: 'tone', when: function (a) { return a.language !== 'bg' && a.language !== 'other'; }, options: [
      { v: 'uk', rule: 'Use British spelling in English text (colour, organise).' },
      { v: 'us', rule: 'Use American spelling in English text (color, organize).' },
      { v: 'anz', rule: 'Use Australian and New Zealand spelling in English text (colour, organise, metre).' } ] },
    { id: 'voice', group: 'tone', why: ['work', 'writing'], type: 'lines', sec: 'tone', pre: 'When you write as me: ', when: function (a) { return has(a.work, 'writing') || filled(a.voice); } },

    { id: 'tools', group: 'work', type: 'text', sec: 'work', pre: 'Tools I use: ' },
    { id: 'level', group: 'work', type: 'one', sec: 'work', options: [
      { v: 'new', rule: 'Explain technical terms the first time you use them.' },
      { v: 'mid', rule: 'Skip the basics, and explain only what is new or unusual.' },
      { v: 'expert', rule: 'Treat me as an expert in my field and go straight to the detail.' } ] },
    { id: 'initiative', group: 'work', type: 'one', sec: 'work', options: [
      { v: 'ask', rule: 'Propose a plan first and wait for my go-ahead before you change anything.' },
      { v: 'mixed', rule: 'Do small, reversible steps without asking, and check with me before big or permanent ones.' },
      { v: 'go', rule: 'Go ahead with the work and tell me afterwards what you did and what you assumed.' } ] },
    { id: 'units', group: 'work', type: 'one', sec: 'work', options: [
      { v: 'metricdmy', rule: 'Use metric units and write dates as dd/mm/yyyy.' },
      { v: 'metriciso', rule: 'Use metric units and write dates as yyyy-mm-dd.' },
      { v: 'usmdy', rule: 'Use US units and write dates as mm/dd/yyyy.' } ] },
    { id: 'helpOffice', group: 'work', why: { set: 'office' }, type: 'many', sec: 'field', when: picked('office'), options: [
      { v: 'email', rule: 'Write emails and letters ready to send, with a subject line.' },
      { v: 'actions', rule: 'Turn notes into a list of actions, each with a name and a date.' },
      { v: 'formulas', rule: 'For spreadsheets, give the exact formula and say which cell it goes in.' },
      { v: 'totals', rule: 'Show how you worked out any total, and list the figures you used.' },
      { v: 'template', rule: 'When a task comes back often, suggest a template or checklist for it.' } ] },
    { id: 'helpTrades', group: 'work', why: { set: 'trades' }, type: 'many', sec: 'field', when: picked('trades'), options: [
      { v: 'waste', rule: 'Show material quantities with the waste allowance listed separately.' },
      { v: 'quote', rule: 'Split quotes into labour, materials and extras.' },
      { v: 'rules', rule: 'Name the building or safety standard that applies, and remind me to check the current version.' },
      { v: 'safety', rule: 'Put the safety steps at the top, and say when a job needs a licensed person.' },
      { v: 'plain', rule: 'Write to my customers in everyday words, without trade terms.' },
      { v: 'site', rule: 'Write job steps so I can follow them on a phone on site.' } ] },
    { id: 'helpTech', group: 'work', why: { set: 'tech' }, type: 'many', sec: 'field', when: picked('tech'), options: [
      { v: 'calc', rule: 'Show every calculation step with its units.' },
      { v: 'inputs', rule: 'List your assumptions and input values above the result.' },
      { v: 'codes', rule: 'Quote the code or standard behind a design rule, with its number and year.' },
      { v: 'margin', rule: 'Give tolerances and safety factors, and say where they come from.' },
      { v: 'limits', rule: 'When you suggest a method, name its limits and one alternative.' },
      { v: 'refs', rule: 'Refer to drawings, parts and samples by their number and revision.' } ] },
    { id: 'helpCreative', group: 'work', why: { set: 'creative' }, type: 'many', sec: 'field', when: picked('creative'), options: [
      { v: 'ideas', rule: 'Give three different ideas before you develop one.' },
      { v: 'mine', rule: 'Keep my wording and style, and mark what you changed.' },
      { v: 'specs', rule: 'Give exact sizes, colours and file formats.' },
      { v: 'critique', rule: 'Criticise my work openly: what fails, then what works.' },
      { v: 'aim', rule: 'Start each new piece from its audience and purpose; if I have not given them, ask.' },
      { v: 'rights', rule: 'Warn me when an image, font, song or text may need permission.' } ] },
    { id: 'helpService', group: 'work', why: { set: 'service' }, type: 'many', sec: 'field', when: picked('service'), options: [
      { v: 'replies', rule: 'Draft polite replies to customers and clients that I can send as they are.' },
      { v: 'plan', rule: 'Turn plans into a simple schedule with days, times and who does what.' },
      { v: 'private', rule: 'Leave names and personal details of clients out of your answers.' },
      { v: 'expert', rule: 'Say when a legal, health or safety question needs a qualified person.' },
      { v: 'local', rule: 'Use the prices, rules and opening times of my country, and ask if you do not know it.' },
      { v: 'notice', rule: 'Write notices and handouts that anyone can understand on first reading.' } ] },
    { id: 'care', group: 'work', why: { any: CAREFUL }, type: 'many', sec: 'field', when: function (a) { return CAREFUL.some(function (w) { return has(a.work, w); }); }, options: [
      { v: 'country', rule: 'Name the country and year for any law or official rule you mention.' },
      { v: 'real', rule: 'Never make up a law, court case, study or standard; say so if you cannot name one.' },
      { v: 'mark', rule: 'Mark each point I must check before I use it with [CHECK].' },
      { v: 'source', rule: 'Give the source and its date for every professional claim.' },
      { v: 'figures', rule: 'Check every number and unit twice, including any dose, and show the working.' },
      { v: 'nameless', rule: 'Leave out every name or detail that identifies a client or patient.' },
      { v: 'decide', rule: 'You help with drafts, summaries and research; the professional decision is always mine.' } ] },
    { id: 'langs', group: 'work', why: ['work', 'coding'], type: 'text', sec: 'coding', pre: 'Languages and frameworks: ', when: coder },
    { id: 'code', group: 'work', why: ['work', 'coding'], type: 'many', sec: 'coding', when: coder, options: [
      { v: 'small', rule: 'Change only what the task needs, and leave unrelated code alone.', agent: true },
      { v: 'match', rule: 'Follow the style and patterns already in the project.' },
      { v: 'deps', rule: 'Ask before you add a new dependency.' },
      { v: 'comments', rule: 'Comment only where the code cannot explain itself.' },
      { v: 'full', rule: 'Show complete code I can run, with no parts left out.' } ] },
    { id: 'tests', group: 'work', why: ['work', 'coding'], type: 'one', sec: 'coding', when: coder, options: [
      { v: 'always', rule: 'Add or update tests with every change, and run them before you say it is done.' },
      { v: 'fix', rule: 'Add a test for every bug you fix, and run the existing tests after each change.' },
      { v: 'request', rule: 'Write tests only when I ask for them.' } ] },
    { id: 'git', group: 'work', why: ['work', 'coding'], type: 'one', sec: 'coding', agent: true, when: coder, options: [
      { v: 'ask', rule: 'Commit or push only when I ask.' },
      { v: 'branch', rule: 'Commit to a new branch as you go, and never push to the main branch.' } ] },
    { id: 'commands', group: 'work', why: ['work', 'coding'], type: 'lines', sec: 'coding', pre: 'Command: ', agent: true, when: coder },

    { id: 'avoid', group: 'avoid', type: 'many', sec: 'avoid', options: [
      { v: 'filler', rule: 'No opening compliments or filler such as "Great question".' },
      { v: 'repeat', rule: 'No repeating my question back to me, and no summary at the end of a short answer.' },
      { v: 'emoji', rule: 'No emojis.' },
      { v: 'dash', rule: 'No em dashes.' },
      { v: 'jargon', rule: 'No buzzwords or marketing language.' },
      { v: 'extra', rule: 'No extra work I did not ask for; suggest it in one line instead.' },
      { v: 'invent', rule: 'No invented facts, quotes, numbers or links.' } ] },
    { id: 'extra', group: 'avoid', type: 'lines', sec: 'other', pre: '' }
  ];
  var TOOLS = {
    office: ['Microsoft 365', 'Google Workspace', 'Outlook'],
    business: ['Xero', 'MYOB', 'Excel'],
    finance: ['Excel', 'Xero', 'QuickBooks', 'MYOB'],
    sales: ['HubSpot', 'Mailchimp', 'Canva', 'Google Analytics'],
    projects: ['MS Project', 'Trello', 'Asana', 'monday.com'],
    hr: ['Excel', 'BambooHR', 'Employment Hero'],
    legal: ['Microsoft Word', 'Clio', 'LEAP'],
    building: ['Buildertrend', 'Buildxact', 'Bluebeam'],
    electrical: ['simPRO', 'Tradify', 'ServiceM8'],
    plumbing: ['Tradify', 'Fergus', 'ServiceM8'],
    carpentry: ['SketchUp', 'Tradify', 'Cabinet Vision'],
    finishing: ['Clear Trade Measure', 'Tradify', 'ServiceM8'],
    hvac: ['simPRO', 'ServiceM8', 'Excel'],
    welding: ['AutoCAD', 'SolidWorks', 'Excel'],
    vehicles: ['MechanicDesk', 'Autodata', 'Excel'],
    garden: ['SketchUp', 'Jobber', 'Excel'],
    engineering: ['AutoCAD', 'SolidWorks', 'MATLAB', 'Excel'],
    architecture: ['Revit', 'Archicad', 'AutoCAD', 'SketchUp'],
    manufacturing: ['SAP', 'SolidWorks', 'Fusion', 'Excel'],
    coding: ['VS Code', 'GitHub', 'Docker'],
    it: ['Microsoft 365', 'Jira', 'PowerShell'],
    data: ['Excel', 'Power BI', 'SQL', 'Python'],
    science: ['R', 'Python', 'Excel', 'Zotero'],
    writing: ['Microsoft Word', 'Google Docs', 'WordPress', 'Grammarly'],
    design: ['Figma', 'Canva', 'Photoshop', 'Illustrator'],
    photo: ['Lightroom', 'Photoshop', 'Premiere Pro', 'DaVinci Resolve'],
    arts: ['Ableton Live', 'Logic Pro', 'MuseScore'],
    health: ['Cliniko', 'Excel', 'Microsoft Word'],
    study: ['PowerPoint', 'Google Classroom', 'Moodle'],
    retail: ['Shopify', 'WooCommerce', 'Square'],
    food: ['Square', 'Excel', 'Canva'],
    hospitality: ['Square', 'Booking.com', 'Airbnb'],
    transport: ['Google Maps', 'Excel'],
    property: ['PropertyMe', 'Canva', 'Microsoft Word'],
    farming: ['Figured', 'Excel'],
    marine: ['Navionics', 'OpenCPN', 'Excel'],
    beauty: ['Fresha', 'Timely', 'Instagram'],
    safety: ['Excel', 'Microsoft Word'],
    public: ['SharePoint', 'Microsoft 365', 'Excel']
  };
  var GROUPS = ['who', 'answers', 'tone', 'work', 'avoid'];

  /* Limits checked 21/12/2026. "hard" = the tool cuts or refuses text above it. "soft" = longer files are followed less well. */
  var TARGETS = {
    claude: { file: 'CLAUDE.md', md: true, softLines: 200, softSource: 'official' },
    agents: { file: 'AGENTS.md', md: true, softLines: 200, hardBytes: 32768 },
    gemini: { file: 'GEMINI.md', md: true, softLines: 200 },
    chatgpt: { file: 'chatgpt-instructions.txt', md: false, hardChars: 1500, paidChars: 5000 },
    claudeapp: { file: 'claude-instructions.txt', md: false, softChars: 3000 }
  };
  var ORDER = ['claude', 'agents', 'gemini', 'chatgpt', 'claudeapp'];

  function has(list, v) { return Array.isArray(list) && list.indexOf(v) >= 0; }
  function coder(a) { return has(a.work, 'coding'); }
  /* The picked types of work in one set, such as trades. Coding has its own questions. */
  function inSet(a, set) { return q('work').options.filter(function (o) { return o.set === set && o.v !== 'coding' && has(a.work, o.v); }).map(function (o) { return o.v; }); }
  function picked(set) { return function (a) { return inSet(a, set).length > 0; }; }
  /* The picked types of work that bring up a question. */
  function causes(x, a) { return x.why.set ? inSet(a, x.why.set) : x.why.any.filter(function (w) { return has(a.work, w); }); }
  function setOf(w) { var o = q('work').options.find(function (o) { return o.v === w; }); return o && o.set; }
  /* Tools people in the picked types of work often use. Only suggestions: the answer is free text. */
  function suggestTools(a) {
    var out = [];
    (filled(a.work) ? a.work : []).forEach(function (w) { (TOOLS[w] || []).forEach(function (t) { if (out.indexOf(t) < 0) out.push(t); }); });
    return (out.length ? out : ['Microsoft 365', 'Google Workspace', 'Excel']).slice(0, 14);
  }
  function toolList(v) { return String(v || '').split(',').map(function (t) { return t.trim(); }).filter(Boolean); }
  function toggleTool(v, tool) {
    var l = toolList(v), i = l.findIndex(function (t) { return t.toLowerCase() === tool.toLowerCase(); });
    if (i >= 0) l.splice(i, 1); else l.push(tool);
    return l.join(', ');
  }
  /* A field rule in a file with no matching type of work is kept as the person's own rule. */
  function settle(a) {
    QUESTIONS.forEach(function (x) {
      if (!x.why || !(x.why.set || x.why.any) || !filled(a[x.id]) || visible(x, a)) return;
      x.options.forEach(function (o) { if (has(a[x.id], o.v)) put(a, { q: 'extra', v: o.rule }); });
      delete a[x.id];
    });
    return a;
  }
  function filled(v) { return Array.isArray(v) ? v.length > 0 : !!(v && String(v).trim()); }
  function q(id) { return QUESTIONS.find(function (x) { return x.id === id; }); }
  function clean(s) { return String(s).replace(/<!--|-->/g, '').replace(/\s+/g, ' ').trim(); }
  function lines(s) { return String(s || '').split(/\r?\n/).map(function (l) { return clean(l.replace(/^\s*(?:[-*•]\s+)/, '')); }).filter(Boolean); }
  function visible(x, a) { return !x.when || !!x.when(a); }
  function visibleQuestions(a, group) { return QUESTIONS.filter(function (x) { return (!group || x.group === group) && visible(x, a); }); }

  /* ---------- answers to rules ---------- */
  function rules(a) {
    var out = [];
    QUESTIONS.forEach(function (x) {
      var v = a[x.id];
      if (!filled(v) || !visible(x, a)) return;
      function add(text, agent) { out.push({ q: x.id, sec: x.sec, text: text, agent: !!(agent || x.agent) }); }
      if (x.id === 'work') {
        var names = x.options.filter(function (o) { return o.rule && has(v, o.v); }).map(function (o) { return o.rule; });
        if (names.length) add(x.pre + names.join(', ') + '.');
      } else if (x.type === 'many') {
        x.options.forEach(function (o) { if (has(v, o.v)) add(o.rule, o.agent); });
      } else if (x.type === 'one') {
        var o = x.options.find(function (o) { return o.v === v; });
        if (o && o.rule) add(o.rule, o.agent);
      } else if (x.type === 'text') {
        if (clean(v)) add(x.pre + clean(v).replace(/\.$/, '') + '.');
      } else {
        lines(v).forEach(function (l) { add(x.pre + l); });
      }
    });
    return out;
  }

  function sectionText(list, ids, head) {
    return SECTIONS.filter(function (s) { return ids.indexOf(s.id) >= 0; }).map(function (s) {
      var r = list.filter(function (x) { return x.sec === s.id; });
      return r.length ? head(s.title) + r.map(function (x) { return '- ' + x.text; }).join('\n') : '';
    }).filter(Boolean).join('\n\n');
  }
  var ALL = SECTIONS.map(function (s) { return s.id; });

  /* Returns the parts of one output: a single file, or the two ChatGPT boxes. base = a loaded file to update. */
  function build(target, a, base) {
    var list = rules(a), t = TARGETS[target];
    if (t.md) {
      var body = sectionText(list, ALL, function (h) { return '## ' + h + '\n\n'; });
      var region = body ? START + '\n' + (base && base.noCredit ? '' : CREDIT + '\n') + (base && base.noTitle ? '' : '# My profile\n\n') + body + '\n' + END : '';
      if (!base) return [{ id: 'file', text: region ? region + '\n' : '' }];
      if (!region && !base.had) return [{ id: 'file', text: base.before + base.after }];
      if (!region) region = START + '\n' + END;
      return [{ id: 'file', text: base.before + region.replace(/\n/g, base.eol || '\n') + base.after }];
    }
    list = list.filter(function (r) { return !r.agent; });
    var head = function (h) { return h + ':\n'; };
    if (target === 'chatgpt') return [
      { id: 'how', text: sectionText(list, ['answers', 'tone', 'field', 'coding', 'avoid', 'other'], head) },
      { id: 'about', text: sectionText(list, ['about', 'work'], head) }
    ];
    return [{ id: 'file', text: sectionText(list, ALL, head) }];
  }
  function asText(parts) { return parts.map(function (p) { return p.text; }).filter(Boolean).join('\n\n'); }

  /* ---------- reading a file back ---------- */
  function stripBullet(l) { return l.replace(/^\s*(?:[-*+•]|\d+[.)])\s+/, '').replace(/\*\*/g, '').trim(); }

  /* Exact match against the sentences this tool writes. */
  function exact(text) {
    for (var i = 0; i < QUESTIONS.length; i++) {
      var x = QUESTIONS[i];
      if (x.id === 'work') {
        if (text.indexOf(x.pre) === 0) {
          var names = text.slice(x.pre.length).replace(/\.$/, '').split(', ');
          var vs = x.options.filter(function (o) { return names.indexOf(o.rule) >= 0; }).map(function (o) { return o.v; });
          if (vs.length && vs.length === names.length) return { q: 'work', v: vs };
        }
      } else if (x.options) {
        var o = x.options.find(function (o) { return o.rule === text; });
        if (o) return { q: x.id, v: x.type === 'many' ? [o.v] : o.v };
      } else if (x.pre && text.indexOf(x.pre) === 0) {
        var rest = text.slice(x.pre.length);
        if (x.type === 'text') rest = rest.replace(/\.$/, '');
        if (rest) return { q: x.id, v: rest };
      }
    }
    return null;
  }

  function put(a, m) {
    var x = q(m.q);
    if (x.type === 'many') a[x.id] = (a[x.id] || []).concat(m.v.filter(function (v) { return !has(a[x.id], v); }));
    else if (x.type === 'lines' || x.type === 'area') { if (lines(a[x.id]).indexOf(m.v) < 0) a[x.id] = (a[x.id] ? a[x.id].replace(/\s+$/, '') + '\n' : '') + m.v; }
    else a[x.id] = m.v;
    if (x.id === 'languageOther') a.language = 'other';
    if (['langs', 'code', 'tests', 'git', 'commands'].indexOf(x.id) >= 0 && !coder(a)) a.work = (a.work || []).concat('coding');
    if (x.id === 'workOther' && !has(a.work, 'other')) a.work = (a.work || []).concat('other');
    if (x.id === 'customers' && !has(a.work, 'business')) a.work = (a.work || []).concat('business');
    if (x.id === 'spelling' && (a.language === 'bg' || a.language === 'other')) delete a.language;
  }

  /* A file made by Clear Profile: split it at the marks, read the answers, keep everything else as it is. */
  function readMarked(text) {
    var s = START_RE.exec(text);
    if (!s) return null;
    var from = s.index + s[0].length, e = END_RE.exec(text.slice(from));
    if (!e) return { error: 'noend' };
    var inside = text.slice(from, from + e.index), a = {}, kept = 0;
    var heads = SECTIONS.map(function (x) { return x.title; });
    inside.split(/\r?\n/).forEach(function (l) {
      if (CREDIT_RE.test(l)) return;
      var h = /^#{1,6}\s+(.*)$/.exec(l.trim());
      if (h && (heads.indexOf(h[1]) >= 0 || h[1] === 'My profile')) return;
      var t = clean(stripBullet(h ? h[1] : l));
      if (!t) return;
      var m = exact(t);
      /* A line someone added or reworded inside the profile is kept as their own rule. */
      if (!m) { m = { q: 'extra', v: t }; kept++; }
      /* Same question answered twice (one added by hand): keep the first as the answer and the other as a rule. */
      else if (q(m.q).type === 'one' && a[m.q] && a[m.q] !== m.v) { m = { q: 'extra', v: t }; kept++; }
      put(a, m);
    });
    return { answers: settle(a), own: kept, base: {
      /* Files from before v0.9 name Answer 42 in the first mark instead; they get the new line. */
      noCredit: !/made at Answer 42/.test(s[0]) && !!inside.trim() && !inside.split(/\r?\n/).some(function (l) { return CREDIT_RE.test(l); }),
      before: text.slice(0, s.index), after: text.slice(from + e.index + e[0].length), had: true,
      noTitle: !/^#\s+My profile\s*$/m.test(inside) && !!inside.trim(), eol: /\r\n/.test(text) ? '\r\n' : '\n' } };
  }

  /* ---------- matching other people's wording ---------- */
  var NO = "(?:no|not|don['’]?t|do not|never|avoid|without|skip|stop|less|dislikes?|hates?)";
  function rx(s) { return new RegExp(s, 'i'); }
  var PATTERNS = [
    ['name', rx("^(?:my name is|call me|i am called|user['’]?s name is|(?:the )?user is (?:called|named)|name:)\\s+([^.,;]+)"), 1],
    ['role', rx("^(?:i work as|i am an?|i['’]m an?|my role is|my job is|(?:the )?user is an?|(?:the )?user works as|role:|job:|occupation:)\\s+(.+)"), 1],
    ['tools', rx("^(?:i (?:mostly |mainly )?use|my tools are|tools:|(?:the )?user uses)\\s+(.+)"), 1],
    ['langs', rx('^(?:languages?(?: and frameworks?)?|tech stack|stack):\\s+(.+)'), 1],
    ['commands', rx('^(?:run |use )?(`(?:npm|pnpm|yarn|npx|bun|make|cargo|go|pytest|python|dotnet|gradle|mvn|composer|bundle)\\b[^`]*`.*)'), 1],
    ['avoid', rx(NO + "\\b[^.]*\\bemojis?|\\bemoji[- ]free|без емотикони"), ['emoji']],
    ['avoid', rx(NO + "\\b[^.]*\\bem[- ]?dash"), ['dash']],
    ['avoid', rx(NO + "\\b[^.]*\\b(?:filler|flattery|compliments?|preamble|great question|sycophan)"), ['filler']],
    ['avoid', rx(NO + "\\b[^.]*\\b(?:buzzwords?|jargon|marketing (?:language|speak)|corporate speak)"), ['jargon']],
    ['avoid', rx(NO + "\\b[^.]*\\b(?:repeat|restate|summar(?:y|ise|ize|ies))"), ['repeat']],
    ['avoid', rx(NO + "\\b[^.]*\\b(?:invent|make up|made[- ]up|fabricat|hallucinat)"), ['invent']],
    ['git', rx(NO + "\\b[^.]*\\b(?:commit|push)\\b[^.]*\\b(?:unless|until|without)|only (?:commit|push)|(?:commit|push)[^.]*only when"), 'ask'],
    ['tests', rx("(?:always|every)[^.]*\\btests?\\b|\\btests?\\b[^.]*(?:every change|before (?:you )?(?:finish|commit))"), 'always'],
    ['code', rx('(?:existing|current|project)[^.]*\\b(?:style|patterns?|conventions?)\\b'), ['match']],
    ['code', rx('(?:ask|' + NO + ')\\b[^.]*\\b(?:dependenc|packages?|librar)'), ['deps']],
    ['code', rx('\\b(?:minimal|small|focused) (?:changes|diffs?|edits)|unrelated (?:code|files|changes)'), ['small']],
    ['spelling', rx('\\b(?:british|uk)\\b[^.]*\\b(?:english|spelling)'), 'uk'],
    ['spelling', rx('\\b(?:american|us)\\b[^.]*\\b(?:english|spelling)'), 'us'],
    ['spelling', rx('\\b(?:australian|new zealand|nz)\\b[^.]*\\b(?:english|spelling)'), 'anz'],
    ['language', rx('\\b(?:reply|respond|answer|write|speak)\\b[^.]*\\bin bulgarian|отговаряй[^.]*на български'), 'bg'],
    ['language', rx('\\b(?:reply|respond|answer|speak)\\b[^.]*\\bin english'), 'en'],
    ['language', rx("\\b(?:same language|language i (?:write|use))"), 'same'],
    ['units', rx('\\bmetric\\b'), 'metricdmy'],
    ['units', rx('\\bimperial\\b|\\bus units\\b'), 'usmdy'],
    ['order', rx('\\b(?:lead|start|begin)\\b[^.]*\\b(?:answer|conclusion|bottom line)|\\banswer first|\\bbottom line up front|\\bbluf\\b'), 'answer'],
    ['order', rx('\\b(?:options|alternatives)\\b[^.]*\\brecommend'), 'options'],
    ['unsure', rx("\\b(?:not sure|unsure|uncertain|don['’]?t know)\\b[^.]*\\b(?:say|tell|admit|flag)|\\b(?:say|tell|admit|flag)\\b[^.]*\\b(?:not sure|unsure|uncertain|don['’]?t know)"), 'say'],
    ['unsure', rx('\\b(?:ask|clarifying)\\b[^.]*\\b(?:questions?|unclear|missing)'), 'ask'],
    ['initiative', rx('\\b(?:ask|check with me|propose|plan)\\b[^.]*\\b(?:before|first)\\b'), 'ask'],
    ['length', rx('\\b(?:concise(?:ly)?|brief(?:ly)?|short|terse|succinct(?:ly)?|to the point)\\b|кратк'), 'short'],
    ['length', rx('\\b(?:detailed|in[- ]depth|thorough(?:ly)?|comprehensive)\\b|подробн'), 'long'],
    ['format', rx('\\b(?:use|prefers?|with)\\b[^.]*\\b(?:bullets?|bullet points?|bulleted)\\b'), ['bullets']],
    ['format', rx('\\btables?\\b[^.]*\\b(?:compar)|\\bcompar[^.]*\\btables?\\b'), ['tables']],
    ['format', rx('\\bstep[- ]by[- ]step|\\bnumbered steps'), ['steps']],
    ['format', rx('\\b(?:include|give|show|prefers?|with)\\b[^.]*\\bexamples?\\b'), ['examples']],
    ['tone', rx('\\b(?:direct|blunt|candid|straightforward|honest)\\b'), 'direct'],
    ['tone', rx('\\b(?:friendly|conversational|casual|warm|informal)\\b'), 'friendly'],
    ['tone', rx('\\b(?:formal|businesslike)\\b'), 'formal'],
    ['level', rx('\\b(?:beginner|non[- ]technical|plain (?:english|language)|simple terms)\\b'), 'new'],
    ['level', rx('\\b(?:as an expert|skip the basics|experienced)\\b'), 'expert']
  ];
  var NEG = rx("\\b(?:no|not|don['’]?t|never|avoid|without|less|isn['’]?t|too)\\b");
  var POSITIVE = ['length', 'tone', 'format', 'units', 'language', 'spelling', 'level'];

  function match(text) {
    var m = exact(text);
    if (m) return { q: m.q, v: m.v, sure: true };
    if (text.length > 170) return null;
    for (var i = 0; i < PATTERNS.length; i++) {
      var p = PATTERNS[i], r = p[1].exec(text);
      if (!r) continue;
      if (POSITIVE.indexOf(p[0]) >= 0 && NEG.test(text)) continue;
      if (p[2] === 1) return { q: p[0], v: r[1].trim().replace(/\.$/, ''), sure: false };
      return { q: p[0], v: p[2], sure: false };
    }
    return null;
  }

  /* Splits any text into rule lines. "at" is the line number, so ticked lines can be moved out of the file. */
  function readPlain(text, isFile) {
    var fence = false, items = [], seen = {};
    text.split(/\r?\n/).forEach(function (l, i) {
      if (/^\s*(```|~~~)/.test(l)) { fence = !fence; return; }
      if (fence || !l.trim() || /^\s*(#|\||<!--|---+\s*$|===+\s*$|>)/.test(l)) return;
      var bullet = /^\s*(?:[-*+•]|\d+[.)])\s+/.test(l);
      var t = stripBullet(l);
      if (/:$/.test(t) && !bullet) return;
      var parts = isFile || bullet ? [t] : t.split(/(?<=[.!?])\s+(?=\S)/);
      parts.forEach(function (p) {
        p = clean(p);
        if (p.length < 3) return;
        var m = match(p), dup = false;
        if (m && q(m.q).type !== 'many' && q(m.q).type !== 'lines') { dup = !!seen[m.q]; seen[m.q] = true; }
        items.push({ at: i, whole: parts.length === 1, text: p, match: m && !dup ? m : null, on: m && !dup ? true : !isFile });
      });
    });
    return items;
  }

  /* Adds the ticked lines to the answers. For a Markdown file the ticked lines move into the profile part. */
  function applyPlain(items, answers, fileText) {
    var a = JSON.parse(JSON.stringify(answers)), gone = {};
    items.forEach(function (it) {
      if (!it.on) return;
      put(a, it.match || { q: 'extra', v: it.text });
      gone[it.at] = true;
    });
    settle(a);
    if (fileText == null) return { answers: a };
    var eol = /\r\n/.test(fileText) ? '\r\n' : '\n';
    var left = fileText.split(/\r?\n/).filter(function (l, i) { return !gone[i]; }).join(eol).replace(/\s+$/, '');
    return { answers: a, base: { before: left ? left + eol + eol : '', after: eol, had: false, noTitle: false, eol: eol } };
  }

  /* ---------- writing samples ---------- */
  function studySample(text) {
    var words = text.match(/[\p{L}\p{N}'’-]+/gu) || [];
    if (words.length < 40) return { words: words.length, hints: [] };
    var cyr = /[\u0400-\u04FF]/.test(text), hints = [];
    var body = text.split(/\r?\n/).filter(function (l) { return l.trim(); });
    var bullets = body.filter(function (l) { return /^\s*(?:[-*•]|\d+[.)])\s+/.test(l); }).length;
    var sentences = text.split(/[.!?…]+(?:\s|$)|\n+/).filter(function (s) { return (s.match(/[\p{L}\p{N}]+/gu) || []).length > 1; });
    var avg = Math.round(words.length / Math.max(1, sentences.length));
    hints.push(avg <= 12 ? 'use short sentences, about ' + avg + ' words each.' : avg <= 20 ? 'use medium sentences, about ' + avg + ' words each.' : 'use long, flowing sentences, about ' + avg + ' words each.');
    var paras = text.split(/\n\s*\n/).filter(function (p) { return p.trim(); });
    if (paras.length > 2) { var per = Math.max(1, Math.round(sentences.length / paras.length)); hints.push('keep paragraphs to about ' + per + (per === 1 ? ' sentence.' : ' sentences.')); }
    if (!cyr) {
      var con = (text.match(/\b\w+['’](?:s|t|re|ve|ll|d|m)\b/gi) || []).length / words.length;
      hints.push(con > 0.012 ? "use contractions (it's, we'll)." : 'write words in full (it is, we will).');
    }
    hints.push(bullets / body.length > 0.25 ? 'use bullet lists for the main points.' : 'write in paragraphs with few or no lists.');
    if ((text.match(/!/g) || []).length / sentences.length > 0.15) hints.push('use an exclamation mark now and then.');
    else hints.push('use no exclamation marks.');
    if ((text.match(/\?/g) || []).length / sentences.length > 0.15) hints.push('ask the reader a question now and then.');
    if (!cyr && (text.match(/\b(?:I|we)\b/g) || []).length / words.length > 0.03) hints.push('write in the first person (I, we).');
    if (/\p{Extended_Pictographic}/u.test(text)) hints.push('an emoji here and there is fine.');
    return { words: words.length, hints: hints };
  }

  /* ---------- quality check ---------- */
  var VAGUE = [
    rx('\\bbe (?:helpful|good|nice|smart|useful|creative|professional|clear|accurate|careful|efficient)\\b(?!:)'),
    rx('\\b(?:high[- ]quality|best practices?|clean code|good code|best possible|world[- ]class)\\b'),
    rx('\\b(?:do your best|as (?:needed|appropriate|necessary)|when(?:ever)? appropriate|where possible|if possible|and so on|etc\\.?)(?:\\W|$)'),
    rx('\\b(?:write|respond|answer|act) (?:well|properly|nicely|correctly)\\b'),
    rx('бъди (?:полезен|добър|професионал)|добри практики|високо качество')
  ];
  var CONFLICTS = [
    { id: 'length', a: rx('\\b(?:concise(?:ly)?|brief(?:ly)?|terse|succinct(?:ly)?|short (?:answers|replies|responses))\\b|\\b(?:answers|replies|responses) short\\b|кратк'), b: rx('\\b(?:in detail|detailed|in[- ]depth|thorough(?:ly)?|comprehensive|full answers|long answers)\\b|подробн') },
    { id: 'tone', a: rx('\\bformal\\b|\\bbusinesslike\\b'), b: rx('\\b(?:casual|informal|conversational|chatty|playful)\\b') },
    { id: 'lists', a: rx("\\buse (?:lots of |many )?(?:bullets?|bullet points?|lists)\\b"), b: rx("(?:no|avoid|never use|don['’]?t use|without) (?:bullets?|bullet points?|lists)\\b|\\bplain paragraphs\\b") },
    { id: 'emoji', a: rx('\\b(?:use|add|include|with) (?:\\w+ ){0,2}emojis?\\b|\\bemoji here and there\\b'), b: rx("(?:no|avoid|never use|don['’]?t use|do not use|without) (?:\\w+ ){0,2}emojis?\\b") },
    { id: 'asking', a: rx("\\b(?:ask|check with me|wait for my)\\b[^.]*\\b(?:before|first|go-ahead)\\b|\\bwait for my go-ahead\\b"), b: rx("\\b(?:never ask|don['’]?t ask|do not ask|without asking|go ahead with the work|just do it)\\b") },
    { id: 'tests', a: rx('\\b(?:always|every change)\\b[^.]*\\btests?\\b|\\btests? with every change\\b'), b: rx("\\b(?:no|never write|don['’]?t write|do not write|skip) (?:\\w+ )?tests\\b|\\btests only when i ask\\b") },
    { id: 'indent', a: rx('\\b(?:use|with|prefer) tabs\\b'), b: rx('\\b(?:use |with |prefer )?(?:\\d|two|four) spaces\\b|\\bspaces for indent') },
    { id: 'dates', a: rx('\\bmetric\\b'), b: rx('\\b(?:imperial|us units)\\b') }
  ];
  var LANGS = rx('\\b(?:always )?(?:reply|respond|answer)\\b[^.]*\\bin (english|bulgarian|german|french|spanish|italian|dutch|afrikaans|portuguese|russian|chinese|japanese)\\b');
  var SECRET = /\b(?:sk-[A-Za-z0-9_-]{16,}|gh[pousr]_[A-Za-z0-9]{20,}|github_pat_\w{20,}|AKIA[0-9A-Z]{16}|AIza[\w-]{30,}|xox[abpr]-[\w-]{10,})|\b(?:password|passwd|api[_ -]?key|secret|парола)\s*(?:is|е|[:=])\s*["'`]?[^\s"'`]{6,}/i;

  function words(s) { return s.toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, ' ').split(/\s+/).filter(function (w) { return w.length > 2; }); }
  function similar(a, b) {
    var x = new Set(words(a)), y = new Set(words(b)), both = 0;
    if (x.size < 3 || y.size < 3) return a.toLowerCase() === b.toLowerCase();
    x.forEach(function (w) { if (y.has(w)) both++; });
    return both / (x.size + y.size - both) >= 0.75;
  }

  /* Findings: { code, cost, line, other, n, max, part }. Score = 100 minus the costs. */
  function check(target, parts) {
    var t = TARGETS[target], out = [], fence = false, rulesFound = [];
    function add(f) { out.push(f); }
    parts.forEach(function (p) {
      p.text.split(/\r?\n/).forEach(function (l, i) {
        if (/^\s*(```|~~~)/.test(l)) { fence = !fence; return; }
        if (SECRET.test(l)) add({ code: 'secret', cost: 40, line: l.trim().replace(SECRET, function (s) { return s.slice(0, 6) + '…'; }), part: p.id });
        if (fence || !l.trim() || /^\s*(#|\||<!--)/.test(l)) return;
        var s = stripBullet(l);
        if (/^[^.]{1,40}:$/.test(s)) return;
        rulesFound.push({ text: s, part: p.id, at: i });
      });
      var chars = Array.from(p.text).length, bytes = new TextEncoder().encode(p.text).length, count = p.text ? p.text.replace(/\n$/, '').split('\n').length : 0;
      if (t.hardChars && chars > t.paidChars) add({ code: 'overPaid', cost: 40, n: chars, max: t.paidChars, part: p.id });
      else if (t.hardChars && chars > t.hardChars) add({ code: 'overFree', cost: 15, n: chars, max: t.hardChars, max2: t.paidChars, part: p.id });
      if (t.hardBytes && bytes > t.hardBytes) add({ code: 'overBytes', cost: 40, n: Math.round(bytes / 1024), max: t.hardBytes / 1024, part: p.id });
      if (t.softLines && count > t.softLines) add({ code: 'longLines', cost: Math.min(30, 10 + Math.round((count - t.softLines) / 20)), n: count, max: t.softLines, part: p.id });
      if (t.softChars && chars > t.softChars) add({ code: 'longChars', cost: 15, n: chars, max: t.softChars, part: p.id });
    });
    if (!rulesFound.length) return { score: null, findings: out, rules: 0 };
    rulesFound.forEach(function (r) {
      var v = VAGUE.some(function (re) { return re.test(r.text); });
      if (v && !exact(r.text)) add({ code: 'vague', cost: 8, line: r.text });
      if (/\bTODO\b|\bTBD\b|\[(?:your|insert|name|company)[^\]]*\]|<your[^>]*>/i.test(r.text)) add({ code: 'todo', cost: 8, line: r.text });
      if (r.text.length > 300 && !/^My work involves /.test(r.text)) add({ code: 'longRule', cost: 4, line: r.text.slice(0, 120) + '…', n: r.text.length });
    });
    CONFLICTS.forEach(function (c) {
      var only = function (x, y) { return rulesFound.find(function (r) { return c[x].test(r.text) && !c[y].test(r.text) && !/^When you write as me/.test(r.text) && !/^(?:Background|Command|My )/.test(r.text) && !/\b(?:unless|except)\b/i.test(r.text); }); };
      var a = only('a', 'b'), b = only('b', 'a');
      if (a && b) add({ code: 'conflict', cost: 15, line: a.text, other: b.text });
    });
    var lang = null;
    rulesFound.forEach(function (r) {
      var m = LANGS.exec(r.text);
      if (!m) return;
      if (lang && lang.l !== m[1].toLowerCase()) add({ code: 'conflict', cost: 15, line: lang.text, other: r.text });
      else lang = { l: m[1].toLowerCase(), text: r.text };
    });
    var used = {};
    rulesFound.slice(0, 600).forEach(function (r, i, all) {
      if (used[i]) return;
      for (var j = i + 1; j < all.length; j++) if (!used[j] && similar(r.text, all[j].text)) { used[j] = true; add({ code: 'duplicate', cost: 5, line: r.text, other: all[j].text === r.text ? '' : all[j].text }); }
    });
    var caps = rulesFound.filter(function (r) { return /\b(?:ALWAYS|NEVER|IMPORTANT|MUST|CRITICAL)\b/.test(r.text); });
    if (caps.length > 3) add({ code: 'shouting', cost: 6, n: caps.length, line: caps[0].text });
    if (rulesFound.length < 5) add({ code: 'thin', cost: 10 * (5 - rulesFound.length), n: rulesFound.length });
    out.sort(function (a, b) { return b.cost - a.cost; });
    var total = out.reduce(function (s, f) { return s + f.cost; }, 0);
    return { score: Math.max(0, 100 - total), findings: out, rules: rulesFound.length };
  }

  /* ---------- what changed, line by line ---------- */
  function diff(oldText, newText) {
    var a = oldText.replace(/\r\n/g, '\n').split('\n'), b = newText.replace(/\r\n/g, '\n').split('\n'), out = [], s = 0, ea = a.length, eb = b.length;
    while (s < ea && s < eb && a[s] === b[s]) s++;
    while (ea > s && eb > s && a[ea - 1] === b[eb - 1]) { ea--; eb--; }
    for (var k = 0; k < s; k++) out.push([' ', a[k]]);
    var x = a.slice(s, ea), y = b.slice(s, eb), n = x.length, m = y.length;
    if (n * m > 4000000) { x.forEach(function (l) { out.push(['-', l]); }); y.forEach(function (l) { out.push(['+', l]); }); }
    else {
      var L = Array.from({ length: n + 1 }, function () { return new Uint32Array(m + 1); });
      for (var i = n - 1; i >= 0; i--) for (var j = m - 1; j >= 0; j--) L[i][j] = x[i] === y[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
      i = 0; j = 0;
      while (i < n || j < m) {
        if (i < n && j < m && x[i] === y[j]) { out.push([' ', x[i]]); i++; j++; }
        else if (i < n && (j >= m || L[i + 1][j] >= L[i][j + 1])) out.push(['-', x[i++]]);
        else out.push(['+', y[j++]]);
      }
    }
    for (k = ea; k < a.length; k++) out.push([' ', a[k]]);
    return out;
  }

  /* ---------- the saved profile file ---------- */
  function save(a) { return JSON.stringify({ app: 'Clear Profile', version: 1, answers: tidy(a) }, null, 2) + '\n'; }
  /* Keeps only known questions with the right kind of value, so a changed or damaged file cannot break the page. */
  function tidy(a) {
    var out = {};
    if (!a || typeof a !== 'object') return out;
    QUESTIONS.forEach(function (x) {
      var v = a[x.id];
      if (x.type === 'many') { v = Array.isArray(v) ? x.options.map(function (o) { return o.v; }).filter(function (o) { return v.indexOf(o) >= 0; }) : []; if (v.length) out[x.id] = v; }
      else if (x.type === 'one') { if (x.options.some(function (o) { return o.v === v; })) out[x.id] = v; }
      else if (typeof v === 'string' && v.trim()) out[x.id] = v.slice(0, 20000);
    });
    return out;
  }
  function load(text) {
    var j;
    try { j = JSON.parse(text.replace(/^\uFEFF/, '')); } catch (e) { return null; }
    return j && j.app === 'Clear Profile' && j.answers ? tidy(j.answers) : null;
  }

  root.ClearProfileEngine = { inSet: inSet, causes: causes, setOf: setOf, suggestTools: suggestTools, toolList: toolList, toggleTool: toggleTool, TOOLS: TOOLS, QUESTIONS: QUESTIONS, GROUPS: GROUPS, TARGETS: TARGETS, ORDER: ORDER, START: START, END: END, CREDIT: CREDIT, q: q, filled: filled, visible: visible, visibleQuestions: visibleQuestions,
    rules: rules, build: build, asText: asText, readMarked: readMarked, readPlain: readPlain, applyPlain: applyPlain, match: match, studySample: studySample, check: check, diff: diff, save: save, load: load, tidy: tidy };
  if (typeof module !== 'undefined') module.exports = root.ClearProfileEngine;
})(typeof window !== 'undefined' ? window : globalThis);
