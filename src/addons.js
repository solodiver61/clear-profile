/* Useful add-ons: the whole list is in this file, with the date it was checked. Rules for the list:
   - at most five are shown, each with why it fits and what it can access;
   - only add-ons that the AI's own maker lists, with a link to the maker's page;
   - nobody pays to be here.
   Row: id, name, words in the person's tools, types of work, shown to anyone (1 or 0), why [EN, BG], what it reads [EN, BG], what it can change [EN, BG],
   pages { ai: [address, access, note] }. Access: "change" = the maker's page names changes it can make, "read" = the page says it only reads, "ask" = the page does not say. */
(function (root) {
  'use strict';
  var CHECKED = '22/12/2026';
  var C = 'https://claude.com/marketplace/connectors/', O = 'https://openai.com/business/plugins/', G = 'https://support.google.com/gemini/answer/', TABLE = 'https://support.google.com/gemini/table/17434654?hl=en';
  var OWNERS = 'business retail food hospitality beauty building electrical plumbing carpentry finishing hvac vehicles garden property';
  var ROWS = [
    ['microsoft', 'Microsoft 365', /microsoft|office 365|outlook|\bexcel\b|\bword\b|powerpoint|sharepoint|onedrive|\bteams\b/, '', 1,
      ['Finds and uses what is in your Outlook, OneDrive and, at work, SharePoint and Teams.', 'Намира и ползва това, което имате в Outlook, OneDrive, а в работата и в SharePoint и Teams.'],
      ['email, calendar and files, and Teams chats on a work account', 'поща, календар и файлове, а със служебен профил и чатове в Teams'], ['send email, change events and save or delete files', 'изпраща писма, променя събития и записва или трие файлове'],
      { claude: [C + 'microsoft-365', 'change', 'admin'] }],
    ['outlook', 'Microsoft Outlook Email', /microsoft|office 365|outlook/, '', 1,
      ['Finds an email and drafts the reply, if your mail is in Outlook.', 'Намира писмо и подготвя отговора, ако пощата ви е в Outlook.'],
      ['your Outlook email', 'пощата ви в Outlook'], ['add draft replies', 'добавя чернови на отговори'], { chatgpt: [O + 'microsoft-outlook-email/', 'change', ''] }],
    ['sharepoint', 'Microsoft SharePoint', /microsoft|office 365|\bexcel\b|\bword\b|powerpoint|sharepoint|onedrive/, '', 0,
      ['Answers from your Word, Excel and PowerPoint files in SharePoint and OneDrive.', 'Отговаря по вашите файлове от Word, Excel и PowerPoint в SharePoint и OneDrive.'],
      ['SharePoint sites and OneDrive files', 'сайтове в SharePoint и файлове в OneDrive'], null, { chatgpt: [O + 'microsoft-sharepoint/', 'ask', ''] }],
    ['workspace', 'Google Workspace', /google|gmail/, '', 1,
      ['Finds things in Gmail, Docs and Drive, and puts dates in your calendar.', 'Намира неща в Gmail, Docs и Drive и записва дати в календара ви.'],
      ['Gmail, Docs, Drive, Calendar, Tasks and Keep', 'Gmail, Docs, Drive, Calendar, Tasks и Keep'], ['create and change calendar events, tasks and notes', 'създава и променя събития, задачи и бележки'], { gemini: [G + '15229592', 'change', 'admin'] }],
    ['drive', 'Google Drive', /google (workspace|docs|drive|sheets|classroom)/, '', 1,
      ['Works from your own documents, so you don\'t have to paste them, if you keep them in Google Drive.', 'Работи по вашите документи, без да ги поставяте, ако ги държите в Google Drive.'],
      ['the files your Google account can open', 'файловете, които Google профилът ви може да отвори'], ['create, change and share files, or move them to the bin', 'създава, променя и споделя файлове или ги мести в кошчето'],
      { claude: [C + 'google-drive', 'change', ''], chatgpt: [O + 'google-drive/', 'ask', ''] }],
    ['gmail', 'Gmail', /google workspace|gmail/, '', 1,
      ['Finds an email and sums up long threads, if your mail is in Gmail.', 'Намира писмо и обобщава дълги разговори, ако пощата ви е в Gmail.'],
      ['your whole mailbox', 'цялата ви поща'], ['draft, send and delete email', 'пише, изпраща и трие писма'], { claude: [C + 'gmail', 'change', 'paid'], chatgpt: [O + 'gmail/', 'ask', ''] }],
    ['calendar', 'Google Calendar', /google (workspace|calendar)/, '', 1,
      ['Checks when you are free and helps plan the week, if you use Google Calendar.', 'Проверява кога сте свободни и помага да планирате седмицата, ако ползвате Google Calendar.'],
      ['your events and who is invited', 'събитията ви и кой е поканен'], ['add and change events', 'добавя и променя събития'], { claude: [C + 'google-calendar', 'change', 'paid'], chatgpt: [O + 'google-calendar/', 'change', ''] }],
    ['github', 'GitHub', /git ?hub/, 'coding it data', 0,
      ['Answers questions about the code in your repositories.', 'Отговаря на въпроси за кода във вашите хранилища.'],
      ['the code in the repositories you choose', 'кода в хранилищата, които изберете'], null,
      { claude: ['https://claude.com/docs/connectors/github', 'read', ''], chatgpt: [O + 'github/', 'ask', ''], gemini: [G + '16176929', 'read', 'web'] }],
    ['atlassian', 'Atlassian (Jira, Confluence)', /jira|confluence|atlassian/, 'it', 0,
      ['Finds Jira tasks and Confluence pages and writes new ones from your notes.', 'Намира задачи в Jira и страници в Confluence и пише нови по бележките ви.'],
      ['Jira and Confluence', 'Jira и Confluence'], ['create and change tasks', 'създава и променя задачи'], { claude: [C + 'atlassian', 'change', ''], chatgpt: [O + 'atlassian/', 'change', ''] }],
    ['asana', 'Asana', /asana/, 'projects', 0,
      ['Sums up where each project stands, if you plan in Asana.', 'Обобщава докъде е всеки проект, ако планирате в Asana.'],
      ['your projects and tasks', 'проектите и задачите ви'], ['create and change tasks and status updates', 'създава и променя задачи и отчети'], { claude: [C + 'asana', 'change', ''], chatgpt: [O + 'asana/', 'change', ''] }],
    ['monday', 'monday.com', /monday/, 'projects', 0,
      ['Sums up boards and updates tasks, if you plan in monday.com.', 'Обобщава таблата и обновява задачите, ако планирате в monday.com.'],
      ['your boards and tasks', 'таблата и задачите ви'], ['create and change them', 'ги създава и променя'], { claude: [C + 'monday', 'change', ''], gemini: [TABLE, 'change', 'english'] }],
    ['notion', 'Notion', /notion/, '', 0,
      ['Searches your notes and turns a chat into a Notion page.', 'Търси в бележките ви и прави от разговора страница в Notion.'],
      ['your Notion pages', 'страниците ви в Notion'], ['create and edit pages', 'създава и редактира страници'], { claude: [C + 'notion', 'change', ''], chatgpt: [O + 'notion/', 'change', ''] }],
    ['slack', 'Slack', /slack/, '', 0,
      ['Finds what was agreed in Slack and sums up long threads.', 'Намира какво е уговорено в Slack и обобщава дълги разговори.'],
      ['the channels and messages you can see', 'каналите и съобщенията, които виждате'], ['send messages', 'изпраща съобщения'], { claude: [C + 'slack', 'change', ''], chatgpt: [O + 'slack/', 'ask', ''] }],
    ['zoom', 'Zoom', /zoom/, '', 0,
      ['Turns recorded meetings into notes and actions.', 'Прави от записаните срещи бележки и задачи.'],
      ['your meetings and recordings', 'срещите и записите ви'], ['create documents', 'създава документи'], { claude: [C + 'zoom-for-claude', 'change', ''], chatgpt: [O + 'zoom/', 'change', ''] }],
    ['dropbox', 'Dropbox', /dropbox/, '', 0,
      ['Finds and sums up the files you keep in Dropbox.', 'Намира и обобщава файловете ви в Dropbox.'],
      ['your Dropbox files', 'файловете ви в Dropbox'], ['organise and share them', 'ги подрежда и споделя'], { chatgpt: [O + 'dropbox/', 'change', ''], gemini: [TABLE, 'change', 'peng'] }],
    ['quickbooks', 'Intuit QuickBooks', /quickbooks/, '', 0,
      ['Answers questions about your books and prepares invoices.', 'Отговаря на въпроси за счетоводството ви и подготвя фактури.'],
      ['your accounts, bank lines and reports', 'сметките, банковите редове и отчетите ви'], ['create and send invoices and record payments', 'създава и изпраща фактури и записва плащания'], { claude: [C + 'intuit-quickbooks-labs', 'change', 'beta'] }],
    ['xero', 'Xero', /xero/, '', 0,
      ['Shows cash flow, unpaid invoices and bank balances from your Xero.', 'Показва паричния поток, неплатените фактури и салдата от вашия Xero.'],
      ['your invoices, balances and reports', 'фактурите, салдата и отчетите ви'], null, { gemini: [TABLE, 'ask', 'peng'] }],
    ['clio', 'Clio', /clio/, '', 0,
      ['Legal research with the sources shown, for firms that use Clio.', 'Правни справки с посочени източници за кантори, които ползват Clio.'],
      ['legal sources and the documents you attach', 'правни източници и документите, които прикачите'], ['create or change Clio records after asking you', 'създава или променя записи в Clio, след като ви попита'], { claude: [C + 'clio', 'change', 'clio'] }],
    ['pubmed', 'PubMed', /pubmed/, 'health science', 0,
      ['Searches published medical research and gives the source of each paper.', 'Търси в публикувани медицински изследвания и дава източника на всяка статия.'],
      ['published research only, nothing of yours', 'само публикувани изследвания, нищо ваше'], null, { claude: [C + 'pubmed', 'read', ''] }],
    ['hubspot', 'HubSpot', /hubspot/, 'sales', 0,
      ['Answers questions about your customers and deals, if they are in HubSpot.', 'Отговаря на въпроси за клиентите и сделките ви, ако са в HubSpot.'],
      ['contacts, companies, deals and notes', 'контакти, фирми, сделки и бележки'], ['change records and marketing pages', 'променя записи и рекламни страници'], { claude: [C + 'hubspot', 'change', ''], chatgpt: [O + 'hubspot/', 'ask', ''] }],
    ['mailchimp', 'Intuit Mailchimp', /mailchimp/, '', 0,
      ['Drafts email campaigns that you can move to Mailchimp.', 'Пише чернови на имейл кампании, които прехвърляте в Mailchimp.'],
      ['what you tell it about your business and lists', 'това, което му кажете за бизнеса и списъците си'], null, { chatgpt: [O + 'mailchimp/', 'ask', ''] }],
    ['analytics', 'Google Analytics', /google analytics|\bga4\b/, 'sales', 0,
      ['Tells you in plain words where your website visitors come from.', 'Казва ви с прости думи откъде идват посетителите на сайта ви.'],
      ['your website\'s visitor numbers', 'данните за посещенията на сайта ви'], null, { gemini: [G + '18907792', 'read', 'personal'] }],
    ['profile', 'Google Business Profile', /google business/, OWNERS, 0,
      ['Drafts replies to reviews and updates your opening hours, if your business is on Google Maps.', 'Пише отговори на отзиви и обновява работното време, ако бизнесът ви е в Google Maps.'],
      ['your business profile and its reviews', 'профила на бизнеса ви и отзивите'], ['change the profile, post updates and delete replies', 'променя профила, публикува новини и трие отговори'], { gemini: [G + '17142585', 'change', 'personal'] }],
    ['shopify', 'Shopify', /shopify/, 'retail', 0,
      ['Answers questions about stock, orders and sales, if your shop is on Shopify.', 'Отговаря на въпроси за наличности, поръчки и продажби, ако магазинът ви е в Shopify.'],
      ['products, orders, customers and sales', 'продукти, поръчки, клиенти и продажби'], ['add products and discounts', 'добавя продукти и отстъпки'],
      { claude: [C + 'shopify', 'change', ''], chatgpt: [O + 'shopify/', 'change', ''], gemini: [TABLE, 'change', 'peng'] }],
    ['figma', 'Figma', /figma/, 'design', 0,
      ['Reads your designs and turns them into notes, diagrams or code.', 'Чете дизайните ви и прави от тях бележки, диаграми или код.'],
      ['the Figma files you share with it', 'файловете във Figma, които му споделите'], ['create diagrams', 'създава диаграми'], { claude: [C + 'figma', 'change', ''], chatgpt: [O + 'figma/', 'change', ''] }],
    ['adobe', 'Adobe', /adobe|photoshop|illustrator|lightroom|premiere/, 'photo design', 0,
      ['Edits and resizes pictures and makes PDFs from the chat.', 'Обработва и преоразмерява снимки и прави PDF направо от разговора.'],
      ['your Creative Cloud files', 'файловете ви в Creative Cloud'], ['create and change them', 'ги създава и променя'], { claude: [C + 'adobe-creativity', 'change', ''], chatgpt: [O + 'adobe/', 'change', ''], gemini: [TABLE, 'change', 'peng'] }],
    ['canva', 'Canva', /canva/, 'design sales writing arts study ' + OWNERS, 0,
      ['Makes first drafts of flyers, posts and presentations that you finish in Canva.', 'Прави първи варианти на листовки, публикации и презентации, които довършвате в Canva.'],
      ['your Canva designs', 'дизайните ви в Canva'], ['create and edit designs', 'създава и редактира дизайни'], { claude: [C + 'canva', 'change', ''], chatgpt: [O + 'canva/', 'change', ''], gemini: [TABLE, 'change', 'peng'] }],
    ['notebook', 'Gemini Notebook', /notebook ?lm|gemini notebook/, 'study science writing legal', 1,
      ['Keeps your sources for one subject together and answers from them.', 'Държи на едно място източниците ви по една тема и отговаря по тях.'],
      ['the notebooks and sources you add', 'тетрадките и източниците, които добавите'], ['create, change and delete notebooks', 'създава, променя и трие тетрадки'], { gemini: [G + '16972047', 'change', ''] }]
  ];
  var LIST = ROWS.map(function (r) { return { id: r[0], name: r[1], tools: r[2], work: r[3] ? r[3].split(' ') : [], any: r[4], why: { en: r[5][0], bg: r[5][1] }, reads: { en: r[6][0], bg: r[6][1] }, change: r[7] && { en: r[7][0], bg: r[7][1] }, at: r[8] }; });
  var AIS = ['claude', 'chatgpt', 'gemini'], FOR = { claude: 'claude', claudeapp: 'claude', agents: 'chatgpt', chatgpt: 'chatgpt', gemini: 'gemini' };
  var MS = /microsoft|office 365|outlook|sharepoint|onedrive|\bteams\b/, GO = /google (workspace|docs|drive|sheets|calendar|classroom)|gmail/;
  var GOOGLE = ['drive', 'gmail', 'calendar'], MICROSOFT = ['microsoft', 'outlook', 'sharepoint'], SECRET = ['legal', 'health', 'finance', 'hr'];
  /* A tool the person named comes first, then their type of work, then the ones that suit anyone. Someone on Microsoft sees Google's only if fewer than three are left, and the other way round. */
  function pick(ai, a) {
    var tools = String(a.tools || '').toLowerCase(), work = a.work || [], ms = MS.test(tools), go = GO.test(tools);
    var all = LIST.filter(function (x) { return x.at[ai]; }).map(function (x, i) {
      var other = (ms && !go && GOOGLE.indexOf(x.id) >= 0) || (go && !ms && MICROSOFT.indexOf(x.id) >= 0);
      return { x: x, i: i, s: x.tools.test(tools) ? 4 : x.work.some(function (w) { return work.indexOf(w) >= 0; }) ? 3 : x.any ? (other ? 1 : 2) : 0 };
    }).filter(function (r) { return r.s; }).sort(function (p, q) { return q.s - p.s || p.i - q.i; });
    var out = all.filter(function (r) { return r.s > 1; }).slice(0, 5);
    all.forEach(function (r) { if (r.s === 1 && out.length < 3) out.push(r); });
    return out.map(function (r) { return { id: r.x.id, name: r.x.name, why: r.x.why, reads: r.x.reads, change: r.x.change, url: r.x.at[ai][0], access: r.x.at[ai][1], note: r.x.at[ai][2] }; });
  }
  function secret(a) { return (a.work || []).some(function (w) { return SECRET.indexOf(w) >= 0; }); }
  root.ClearProfileAddons = { CHECKED: CHECKED, LIST: LIST, AIS: AIS, FOR: FOR, pick: pick, secret: secret };
  if (typeof module !== 'undefined') module.exports = root.ClearProfileAddons;
})(typeof window !== 'undefined' ? window : globalThis);
