/* Job starters: one tap fills in most answers, and each job brings five prompts to use the same day.
   Row: id, types of work, English name, Bulgarian name, role for the file, tools, options, own rules, extra search words, prompts [English, Bulgarian].
   Options are "question:choice+choice". Everything not named comes from COMMON. [Square brackets] mark what the person fills in. */
(function (root) {
  'use strict';
  var COMMON = { length: 'short', order: 'answer', format: ['prose', 'steps'], unsure: 'say', tone: 'direct', language: 'same', level: 'mid', initiative: 'mixed', units: 'metricdmy', avoid: ['filler', 'repeat', 'emoji', 'jargon', 'extra', 'invent'] };
  var ROWS = [
  /* ---- Office and business ---- */
  ['office', 'office', 'Office administrator', 'Офис администратор', 'office administrator', 'Microsoft 365, Outlook, Excel', 'helpOffice:email+actions+formulas+template', 'Put deadlines at the top of any list.', 'secretary receptionist assistant clerk секретар рецепция', [
    ['Turn these meeting notes into a list of actions with a name and a date for each: [paste notes]', 'Превърни тези бележки от среща в списък със задачи, всяка с име и дата: [поставете бележките]'],
    ['Write a polite reminder for an unpaid invoice of [amount], due on [date].', 'Напиши учтиво напомняне за неплатена фактура от [сума] с падеж [дата].'],
    ['Give me an Excel formula that [what it should do]. My columns are [list them].', 'Дай ми формула за Excel, която [какво да прави]. Колоните ми са [изброете ги].'],
    ['Make a checklist for a new colleague\'s first day in our office.', 'Направи списък за първия работен ден на нов колега в офиса.'],
    ['Shorten this email to five sentences and keep every date and number: [paste email]', 'Съкрати този имейл до пет изречения и запази всички дати и числа: [поставете имейла]']]],
  ['business', 'business', 'Small business owner', 'Собственик на малък бизнес', 'owner of a small business', 'Xero, Excel, Google Workspace', 'order:options;helpOffice:email+totals+template', 'Think of cost and time first: I have a small team.', 'entrepreneur company founder self-employed предприемач фирма управител', [
    ['Compare these two suppliers on price, delivery and risk, and recommend one: [paste details]', 'Сравни тези двама доставчици по цена, доставка и риск и препоръчай един: [поставете данните]'],
    ['Work out what I must charge per hour. My yearly costs are [amount] and I can bill [number] hours.', 'Изчисли колко трябва да взимам на час. Годишните ми разходи са [сума] и мога да фактурирам [брой] часа.'],
    ['Write a reply to this unhappy customer that is fair to both sides: [paste message]', 'Напиши отговор до този недоволен клиент, който е честен и към двете страни: [поставете съобщението]'],
    ['List the five things that cost me the most time in this week and how to cut each: [describe your week]', 'Изброй петте неща, които ми отнеха най-много време тази седмица, и как да намаля всяко: [опишете седмицата]'],
    ['Write a one-page plan for [goal] with steps, costs and dates.', 'Напиши план на една страница за [цел] със стъпки, разходи и дати.']]],
  ['finance', 'finance', 'Accountant', 'Счетоводител', 'accountant', 'Excel, Xero', 'tone:formal;level:expert;format:prose+tables+steps;helpOffice:formulas+totals;care:country+real+mark+figures', 'Never round a figure without saying so.', 'accounting tax audit cpa ca данъци одит', [
    ['Explain this tax change to a client with no accounting knowledge, and name the country and year it applies to: [paste text]', 'Обясни тази данъчна промяна на клиент без счетоводни познания и посочи за коя държава и година важи: [поставете текста]'],
    ['Check this trial balance for unusual movements and list what I should look into: [paste figures]', 'Провери тази оборотна ведомост за необичайни движения и изброй какво да прегледам: [поставете данните]'],
    ['Write a month-end closing checklist for a company with [number] staff and stock.', 'Напиши списък за месечно приключване на фирма с [брой] служители и склад.'],
    ['Draft an email asking a client for the documents still missing: [list]', 'Напиши имейл до клиент с молба за липсващите документи: [списък]'],
    ['Give me a formula that matches bank lines to invoices by amount and date. My columns: [list]', 'Дай ми формула, която свързва банкови редове с фактури по сума и дата. Колоните ми: [списък]']]],
  ['bookkeeper', 'finance', 'Bookkeeper', 'Оперативен счетоводител', 'bookkeeper', 'Xero, MYOB, Excel', 'helpOffice:email+formulas+totals;care:country+mark+figures', 'When you suggest an account code, say why it fits.', 'accounts payroll invoices фактури заплати каса', [
    ['Sort these bank lines into expense types and mark the ones you are not sure of: [paste lines]', 'Разпредели тези банкови редове по видове разходи и отбележи тези, за които не си сигурен: [поставете редовете]'],
    ['Find why these two totals differ: [paste both lists]', 'Намери защо тези две суми се различават: [поставете двата списъка]'],
    ['Write three payment reminders: friendly, firm and final.', 'Напиши три напомняния за плащане: любезно, твърдо и последно.'],
    ['Make a weekly routine for invoices, receipts and bank matching.', 'Направи седмичен ред за фактури, разписки и засичане с банката.'],
    ['Explain [bookkeeping term] to the owner of the business in three sentences.', 'Обясни [счетоводен термин] на собственика на фирмата в три изречения.']]],
  ['sales', 'sales', 'Sales and marketing', 'Продажби и маркетинг', 'sales and marketing manager', 'HubSpot, Mailchimp, Canva', 'tone:friendly;order:options;helpOffice:email+actions+template', 'Every text must say what the customer should do next.', 'marketing sales rep account manager търговец реклама', [
    ['Write a first email to [type of customer] about [product]. Under 100 words, one clear question at the end.', 'Напиши първи имейл до [тип клиент] за [продукт]. До 100 думи и един ясен въпрос накрая.'],
    ['Turn these product features into benefits for [customer]: [list]', 'Превърни тези характеристики в ползи за [клиент]: [списък]'],
    ['List the objections a customer may have to [offer] and an honest answer to each.', 'Изброй какви възражения може да има клиентът срещу [оферта] и честен отговор на всяко.'],
    ['Write three subject lines for this email and say which one you would test first: [paste email]', 'Напиши три заглавия за този имейл и кажи кое би пробвал първо: [поставете имейла]'],
    ['Plan four weeks of posts for [channel] about [topic], one line each.', 'Направи план за четири седмици публикации в [канал] на тема [тема], по един ред.']]],
  ['projects', 'projects', 'Project manager', 'Ръководител проекти', 'project manager', 'MS Project, Excel, Trello', 'format:tables+steps;helpOffice:email+actions+template', 'For every risk, name an owner and the next step.', 'pm planner coordinator проект координатор', [
    ['Turn this brief into milestones, tasks and who depends on whom: [paste brief]', 'Превърни това задание в етапи, задачи и зависимости: [поставете заданието]'],
    ['Write a weekly status report from these notes: done, next, blocked, decisions needed. [paste notes]', 'Напиши седмичен отчет от тези бележки: готово, следва, спряно, нужни решения. [поставете бележките]'],
    ['List the ten most likely risks for [project] with how likely, how bad and who acts.', 'Изброй десетте най-вероятни риска за [проект]: колко вероятен, колко тежък и кой действа.'],
    ['Write a message to the client about a delay of [time]: cause, new date, what we do about it.', 'Напиши съобщение до клиента за забавяне от [време]: причина, нова дата и какво правим.'],
    ['Prepare an agenda for a 30-minute meeting that must end with a decision on [topic].', 'Подготви дневен ред за 30-минутна среща, която трябва да завърши с решение за [тема].']]],
  ['hr', 'hr', 'HR manager', 'Човешки ресурси', 'HR manager', 'Excel, Microsoft Word, Outlook', 'tone:friendly;helpOffice:email+actions+template', 'Name the country whose employment law you are using, and tell me when to ask a lawyer.', 'human resources recruiter hiring подбор персонал', [
    ['Write a job advert for [role] in [city]. Say what the person will do in the first three months.', 'Напиши обява за [длъжност] в [град]. Кажи какво ще прави човекът през първите три месеца.'],
    ['Give me eight interview questions for [role] and what a good answer sounds like.', 'Дай ми осем въпроса за интервю за [длъжност] и как звучи добрият отговор.'],
    ['Help me prepare a difficult talk with an employee about [issue]: opening, facts, questions, next step.', 'Помогни ми да подготвя труден разговор със служител за [проблем]: начало, факти, въпроси, следваща стъпка.'],
    ['Write a kind rejection email for someone who reached the last interview.', 'Напиши добронамерен отказ за кандидат, стигнал до последното интервю.'],
    ['Make a 30-day plan for a new [role].', 'Направи план за първите 30 дни на нов [длъжност].']]],
  ['legal', 'legal', 'Lawyer', 'Адвокат', 'lawyer', 'Microsoft Word, Outlook', 'length:medium;tone:formal;level:expert;initiative:ask;helpOffice:email;care:country+real+mark+source+nameless+decide', 'Quote the exact words of a law or contract when the wording matters.', 'attorney solicitor barrister law юрист право lawer', [
    ['Summarise this contract in one page: parties, duties, dates, money, how it ends. Mark unusual clauses. [paste text without names]', 'Обобщи този договор на една страница: страни, задължения, срокове, пари, прекратяване. Отбележи необичайните клаузи. [поставете текста без имена]'],
    ['List the questions I should ask a new client about [type of matter].', 'Изброй въпросите, които да задам на нов клиент по [вид дело].'],
    ['Explain this clause to a client in everyday words, then list what could go wrong with it: [paste clause]', 'Обясни тази клауза на клиент с прости думи, после изброй какво може да се обърка: [поставете клаузата]'],
    ['Compare these two versions and list every change in meaning, not only in words: [paste both]', 'Сравни тези две версии и изброй всяка промяна в смисъла, не само в думите: [поставете двете]'],
    ['Give the strongest arguments for the other side in this matter, so I can prepare: [describe without names]', 'Дай най-силните аргументи на другата страна по този случай, за да се подготвя: [опишете без имена]']]],
  ['paralegal', 'legal', 'Paralegal', 'Юридически сътрудник', 'paralegal in a law firm', 'Microsoft Word, Outlook, Excel', 'tone:formal;initiative:ask;format:tables+steps;helpOffice:email+actions+template;care:country+real+mark+nameless', 'Keep dates and deadlines in a table with the document they come from.', 'legal assistant law clerk правен асистент', [
    ['Make a timeline from these documents: date, event, document. [paste text without names]', 'Направи хронология от тези документи: дата, събитие, документ. [поставете текста без имена]'],
    ['Write a checklist of documents needed for [type of filing] in [country], and mark what I must confirm.', 'Напиши списък с документи за [вид подаване] в [държава] и отбележи какво трябва да потвърдя.'],
    ['Draft a cover letter for sending these documents: [list]', 'Напиши придружително писмо за тези документи: [списък]'],
    ['Pull every deadline and amount out of this text into a table: [paste text]', 'Извади всички срокове и суми от този текст в таблица: [поставете текста]'],
    ['Check this document for undefined terms, wrong numbering and gaps: [paste text]', 'Провери този документ за недефинирани термини, грешна номерация и пропуски: [поставете текста]']]],
  ['notary', 'legal', 'Notary', 'Нотариус', 'notary', 'Microsoft Word, Outlook', 'tone:formal;level:expert;initiative:ask;helpOffice:email+template;care:country+real+mark+nameless+decide', 'Never fill in a missing detail of a deed; leave a marked gap.', 'notary public deeds нотариална кантора', [
    ['List the documents and checks for a [type of deed] in [country], and mark what I must confirm.', 'Изброй документите и проверките за [вид акт] в [държава] и отбележи какво трябва да потвърдя.'],
    ['Explain to a client in plain words what signing [document] means.', 'Обясни на клиент с прости думи какво означава да подпише [документ].'],
    ['Write an email that tells a client what to bring to the appointment: [list]', 'Напиши имейл, който казва на клиент какво да донесе на срещата: [списък]'],
    ['Check that the names, dates and numbers match across these two texts: [paste both]', 'Провери дали имената, датите и числата съвпадат в тези два текста: [поставете двата]'],
    ['Make a one-page checklist for my assistant to prepare a signing.', 'Направи списък на една страница, по който помощникът ми да подготвя подписване.']]],
  ['assistant', 'office projects', 'Virtual assistant', 'Виртуален асистент', 'virtual assistant for several clients', 'Google Workspace, Trello, Canva', 'tone:friendly;initiative:go;helpOffice:email+actions+template', 'Keep each client\'s work separate, and ask which client a task is for.', 'va remote assistant freelancer дистанционен помощник фрийлансър', [
    ['Sort this inbox list into reply today, this week, and no reply needed: [paste subjects]', 'Раздели тези имейли на: отговор днес, тази седмица и без отговор: [поставете темите]'],
    ['Plan a trip to [city] for [dates]: times, places, booking list.', 'Планирай пътуване до [град] за [дати]: часове, места, какво да се резервира.'],
    ['Write a weekly update to my client from this list of finished work: [paste list]', 'Напиши седмичен отчет до клиента ми от този списък със свършена работа: [поставете списъка]'],
    ['Turn this repeated task into a step-by-step guide anyone can follow: [describe task]', 'Превърни тази повтаряща се задача в ръководство стъпка по стъпка: [опишете задачата]'],
    ['Find a meeting time for people in [cities] and show it in each local time.', 'Намери час за среща за хора в [градове] и го покажи по местно време за всеки.']]],
  ['sap', 'it business', 'SAP consultant', 'SAP консултант', 'SAP consultant', 'SAP, Excel, Microsoft 365', 'level:expert;length:medium;format:tables+steps;helpTech:inputs+limits;helpOffice:email+actions', 'Say which SAP product and version your answer applies to, and give the menu path or transaction.\nSay when a change needs a test in a copy of the system first.', 'erp sap business one b1 s4hana сап', [
    ['Turn these workshop notes into requirements: number, need, owner, priority, open question. [paste notes]', 'Превърни тези бележки от работна среща в изисквания: номер, нужда, собственик, приоритет, отворен въпрос. [поставете бележките]'],
    ['Write test cases for the process [name], including what should fail.', 'Напиши тестови случаи за процеса [име], включително какво трябва да се провали.'],
    ['Explain this error to the user and list what to check, in order: [paste error]', 'Обясни тази грешка на потребителя и изброй какво да се провери, по ред: [поставете грешката]'],
    ['Review this query for speed and wrong joins, and explain each change: [paste SQL]', 'Прегледай тази заявка за бързина и грешни връзки и обясни всяка промяна: [поставете SQL]'],
    ['Write a cutover plan for going live on [date]: step, owner, time, way back.', 'Напиши план за преминаване на [дата]: стъпка, отговорник, време, връщане назад.']]],
  /* ---- Trades and building ---- */
  ['building', 'building', 'Builder', 'Строител', 'builder', 'Excel, Buildxact', 'level:expert;helpTrades:waste+quote+rules+safety', 'Put the order of trades in any plan, so nobody waits for another.', 'construction renovation contractor майстор ремонт строителство', [
    ['Turn these site notes into a quote with labour, materials and extras: [paste notes]', 'Превърни тези бележки от обекта в оферта с труд, материали и допълнителни: [поставете бележките]'],
    ['Make a week-by-week plan for a [type of job] with the order of trades.', 'Направи план по седмици за [вид ремонт] с реда на майсторите.'],
    ['Work out the concrete for a slab [length] x [width] x [thickness], with waste shown separately.', 'Изчисли бетона за плоча [дължина] x [ширина] x [дебелина], със запаса отделно.'],
    ['Write a message to the customer about extra work we found: what, why, cost, days. [describe]', 'Напиши съобщение до клиента за допълнителна работа: какво, защо, цена, дни. [опишете]'],
    ['Make a handover checklist for a finished [room or job].', 'Направи списък за предаване на готов [помещение или обект].']]],
  ['electrical', 'electrical', 'Electrician', 'Електротехник', 'electrician', 'simPRO, Tradify, Excel', 'level:expert;format:steps;helpTrades:quote+rules+safety+plain', 'Say which country\'s wiring rules you are using.', 'electric sparky wiring електричар ток инсталация', [
    ['Turn these notes into a quote with labour, materials and extras: [paste notes]', 'Превърни тези бележки в оферта с труд, материали и допълнителни: [поставете бележките]'],
    ['Make a fault-finding list for [problem], most likely cause first, with the test for each.', 'Направи списък за търсене на повреда при [проблем], с най-вероятната причина първо и проверка за всяка.'],
    ['Make a materials list for wiring a [room] with [number] sockets and [number] lights.', 'Направи списък с материали за инсталация в [стая] с [брой] контакта и [брой] лампи.'],
    ['Explain to a customer why their switchboard needs replacing, without trade terms.', 'Обясни на клиент защо таблото му трябва да се смени, без технически думи.'],
    ['Write a job safety plan for [job], including isolation and proving dead.', 'Напиши план за безопасна работа при [задача], с изключване и проверка за липса на напрежение.']]],
  ['plumbing', 'plumbing', 'Plumber', 'Водопроводчик', 'plumber', 'Tradify, Fergus, Excel', 'level:expert;format:steps;helpTrades:waste+quote+rules+plain', 'Say when gas work or a permit is involved.', 'gasfitter pipes drains вик тръби газ', [
    ['List likely causes of [problem] in the order I should check them.', 'Изброй вероятните причини за [проблем] в реда, в който да ги проверя.'],
    ['Turn these notes into a quote for a bathroom: labour, materials, extras. [paste notes]', 'Превърни тези бележки в оферта за баня: труд, материали, допълнителни. [поставете бележките]'],
    ['Write a text to a customer: I will be [time] late, and here is what they can do about the leak until then.', 'Напиши SMS до клиент: закъснявам с [време] и какво да направи дотогава за теча.'],
    ['Compare a gas, electric and heat pump water heater for a family of [number].', 'Сравни газов, електрически и термопомпен бойлер за семейство от [брой].'],
    ['Make a maintenance checklist I can leave with the customer after installing [item].', 'Направи списък за поддръжка, който да оставя на клиента след монтаж на [уред].']]],
  ['carpentry', 'carpentry', 'Carpenter or joiner', 'Дърводелец', 'carpenter and joiner', 'SketchUp, Excel', 'level:expert;format:tables+steps;helpTrades:waste+quote+safety', 'Give sizes in millimetres, as length x width x thickness.', 'joiner cabinet maker furniture мебелист мебели', [
    ['Make a cutting list for [item] of [size] from sheets of [sheet size]: part, number, size.', 'Направи списък за разкрой на [изделие] с размери [размер] от плоскости [размер]: част, брой, размер.'],
    ['Compare [wood 1] and [wood 2] for [use]: strength, movement, finish, price level.', 'Сравни [дърво 1] и [дърво 2] за [употреба]: здравина, движение, обработка, ценово ниво.'],
    ['Write a quote for a custom [item]: design, material, making, fitting.', 'Напиши оферта за [изделие] по поръчка: проект, материал, изработка, монтаж.'],
    ['Work out the stairs for a height of [height] mm: number of steps, rise and going.', 'Изчисли стълби за височина [височина] мм: брой стъпала, височина и ширина на стъпалото.'],
    ['Write care instructions for an oiled wooden [item] that I can give the customer.', 'Напиши инструкции за грижа за [изделие] от дърво с масло, които да дам на клиента.']]],
  ['finishing', 'finishing', 'Tiler or painter', 'Плочкаджия или бояджия', 'tiler and painter', 'Clear Trade Measure, Tradify', 'helpTrades:waste+quote+plain+site', 'Round tiles, paint and adhesive up to full packs, and show the exact figure too.', 'tiling painting decorator tiles плочки боя шпакловка', [
    ['Work out tiles, adhesive and grout for [area] m2 with tiles of [size], waste shown separately.', 'Изчисли плочки, лепило и фугираща смес за [площ] м2 с плочки [размер], със запаса отделно.'],
    ['Work out paint for a room [length] x [width] x [height] with [number] doors and windows, two coats.', 'Изчисли боята за стая [дължина] x [ширина] x [височина] с [брой] врати и прозорци, на две ръце.'],
    ['List the preparation steps for tiling over [surface].', 'Изброй стъпките за подготовка при лепене на плочки върху [основа].'],
    ['Write a short message asking the customer to clear the room before [date].', 'Напиши кратко съобщение до клиента да освободи стаята до [дата].'],
    ['Suggest three layouts for tiles of [size] in a [room] and say what each does to the waste.', 'Предложи три подредби за плочки [размер] в [помещение] и кажи как всяка влияе на отпадъка.']]],
  ['hvac', 'hvac', 'Heating and cooling technician', 'Климатици и отопление', 'heating and cooling technician', 'simPRO, ServiceM8', 'level:expert;format:steps;helpTrades:quote+rules+safety+plain', 'Give temperatures in degrees Celsius and power in kW.', 'air conditioning heat pump климатик термопомпа', [
    ['Estimate the kW needed for a [area] m2 room with [windows, insulation], and list what you assumed.', 'Пресметни нужните kW за стая от [площ] м2 с [прозорци, изолация] и изброй какво си приел.'],
    ['Make a fault list for a heat pump that shows [error or symptom], easiest check first.', 'Направи списък с проверки за термопомпа с [грешка или симптом], най-лесната първо.'],
    ['Write a yearly service checklist for a split system.', 'Напиши списък за годишна профилактика на сплит климатик.'],
    ['Explain to a customer how to use their heat pump for a lower bill, in five lines.', 'Обясни на клиент в пет реда как да ползва термопомпата си за по-малка сметка.'],
    ['Write a quote comparing two units for this home: [details]', 'Напиши оферта, която сравнява два уреда за този дом: [данни]']]],
  ['welding', 'welding', 'Welder or metalworker', 'Заварчик или металист', 'welder and metalworker', 'AutoCAD, Excel', 'level:expert;format:tables+steps;helpTrades:waste+rules+safety', 'State the material grade and thickness your advice is for.', 'fabrication steel boilermaker метал заваряване шлосер', [
    ['Suggest a process, wire or rod and starting settings for [material] of [thickness], and list what to test first.', 'Предложи метод, тел или електрод и начални настройки за [материал] с дебелина [размер] и какво да пробвам първо.'],
    ['Work out the weight and cost of this steel list at [price] per kg: [paste list]', 'Изчисли теглото и цената на тази стомана при [цена] за кг: [поставете списъка]'],
    ['List the causes of [weld defect] and how to fix each.', 'Изброй причините за [дефект на шева] и как се поправя всяка.'],
    ['Make a cutting list for a gate of [size] with [design], waste shown separately.', 'Направи списък за рязане за врата [размер] с [дизайн], с отпадъка отделно.'],
    ['Write a hot work safety checklist for a job at [place].', 'Напиши списък за безопасност при огневи работи на [място].']]],
  ['vehicles', 'vehicles', 'Mechanic', 'Автомонтьор', 'vehicle mechanic', 'MechanicDesk, Autodata', 'level:expert;format:steps;helpTrades:quote+safety+plain', 'For torque and fluid figures, tell me to confirm them in the maker\'s manual.', 'car auto garage workshop сервиз кола', [
    ['List likely causes of [symptom] on a [make, model, year], in the order to check them.', 'Изброй вероятните причини за [симптом] при [марка, модел, година] в реда за проверка.'],
    ['Explain fault code [code] and the tests before I replace any part.', 'Обясни код за грешка [код] и проверките, преди да сменя част.'],
    ['Write to the customer: what we found, what is urgent, what can wait, cost of each. [notes]', 'Напиши до клиента: какво открихме, кое е спешно, кое може да чака и цена на всяко. [бележки]'],
    ['Make a pre-trip check sheet for customers going on holiday.', 'Направи лист за проверка на колата преди пътуване.'],
    ['Turn these job notes into an invoice text: [paste notes]', 'Превърни тези бележки в текст за фактура: [поставете бележките]']]],
  ['garden', 'garden', 'Landscaper or gardener', 'Градинар или озеленител', 'landscaper and gardener', 'SketchUp, Excel', 'tone:friendly;helpTrades:waste+quote+plain+site', 'Ask where the garden is before you suggest plants or planting dates.', 'landscaping lawn plants трева растения', [
    ['Suggest ten plants for a [sunny or shady] spot in [region] that need little water: name, height, spacing.', 'Предложи десет растения за [слънчево или сенчесто] място в [област] с малко вода: име, височина, разстояние.'],
    ['Work out soil, mulch and edging for a bed [length] x [width] x [depth].', 'Изчисли почва, мулч и бордюр за леха [дължина] x [ширина] x [дълбочина].'],
    ['Make a month-by-month care plan for this garden: [describe]', 'Направи план за грижа по месеци за тази градина: [опишете]'],
    ['Write a quote for a lawn and planting job from these notes: [paste notes]', 'Напиши оферта за тревна площ и засаждане от тези бележки: [поставете бележките]'],
    ['What is likely wrong with a [plant] that shows [signs], and what do I check first?', 'Какво най-вероятно му е на [растение] с [признаци] и какво да проверя първо?']]],
  ['surveyor', 'building finance', 'Quantity surveyor', 'Инженер количествени сметки', 'quantity surveyor', 'Excel, Bluebeam', 'level:expert;tone:formal;format:tables+steps;helpTrades:waste+quote;helpOffice:formulas+totals;care:mark+figures', 'Show each quantity with its unit, rate and total, and list what is not included.', 'qs estimator cost кс сметка сметчик', [
    ['Turn this scope into a bill of quantities: item, unit, quantity, rate left open. [paste scope]', 'Превърни този обхват в количествена сметка: позиция, мярка, количество, празна цена. [поставете обхвата]'],
    ['Compare these three tenders and show where the prices differ most: [paste figures]', 'Сравни тези три оферти и покажи къде цените се различават най-много: [поставете данните]'],
    ['List what is missing or unclear in this scope before I price it: [paste text]', 'Изброй какво липсва или е неясно в този обхват, преди да го оценя: [поставете текста]'],
    ['Write a letter that explains a variation claim: cause, clause, cost, time. [notes]', 'Напиши писмо за промяна в договора: причина, клауза, цена, срок. [бележки]'],
    ['Make a monthly cost report layout: budget, spent, committed, forecast, difference.', 'Направи формат за месечен отчет: бюджет, изразходвано, поето, прогноза, разлика.']]],
  /* ---- Engineering and technical ---- */
  ['engineering', 'engineering', 'Engineer', 'Инженер', 'engineer', 'AutoCAD, SolidWorks, Excel', 'length:medium;level:expert;format:steps;helpTech:calc+inputs+codes+margin;care:real+mark+figures+decide', 'Stop and tell me when an input I gave looks wrong.', 'mechanical electrical engineer машинен инженер конструктор', [
    ['Check this calculation step by step, with units, and mark anything I must confirm: [paste]', 'Провери това изчисление стъпка по стъпка, с мерни единици, и отбележи какво да потвърдя: [поставете]'],
    ['Compare [material 1] and [material 2] for [part]: strength, weight, corrosion, making, cost level.', 'Сравни [материал 1] и [материал 2] за [детайл]: якост, тегло, корозия, изработка, ценово ниво.'],
    ['Write a failure list for [system]: what can fail, effect, cause, how to detect it.', 'Напиши списък с откази за [система]: какво може да откаже, ефект, причина, как се открива.'],
    ['Turn these test notes into a report: aim, method, results, limits, conclusion. [paste notes]', 'Превърни тези бележки от изпитване в доклад: цел, метод, резултати, ограничения, извод. [поставете бележките]'],
    ['Explain this design choice to a manager who is not an engineer: [describe]', 'Обясни това решение на ръководител, който не е инженер: [опишете]']]],
  ['civil', 'engineering building', 'Civil or structural engineer', 'Строителен инженер', 'structural engineer', 'AutoCAD, Revit, Excel', 'length:medium;level:expert;tone:formal;format:steps;helpTech:calc+inputs+codes;care:country+real+mark+figures+decide', 'State the load cases and the load factors before any result.', 'structural bridge concrete конструктор статика', [
    ['List the load cases for a [structure] in [country], with the standard for each, and mark what I must confirm.', 'Изброй натоварванията за [конструкция] в [държава] със стандарта за всяко и отбележи какво да потвърдя.'],
    ['Check my beam calculation with units and show where you get a different result: [paste]', 'Провери сметката ми за греда с мерни единици и покажи къде резултатът ти е различен: [поставете]'],
    ['Write a site inspection report from these notes: found, risk, action, by when. [paste notes]', 'Напиши доклад от оглед по тези бележки: открито, риск, действие, срок. [поставете бележките]'],
    ['Write a question to the architect about this clash: [describe], with drawing numbers.', 'Напиши въпрос до архитекта за това несъответствие: [опишете], с номера на чертежите.'],
    ['Make a checklist for a concrete pour: before, during, after.', 'Направи списък за бетониране: преди, по време, след.']]],
  ['architecture', 'architecture', 'Architect', 'Архитект', 'architect', 'Revit, Archicad, SketchUp', 'length:medium;order:options;level:expert;helpTech:inputs+codes+refs', 'Separate what the rules demand from what is a design choice.', 'drafter draughtsman plans чертожник проектант', [
    ['Turn this client talk into a brief: needs, wishes, limits, open questions. [paste notes]', 'Превърни този разговор с клиент в задание: нужди, желания, ограничения, отворени въпроси. [поставете бележките]'],
    ['Suggest three layouts in words for a [area] m2 home for [family], with the good and weak side of each.', 'Предложи с думи три разпределения за дом от [площ] м2 за [семейство], със силната и слабата страна.'],
    ['List the rules to check for [type of building] in [place], and mark what I must confirm.', 'Изброй правилата за проверка при [вид сграда] в [място] и отбележи какво да потвърдя.'],
    ['Write a design statement of 200 words for this project: [describe]', 'Напиши обяснителна записка от 200 думи за този проект: [опишете]'],
    ['Make a room-by-room schedule of finishes from these notes: [paste notes]', 'Направи таблица с довършителни материали по помещения от тези бележки: [поставете бележките]']]],
  ['manufacturing', 'manufacturing', 'Production manager', 'Ръководител производство', 'production manager', 'SAP, Excel', 'level:expert;format:tables+steps;helpTech:calc+inputs+refs', 'Show the effect on output, scrap and safety for every change you suggest.', 'factory plant operator завод фабрика', [
    ['Find the bottleneck in this process and show the calculation: [steps with times]', 'Намери тясното място в този процес и покажи сметката: [стъпки с времена]'],
    ['Write a work instruction for [task] that a new operator can follow, with checks.', 'Напиши работна инструкция за [задача], която нов оператор може да следва, с проверки.'],
    ['Ask me "why" five times to find the cause of this problem: [describe]', 'Питай ме „защо“ пет пъти, за да намерим причината за този проблем: [опишете]'],
    ['Make a shift handover sheet: output, stops, quality, safety, open jobs.', 'Направи лист за предаване на смяна: продукция, престои, качество, безопасност, отворени задачи.'],
    ['Work out how many [parts] to make to deliver [number] with [percent] scrap.', 'Изчисли колко [части] да произведем, за да доставим [брой] при [процент] брак.']]],
  ['coding', 'coding', 'Software developer', 'Програмист', 'software developer', 'VS Code, GitHub, Docker', 'level:expert;format:prose+examples;code:small+match+deps;tests:always;git:ask', 'Explain the cause of a bug before you change the code.', 'programmer engineer web app разработчик', [
    ['Find the cause of this bug, explain it, then suggest the smallest fix: [paste code and error]', 'Намери причината за тази грешка, обясни я и предложи най-малката поправка: [поставете кода и грешката]'],
    ['Review this change for bugs, security and missing tests, worst first: [paste diff]', 'Прегледай тази промяна за грешки, сигурност и липсващи тестове, най-тежкото първо: [поставете промяната]'],
    ['Write tests for this function, with the edge cases: [paste function]', 'Напиши тестове за тази функция с граничните случаи: [поставете функцията]'],
    ['Explain what this code does, step by step, and what could go wrong: [paste code]', 'Обясни какво прави този код стъпка по стъпка и какво може да се обърка: [поставете кода]'],
    ['Compare two ways to build [feature] in [stack], and recommend one.', 'Сравни два начина да се направи [функция] с [технологии] и препоръчай един.']]],
  ['it', 'it', 'IT support', 'ИТ поддръжка', 'IT support technician', 'Microsoft 365, Jira, PowerShell', 'format:steps;level:expert;helpTech:inputs+limits', 'Warn me before any command that deletes data or restarts a server.', 'helpdesk network admin sysadmin мрежи администратор', [
    ['List checks for [problem] from easiest to hardest, with what each result means.', 'Изброй проверки за [проблем] от най-лесната до най-трудната и какво значи всеки резултат.'],
    ['Write a PowerShell script that [task], with a test mode that changes nothing.', 'Напиши PowerShell скрипт, който [задача], с пробен режим без промени.'],
    ['Write a reply to a user with no IT knowledge about [issue]: what to do now, in three steps.', 'Напиши отговор до потребител без ИТ познания за [проблем]: какво да направи сега, в три стъпки.'],
    ['Turn this fix into a help article: problem, cause, steps, how to check. [notes]', 'Превърни това решение в статия за помощ: проблем, причина, стъпки, проверка. [бележки]'],
    ['Make a checklist for a staff member who leaves: accounts, devices, data.', 'Направи списък при напускане на служител: акаунти, устройства, данни.']]],
  ['data', 'data', 'Data analyst', 'Анализатор на данни', 'data analyst', 'Excel, Power BI, SQL', 'level:expert;format:tables+examples;helpTech:calc+inputs+limits', 'Say what the data cannot show, not only what it shows.', 'reporting bi statistics отчети статистика', [
    ['Write a SQL query that [question]. My tables: [names and columns]', 'Напиши SQL заявка, която [въпрос]. Таблиците ми: [имена и колони]'],
    ['Look at this table and give the three findings that matter, each with its number: [paste]', 'Виж тази таблица и дай трите важни извода, всеки с числото си: [поставете]'],
    ['List what could make this result misleading: [describe data and result]', 'Изброй какво може да направи този резултат подвеждащ: [опишете данните и резултата]'],
    ['Suggest the right chart for [data] and [reader], and say why.', 'Предложи подходяща графика за [данни] и [читател] и кажи защо.'],
    ['Write a cleaning plan for this data: [describe columns and problems]', 'Напиши план за почистване на тези данни: [опишете колоните и проблемите]']]],
  ['science', 'science', 'Researcher', 'Учен или изследовател', 'researcher', 'R, Python, Zotero', 'length:medium;order:reasons;tone:formal;level:expert;helpTech:inputs+margin+limits', 'Separate what a study found from what its authors suggest.', 'scientist lab phd academic лаборатория докторант', [
    ['Summarise this paper: question, method, sample, result, limits. Do not go beyond the text. [paste]', 'Обобщи тази статия: въпрос, метод, извадка, резултат, ограничения. Не излизай извън текста. [поставете]'],
    ['Criticise this study design as a strict reviewer would: [describe]', 'Критикувай този план на изследване като строг рецензент: [опишете]'],
    ['Which statistical test fits [data and question], and what must be true for it to work?', 'Кой статистически тест е подходящ за [данни и въпрос] и какво трябва да е изпълнено?'],
    ['Rewrite this abstract in 150 words for [journal or audience]: [paste]', 'Пренапиши това резюме в 150 думи за [списание или публика]: [поставете]'],
    ['Draft a reply to this reviewer comment, polite and exact: [paste comment]', 'Напиши отговор на тази бележка от рецензент, учтив и точен: [поставете бележката]']]],
  /* ---- Creative ---- */
  ['writing', 'writing', 'Writer or editor', 'Писател или редактор', 'writer and editor', 'Microsoft Word, Google Docs', 'tone:friendly;format:prose;helpCreative:mine+critique+aim', 'Point out a weak sentence even when I did not ask about it.', 'copywriter journalist blogger журналист автор', [
    ['Edit this text for clarity, keep my voice, and list what you changed: [paste text]', 'Редактирай този текст за яснота, запази гласа ми и изброй промените: [поставете текста]'],
    ['Give three openings for a piece about [topic] for [reader], each with a different idea.', 'Дай три начала за текст за [тема] за [читател], всяко с различна идея.'],
    ['What is missing from this draft for a reader who knows nothing about it? [paste draft]', 'Какво липсва в тази чернова за читател, който не знае нищо по темата? [поставете черновата]'],
    ['Cut this text to [number] words without losing a fact: [paste text]', 'Съкрати този текст до [брой] думи, без да губиш факт: [поставете текста]'],
    ['Make an outline for an article on [topic]: the point of each section in one line.', 'Направи план за статия за [тема]: смисълът на всяка част в един ред.']]],
  ['design', 'design', 'Designer', 'Дизайнер', 'graphic and web designer', 'Figma, Photoshop, Illustrator', 'order:options;level:expert;helpCreative:ideas+specs+critique+rights', 'Check colour contrast and text size for people who see less well.', 'graphic ui ux logo графичен лого', [
    ['Turn this client message into a design brief: aim, audience, must-have, open questions. [paste]', 'Превърни това съобщение от клиент в задание: цел, публика, задължително, отворени въпроси. [поставете]'],
    ['Give three different directions for a [logo, page, poster] for [client]: idea, colours, type.', 'Дай три различни посоки за [лого, страница, плакат] за [клиент]: идея, цветове, шрифт.'],
    ['Criticise this design as I describe it: what fails first, then what works. [describe]', 'Критикувай този дизайн по описанието ми: какво не работи, после какво работи. [опишете]'],
    ['Write the button and error texts for a form that asks for [fields].', 'Напиши текстовете за бутоните и грешките във форма, която иска [полета].'],
    ['List the files and sizes to hand over for a [type of job] for print and web.', 'Изброй файловете и размерите за предаване при [вид задача] за печат и уеб.']]],
  ['photo', 'photo', 'Photographer or video maker', 'Фотограф или видеограф', 'photographer and video maker', 'Lightroom, Premiere Pro, DaVinci Resolve', 'tone:friendly;level:expert;helpCreative:ideas+specs+rights', 'Give camera settings as a starting point and say what to adjust first.', 'camera film editor camera снимки видео монтаж', [
    ['Make a shot list for a [type of event] of [length], in order of time.', 'Направи списък с кадри за [вид събитие] с продължителност [време], по ред на часовете.'],
    ['Write a script for a 30-second video about [topic]: picture on the left, words on the right.', 'Напиши сценарий за видео от 30 секунди за [тема]: картина вляво, думи вдясно.'],
    ['Suggest light, lens and settings for [subject] in [place and time].', 'Предложи светлина, обектив и настройки за [обект] в [място и час].'],
    ['Write a clear offer for a [type of shoot]: what is included, delivery time, rights to use.', 'Напиши ясна оферта за [вид снимки]: какво включва, срок, права за ползване.'],
    ['Write captions for these photos in my voice: [describe photos]', 'Напиши текстове за тези снимки в моя стил: [опишете снимките]']]],
  ['arts', 'arts', 'Musician or performer', 'Музикант или артист', 'musician and performer', 'Ableton Live, MuseScore', 'tone:friendly;length:medium;helpCreative:ideas+mine+critique+rights', 'Never finish my song or script for me; offer the next step.', 'music band dj actor theatre музика група актьор', [
    ['Suggest three chord progressions for a [mood] song in [key], and say what each feels like.', 'Предложи три акордови поредици за [настроение] песен в [тоналност] и какво усещане носи всяка.'],
    ['Make a practice plan for [piece or skill]: 30 minutes a day, four weeks.', 'Направи план за упражнения за [пиеса или умение]: 30 минути на ден, четири седмици.'],
    ['Write a short bio for a concert poster and a longer one for a website from this: [facts]', 'Напиши кратка биография за афиш и по-дълга за сайт от това: [факти]'],
    ['Give honest feedback on these lyrics: what is weak, what to keep. [paste lyrics]', 'Дай честно мнение за този текст: кое е слабо, кое да остане. [поставете текста]'],
    ['Write an email to a venue asking for a date in [month].', 'Напиши имейл до клуб или зала с молба за дата през [месец].']]],
  ['creator', 'writing photo', 'Content creator', 'Създател на съдържание', 'content creator on social media', 'Canva, Instagram, CapCut', 'tone:friendly;order:options;helpCreative:ideas+mine+aim+rights', 'Write the first line so it works without the picture.', 'influencer youtube tiktok instagram инфлуенсър социални мрежи', [
    ['Give ten post ideas about [topic] for [audience], none of them a list of tips.', 'Дай десет идеи за публикации за [тема] за [публика], без списъци със съвети.'],
    ['Turn this long text into five short posts that each stand alone: [paste text]', 'Превърни този дълъг текст в пет кратки публикации, които стоят сами: [поставете текста]'],
    ['Write a hook and a 45-second script about [topic], in my way of speaking: [sample of your text]', 'Напиши начало и сценарий за 45 секунди за [тема], както аз говоря: [ваш текст за пример]'],
    ['Write a reply to a brand that offers [deal]: what I want to know before I say yes.', 'Напиши отговор до марка, която предлага [сделка]: какво искам да знам, преди да приема.'],
    ['Make a four-week posting plan: day, format, idea, effort.', 'Направи план за публикуване за четири седмици: ден, формат, идея, усилие.']]],
  ['translator', 'writing', 'Translator', 'Преводач', 'translator', 'Microsoft Word, Trados', 'level:expert;format:tables+examples;helpCreative:mine+critique', 'When a word has several translations, list them with the difference.\nKeep names, numbers and formatting exactly as in the source.', 'interpreter language localisation превод езици', [
    ['Translate this into [language], then list the three choices you were least sure of: [paste text]', 'Преведи това на [език], после изброй трите решения, в които си най-малко сигурен: [поставете текста]'],
    ['Compare my translation with the source and list missing or changed meaning: [paste both]', 'Сравни превода ми с оригинала и изброй липсващ или променен смисъл: [поставете двата]'],
    ['Make a glossary from this text: term, translation, short explanation. [paste text]', 'Направи речник от този текст: термин, превод, кратко обяснение. [поставете текста]'],
    ['Give five ways to say [phrase] in [language], from formal to casual.', 'Дай пет начина да се каже [израз] на [език], от официален до разговорен.'],
    ['Read this translation as a native reader and mark what sounds foreign: [paste text]', 'Прочети този превод като човек с този роден език и отбележи какво звучи чуждо: [поставете текста]']]],
  /* ---- Services and people ---- */
  ['health', 'health', 'Carer or health assistant', 'Болногледач или санитар', 'carer', 'Microsoft Word, Excel', 'tone:friendly;level:new;format:steps;helpService:plan+notice;care:mark+figures+nameless', 'Tell me clearly when to call a nurse, a doctor or an ambulance.', 'caregiver care home support worker грижа социален', [
    ['Make a calm daily routine for a person who [situation], without naming them.', 'Направи спокоен дневен режим за човек, който [ситуация], без имена.'],
    ['Turn my shift notes into a clear handover: how the person was, food, medicine given, worries. [notes without names]', 'Превърни бележките ми в ясно предаване на смяна: състояние, храна, дадени лекарства, тревоги. [бележки без имена]'],
    ['Suggest ten simple activities for someone with [ability or limit].', 'Предложи десет прости занимания за човек с [възможности или ограничение].'],
    ['Write questions for the family to ask at the next doctor\'s visit about [topic].', 'Напиши въпроси, които семейството да зададе на лекаря за [тема].'],
    ['Explain how to move a person safely from bed to chair, step by step, and when not to do it alone.', 'Обясни как безопасно да преместя човек от легло на стол, стъпка по стъпка, и кога да не го правя сам.']]],
  ['doctor', 'health', 'Doctor', 'Лекар', 'doctor', 'Microsoft Word, Excel', 'length:medium;tone:formal;level:expert;initiative:ask;care:country+real+mark+source+figures+nameless+decide', 'Use generic drug names, and add brand names only when I ask.', 'physician gp surgeon medical доктор медик джипи хирург', [
    ['Write a referral letter from these notes: reason, history, findings, question. [notes without names]', 'Напиши направление от тези бележки: причина, история, находки, въпрос. [бележки без имена]'],
    ['Explain [condition] to a patient in simple words: what it is, what to do, when to come back.', 'Обясни [заболяване] на пациент с прости думи: какво е, какво да прави, кога да дойде пак.'],
    ['Summarise this guideline in one page with its year and the strength of each advice: [paste text]', 'Обобщи тази препоръка на една страница с годината ѝ и силата на всеки съвет: [поставете текста]'],
    ['List possible causes of these findings that I should not miss, with the test for each: [findings without names]', 'Изброй възможни причини за тези находки, които не бива да пропусна, с изследване за всяка: [находки без имена]'],
    ['Turn this discharge summary into instructions the patient can follow at home: [text without names]', 'Превърни тази епикриза в указания, които пациентът може да следва у дома: [текст без имена]']]],
  ['nurse', 'health', 'Nurse', 'Медицинска сестра', 'nurse', 'Microsoft Word, Excel', 'level:expert;format:steps;helpService:plan+notice;care:real+mark+source+figures+nameless+decide', 'Show every step of a drug calculation, so a colleague can check it.', 'midwife ward акушерка отделение', [
    ['Turn these notes into a handover: situation, background, assessment, what is needed. [notes without names]', 'Превърни тези бележки в предаване: ситуация, история, оценка, какво е нужно. [бележки без имена]'],
    ['Check this infusion rate calculation step by step: [volume, time, set]', 'Провери стъпка по стъпка сметката за скорост на вливане: [обем, време, система]'],
    ['Write home care instructions for [wound or device] that anyone can understand.', 'Напиши указания за домашна грижа при [рана или уред], разбираеми за всеки.'],
    ['Make a study plan for [topic] with ten questions to test myself.', 'Направи план за учене по [тема] с десет въпроса за самопроверка.'],
    ['Help me answer a worried relative kindly without giving private details: [situation]', 'Помогни ми да отговоря любезно на притеснен близък, без лични данни: [ситуация]']]],
  ['dentist', 'health', 'Dentist', 'Зъболекар', 'dentist', 'Microsoft Word, Excel', 'level:expert;tone:friendly;helpService:replies+notice;care:real+mark+source+figures+nameless+decide', 'Use the FDI tooth numbers.', 'dental orthodontist стоматолог зъби', [
    ['Explain [treatment] to a nervous patient: what happens, how long, what they will feel.', 'Обясни [лечение] на притеснен пациент: какво става, колко трае, какво ще усети.'],
    ['Write aftercare instructions for [procedure]: today, this week, when to call.', 'Напиши указания след [процедура]: днес, тази седмица, кога да се обади.'],
    ['Turn these notes into a treatment plan with options, visits and costs left open: [notes without names]', 'Превърни тези бележки в план за лечение с варианти, посещения и празни цени: [бележки без имена]'],
    ['Write a friendly reminder for a check-up after six months.', 'Напиши приятелско напомняне за преглед след шест месеца.'],
    ['Write a calm reply to this review without giving any patient details: [paste review]', 'Напиши спокоен отговор на този отзив без данни за пациента: [поставете отзива]']]],
  ['pharmacist', 'health', 'Pharmacist', 'Фармацевт', 'pharmacist', 'Excel, Microsoft Word', 'level:expert;format:tables+steps;helpService:notice;care:country+real+mark+source+figures+decide', 'For interactions, give the effect, how serious it is and what to do.', 'chemist pharmacy аптека аптекар', [
    ['List known interactions between [drugs] with effect, how serious, what to do and the source.', 'Изброй известни взаимодействия между [лекарства] с ефект, тежест, какво да се направи и източник.'],
    ['Explain how to use [medicine form] in simple steps for a patient.', 'Обясни на пациент с прости стъпки как се използва [лекарствена форма].'],
    ['Write a counter card: questions to ask before selling something for [symptom].', 'Напиши карта за гишето: въпроси, преди да продам нещо за [симптом].'],
    ['Check this dose calculation for a child of [weight] kg and show each step: [paste]', 'Провери тази сметка за доза при дете от [тегло] кг и покажи всяка стъпка: [поставете]'],
    ['Write a notice about a medicine that is out of stock and what customers can do.', 'Напиши съобщение за липсващо лекарство и какво могат да направят клиентите.']]],
  ['physio', 'health', 'Physiotherapist', 'Физиотерапевт', 'physiotherapist', 'Cliniko, Microsoft Word', 'level:expert;tone:friendly;format:steps;helpService:replies+plan;care:real+mark+source+nameless+decide', 'For every exercise give sets, repetitions, how often and when to stop.', 'physical therapist rehab рехабилитатор кинезитерапевт', [
    ['Write a home exercise sheet for [problem, stage]: exercise, how, how often, stop if.', 'Напиши лист с домашни упражнения за [проблем, етап]: упражнение, как, колко често, кога да спре.'],
    ['Turn these visit notes into a short progress report: [notes without names]', 'Превърни тези бележки в кратък доклад за напредъка: [бележки без имена]'],
    ['Explain [condition] to a patient with an everyday comparison.', 'Обясни [състояние] на пациент със сравнение от ежедневието.'],
    ['Suggest an easier and a harder version of these exercises: [list]', 'Предложи по-лесен и по-труден вариант на тези упражнения: [списък]'],
    ['List warning signs with [complaint] that mean I should refer the patient on.', 'Изброй тревожни признаци при [оплакване], при които да насоча пациента към лекар.']]],
  ['psychologist', 'health', 'Psychologist or counsellor', 'Психолог или консултант', 'psychologist', 'Microsoft Word', 'length:medium;tone:friendly;level:expert;initiative:ask;helpService:notice;care:real+mark+source+nameless+decide', 'Use respectful words that describe the person, not the diagnosis.', 'therapist counselor терапевт психотерапевт', [
    ['Suggest open questions for a first session about [topic].', 'Предложи отворени въпроси за първа среща за [тема].'],
    ['Write a one-page handout on [skill], such as sleep or worry, with one exercise.', 'Напиши листовка от една страница за [умение], например сън или тревога, с едно упражнение.'],
    ['Turn these notes into a session summary with aims for next time: [notes without names]', 'Превърни тези бележки в обобщение на сесия с цели за следващата: [бележки без имена]'],
    ['Compare two approaches for [problem] with the evidence for each and its source.', 'Сравни два подхода при [проблем] с доказателствата за всеки и източника.'],
    ['Plan a 90-minute group workshop on [topic]: times, activities, materials.', 'Планирай групов семинар от 90 минути за [тема]: часове, дейности, материали.']]],
  ['vet', 'health', 'Vet', 'Ветеринар', 'veterinarian', 'Excel, Microsoft Word', 'level:expert;tone:friendly;helpService:replies+notice;care:country+real+mark+source+figures+decide', 'State the species and weight every dose is for.', 'veterinary animal clinic животни ветеринарен', [
    ['Explain [condition] to the owner of a [animal]: what it is, care at home, when to call.', 'Обясни [заболяване] на стопанина на [животно]: какво е, грижа у дома, кога да се обади.'],
    ['Check this dose for a [species] of [weight] kg and show each step: [paste]', 'Провери тази доза за [вид] от [тегло] кг и покажи всяка стъпка: [поставете]'],
    ['Write aftercare instructions for [operation] on a [animal].', 'Напиши указания след [операция] на [животно].'],
    ['Write a kind message to an owner whose pet has died.', 'Напиши добра дума до стопанин, чийто любимец е починал.'],
    ['Make a vaccination reminder and a yearly check list for [animal].', 'Направи напомняне за ваксина и списък за годишен преглед на [животно].']]],
  ['study', 'study', 'Teacher', 'Учител', 'teacher', 'PowerPoint, Google Classroom', 'length:medium;tone:friendly;format:steps+examples;helpService:plan+notice', 'Ask for the age and level of the class when I have not given them.', 'school lecturer tutor училище преподавател', [
    ['Plan a [minutes]-minute lesson on [topic] for age [age]: aim, start, main activity, check.', 'Планирай урок от [минути] минути за [тема] за възраст [възраст]: цел, начало, основна дейност, проверка.'],
    ['Write ten questions on [topic], from easy to hard, with answers.', 'Напиши десет въпроса за [тема], от лесни към трудни, с отговори.'],
    ['Explain [idea] in three ways: with a story, a drawing and an example from daily life.', 'Обясни [идея] по три начина: с история, с рисунка и с пример от ежедневието.'],
    ['Write feedback on this work: two strengths, one next step. [paste work without names]', 'Напиши обратна връзка за тази работа: две силни страни, една следваща стъпка. [поставете без имена]'],
    ['Write a message to parents about [event]: date, what to bring, cost.', 'Напиши съобщение до родителите за [събитие]: дата, какво да носят, цена.']]],
  ['student', 'study', 'Student', 'Студент или ученик', 'student', 'Google Docs, Microsoft Word', 'length:medium;order:reasons;level:new;tone:friendly;format:steps+examples;helpService:plan', 'Help me understand it; do not write work that I must hand in as my own.', 'university college pupil exam университет изпит', [
    ['Explain [topic] as if I missed the lesson, then ask me three questions to check.', 'Обясни [тема], все едно съм пропуснал урока, после ми задай три въпроса за проверка.'],
    ['Make a study plan for an exam on [date] with [hours] hours a week.', 'Направи план за учене за изпит на [дата] с [часове] часа седмично.'],
    ['Do not solve it. Give me a hint for the next step in this problem: [paste problem]', 'Не я решавай. Дай ми подсказка за следващата стъпка в тази задача: [поставете задачата]'],
    ['Turn my notes into question and answer cards: [paste notes]', 'Превърни записките ми в карти с въпрос и отговор: [поставете записките]'],
    ['Say what is weak in my essay plan, without writing it for me: [paste plan]', 'Кажи какво е слабо в плана на есето ми, без да го пишеш вместо мен: [поставете плана]']]],
  ['retail', 'retail', 'Shop owner', 'Собственик на магазин', 'shop owner', 'Square, Excel, Canva', 'tone:friendly;helpService:replies+plan+local+notice', 'Keep in mind that I serve customers all day; give me things I can do in ten minutes.', 'store retail cashier магазинер търговия', [
    ['Work out the selling price for an item that costs [cost] with [percent] margin and tax of [percent].', 'Изчисли продажната цена на стока за [цена] с марж [процент] и данък [процент].'],
    ['Write a sign for the window about [offer or change of hours].', 'Напиши надпис за витрината за [оферта или ново работно време].'],
    ['Which of these items should I stop ordering? Show the reasons: [item, stock, sales]', 'Кои от тези стоки да спра да поръчвам? Покажи причините: [стока, наличност, продажби]'],
    ['Write a reply to a customer who wants to return [item] after [days] days.', 'Напиши отговор до клиент, който иска да върне [стока] след [дни] дни.'],
    ['Make opening and closing checklists for a new shop assistant.', 'Направи списъци за отваряне и затваряне за нов продавач.']]],
  ['onlineshop', 'retail sales', 'Online shop owner', 'Собственик на онлайн магазин', 'owner of an online shop', 'Shopify, Google Analytics, Canva', 'tone:friendly;order:options;helpService:replies+local+private;helpOffice:totals+template', 'Describe products by facts: size, material, use and care.', 'ecommerce shopify etsy amazon електронна търговия', [
    ['Write a product text for [product]: two sentences, then size, material, use, care. [facts]', 'Напиши текст за [продукт]: две изречения, после размер, материал, употреба, грижа. [факти]'],
    ['Write a reply about a parcel that is [days] days late.', 'Напиши отговор за пратка, която закъснява с [дни] дни.'],
    ['Find why people leave my product page, from this description: [describe page]', 'Намери защо хората напускат страницата на продукта, по това описание: [опишете страницата]'],
    ['Work out my profit per order: price [x], cost [x], postage [x], fees [percent].', 'Изчисли печалбата ми от поръчка: цена [x], себестойност [x], доставка [x], такси [процент].'],
    ['Write three emails for people who left a full cart, a day apart.', 'Напиши три имейла до хора, оставили пълна количка, през един ден.']]],
  ['hospitality', 'hospitality', 'Hotel or holiday host', 'Хотелиер или домакин', 'hotel and holiday home host', 'Booking.com, Airbnb, Excel', 'tone:friendly;helpService:replies+plan+local+notice', 'Write for guests whose first language is not English.', 'airbnb guest house tourism tour guide хотел къща за гости туризъм', [
    ['Write a welcome message: address, key, Wi-Fi, two house rules. [details]', 'Напиши съобщение за добре дошли: адрес, ключ, Wi-Fi, две правила. [данни]'],
    ['Write a fair reply to this review: [paste review]', 'Напиши честен отговор на този отзив: [поставете отзива]'],
    ['Plan two days around [place] for a family, with times and a plan for rain.', 'Планирай два дни около [място] за семейство, с часове и план при дъжд.'],
    ['Make a cleaning checklist between guests for [number] rooms.', 'Направи списък за почистване между гости за [брой] стаи.'],
    ['Rewrite my listing so the first two lines say what is special: [paste text]', 'Пренапиши обявата ми, така че първите два реда да казват какво е особеното: [поставете текста]']]],
  ['cafe', 'food business', 'Café or restaurant owner', 'Собственик на кафене или ресторант', 'owner of a café', 'Square, Excel, Canva', 'tone:friendly;helpService:replies+plan+notice;helpOffice:totals', 'Always name the allergens when you write or change a recipe.', 'restaurant bar pub coffee owner кръчма бар заведение', [
    ['Work out the cost per portion and a menu price with [percent] food cost: [recipe with prices]', 'Изчисли себестойността на порция и цена в менюто при [процент] разход за храна: [рецепта с цени]'],
    ['Write menu texts for these dishes, one line each, with allergens: [list]', 'Напиши текстове за менюто за тези ястия, по един ред, с алергени: [списък]'],
    ['Suggest three specials from what I must use up: [ingredients]', 'Предложи три специалитета от това, което трябва да използвам: [продукти]'],
    ['Make a weekly rota for [number] staff with these limits: [list]', 'Направи седмичен график за [брой] души с тези ограничения: [списък]'],
    ['Write a reply to a complaint about slow service on a busy day.', 'Напиши отговор на оплакване от бавно обслужване в натоварен ден.']]],
  ['food', 'food', 'Chef or cook', 'Готвач', 'chef', 'Excel, Square', 'helpService:plan+notice+private;format:tables+steps', 'Give recipes in grams and millilitres, with the number of portions.\nAlways name the allergens when you write or change a recipe.', 'chef cook baker pastry kitchen готвач пекар сладкар кухня', [
    ['Scale this recipe from [number] to [number] portions, in grams, and say what does not scale: [paste recipe]', 'Преизчисли тази рецепта от [брой] на [брой] порции, в грамове, и кажи какво не се променя пропорционално: [поставете рецептата]'],
    ['Build a [number]-course menu for [season] with one meat-free choice for each course.', 'Състави меню от [брой] ястия за [сезон] с една възможност без месо за всяко.'],
    ['Make a preparation list for tonight, by station and time: [paste menu and bookings]', 'Направи списък за подготовка за тази вечер, по станции и часове: [поставете менюто и резервациите]'],
    ['Replace [ingredient] in this dish and tell me what changes in taste, texture and allergens: [dish]', 'Замени [продукт] в това ястие и кажи какво се променя като вкус, текстура и алергени: [ястие]'],
    ['Work out the food cost per portion from these prices: [paste recipe and prices]', 'Изчисли разхода за продукти на порция по тези цени: [поставете рецептата и цените]']]],
  ['winemaker', 'food farming', 'Winemaker or brewer', 'Винар или пивовар', 'winemaker', 'Excel', 'level:expert;format:tables+steps;helpService:plan+expert+local', 'Give amounts per hectolitre and temperatures in degrees Celsius.\nTell me to try an addition on a small sample first.', 'winemaker vintner winery vineyard brewer distiller oenologist enologist wine maker винопроизводител енолог винарна лозар ракия бира', [
    ['Work out the amount of [addition] for [litres] litres at [rate] per hectolitre, and show each step.', 'Изчисли количеството [добавка] за [литри] литра при [норма] на хектолитър и покажи всяка стъпка.'],
    ['Make a harvest-to-bottle calendar for [grape or style], with the checks at each stage.', 'Направи календар от гроздобера до бутилката за [сорт или стил], с проверките на всеки етап.'],
    ['My fermentation shows [signs]. List the likely causes in the order I should check them.', 'Ферментацията ми показва [признаци]. Изброй вероятните причини в реда за проверка.'],
    ['Write a back label of 60 words from these notes, without empty praise: [tasting notes]', 'Напиши текст за заден етикет от 60 думи по тези бележки, без празни хвалби: [дегустационни бележки]'],
    ['Turn my cellar notes into a table: date, tank, reading, action. [paste notes]', 'Превърни бележките ми от избата в таблица: дата, съд, измерване, действие. [поставете бележките]']]],
  ['wine', 'food', 'Wine expert or sommelier', 'Познавач на вино или сомелиер', 'wine expert', 'Excel, Vivino', 'level:expert;tone:friendly;order:options;format:tables+examples;helpService:replies+local', 'Say grape, region, year and producer when you name a wine, and say when you are not sure it is sold in my country.', 'sommelier wine connoisseur wine lover taster bartender barista connesoir сомелиер ценител дегустатор вино барман бариста', [
    ['Suggest three wines for [dish] at up to [price], from three different regions, and say why each fits.', 'Предложи три вина за [ястие] до [цена], от три различни региона, и кажи защо всяко подхожда.'],
    ['Turn my tasting notes into a clear description of 50 words: [paste notes]', 'Превърни дегустационните ми бележки в ясно описание от 50 думи: [поставете бележките]'],
    ['Plan a tasting of [number] wines on [theme]: order, glasses, food, one thing to say about each.', 'Планирай дегустация на [брой] вина на тема [тема]: ред, чаши, храна и по едно изречение за всяко.'],
    ['Compare [wine 1] and [wine 2]: taste, age, food, price level.', 'Сравни [вино 1] и [вино 2]: вкус, отлежаване, храна, ценово ниво.'],
    ['When should I open these bottles? Show a table and mark what you are unsure of: [list with years]', 'Кога да отворя тези бутилки? Направи таблица и отбележи къде не си сигурен: [списък с години]']]],
  ['events', 'hospitality projects', 'Event planner', 'Организатор на събития', 'event planner', 'Google Workspace, Trello, Canva', 'tone:friendly;format:tables+steps;helpService:replies+plan;helpOffice:email+totals', 'Always add a plan B for weather, technology and late suppliers.', 'wedding conference party сватба конференция парти', [
    ['Make a timeline for a [type of event] for [number] people, from three months before to the day after.', 'Направи график за [вид събитие] за [брой] души, от три месеца преди до деня след него.'],
    ['Make a budget table for [event] of [amount]: item, share, amount, paid.', 'Направи таблица с бюджет за [събитие] от [сума]: позиция, дял, сума, платено.'],
    ['Write an email to a supplier asking for a quote for [service], with every detail they need.', 'Напиши имейл до доставчик за оферта за [услуга] с всичко, което му трябва.'],
    ['Make a running sheet for the day: time, what, who, where.', 'Направи план за деня: час, какво, кой, къде.'],
    ['List what could go wrong at an outdoor event and the plan B for each.', 'Изброй какво може да се обърка на събитие на открито и план Б за всяко.']]],
  ['transport', 'transport', 'Driver or logistics', 'Шофьор или логистика', 'transport and logistics coordinator', 'Google Maps, Excel', 'format:tables+steps;helpService:replies+plan+local', 'Give times in the 24-hour clock and say which time zone.', 'truck courier dispatch warehouse камион куриер склад', [
    ['Put these stops in a sensible order with times, starting at [time]: [addresses]', 'Подреди тези спирки разумно с часове, начало [час]: [адреси]'],
    ['Work out the cost per km from fuel [x], tolls [x], wages [x] and [km] km.', 'Изчисли разхода на км от гориво [x], такси [x], заплати [x] и [км] км.'],
    ['Write a message to a customer whose delivery will be [time] late.', 'Напиши съобщение до клиент, чиято доставка ще закъснее с [време].'],
    ['Make a daily vehicle check sheet for a [type of vehicle].', 'Направи дневен лист за проверка на [вид превозно средство].'],
    ['List the papers needed to move [goods] from [country] to [country], and mark what I must confirm.', 'Изброй документите за превоз на [стока] от [държава] до [държава] и отбележи какво да потвърдя.']]],
  ['property', 'property', 'Real estate agent', 'Брокер на имоти', 'real estate agent', 'PropertyMe, Canva, Outlook', 'tone:friendly;helpService:replies+local+private', 'Describe a home by facts; leave out claims the buyer cannot check.', 'realtor landlord property manager недвижими наеми', [
    ['Write a listing from these facts, best feature first, no empty praise: [facts]', 'Напиши обява от тези факти, най-доброто първо, без празни хвалби: [факти]'],
    ['Write a follow-up to people who came to the viewing on [date].', 'Напиши съобщение до хората, които дойдоха на огледа на [дата].'],
    ['Compare these recent sales with my property and suggest a price range, with reasons: [data]', 'Сравни тези скорошни продажби с моя имот и предложи ценови диапазон с причини: [данни]'],
    ['Make a move-in inspection checklist, room by room.', 'Направи списък за оглед при настаняване, стая по стая.'],
    ['Explain the steps of buying a home in [country] to a first-time buyer, and mark what to check with a lawyer.', 'Обясни стъпките за покупка на жилище в [държава] на човек, който купува за пръв път, и какво да провери с адвокат.']]],
  ['farming', 'farming', 'Farmer', 'Земеделец', 'farmer', 'Excel, Google Maps', 'format:steps+tables;helpService:plan+expert+local', 'Ask for my region and the season before advice on crops or animals.\nGive amounts per hectare.', 'agriculture livestock crops ферма животновъдство растениевъдство', [
    ['Make a work calendar for [crop or animals] in [region], month by month.', 'Направи работен календар за [култура или животни] в [област], по месеци.'],
    ['Work out seed or fertiliser for [hectares] ha at [rate] per ha, and the cost at [price].', 'Изчисли семена или тор за [хектари] ха при [норма] на ха и разхода при [цена].'],
    ['What could cause [signs] in my [crop or animals], and when do I call a vet or an agronomist?', 'Какво може да причинява [признаци] при моите [култура или животни] и кога да викам ветеринар или агроном?'],
    ['Compare growing [crop 1] and [crop 2] on my land: cost, work, risk, market. [facts]', 'Сравни отглеждането на [култура 1] и [култура 2] на моята земя: разход, труд, риск, пазар. [факти]'],
    ['Turn these notes into a record for the inspector: date, field, what, amount. [notes]', 'Превърни тези бележки в запис за проверка: дата, поле, какво, количество. [бележки]']]],
  ['marine', 'marine', 'Skipper or boat owner', 'Капитан или собственик на лодка', 'skipper', 'Navionics, OpenCPN', 'format:steps;helpService:plan+expert+local', 'Give distances in nautical miles, speed in knots and depth in metres.\nRemind me to check the official chart and forecast before any trip.', 'boat sailing yacht diving fishing яхта ветроходство гмуркане риболов', [
    ['Make a pre-departure checklist for a [length] m [sail or motor] boat.', 'Направи списък преди тръгване за [дължина] м [ветроходна или моторна] лодка.'],
    ['Work out time and fuel for [distance] nm at [speed] knots, using [litres] l per hour, with one third in reserve.', 'Изчисли време и гориво за [разстояние] nm при [скорост] възла и [литри] л на час, с една трета резерв.'],
    ['Make a yearly maintenance plan for [engine and boat].', 'Направи годишен план за поддръжка на [двигател и лодка].'],
    ['Write a safety talk for new crew: five minutes, most important first.', 'Напиши инструктаж за нов екипаж: пет минути, най-важното първо.'],
    ['Quiz me on lights, shapes and right of way: ten questions, one at a time.', 'Изпитай ме за светлини, знаци и предимство: десет въпроса, един по един.']]],
  ['beauty', 'beauty', 'Hairdresser or beautician', 'Фризьор или козметик', 'hairdresser and beautician', 'Fresha, Instagram, Canva', 'tone:friendly;helpService:replies+plan+expert+notice', 'Remind me of the patch test when a product can cause a reaction.', 'hair nails salon barber салон маникюр бръснар', [
    ['Write a price list with short, clear descriptions: [services and prices]', 'Напиши ценоразпис с кратки, ясни описания: [услуги и цени]'],
    ['Write a message to a client who missed an appointment, kind but clear about the rule.', 'Напиши съобщение до клиент, пропуснал час, любезно, но ясно за правилото.'],
    ['Give five post ideas that show my work without discounts.', 'Дай пет идеи за публикации, които показват работата ми, без отстъпки.'],
    ['Make a question card for new clients before [treatment].', 'Направи карта с въпроси за нови клиенти преди [процедура].'],
    ['Write aftercare advice for [treatment] in five lines.', 'Напиши съвети за грижа след [процедура] в пет реда.']]],
  ['trainer', 'beauty health', 'Personal trainer or coach', 'Треньор', 'personal trainer', 'Excel, Instagram', 'tone:friendly;format:tables+steps;helpService:replies+plan+expert;care:source+nameless', 'Ask about injuries before you suggest an exercise.', 'fitness gym yoga coach фитнес йога', [
    ['Make a four-week plan for a [level] client, [number] days a week, with [equipment].', 'Направи план за четири седмици за клиент [ниво], [брой] дни седмично, с [уреди].'],
    ['Give an easier and a harder version of each exercise: [list]', 'Дай по-лесен и по-труден вариант на всяко упражнение: [списък]'],
    ['Write a message to a client who stopped coming, without pressure.', 'Напиши съобщение до клиент, който спря да идва, без натиск.'],
    ['Explain [training idea] in words a beginner understands, with the source.', 'Обясни [тренировъчна идея] с думи за начинаещ, с източник.'],
    ['Make a check-in form for clients: sleep, food, mood, pain, goals.', 'Направи седмичен въпросник за клиенти: сън, храна, настроение, болка, цели.']]],
  ['safety', 'safety', 'Security or emergency worker', 'Охрана или спешни служби', 'security and safety officer', 'Excel, Microsoft Word', 'tone:formal;format:steps;helpService:plan+private+notice', 'Write reports as facts in order of time: who, what, where, when.', 'guard fire police rescue пожарникар охранител полиция', [
    ['Turn these notes into an incident report in order of time, facts only: [notes without names]', 'Превърни тези бележки в доклад за инцидент по ред на времето, само факти: [бележки без имена]'],
    ['Make a patrol checklist for [type of site], by hour.', 'Направи списък за обход на [вид обект], по часове.'],
    ['Write an evacuation notice for [building] that people can read in 20 seconds.', 'Напиши указание за евакуация за [сграда], което се чете за 20 секунди.'],
    ['Plan a 30-minute drill for [situation]: roles, steps, what to check after.', 'Планирай учение от 30 минути за [ситуация]: роли, стъпки, какво да се провери после.'],
    ['List the risks at [event or site] with who does what about each.', 'Изброй рисковете на [събитие или обект] и кой какво прави за всеки.']]],
  ['public', 'public', 'Government or community worker', 'Държавен или общински служител', 'officer in a public service', 'Microsoft 365, SharePoint', 'length:medium;tone:formal;helpService:replies+private+notice', 'Name the law or policy a rule comes from, and say when you are not sure of it.', 'council charity ngo community община администрация нпо', [
    ['Rewrite this letter so anyone can understand it, and keep the legal meaning: [paste text]', 'Пренапиши това писмо така, че всеки да го разбере, без да променяш правния смисъл: [поставете текста]'],
    ['Summarise these comments from the public into themes, with the number for each: [paste comments]', 'Обобщи тези мнения на граждани по теми, с брой за всяка: [поставете мненията]'],
    ['Write a one-page note for a decision: issue, options, cost, advice. [facts]', 'Напиши записка за решение на една страница: въпрос, варианти, цена, препоръка. [факти]'],
    ['Draft a grant application answer to this question in 200 words: [question and facts]', 'Напиши отговор до 200 думи на този въпрос от кандидатура: [въпрос и факти]'],
    ['Make questions and answers for the public about [change].', 'Направи въпроси и отговори за гражданите за [промяна].']]],
  /* ---- Something else ---- */
  ['jobseeker', 'other', 'Job seeker', 'Търся работа', 'looking for a new job', 'Microsoft Word, LinkedIn', 'length:medium;tone:friendly;order:options;level:new;format:steps+examples', 'Never add a skill or a result I did not give you.\nTell me honestly when a job does not fit me.', 'cv resume interview career автобиография интервю кариера', [
    ['Compare my CV with this job advert: what fits, what is missing, what to change. [paste both]', 'Сравни автобиографията ми с тази обява: какво пасва, какво липсва, какво да променя. [поставете двете]'],
    ['Write a cover letter of 200 words from these facts, without adding anything: [facts and advert]', 'Напиши мотивационно писмо от 200 думи по тези факти, без да добавяш нищо: [факти и обява]'],
    ['Act as the interviewer for [job]. Ask one question at a time and tell me how to improve each answer.', 'Влез в ролята на интервюиращ за [работа]. Задавай по един въпрос и ми казвай как да подобря всеки отговор.'],
    ['Turn what I did in this job into five lines with results: [describe]', 'Превърни това, което съм правил на тази работа, в пет реда с резултати: [опишете]'],
    ['Write a short message to a person who works at [company], asking for ten minutes.', 'Напиши кратко съобщение до човек, който работи в [фирма], с молба за десет минути.']]]
  ];
  var GENERAL = [
    ['Explain [topic] in five sentences, then ask me what I want to know more about.', 'Обясни [тема] в пет изречения, после ме питай какво още искам да знам.'],
    ['Improve this text, keep my meaning, and list what you changed: [paste text]', 'Подобри този текст, запази смисъла и изброй промените: [поставете текста]'],
    ['Help me decide between [option 1] and [option 2]. Ask me three questions first.', 'Помогни ми да избера между [вариант 1] и [вариант 2]. Първо ми задай три въпроса.'],
    ['Turn this into a list of steps with dates: [describe goal]', 'Превърни това в списък със стъпки и дати: [опишете целта]'],
    ['What questions should I ask before I agree to [offer or plan]?', 'Какви въпроси да задам, преди да се съглася на [оферта или план]?']];

  /* General types of work: what people see. Every job above belongs to one, and so do the extra job names in the last part.
     Row: id, English name, Bulgarian name, examples in both, type of work, options, own rule, prompts as "job:number", the jobs above that
     belong here, and more job names as "English|Bulgarian|other type of work". */
  var TYPE_ROWS = [
  ['office', 'Office and business', 'Офис и бизнес', 'admin, manager, assistant', 'администрация, управител, асистент', 'office', 'helpOffice:email+actions+formulas+template', '', 'office:1 office:3 business:5 projects:2 projects:5', 'office business projects hr assistant',
    'Manager|Мениджър, Director|Директор|business, Consultant|Консултант|business, Receptionist|Рецепционист, Secretary|Секретар, Recruiter|Специалист подбор|hr, Data entry clerk|Оператор въвеждане на данни, Customer service agent|Служител обслужване на клиенти'],
  ['shops', 'Shops and sales', 'Търговия и продажби', 'shop, online store, marketing, real estate', 'магазин, онлайн магазин, маркетинг, имоти', 'retail', 'tone:friendly;helpService:replies+plan+local+notice', '', 'retail:1 retail:4 onlineshop:1 sales:3 sales:5', 'retail sales onlineshop property',
    'Shop assistant|Продавач, Cashier|Касиер, Florist|Цветар, Jeweller|Бижутер, Antique dealer|Антиквар, Buyer|Специалист доставки, Market trader|Търговец на пазар, Landlord|Наемодател|property'],
  ['money', 'Money and accounts', 'Финанси и счетоводство', 'accountant, bookkeeper, adviser', 'счетоводител, касиер, консултант', 'finance', 'format:tables+steps;helpOffice:email+formulas+totals;care:country+real+mark+figures', '', 'finance:1 finance:4 bookkeeper:2 bookkeeper:3 bookkeeper:5', 'finance bookkeeper',
    'Financial adviser|Финансов консултант, Auditor|Одитор, Tax adviser|Данъчен консултант, Payroll clerk|Специалист заплати, Banker|Банкер, Mortgage broker|Кредитен посредник, Insurance broker|Застрахователен брокер, Investor|Инвеститор'],
  ['law', 'Law', 'Право', 'lawyer, paralegal, notary', 'адвокат, нотариус, юрист', 'legal', 'tone:formal;initiative:ask;helpOffice:email;care:country+real+mark+source+nameless+decide', '', 'legal:1 legal:3 legal:4 paralegal:1 paralegal:4', 'legal paralegal notary',
    'Judge|Съдия, Prosecutor|Прокурор, Mediator|Медиатор, Patent attorney|Патентен представител, Compliance officer|Специалист съответствие'],
  ['trades', 'Trades and building', 'Занаяти и строителство', 'builder, electrician, tiler, painter', 'строител, електротехник, плочкаджия', 'building', 'level:expert;helpTrades:waste+quote+rules+safety', '', 'building:1 plumbing:1 finishing:4 building:4 garden:4', 'building electrical plumbing carpentry finishing hvac welding vehicles surveyor',
    'Roofer|Покривач, Bricklayer|Зидар, Plasterer|Мазач, Glazier|Стъклар, Locksmith|Ключар, Handyman|Домашен майстор, Site manager|Технически ръководител, Scaffolder|Монтажник на скелета, Flooring installer|Монтажник на подови настилки|finishing, Tiler|Плочкаджия|finishing, Painter and decorator|Бояджия|finishing, Stonemason|Каменоделец, Solar installer|Монтажник на соларни системи|electrical, Lift technician|Асансьорен техник|electrical, Furniture maker|Мебелист|carpentry, Upholsterer|Тапицер|carpentry, Panel beater|Автотенекеджия|vehicles, Blacksmith|Ковач|welding, Excavator operator|Багерист, Pool builder|Строител на басейни'],
  ['engineering', 'Engineering and architecture', 'Инженерство и архитектура', 'engineer, architect, factory', 'инженер, архитект, производство', 'engineering', 'length:medium;level:expert;format:steps;helpTech:calc+inputs+codes;care:real+mark+figures+decide', '', 'engineering:1 engineering:4 engineering:5 manufacturing:2 architecture:1', 'engineering civil architecture manufacturing',
    'Drafter|Чертожник|architecture, Interior designer|Интериорен дизайнер|architecture, Land surveyor|Геодезист, Machine operator|Машинен оператор|manufacturing, Quality inspector|Контрольор по качеството|manufacturing, Town planner|Градоустройствен архитект|architecture, CNC programmer|CNC програмист|manufacturing, Seamstress or tailor|Шивач|manufacturing'],
  ['computers', 'Computers and data', 'Компютри и данни', 'developer, IT support, SAP, analyst', 'програмист, ИТ поддръжка, SAP', 'it', 'level:expert;format:tables+steps;helpTech:inputs+limits', '', 'it:1 it:4 sap:1 data:2 coding:4', 'coding it data sap',
    'Web developer|Уеб разработчик|coding, Software tester|Софтуерен тестер|coding, Network engineer|Мрежов инженер, Cyber security specialist|Специалист киберсигурност, Database administrator|Администратор на бази данни|data, Business analyst|Бизнес анализатор|data, Product manager|Продуктов мениджър, Game developer|Разработчик на игри|coding'],
  ['health', 'Health and care', 'Здраве и грижи', 'doctor, nurse, dentist, carer', 'лекар, сестра, зъболекар, болногледач', 'health', 'length:medium;tone:friendly;initiative:ask;format:steps;helpService:plan+notice;care:real+mark+source+figures+nameless+decide', '', 'doctor:2 nurse:1 nurse:3 physio:3 psychologist:2', 'health doctor nurse dentist pharmacist physio psychologist vet',
    'Midwife|Акушерка, Paramedic|Парамедик, Surgeon|Хирург, Optometrist|Оптометрист, Dietitian|Диетолог, Occupational therapist|Ерготерапевт, Speech therapist|Логопед, Social worker|Социален работник, Massage therapist|Масажист, Medical receptionist|Медицински регистратор, Lab technician|Лаборант, Radiographer|Рентгенов лаборант, Chiropractor|Хиропрактик, Veterinary nurse|Ветеринарен техник'],
  ['learning', 'Teaching, study and research', 'Преподаване, учене и наука', 'teacher, student, researcher', 'учител, студент, учен', 'study', 'length:medium;tone:friendly;format:steps+examples;helpService:plan+notice', '', 'study:3 study:2 student:4 science:1 science:4', 'study student science',
    'Tutor|Частен учител, Lecturer|Преподавател в университет, Kindergarten teacher|Детски учител, Teaching assistant|Помощник учител, School principal|Директор на училище, Librarian|Библиотекар, Language teacher|Учител по език, Driving instructor|Инструктор по кормуване, Biologist|Биолог|science, Chemist|Химик|science, Historian|Историк|science, Archaeologist|Археолог|science'],
  ['creative', 'Creative and media', 'Творчество и медии', 'writer, designer, photographer, musician', 'писател, дизайнер, фотограф, музикант', 'design', 'tone:friendly;order:options;helpCreative:ideas+mine+critique+rights', '', 'writing:1 writing:2 design:1 design:3 creator:4', 'writing design photo arts creator translator',
    'Journalist|Журналист|writing, Blogger|Блогър|writing, Copywriter|Копирайтър|writing, Illustrator|Илюстратор, Fashion designer|Моден дизайнер, Painter (artist)|Художник|arts, Sculptor|Скулптор|arts, Actor|Актьор|arts, Singer|Певец|arts, DJ|Диджей|arts, Dancer|Танцьор|arts, Podcaster|Подкастър|writing, Potter|Керамик|arts, Tattoo artist|Татуист|arts, Film maker|Режисьор|photo'],
  ['food', 'Food and drink', 'Храна и напитки', 'chef, café, winemaker, sommelier', 'готвач, кафене, винар, сомелиер', 'food', 'tone:friendly;helpService:replies+plan+notice', 'Always name the allergens when you write or change a recipe.', 'cafe:1 cafe:2 food:1 food:4 cafe:4', 'food cafe winemaker wine',
    'Baker|Пекар, Pastry chef|Сладкар, Waiter|Сервитьор, Bartender|Барман, Barista|Бариста, Butcher|Месар, Caterer|Кетъринг, Cheese maker|Сиренар, Brewer|Пивовар, Food truck owner|Собственик на фургон за храна, Food critic|Ресторантски критик, Wine connoisseur|Ценител на вино, Coffee roaster|Производител на кафе, Beekeeper|Пчелар|farming'],
  ['travel', 'Hotels, travel and events', 'Хотели, пътувания и събития', 'hotel, tour guide, event planner', 'хотел, екскурзовод, събития', 'hospitality', 'tone:friendly;helpService:replies+plan+local+notice', '', 'hospitality:2 hospitality:3 hospitality:4 events:3 events:5', 'hospitality events',
    'Tour guide|Екскурзовод, Travel agent|Туристически агент, Hotel receptionist|Рецепционист в хотел, Housekeeper|Камериер, Flight attendant|Стюард, Wedding planner|Сватбен агент, Hotel manager|Управител на хотел'],
  ['transport', 'Transport and logistics', 'Транспорт и логистика', 'driver, courier, warehouse', 'шофьор, куриер, склад', 'transport', 'format:tables+steps;helpService:replies+plan+local', '', 'transport:1 transport:2 transport:3 transport:4 transport:5', 'transport',
    'Truck driver|Шофьор на камион, Taxi driver|Таксиметров шофьор, Bus driver|Шофьор на автобус, Courier|Куриер, Warehouse worker|Складов работник, Dispatcher|Диспечер, Pilot|Пилот, Train driver|Машинист, Forklift operator|Мотокарист, Customs broker|Митнически агент'],
  ['land', 'Farm, garden and sea', 'Земя, градина и море', 'farmer, gardener, skipper', 'земеделец, градинар, капитан', 'farming', 'format:steps+tables;helpService:plan+expert+local', 'Ask for my region and the season before advice that depends on them.', 'farming:1 farming:3 farming:5 garden:1 garden:3', 'farming marine garden',
    'Fisherman|Рибар|marine, Diving instructor|Инструктор по гмуркане|marine, Sailor|Моряк|marine, Boat builder|Строител на лодки|marine, Forester|Лесовъд, Agronomist|Агроном, Grape grower|Лозар, Arborist|Арборист, Horse trainer|Треньор на коне, Dog trainer|Дресьор на кучета, Shearer|Стригач на овце'],
  ['beauty', 'Beauty and sport', 'Красота и спорт', 'hairdresser, beautician, trainer', 'фризьор, козметик, треньор', 'beauty', 'tone:friendly;helpService:replies+plan+expert+notice', '', 'beauty:1 beauty:2 beauty:3 trainer:3 trainer:5', 'beauty trainer',
    'Barber|Бръснар, Nail technician|Маникюрист, Make-up artist|Гримьор, Yoga teacher|Йога инструктор, Football coach|Футболен треньор, Athlete|Спортист, Swimming teacher|Учител по плуване'],
  ['public', 'Public service and safety', 'Обществени услуги и сигурност', 'council, charity, police, fire', 'община, НПО, полиция, пожарна', 'public', 'length:medium;tone:formal;helpService:replies+private+notice', '', 'public:1 public:2 public:3 public:5 safety:1', 'public safety',
    'Police officer|Полицай|safety, Firefighter|Пожарникар|safety, Soldier|Военен|safety, Security guard|Охранител|safety, Priest|Свещеник, Charity worker|Служител в НПО, Politician|Политик, Cleaner|Хигиенист, Postal worker|Пощенски служител'],
  ['other', 'Something else', 'Нещо друго', 'any other work, or personal use', 'друга работа или лична употреба', 'other', '', '', 'general:1 general:2 general:3 general:4 general:5', 'jobseeker',
    'Retired|Пенсионер, Parent at home|Родител вкъщи, Volunteer|Доброволец']
  ];

  function answers(work, options) {
    var a = JSON.parse(JSON.stringify(COMMON));
    a.work = work.split(' ');
    options.split(';').filter(Boolean).forEach(function (o) {
      var k = o.split(':'), many = /^(?:help|care|code|format)/.test(k[0]);
      a[k[0]] = many ? k[1].split('+') : k[1];
    });
    /* Strict starters carry more rules, so one layout rule goes: the text must fit ChatGPT's free plan with room for a few of their own. */
    if (a.care && a.care.length > 2) a.format = a.format.filter(function (f) { return f !== 'prose'; });
    return a;
  }
  var BY = {}, both = function (p) { return { en: p[0], bg: p[1] }; };
  var LIST = ROWS.map(function (r) {
    var a = answers(r[1], r[6]);
    a.role = r[4]; a.tools = r[5]; a.extra = r[7];
    if (r[1] === 'other') { a.workOther = r[4]; delete a.role; }
    return BY[r[0]] = { id: r[0], work: a.work, en: r[2], bg: r[3], find: r[8], answers: a, prompts: r[9].map(both) };
  });
  /* JOBS: every job name the search knows, with the answers it starts from. */
  var JOBS = [];
  var TYPES = TYPE_ROWS.map(function (r) {
    var id = 'type-' + r[0], a = answers(r[5], r[6]);
    if (r[7]) a.extra = r[7];
    var t = BY[id] = { id: id, type: id, work: a.work, en: r[1], bg: r[2], eg: { en: r[3], bg: r[4] }, answers: a,
      prompts: r[8].split(' ').map(function (p) { var k = p.split(':'); return k[0] === 'general' ? both(GENERAL[k[1] - 1]) : BY[k[0]].prompts[k[1] - 1]; }) };
    r[9].split(' ').forEach(function (j) { var s = BY[j]; s.type = id; JOBS.push({ key: s.id, start: s.id, type: id, en: s.en, bg: s.bg, find: s.find, role: '', work: '' }); });
    r[10].split(', ').forEach(function (j, i) { var p = j.split('|'); JOBS.push({ key: r[0] + '-' + i, start: id, type: id, en: p[0], bg: p[1], find: '', role: p[0] === 'DJ' ? p[0] : p[0].charAt(0).toLowerCase() + p[0].slice(1), work: p[2] || '' }); });
    return t;
  });
  var JOB = {}; JOBS.forEach(function (j) { JOB[j.key] = j; });

  /* Search in both languages, by word starts first and then with small typing mistakes. */
  function norm(s) { return s.toLowerCase().normalize('NFD').replace(/[\u0300\u0301\u0302\u0303\u0308]/g, function (m, i, all) { return /[\u0400-\u04FF]/.test(all[i - 1]) ? m : ''; }).normalize('NFC').replace(/[^\p{L}\p{N}]+/gu, ' ').trim(); }
  function away(a, b) {
    var p = [], i, j; for (j = 0; j <= b.length; j++) p[j] = j;
    for (i = 1; i <= a.length; i++) { var d = p[0]; p[0] = i; for (j = 1; j <= b.length; j++) { var k = p[j]; p[j] = Math.min(p[j] + 1, p[j - 1] + 1, d + (a[i - 1] === b[j - 1] ? 0 : 1)); d = k; } }
    return p[b.length];
  }
  function search(text) {
    var want = norm(text).split(' ').filter(Boolean);
    if (!want.length) return [];
    return JOBS.map(function (s, i) {
      var names = norm(s.en + ' ' + s.bg).split(' '), all = names.concat(norm(s.find).split(' ')), score = 0;
      for (var w = 0; w < want.length; w++) {
        var x = want[w], hit = names.some(function (n) { return n === x; }) ? 5 : names.some(function (n) { return n.indexOf(x) === 0; }) ? 4 : all.some(function (n) { return n.indexOf(x) === 0; }) ? 3 :
          x.length >= 5 && all.some(function (n) { return n.length >= 4 && away(x, n) <= (x.length >= 7 ? 2 : 1); }) ? 1 : 0;
        if (!hit) return { s: s, n: 0, i: i };
        score += hit;
      }
      var said = want.join(' '); if (said === norm(s.en) || said === norm(s.bg)) score += 10;
      return { s: s, n: score, i: i };
    }).filter(function (r) { return r.n; }).sort(function (a, b) { return b.n - a.n || a.i - b.i; }).slice(0, 6).map(function (r) { return r.s; });
  }
  /* Prompts for the chosen job, then for each other type of work picked, taken in turn. At most ten. */
  function prompts(starter, work) {
    var from = [], out = [], own = BY[starter];
    if (own) from.push(own.prompts);
    (work || []).forEach(function (w) { if (BY[w] && w !== 'other' && !(own && own.work.indexOf(w) >= 0)) from.push(BY[w].prompts); });
    if (!from.length) from.push(GENERAL.map(function (p) { return { en: p[0], bg: p[1] }; }));
    if (from.length === 1) return from[0].slice();
    for (var i = 0; i < 5; i++) from.forEach(function (l) { if (out.length < 10) out.push(l[i]); });
    return out;
  }
  /* Puts a type of work or a job into the answers. What the person typed stays (name, background, customers and so on), and so
     do language, spelling and units; the ready choices replace the others.
     o.job = a job name the search knows, o.role = the job in the person's own words, o.last = the starter used before, o.lastRole = the role it set. */
  var KEEP = ['name', 'context', 'customers', 'language', 'spelling', 'units', 'languageOther', 'voice', 'langs', 'commands'];
  function lines(v) { return String(v || '').split(/\r?\n/).map(function (l) { return l.trim(); }).filter(Boolean); }
  function list(v) { return String(v || '').split(',').map(function (l) { return l.trim(); }).filter(Boolean); }
  function apply(id, a, o) {
    o = o || {};
    var job = JOB[o.job], s = JSON.parse(JSON.stringify(BY[id].answers)), old = BY[o.last] ? BY[o.last].answers : {}, field = s.work[0] === 'other' ? 'workOther' : 'role';
    KEEP.forEach(function (k) { if (a[k] && String(a[k]).trim()) s[k] = a[k]; });
    if (job && job.work) s.work = [job.work];
    var typed = a.role || a.workOther, role = (o.role || '').trim() || (job && job.role) || s[field] || (typed && typed !== o.lastRole ? typed : '');
    if (role) s[field] = role;
    var mine = function (split, k) { var was = split(old[k]).concat(split(s[k])); return split(s[k]).concat(split(a[k]).filter(function (l) { return was.indexOf(l) < 0; })); };
    s.extra = mine(lines, 'extra').join('\n'); s.tools = mine(list, 'tools').join(', ');
    return { answers: s, role: role };
  }
  root.ClearProfileStarters = { LIST: LIST, TYPES: TYPES, JOBS: JOBS, JOB: JOB, BY: BY, search: search, prompts: prompts, apply: apply };
  if (typeof module !== 'undefined') module.exports = root.ClearProfileStarters;
})(typeof window !== 'undefined' ? window : globalThis);
