const CALC_URL = 'https://vasyl-t.github.io/customs_calculator_md-1/'; // ← вставте посилання на ваш калькулятор розмитнення
const R = {air:1000, land:500, kg:50, vatLow:50, top:10000, beer:5, wine:2, spirits:1, cig:200, cigar:50, tob:250};

const ACTS = {
  mku: ['Митний кодекс України (ст. 366, 371–380)', 'https://zakon.rada.gov.ua/laws/show/4495-17#Text'],
  p434: ['Постанова КМУ від 21.05.2012 № 434 (ввезення харчових продуктів)', 'https://zakon.rada.gov.ua/rada/show/434-2012-%D0%BF#Text'],
  p458: ['Постанова КМУ від 23.05.2012 № 458 (ввезення лікарських засобів)', 'https://zakon.rada.gov.ua/laws/show/458-2012-%D0%BF/ed20250101#Text'],
  p203: ['Постанова КМУ від 27.02.2019 № 203 (переміщення валютних цінностей)', 'https://zakon.rada.gov.ua/laws/show/203-2019-%D0%BF#Text'],
  p468: ['Постанова КМУ від 28.05.2012 № 468 (перелік заборонених до вивезення товарів)', 'https://zakon.rada.gov.ua/laws/show/468-2012-%D0%BF#Text'],
  p448: ['Постанова КМУ від 21.05.2012 № 448 (дорогоцінні метали та культурні цінності)', 'https://zakon.rada.gov.ua/laws/show/448-2012-%D0%BF#Text']
};

const LINKS = {
  'Товарів понад 10 000 €': [ACTS.mku],
  'Повторний в’їзд менш ніж за добу': [ACTS.mku],
  'Понад 50 € за умов 24/72 години': [ACTS.mku],
  'Алкоголь і тютюн до 18 років': [ACTS.mku],
  'Алкоголь і тютюн після виїзду менш ніж на 24 год': [ACTS.mku],
  'Алкоголь або тютюн понад норму': [ACTS.mku],
  'Харчові продукти понад норму': [ACTS.p434, ACTS.mku],
  'Ліки понад норму або наркотичні': [ACTS.p458],
  'Зброя та боєприпаси': [['Як отримати дозвіл на переміщення зброї (Дія)', 'https://guide.diia.gov.ua/view/dozvil-na-perevezennia-cherez-mytnyi-kordon-ukrainy-vohnepalnoi-zbroi-boiovykh-prypasiv-do-nei-osnovnykh-chastyn-zbroi-pnevmatyc-7ee89685-e553-47eb-93dd-4570f313089c']],
  'Домашня тварина': [ACTS.mku],
  'Готівка від 10 000 €': [
    ACTS.p203,
    ['Правила переміщення валюти громадянами (НБУ)', 'https://bank.gov.ua/ua/markets/liberalization/export-cash-abroad'],
    ['Бланк декларації валютних цінностей (файл .doc)', 'https://zakon.rada.gov.ua/laws/file/text/71/f482396n26.doc']
  ],
  'Цінні папери й платіжні документи понад поріг': [ACTS.mku],
  'Тимчасове ввезення авто (консульський облік)': [ACTS.mku],
  'Товари з обмеженнями': [['Перелік товарів з обмеженнями та заборонами (Держмитслужба)', 'https://customs.gov.ua/en/tovari-shchodo-iakikh-diiut-obmezhennia']],
  'Товари з переліку заборонених до вивезення': [
    ACTS.p468,
    ACTS.mku,
    ['Перелік товарів з обмеженнями та заборонами (Держмитслужба)', 'https://customs.gov.ua/en/tovari-shchodo-iakikh-diiut-obmezhennia']
  ],
  'Дорогоцінні метали, каміння чи вироби з них': [ACTS.p448],
  'Культурні цінності': [ACTS.p448, ACTS.mku]
};

const EU_LINKS = [
  ['Словаччина: заборони й обмеження (Фінансова адміністрація)', 'https://www.financnasprava.sk/sk/obcania/clo/zakazy-a-obmedzenia#DovozRastlinnehoTovaruUA'],
  ['Угорщина: правила для мандрівників (NAV)', 'https://nav.gov.hu/vam/utazas'],
  ['Румунія: в’їзд із країни поза ЄС (Митна служба)', 'https://www.customs.ro/calatori/intrarea-in-romania-dintr-un-stat-neunional'],
  ['Польща: товари, які ввозять мандрівники (Податковий портал)', 'https://podatki-arch.mf.gov.pl/clo/informacja-dla-osob-fizycznych/towary-przywozone-przez-podroznych-zwolnione-z-oplat/']
];
const c = x => Math.round((+x || 0) * 100); // гроші в центах: межа 9999,99 / 10000 важлива

function evaluate(a){
  if (a.out) return evaluateExit(a);
  const items = [], add = (t, m, d) => items.push({t, m, d});
  let calc = false;
  const v = c(a.val), lowVat = a.lt24abroad || a.last !== 'never';
  // повторність в’їзду й умови 24/72 діють лише в межах порогів (500 €/50 кг, авіа 1000 €)
  const within = a.air ? v <= c(R.air) : (v <= c(R.land) && a.kg <= R.kg);
  if (v > c(R.top)) add('red', 'Товарів понад 10 000 €', 'Декларування за порядком для підприємств (ст. 374 ч. 4 МКУ). Калькулятор громадян тут не застосовується.');
  else if (v > 0 && within && a.last === 'lt24') { calc = true; add('red', 'Повторний в’їзд менш ніж за добу', 'Письмове декларування, мито 10% і ПДВ на повну вартість товарів (ст. 374 ч. 2 МКУ).'); }
  else if (v > 0 && within && !a.air && lowVat && v > c(R.vatLow)) {
    calc = true;
    add('red', 'Понад 50 € за умов 24/72 години', 'Через перебування за кордоном менше 24 год або в’їзд протягом 72 год поріг для ПДВ становить 50 € (п. 191.2.3 ПКУ). Потрібне письмове декларування.');
  }
  else if (!within) {
    calc = true;
    add('red', 'Перевищено поріг для товарів: ' + (a.kg > R.kg && !a.air ? R.kg + ' кг' : (a.air ? R.air : R.land) + ' €'),
      'Потрібне письмове декларування. Оподатковується лише частина понад поріг; повторність в’їзду й умови 24/72 години тут не впливають.');
  }
  const any = a.beer + a.wine + a.spirits + a.cig + a.cigar + a.tob > 0;
  if (any) {
    const kinds = [a.cig, a.cigar, a.tob].filter(x => x > 0).length;
    if (!a.adult) add('ban', 'Алкоголь і тютюн до 18 років', 'Ввезення особами до 18 років не допускається (ст. 376 МКУ).');
    else if (a.lt24abroad) add('red', 'Алкоголь і тютюн після виїзду менш ніж на 24 год', 'У такому разі вони оподатковуються за будь-якої кількості (ст. 376 ч. 3 МКУ). Акциз розраховує митниця.');
    else if (a.beer > R.beer || a.wine > R.wine || a.spirits > R.spirits || a.cig > R.cig || a.cigar > R.cigar || a.tob > R.tob || kinds > 1)
      add('red', 'Алкоголь або тютюн понад норму', 'Норма на особу: 5 л пива, 2 л вина, 1 л міцних; 200 сигарет, або 50 сигар, або 250 г тютюну. Понад норму є письмове декларування й акциз.');
  }
  if (a.food === 'over') add('ban', 'Харчові продукти понад норму', 'Не допускається (ст. 378 МКУ, постанова КМУ № 434): до 200 € на особу, до 2 кг або однієї упаковки кожного найменування.');
  if (a.med === 'over') add('red', 'Ліки понад норму або наркотичні', 'Потрібен рецепт або довідка на ваше ім’я з підписом і особистою печаткою лікаря. Наркотичні й психотропні лише за рецептом (постанова КМУ № 458). Радимо уточнити в митниці.');
  if (a.carConsul) add('red', 'Тимчасове ввезення авто (консульський облік)', 'Обов’язкове письмове декларування та письмове зобов’язання про зворотне вивезення на строк до 60 днів протягом календарного року без сплати митних платежів (абз. 5 ч. 4 ст. 380 МКУ). Потрібні документи, що підтверджують право власності та реєстрацію за кордоном (один легковий автомобіль коду 8703, крім 8703 10, та за умови ввезення разом із ним — один причіп коду 8716 10).');
  if (a.gun) add('red', 'Зброя та боєприпаси', 'Обов’язкове письмове декларування за будь-якого способу й напрямку. Потрібен дозвіл: для громадян України від МВС або Національної поліції, для іноземців лише від МВС. Зброя армійських зразків сюди не належить, її порядок уточніть у митниці.');
  if (a.pet) add('red', 'Домашня тварина', 'Обов’язкове письмове декларування й ветеринарний контроль (ст. 375 МКУ). Вимоги до ветеринарних документів дивіться за посиланням нижче.');
  if (c(a.cash) >= c(R.top)) add('red', 'Готівка від 10 000 €', 'Письмова декларація за формою постанови КМУ № 203 і документи, що посвідчують особу.' + (c(a.cash) > c(R.top) ? ' Підтвердження зняття готівки й обміну потрібне на суму понад 10 000 €: ' + ((c(a.cash) - c(R.top)) / 100).toFixed(2) + ' €.' : ''));
  if (c(a.sec) > c(a.air ? R.air : R.land)) add('red', 'Цінні папери й платіжні документи понад поріг', 'Потрібне письмове декларування (ст. 374 МКУ).');
  if (a.other) add('red', 'Товари з обмеженнями', 'Потрібні дозволи, ліцензії чи свідоцтва. Перелік кодів і документів публікує Держмитслужба: «Товари, щодо яких діють обмеження».');
  return {level: items.length ? 'red' : 'green', items, calc};
}

function evaluateExit(a){
  const items = [], add = (t, m, d) => items.push({t, m, d});
  if (c(a.val) > c(R.top)) add('red', 'Товарів понад 10 000 €', 'Письмове декларування за порядком для підприємств (ст. 371 ч. 3 МКУ). Для переїзду на постійне проживання, спадщини, тимчасового вивезення чи призів діє порядок для громадян (ч. 4).');
  if (a.banList) add('ban', 'Товари з переліку заборонених до вивезення', 'Не допускається незалежно від вартості (ст. 373 ч. 1 МКУ, постанова КМУ № 468). Виняток для медичних засобів: особисті речі в ручній поклажі чи супроводжуваному багажі.');
  if (a.alcOut && !a.adult) add('ban', 'Алкоголь і тютюн до 18 років', 'Вивезення особами до 18 років не допускається (ст. 373 ч. 4 МКУ).');
  if (a.metals) add('red', 'Дорогоцінні метали, каміння чи вироби з них', 'Необроблені й напівоброблені метали та брухт заборонені до вивезення. Для виробів і особистих прикрас радимо уточнити в митниці. З метою продажу чи передачі: до 10 000 € усне декларування, понад 10 000 € режим експорту (постанова КМУ № 448).');
  if (a.culture) add('red', 'Культурні цінності', 'Потрібні свідоцтво на право вивезення й письмове декларування незалежно від вартості (ст. 371–372 МКУ, постанова КМУ № 448).');
  if (c(a.cash) >= c(R.top)) add('red', 'Готівка від 10 000 €', 'Письмова декларація за формою постанови КМУ № 203 і документи, що посвідчують особу.' + (c(a.cash) > c(R.top) ? ' Підтвердження зняття готівки й обміну потрібне на суму понад 10 000 €: ' + ((c(a.cash) - c(R.top)) / 100).toFixed(2) + ' €.' : ''));
  if (a.gun) add('red', 'Зброя та боєприпаси', 'Обов’язкове письмове декларування за будь-якого способу й напрямку. Потрібен дозвіл: для громадян України від МВС або Національної поліції, для іноземців лише від МВС.');
  if (a.pet) add('red', 'Домашня тварина', 'Домашні тварини підлягають декларуванню. Підготуйте ветеринарні документи й заздалегідь уточніть вимоги країни призначення.');
  if (a.other) add('red', 'Товари з обмеженнями', 'Потрібні дозволи, ліцензії чи свідоцтва. Перелік кодів і документів публікує Держмитслужба: «Товари, щодо яких діють заборони й обмеження», з окремими переліками для вивезення.');
  if (a.euFood) add('info', 'Продукти харчування в ЄС', 'М’ясо, молоко та вироби з них ввозити в ЄС заборонено. Виняток: сухе молоко для немовлят, дитяче харчування та спеціальні продукти, потрібні з медичних причин: до 2 кг на особу, у цілій заводській упаковці. Риба: до 20 кг на особу (свіжа випотрошена), ікра осетрових до 125 г. Мед, живі устриці, равлики й інші продукти тваринного походження: до 2 кг на особу. Хліб, печиво, цукерки й шоколад без м’ясної начинки не обмежуються. Заборонене доведеться здати на утилізацію, а за неповідомлення можливі штраф чи кримінальна відповідальність. За матеріалами Фінансової адміністрації Словаччини; у країні призначення уточніть деталі.');
  if (a.euPlants) add('info', 'Рослини та рослинна продукція в ЄС', 'Рослини й рослинна продукція, як правило, мають супроводжуватися фітосанітарним сертифікатом країни походження й підлягають фітосанітарному контролю. Без сертифіката дозволено лише ананаси, кокоси, дуріани, банани та фініки. Винятки для малих кількостей уточніть у фітосанітарній службі країни призначення.');
  if (a.pet) add('info', 'Тварина: вимоги ЄС', 'Для собак, котів і тхорів потрібні: мікрочип, чинне щеплення від сказу (на момент щеплення не молодше 12 тижнів), ветеринарний сертифікат для некомерційного переміщення, письмова заява власника та тест на антитіла до сказу (не менше 0,5 МО/мл; кров беруть не раніше ніж через 30 днів після щеплення й не пізніше ніж за 3 місяці до поїздки). Не більше 5 тварин, в’їзд лише через визначені пункти. Бездомних тварин і тварин із притулків не пропускають. За матеріалами Словаччини; у країні призначення уточніть.');
  if (c(a.cash) >= c(R.top)) add('info', 'Готівка від 10 000 € і ЄС', 'За регламентом ЄС 2018/1672 готівку від 10 000 € (чи еквівалент) також потрібно задекларувати митним органам країни ЄС, через яку ви в’їжджаєте.');
  if (a.alcOut || c(a.val) >= c(300)) add('info', 'Алкоголь, тютюн і товари: норми ЄС', 'При ввезенні в ЄС з країн поза Союзом (за матеріалами Польщі, Угорщини й Румунії) без мита й податків: товари до 300 € (сухопутний кордон) або 430 € (авіа й море); алкоголь (з 17 років): до 4 л вина, 16 л пива та 1 л міцних напоїв понад 22% або 2 л до 22% (можна комбінувати, сума часток не більше 100%); тютюн (з 17 років) на сухопутному кордоні: 40 сигарет, або 20 сигарил, або 10 сигар, або 50 г тютюну (у літаку: 200 / 100 / 50 / 250 г); пальне: стандартний бак і до 10 л у каністрі. Для мешканців прикордонної зони норми менші. Ввезення має бути разовим і не вказувати на торгівлю.');
  return {level: items.some(i => i.t !== 'info') ? 'red' : 'green', items, calc: false};
}

const f = document.getElementById('f');
const num = n => parseFloat(f.elements[n].value) || 0;
function read(){
  return {air: f.port.value === 'air', lt24abroad: f.abroad.value === '0', last: f.old72.value === '1' ? 'never' : (f.day.value === '1' ? 'lt24' : 'lt72'),
    val: num('val'), kg: num('kg'), adult: f.adult.value === '1',
    beer: num('beer'), wine: num('wine'), spirits: num('spirits'), cig: num('cig'), cigar: num('cigar'), tob: num('tob'),
    food: f.food.value, med: f.med.value, cash: num('cash'), sec: num('sec'), carConsul: f.carConsul.checked, pet: f.pet.checked, gun: f.gun.checked, other: f.other.checked,
    out: f.dir.value === 'out', alcOut: f.alcOut.checked, culture: f.culture.checked, metals: f.metals.checked, banList: f.banList.checked, euFood: f.euFood.checked, euPlants: f.euPlants.checked};
}
const esc = s => s.replace(/[&<>]/g, ch => ({'&': '&amp;', '<': '&lt;', '>': '&gt;'}[ch]));
function render(){
  document.body.classList.toggle('exit', f.dir.value === 'out');
  const A = f.old72.value === '0' && f.day.value === '1';
  document.getElementById('d24').hidden = f.old72.value === '1';
  if (A) f.abroad.value = '0'; // повторний в’їзд за добу означає, що за кордоном були менше 24 год
  f.querySelectorAll('input[name="abroad"]').forEach(i => i.disabled = A);
  const a = read(), r = evaluate(a), red = r.level === 'red';
  document.body.classList.toggle('red', red);
  document.getElementById('vt').textContent = red ? 'Червоний коридор' : 'Зелений коридор';
  document.getElementById('vs').textContent = red ? 'Потрібне письмове декларування' : 'Усе в межах норм';
  let h = '';
  if (!red) h = '<div class="ok">Ви можете обрати зелений коридор. Початок проходження або проїзду цим каналом є декларуванням шляхом вчинення дій (ч. 5 ст. 366 МКУ): ваші товари не підлягають письмовому декларуванню й оподаткуванню, але ви зобов’язані дотримуватися правил їх переміщення.</div>';
  else {
    h = '<h2>Чому червоний</h2>' + r.items.filter(i => i.t !== 'info').map(i => {
      const links = (LINKS[i.m] || []).slice();
      if (i.m.startsWith('Перевищено поріг для товарів:')) links.unshift(ACTS.mku);
      return '<div class="it ' + i.t + '">' + (i.t === 'ban' ? '<span class="tag">Не допускається</span>' : '') + '<b>' + esc(i.m) + '</b><p>' + esc(i.d) + '</p>' + (i.m === 'Домашня тварина' ? '<p><a href="https://dpss.gov.ua/mizhnarodne-spivrobitnictv/veterinariya-ta-bezpechnist/vimogi-do-nekomercijnogo-peremishchennya-tvarin" target="_blank" rel="noopener noreferrer">Вимоги Держпродспоживслужби до переміщення тварин</a></p>' : '') + links.map(l => '<p><a href="' + l[1] + '" target="_blank" rel="noopener noreferrer">' + l[0] + '</a></p>').join('') + '</div>';
    }).join('');
    if (r.calc) {
      const q = new URLSearchParams({entry: a.air ? 'air' : 'land', value: a.val, weight: a.kg, lt24abroad: a.lt24abroad ? 1 : 0, last: a.last});
      h += '<a class="btn" href="' + CALC_URL + '?' + q + '">Розрахувати мито й ПДВ</a>';
    }
  }
  const notes = r.items.filter(i => i.t === 'info');
  if (notes.length) h += '<h2>До уваги в ЄС</h2>' + notes.map(i => '<div class="it info"><b>' + esc(i.m) + '</b><p>' + esc(i.d) + '</p></div>').join('') + '<div class="it info"><b>Офіційні сторінки митних служб країн ЄС</b>' + EU_LINKS.map(l => '<p><a href="' + l[1] + '" target="_blank" rel="noopener noreferrer">' + l[0] + '</a></p>').join('') + '</div>';
  document.getElementById('res').innerHTML = h;
  applyLang();
}

// ===== Мови: єдине джерело правил і текстів =====
// Українські тексти в коді є джерелом; DICT містить переклади за ключем «український текст».
// Щоб додати мову (наприклад, pl), додайте блок DICT.pl і кнопку в .lang.
const DICT = {
 "en": {
  "Який коридор обрати?": "Which channel should I choose?",
  "Зелений коридор": "Green channel",
  "Усе в межах норм": "All within allowed limits",
  "Відповідайте на питання, а підсумок зверху оновлюється одразу. Заповнюйте лише те, що везете.": "Answer the questions and the summary at the top updates instantly. Fill in only what you are carrying.",
  "Напрямок": "Direction",
  "В’їзд в Україну": "Entering Ukraine",
  "Виїзд з України": "Leaving Ukraine",
  "Поїздка (в’їзд в Україну)": "Trip (entering Ukraine)",
  "Пункт пропуску": "Border crossing point",
  "Автомобільний, залізничний, водний або піший": "Road, rail, water or on foot",
  "Повітряний": "Air",
  "Автомобільний, залізничний або піший": "Road, rail or on foot",
  "Аеропорт": "Airport",
  "Ви в’їжджали в Україну востаннє понад 72 години тому або вперше?": "Did you last enter Ukraine more than 72 hours ago, or is this your first entry?",
  "Так": "Yes",
  "Ні": "No",
  "Це було менше ніж 24 години тому?": "Was that less than 24 hours ago?",
  "Ви перебували за межами України понад 24 години?": "Were you outside Ukraine for more than 24 hours?",
  "Звичайні товари": "Ordinary goods",
  "Вартість, €": "Value, €",
  "Вага, кг": "Weight, kg",
  "Без алкоголю й тютюну, їжі та ліків: для них є окремі розділи нижче.": "Excluding alcohol, tobacco, food and medicines: they have separate sections below.",
  "Алкоголь і тютюн": "Alcohol and tobacco",
  "Вам є 18 років?": "Are you 18 or older?",
  "Везу алкоголь або тютюн": "I am carrying alcohol or tobacco",
  "Пиво, л": "Beer, L",
  "Вино, л": "Wine, L",
  "Міцні (понад 22%), л": "Spirits (over 22%), L",
  "Сигарети, шт": "Cigarettes, pcs",
  "Сигари, шт": "Cigars, pcs",
  "Тютюн, г": "Tobacco, g",
  "Харчові продукти": "Food",
  "Не везу": "Not carrying",
  "Для себе: до 200 €, до 2 кг (або однієї упаковки) кожного найменування": "For myself: up to €200, up to 2 kg (or one package) of each item",
  "Більше цих норм": "More than these limits",
  "Ліки": "Medicines",
  "До 5 упаковок кожної назви, або за рецептом чи довідкою на моє ім’я": "Up to 5 packages of each name, or per a prescription or certificate issued in my name",
  "Більше, без документів, або наркотичні чи психотропні": "More than that, without documents, or narcotic or psychotropic",
  "Валюта, цінні папери, тварини, інше": "Currency, securities, pets, other",
  "Готівка й банківські метали, € (еквівалент)": "Cash and bank metals, € (equivalent)",
  "Платіжні документи й цінні папери, €": "Payment documents and securities, €",
  "Тимчасово ввожу власний легковий автомобіль (і за потреби причіп) як резидент на тимчасовому консульському обліку (до 60 днів на рік)": "I am temporarily importing my own passenger car (and trailer, if applicable) as a Ukrainian resident on temporary consular registration abroad (up to 60 days per year)",
  "Везу домашню тварину": "I am carrying a pet",
  "Везу зброю чи боєприпаси: вогнепальну, пневматичну, холодну зброю, патрони": "I am carrying weapons or ammunition: firearms, air guns, bladed weapons, cartridges",
  "Є товари з обмеженнями: радіообладнання, культурні цінності, дорогоцінні метали, наркотичні засоби, дикі тварини чи рослини": "I have restricted goods: radio equipment, cultural property, precious metals, narcotics, wild animals or plants",
  "Везу товари з переліку заборонених до вивезення: метали й брухт, мідні чи нікелеві вироби, лісоматеріали, необроблені шкури, пух і пір’я, медичні маски чи рукавички (не особисті)": "I am carrying goods on the export ban list: metals and scrap, copper or nickel items, timber, raw hides, down and feathers, medical masks or gloves (not personal)",
  "Везу дорогоцінні метали, каміння чи вироби з них": "I am carrying precious metals, gemstones or items made of them",
  "Везу культурні цінності (картини, антикваріат, старовинні книги)": "I am carrying cultural property (paintings, antiques, old books)",
  "Підказка має довідковий характер і не замінює рішення митного органу. Правила складено станом на 26.11.2026 відповідно до": "This guidance is for reference only and does not replace a customs authority’s decision. The rules were compiled as of 26 Nov 2026 in accordance with the",
  "Митного кодексу України": "Customs Code of Ukraine",
  "(далі — МКУ) та актів Кабінету Міністрів України (далі — КМУ). Якщо сумніваєтеся, оберіть червоний коридор або зверніться до посадової особи митниці в пункті пропуску.": "(hereinafter — CCU) and acts of the Cabinet of Ministers of Ukraine (hereinafter — CMU). If in doubt, choose the red channel or contact a customs officer at the crossing point.",
  "Зверніть увагу: початок проходження або проїзду «зеленим коридором» є декларуванням шляхом вчинення дій (ч. 5 ст. 366 МКУ) про відсутність товарів, що підлягають письмовому декларуванню, оподаткуванню чи обмеженням. Недекларування тягне за собою адміністративну відповідальність (ст. 471 МКУ): штраф 20% від суми перевищення валюти, 30% вартості незадекларованих товарів або 300 НМДГ (5 100 грн) з можливою конфіскацією для товарів під заборонами чи обмеженнями.": "Please note: entering or driving through the “green channel” constitutes declaration by conduct (Art. 366(5) CCU) that you carry no goods subject to written declaration, customs duties, or restrictions. Failure to declare entails administrative liability (Art. 471 CCU): a fine of 20% of the excess currency amount, 30% of the value of undeclared goods, or 300 tax-free minimum incomes (UAH 5,100) with possible confiscation for prohibited or restricted goods.",
  "Нормативно-правові акти, скорочення та відповідальність": "Legal acts, abbreviations and liability",
  "Митний кодекс України від 13 березня 2012 року № 4495-VI": "Customs Code of Ukraine of 13 March 2012 No. 4495-VI (in Ukrainian)",
  "Податковий кодекс України від 2 грудня 2010 року № 2755-VI": "Tax Code of Ukraine of 2 December 2010 No. 2755-VI (in Ukrainian)",
  "Постанова КМУ № 434": "CMU Resolution No. 434",
  "постанова Кабінету Міністрів України від 21 травня 2012 року № 434 «Про обсяги та порядок ввезення громадянами на митну територію України харчових продуктів для власного споживання»": "Cabinet of Ministers of Ukraine Resolution of 21 May 2012 No. 434 “On the Volumes and Procedure for the Importation by Citizens into the Customs Territory of Ukraine of Food Products for Own Consumption” (in Ukrainian)",
  "Постанова КМУ № 458": "CMU Resolution No. 458",
  "постанова Кабінету Міністрів України від 23 травня 2012 р. № 458 «Про обсяги та порядок ввезення громадянами на митну територію України лікарських засобів та спеціального дитячого харчування»": "Cabinet of Ministers of Ukraine Resolution of 23 May 2012 No. 458 “On the Volumes and Procedure for the Importation by Citizens into the Customs Territory of Ukraine of Medicinal Products and Special Baby Food” (in Ukrainian)",
  "Постанова КМУ № 203": "CMU Resolution No. 203",
  "постанова Кабінету Міністрів України від 27 лютого 2019 р. № 203 «Деякі питання транскордонного переміщення фізичними особами валютних цінностей»": "Cabinet of Ministers of Ukraine Resolution of 27 February 2019 No. 203 “Certain Issues of Cross-Border Movement of Currency Valuables by Individuals” (in Ukrainian)",
  "Постанова КМУ № 468": "CMU Resolution No. 468",
  "постанова Кабінету Міністрів України від 28 травня 2012 р. № 468 «Про затвердження переліку товарів, вивезення (пересилання) яких громадянами за межі митної території України не допускається»": "Cabinet of Ministers of Ukraine Resolution of 28 May 2012 No. 468 “On Approval of the List of Goods Whose Export (Sending) by Citizens Outside the Customs Territory of Ukraine Is Not Allowed” (in Ukrainian)",
  "Постанова КМУ № 448": "CMU Resolution No. 448",
  "постанова Кабінету Міністрів України від 21 травня 2012 р. № 448 «Про порядок вивезення (пересилання) за межі митної території України громадянами дорогоцінних металів (за винятком банківських металів, пам’ятних та ювілейних монет України із дорогоцінних металів), дорогоцінного каміння та виробів із них, а також культурних цінностей з метою їх відчуження»": "Cabinet of Ministers of Ukraine Resolution of 21 May 2012 No. 448 “On the Procedure for the Export (Sending) Outside the Customs Territory of Ukraine by Citizens of Precious Metals (Except for Bank Metals, Commemorative and Jubilee Coins of Ukraine Made of Precious Metals), Precious Stones and Items Made of Them, as well as Cultural Property for the Purpose of Their Alienation” (in Ukrainian)",
  "Ст. 366 МКУ": "Art. 366 CCU",
  "двоканальна система митного контролю: проходження «зеленим коридором» є декларуванням шляхом вчинення дій і не звільняє від дотримання порядку переміщення товарів та адміністративної відповідальності за порушення митних правил.": "two-channel customs control system: passing through the “green channel” constitutes declaration by conduct and does not exempt from complying with the rules for moving goods or from administrative liability for customs violations.",
  "Ст. 471 МКУ": "Art. 471 CCU",
  "недекларування товарів і валютних цінностей громадянами (зокрема при проходженні «зеленим коридором»): штраф 20% суми перевищення для валютних цінностей; 30% вартості для звичайних товарів; 300 НМДГ (5 100 грн) з конфіскацією або без такої для товарів під заборонами чи обмеженнями.": "non-declaration of goods and currency valuables by citizens (including when using the “green channel”): a fine of 20% of the excess amount for currency valuables; 30% of the value for ordinary goods; 300 tax-free minimum incomes (UAH 5,100) with or without confiscation for prohibited or restricted goods.",
  "Ст. 472 МКУ": "Art. 472 CCU",
  "недекларування товарів і транспортних засобів комерційного призначення: штраф від 50% до 100% вартості з конфіскацією або без такої.": "non-declaration of goods and commercial vehicles: a fine of 50% to 100% of their value with or without confiscation.",
  "Ст. 483 МКУ": "Art. 483 CCU",
  "переміщення з приховуванням від митного контролю (тайники, підроблені чи неправдиві документи, надання одним товарам вигляду інших): штраф від 50% до 100% вартості з конфіскацією товарів і транспорту зі сховищами (за повторне порушення протягом року — від 150% до 200% з конфіскацією).": "movement concealed from customs control (secret compartments, forged or false documents, disguising goods as others): a fine of 50% to 100% of the value with confiscation of the goods and vehicles with compartments (for a repeat offence within a year — 150% to 200% with confiscation).",
  "Митний кодекс України (ст. 366, 371–380)": "Customs Code of Ukraine (Art. 366, 371–380, in Ukrainian)",
  "Постанова КМУ від 21.05.2012 № 434 (ввезення харчових продуктів)": "CMU Resolution of 21.05.2012 No. 434 (import of food products, in Ukrainian)",
  "Постанова КМУ від 23.05.2012 № 458 (ввезення лікарських засобів)": "CMU Resolution of 23.05.2012 No. 458 (import of medicinal products, in Ukrainian)",
  "Постанова КМУ від 27.02.2019 № 203 (переміщення валютних цінностей)": "CMU Resolution of 27.02.2019 No. 203 (movement of currency valuables, in Ukrainian)",
  "Постанова КМУ від 28.05.2012 № 468 (перелік заборонених до вивезення товарів)": "CMU Resolution of 28.05.2012 No. 468 (list of goods prohibited for export, in Ukrainian)",
  "Постанова КМУ від 21.05.2012 № 448 (дорогоцінні метали та культурні цінності)": "CMU Resolution of 21.05.2012 No. 448 (precious metals and cultural property, in Ukrainian)",
  "Тимчасове ввезення авто (консульський облік)": "Temporary import of a car (consular registration)",
  "Обов’язкове письмове декларування та письмове зобов’язання про зворотне вивезення на строк до 60 днів протягом календарного року без сплати митних платежів (абз. 5 ч. 4 ст. 380 МКУ). Потрібні документи, що підтверджують право власності та реєстрацію за кордоном (один легковий автомобіль коду 8703, крім 8703 10, та за умови ввезення разом із ним — один причіп коду 8716 10).": "Mandatory written declaration and written undertaking to re-export within up to 60 days per calendar year without paying customs duties (Art. 380(4), para. 5, Customs Code). Documents proving ownership and foreign registration are required (one passenger car of heading 8703, except 8703 10, and if imported together with it, one trailer of subheading 8716 10).",
  "Зброя та боєприпаси": "Weapons and ammunition",
  "Як отримати дозвіл на переміщення зброї (Дія)": "How to get a permit to move weapons (Diia, in Ukrainian)",
  "Готівка від 10 000 €": "Cash of €10,000 or more",
  "Правила переміщення валюти громадянами (НБУ)": "Rules for moving currency (National Bank of Ukraine, in Ukrainian)",
  "Бланк декларації валютних цінностей (файл .doc)": "Currency declaration form (.doc file, in Ukrainian)",
  "Товари з обмеженнями": "Restricted goods",
  "Перелік товарів з обмеженнями та заборонами (Держмитслужба)": "List of restricted and prohibited goods (State Customs Service)",
  "Товари з переліку заборонених до вивезення": "Goods on the export ban list",
  "Товарів понад 10 000 €": "Goods worth more than €10,000",
  "Декларування за порядком для підприємств (ст. 374 ч. 4 МКУ). Калькулятор громадян тут не застосовується.": "Declaration under the procedure for businesses (Art. 374(4), Customs Code). The citizens’ calculator does not apply here.",
  "Повторний в’їзд менш ніж за добу": "Repeat entry within less than a day",
  "Письмове декларування, мито 10% і ПДВ на повну вартість товарів (ст. 374 ч. 2 МКУ).": "Written declaration, 10% duty and VAT on the full value of the goods (Art. 374(2), Customs Code).",
  "Понад 50 € за умов 24/72 години": "Over €50 under the 24/72-hour conditions",
  "Через перебування за кордоном менше 24 год або в’їзд протягом 72 год поріг для ПДВ становить 50 € (п. 191.2.3 ПКУ). Потрібне письмове декларування.": "Because you were abroad for less than 24 hours or entered within 72 hours, the VAT threshold is €50 (Tax Code, para. 191.2.3). A written declaration is required.",
  "Перевищено поріг для товарів:": "Goods threshold exceeded:",
  "кг": "kg",
  "Потрібне письмове декларування. Оподатковується лише частина понад поріг; повторність в’їзду й умови 24/72 години тут не впливають.": "A written declaration is required. Only the part above the threshold is taxed; repeat entry and the 24/72-hour conditions do not affect this.",
  "Алкоголь і тютюн до 18 років": "Alcohol and tobacco under 18",
  "Ввезення особами до 18 років не допускається (ст. 376 МКУ).": "Persons under 18 may not bring in alcohol or tobacco (Art. 376, Customs Code).",
  "Алкоголь і тютюн після виїзду менш ніж на 24 год": "Alcohol and tobacco after being abroad for under 24 hours",
  "У такому разі вони оподатковуються за будь-якої кількості (ст. 376 ч. 3 МКУ). Акциз розраховує митниця.": "In this case they are taxed in any quantity (Art. 376(3), Customs Code). Customs calculates the excise duty.",
  "Алкоголь або тютюн понад норму": "Alcohol or tobacco above the allowance",
  "Норма на особу: 5 л пива, 2 л вина, 1 л міцних; 200 сигарет, або 50 сигар, або 250 г тютюну. Понад норму є письмове декларування й акциз.": "Allowance per person: 5 L of beer, 2 L of wine, 1 L of spirits; 200 cigarettes, or 50 cigars, or 250 g of tobacco. Above the allowance a written declaration and excise duty apply.",
  "Харчові продукти понад норму": "Food above the allowance",
  "Не допускається (ст. 378 МКУ, постанова КМУ № 434): до 200 € на особу, до 2 кг або однієї упаковки кожного найменування.": "Not allowed (Art. 378, Customs Code; Cabinet of Ministers Resolution No. 434): up to €200 per person, up to 2 kg or one package of each item.",
  "Ліки понад норму або наркотичні": "Medicines above the allowance, or narcotic",
  "Потрібен рецепт або довідка на ваше ім’я з підписом і особистою печаткою лікаря. Наркотичні й психотропні лише за рецептом (постанова КМУ № 458). Радимо уточнити в митниці.": "A prescription or certificate in your name, signed and personally stamped by the doctor, is required. Narcotic and psychotropic medicines only with a prescription (Resolution No. 458). We recommend checking with customs.",
  "Обов’язкове письмове декларування за будь-якого способу й напрямку. Потрібен дозвіл: для громадян України від МВС або Національної поліції, для іноземців лише від МВС. Зброя армійських зразків сюди не належить, її порядок уточніть у митниці.": "A written declaration is mandatory regardless of the method and direction of movement. A permit is required: for Ukrainian citizens from the Ministry of Internal Affairs or the National Police, for foreigners only from the Ministry of Internal Affairs. Army-pattern weapons are not covered here; check their procedure with customs.",
  "Домашня тварина": "Pet",
  "Обов’язкове письмове декларування й ветеринарний контроль (ст. 375 МКУ). Вимоги до ветеринарних документів дивіться за посиланням нижче.": "A written declaration and veterinary control are mandatory (Art. 375, Customs Code). See the link below for the veterinary document requirements.",
  "Письмова декларація за формою постанови КМУ № 203 і документи, що посвідчують особу.": "A written declaration on the form from Resolution No. 203 and identity documents.",
  "Підтвердження зняття готівки й обміну потрібне на суму понад 10 000 €:": "Proof of cash withdrawal and exchange is required for the amount above €10,000:",
  "Цінні папери й платіжні документи понад поріг": "Securities and payment documents above the threshold",
  "Потрібне письмове декларування (ст. 374 МКУ).": "A written declaration is required (Art. 374, Customs Code).",
  "Потрібні дозволи, ліцензії чи свідоцтва. Перелік кодів і документів публікує Держмитслужба: «Товари, щодо яких діють обмеження».": "Permits, licences or certificates are required. The list of codes and documents is published by the State Customs Service: “Goods subject to restrictions”.",
  "Письмове декларування за порядком для підприємств (ст. 371 ч. 3 МКУ). Для переїзду на постійне проживання, спадщини, тимчасового вивезення чи призів діє порядок для громадян (ч. 4).": "Written declaration under the procedure for businesses (Art. 371(3), Customs Code). For relocation abroad, inheritance, temporary export or prizes, the procedure for citizens applies (part 4).",
  "Не допускається незалежно від вартості (ст. 373 ч. 1 МКУ, постанова КМУ № 468). Виняток для медичних засобів: особисті речі в ручній поклажі чи супроводжуваному багажі.": "Not allowed regardless of value (Art. 373(1), Customs Code; Resolution No. 468). Exception for medical items: personal belongings in hand luggage or accompanied baggage.",
  "Вивезення особами до 18 років не допускається (ст. 373 ч. 4 МКУ).": "Persons under 18 may not take alcohol or tobacco out of Ukraine (Art. 373(4), Customs Code).",
  "Дорогоцінні метали, каміння чи вироби з них": "Precious metals, gemstones or items made of them",
  "Необроблені й напівоброблені метали та брухт заборонені до вивезення. Для виробів і особистих прикрас радимо уточнити в митниці. З метою продажу чи передачі: до 10 000 € усне декларування, понад 10 000 € режим експорту (постанова КМУ № 448).": "Raw and semi-processed metals and scrap are banned from export. For items and personal jewellery we recommend checking with customs. For sale or transfer: up to €10,000 an oral declaration, over €10,000 the export regime (Resolution No. 448).",
  "Культурні цінності": "Cultural property",
  "Потрібні свідоцтво на право вивезення й письмове декларування незалежно від вартості (ст. 371–372 МКУ, постанова КМУ № 448).": "An export certificate and a written declaration are required regardless of value (Art. 371–372, Customs Code; Resolution No. 448).",
  "Обов’язкове письмове декларування за будь-якого способу й напрямку. Потрібен дозвіл: для громадян України від МВС або Національної поліції, для іноземців лише від МВС.": "A written declaration is mandatory regardless of the method and direction of movement. A permit is required: for Ukrainian citizens from the Ministry of Internal Affairs or the National Police, for foreigners only from the Ministry of Internal Affairs.",
  "Домашні тварини підлягають декларуванню. Підготуйте ветеринарні документи й заздалегідь уточніть вимоги країни призначення.": "Pets must be declared. Prepare veterinary documents and check the destination country’s requirements in advance.",
  "Потрібні дозволи, ліцензії чи свідоцтва. Перелік кодів і документів публікує Держмитслужба: «Товари, щодо яких діють заборони й обмеження», з окремими переліками для вивезення.": "Permits, licences or certificates are required. The list of codes and documents is published by the State Customs Service: “Goods subject to bans and restrictions”, with separate lists for export.",
  "Червоний коридор": "Red channel",
  "Потрібне письмове декларування": "A written declaration is required",
  "Ви можете обрати зелений коридор. Початок проходження або проїзду цим каналом є декларуванням шляхом вчинення дій (ч. 5 ст. 366 МКУ): ваші товари не підлягають письмовому декларуванню й оподаткуванню, але ви зобов’язані дотримуватися правил їх переміщення.": "You can choose the green channel. Entering or driving through this channel constitutes declaration by conduct (Art. 366(5) CCU): your goods are not subject to written declaration or taxation, but you must comply with the rules for moving them.",
  "Чому червоний": "Why red",
  "Не допускається": "Not allowed",
  "Вимоги Держпродспоживслужби до переміщення тварин": "State Food Safety and Consumer Protection Service requirements for moving animals (in Ukrainian)",
  "Розрахувати мито й ПДВ": "Calculate duty and VAT",
  "Їду до країни ЄС і везу продукти харчування: м’ясо й м’ясні вироби, молоко, сир, масло, рибу, мед": "I am going to an EU country and carrying food: meat and meat products, milk, cheese, butter, fish, honey",
  "Їду до країни ЄС і везу рослини, саджанці, фрукти чи овочі": "I am going to an EU country and carrying plants, seedlings, fruit or vegetables",
  "Словаччина: заборони й обмеження (Фінансова адміністрація)": "Slovakia: bans and restrictions (Financial Administration, in Slovak)",
  "Угорщина: правила для мандрівників (NAV)": "Hungary: rules for travellers (NAV, in Hungarian)",
  "Румунія: в’їзд із країни поза ЄС (Митна служба)": "Romania: entering from a non-EU country (Customs, in Romanian)",
  "Польща: товари, які ввозять мандрівники (Податковий портал)": "Poland: goods brought by travellers (Tax Portal, in Polish)",
  "Продукти харчування в ЄС": "Food in the EU",
  "М’ясо, молоко та вироби з них ввозити в ЄС заборонено. Виняток: сухе молоко для немовлят, дитяче харчування та спеціальні продукти, потрібні з медичних причин: до 2 кг на особу, у цілій заводській упаковці. Риба: до 20 кг на особу (свіжа випотрошена), ікра осетрових до 125 г. Мед, живі устриці, равлики й інші продукти тваринного походження: до 2 кг на особу. Хліб, печиво, цукерки й шоколад без м’ясної начинки не обмежуються. Заборонене доведеться здати на утилізацію, а за неповідомлення можливі штраф чи кримінальна відповідальність. За матеріалами Фінансової адміністрації Словаччини; у країні призначення уточніть деталі.": "Meat, milk and products made from them may not be brought into the EU. Exceptions: powdered infant milk, baby food and special foods needed for medical reasons: up to 2 kg per person, in intact original packaging. Fish: up to 20 kg per person (fresh fish gutted); sturgeon caviar up to 125 g. Honey, live oysters, snails and other animal products: up to 2 kg per person. Bread, biscuits, sweets and chocolate without meat filling are not restricted. Prohibited items must be surrendered for disposal, and failing to declare them may lead to a fine or prosecution. Based on materials of the Slovak Financial Administration; check the details in the destination country.",
  "Рослини та рослинна продукція в ЄС": "Plants and plant products in the EU",
  "Рослини й рослинна продукція, як правило, мають супроводжуватися фітосанітарним сертифікатом країни походження й підлягають фітосанітарному контролю. Без сертифіката дозволено лише ананаси, кокоси, дуріани, банани та фініки. Винятки для малих кількостей уточніть у фітосанітарній службі країни призначення.": "Plants and plant products must, as a rule, be accompanied by a phytosanitary certificate from the country of origin and are subject to plant health control. Only pineapples, coconuts, durians, bananas and dates are allowed without a certificate. For small quantities, check the details with the plant health service of the destination country.",
  "Тварина: вимоги ЄС": "Pet: EU requirements",
  "Для собак, котів і тхорів потрібні: мікрочип, чинне щеплення від сказу (на момент щеплення не молодше 12 тижнів), ветеринарний сертифікат для некомерційного переміщення, письмова заява власника та тест на антитіла до сказу (не менше 0,5 МО/мл; кров беруть не раніше ніж через 30 днів після щеплення й не пізніше ніж за 3 місяці до поїздки). Не більше 5 тварин, в’їзд лише через визначені пункти. Бездомних тварин і тварин із притулків не пропускають. За матеріалами Словаччини; у країні призначення уточніть.": "Dogs, cats and ferrets need: a microchip, a valid rabies vaccination (animal at least 12 weeks old at vaccination), a veterinary certificate for non-commercial movement, the owner’s written declaration and a rabies antibody test (at least 0.5 IU/ml; blood taken no earlier than 30 days after vaccination and no later than 3 months before travel). No more than 5 animals, entry only through designated crossing points. Stray animals and animals from shelters are not admitted. Based on Slovak materials; check the destination country.",
  "Готівка від 10 000 € і ЄС": "Cash of €10,000 or more and the EU",
  "За регламентом ЄС 2018/1672 готівку від 10 000 € (чи еквівалент) також потрібно задекларувати митним органам країни ЄС, через яку ви в’їжджаєте.": "Under EU Regulation 2018/1672, cash of €10,000 or more (or the equivalent) must also be declared to the customs authorities of the EU country you enter.",
  "Алкоголь, тютюн і товари: норми ЄС": "Alcohol, tobacco and goods: EU allowances",
  "При ввезенні в ЄС з країн поза Союзом (за матеріалами Польщі, Угорщини й Румунії) без мита й податків: товари до 300 € (сухопутний кордон) або 430 € (авіа й море); алкоголь (з 17 років): до 4 л вина, 16 л пива та 1 л міцних напоїв понад 22% або 2 л до 22% (можна комбінувати, сума часток не більше 100%); тютюн (з 17 років) на сухопутному кордоні: 40 сигарет, або 20 сигарил, або 10 сигар, або 50 г тютюну (у літаку: 200 / 100 / 50 / 250 г); пальне: стандартний бак і до 10 л у каністрі. Для мешканців прикордонної зони норми менші. Ввезення має бути разовим і не вказувати на торгівлю.": "When bringing goods into the EU from outside the Union (based on Polish, Hungarian and Romanian materials), duty and tax free: goods up to €300 (land border) or €430 (air and sea); alcohol (from age 17): up to 4 L of wine, 16 L of beer and 1 L of spirits over 22% or 2 L up to 22% (can be combined, the sum of the shares up to 100%); tobacco (from age 17) at a land border: 40 cigarettes, or 20 cigarillos, or 10 cigars, or 50 g of tobacco (by air: 200 / 100 / 50 / 250 g); fuel: the standard tank and up to 10 L in a canister. Residents of the border zone have lower allowances. Imports must be occasional and not suggest trade.",
  "До уваги в ЄС": "Good to know in the EU",
  "Офіційні сторінки митних служб країн ЄС": "Official customs pages of EU countries",
  "Валюта, цінні папери, рослини, тварини, інше": "Cash and securities, plants, animals, other",
  "Більше, без документів, або із вмістом наркотичних чи психотропних речовин": "more, without documents, or containing narcotic or psychotropic substances",
  "Тимчасово ввожу власний легковий автомобіль (і за потреби причіп) як резидент на тимчасовому консульському обліку (на строк до 60 днів протягом року)": "Temporarily importing my own passenger car (and, if needed, a trailer) as a resident on temporary consular registration (for up to 60 days per year, for residents of Ukraine only)",
  "Є товари з обмеженнями: дикі тварини, живі рослини, культурні цінності, дорогоцінні метали, наркотичні засоби та інші": "Carrying restricted goods: wild animals, live plants, cultural property, precious metals, narcotic drugs, etc.)",
  "МКУ": "Customs Code",
  "ПКУ": "Tax Code" 
 },
 "sk": {
  "Який коридор обрати?": "Ktorý colný pruh si vybrať?",
  "Зелений коридор": "Zelený pruh",
  "Усе в межах норм": "Všetko v rámci povolených limitov",
  "Відповідайте на питання, а підсумок зверху оновлюється одразу. Заповнюйте лише те, що везете.": "Odpovedzte na otázky a súhrn hore sa okamžite aktualizuje. Vyplňte iba to, čo prevážate.",
  "Напрямок": "Smer cesty",
  "В’їзд в Україну": "Vstup na Ukrajinu",
  "Виїзд з України": "Výstup z Ukrajiny",
  "Поїздка (в’їзд в Україну)": "Cesta (vstup na Ukrajinu)",
  "Пункт пропуску": "Hraničný priechod",
  "Автомобільний, залізничний, водний або піший": "Cestný, železničný, vodný alebo peší",
  "Повітряний": "Letecký",
  "Автомобільний, залізничний або піший": "Cestný, železničný alebo peší",
  "Аеропорт": "Letisko",
  "Ви в’їжджали в Україну востаннє понад 72 години тому або вперше?": "Vstúpili ste na Ukrajinu naposledy pred viac ako 72 hodinami alebo ide o prvý vstup?",
  "Так": "Áno",
  "Ні": "Nie",
  "Це було менше ніж 24 години тому?": "Bolo to pred menej ako 24 hodinami?",
  "Ви перебували за межами України понад 24 години?": "Zdržiavali ste sa mimo Ukrajiny viac ako 24 hodín?",
  "Звичайні товари": "Bežný tovar",
  "Вартість, €": "Hodnota, €",
  "Вага, кг": "Hmotnosť, kg",
  "Без алкоголю й тютюну, їжі та ліків: для них є окремі розділи нижче.": "Bez alkoholu, tabaku, potravín a liekov: pre ne sú samostatné časti nižšie.",
  "Алкоголь і тютюн": "Alkohol a tabak",
  "Вам є 18 років?": "Máte aspoň 18 rokov?",
  "Везу алкоголь або тютюн": "Prevážam alkohol alebo tabak",
  "Пиво, л": "Pivo, l",
  "Вино, л": "Víno, l",
  "Міцні (понад 22%), л": "Liehoviny (nad 22 %), l",
  "Сигарети, шт": "Cigarety, ks",
  "Сигари, шт": "Cigary, ks",
  "Тютюн, г": "Tabak, g",
  "Харчові продукти": "Potraviny",
  "Не везу": "Neprevážam",
  "Для себе: до 200 €, до 2 кг (або однієї упаковки) кожного найменування": "Pre vlastnú spotrebu: do 200 €, do 2 kg (alebo jedného balenia) z každého druhu",
  "Більше цих норм": "Viac ako tieto limity",
  "Ліки": "Lieky",
  "До 5 упаковок кожної назви, або за рецептом чи довідкою на моє ім’я": "Do 5 balení z každého názvu alebo na lekársky predpis či potvrdenie na moje meno",
  "Більше, без документів, або наркотичні чи психотропні": "Viac, bez dokladov, alebo omamné či psychotropné látky",
  "Валюта, цінні папери, тварини, інше": "Hotovosť, cenné papiere, zvieratá, iné",
  "Готівка й банківські метали, € (еквівалент)": "Hotovosť a bankové kovy, € (ekvivalent)",
  "Платіжні документи й цінні папери, €": "Platobné doklady a cenné papiere, €",
  "Тимчасово ввожу власний легковий автомобіль (і за потреби причіп) як резидент на тимчасовому консульському обліку (до 60 днів на рік)": "Dočasne dovážam vlastné osobné auto (a prípadne príves) ako ukrajinský rezident v dočasnej konzulárnej evidencii v zahraničí (do 60 dní v roku)",
  "Везу домашню тварину": "Prevážam spoločenské zviera",
  "Везу зброю чи боєприпаси: вогнепальну, пневматичну, холодну зброю, патрони": "Prevážam zbrane alebo strelivo: strelné, vzduchové, chladné zbrane, náboje",
  "Є товари з обмеженнями: радіообладнання, культурні цінності, дорогоцінні метали, наркотичні засоби, дикі тварини чи рослини": "Mám tovar podliehajúci obmedzeniam: rádiové zariadenia, kultúrne pamiatky, drahé kovy, omamné látky, voľne žijúce živočíchy alebo rastliny",
  "Везу товари з переліку заборонених до вивезення: метали й брухт, мідні чи нікелеві вироби, лісоматеріали, необроблені шкури, пух і пір’я, медичні маски чи рукавички (не особисті)": "Prevážam tovar zo zoznamu zakázaného na vývoz: kovy a šrot, medené alebo niklové výrobky, rezivo, surové kože, páperie a perie, zdravotnícke rúška alebo rukavice (nie na osobnú potrebu)",
  "Везу дорогоцінні метали, каміння чи вироби з них": "Prevážam drahé kovy, drahokamy alebo výrobky z nich",
  "Везу культурні цінності (картини, антикваріат, старовинні книги)": "Prevážam kultúrne pamiatky (obrazy, starožitnosti, staré knihy)",
  "Підказка має довідковий характер і не замінює рішення митного органу. Правила складено станом на 26.11.2026 відповідно до": "Táto pomôcka má informatívny charakter a nenahrádza rozhodnutie colného orgánu. Pravidlá sú spracované k 26. 11. 2026 v súlade s",
  "Митного кодексу України": "Colným zákonníkom Ukrajiny",
  "(далі — МКУ) та актів Кабінету Міністрів України (далі — КМУ). Якщо сумніваєтеся, оберіть червоний коридор або зверніться до посадової особи митниці в пункті пропуску.": "(ďalej len „CZU“) a nariadeniami Kabinetu ministrov Ukrajiny (ďalej len „KMU“). Ak máte pochybnosti, zvoľte červený pruh alebo sa obráťte na colníka na hraničnom priechode.",
  "Зверніть увагу: початок проходження або проїзду «зеленим коридором» є декларуванням шляхом вчинення дій (ч. 5 ст. 366 МКУ) про відсутність товарів, що підлягають письмовому декларуванню, оподаткуванню чи обмеженням. Недекларування тягне за собою адміністративну відповідальність (ст. 471 МКУ): штраф 20% від суми перевищення валюти, 30% вартості незадекларованих товарів або 300 НМДГ (5 100 грн) з можливою конфіскацією для товарів під заборонами чи обмеженнями.": "Upozornenie: vstup alebo vjazd do „zeleného pruhu“ sa považuje za colné vyhlásenie konaním (čl. 366 ods. 5 CZU), že neprevážate tovar podliehajúci písomnému vyhláseniu, clu ani obmedzeniam. Neprihlásenie tovaru zakladá priestupkovú zodpovednosť (čl. 471 CZU): pokutu 20 % zo sumy prevyšujúcej povolený limit hotovosti, 30 % z hodnoty neprihláseného tovaru alebo 300 nezdaniteľných miním (5 100 UAH) s možným prepadnutím veci pri zakázanom alebo obmedzenom tovare.",
  "Нормативно-правові акти, скорочення та відповідальність": "Právne predpisy, skratky a zodpovednosť",
  "Митний кодекс України від 13 березня 2012 року № 4495-VI": "Colný zákonník Ukrajiny z 13. marca 2012 č. 4495-VI (v ukrajinčine)",
  "Податковий кодекс України від 2 грудня 2010 року № 2755-VI": "Daňový zákonník Ukrajiny z 2. decembra 2010 č. 2755-VI (v ukrajinčine)",
  "Постанова КМУ № 434": "Nariadenie KMU č. 434",
  "постанова Кабінету Міністрів України від 21 травня 2012 року № 434 «Про обсяги та порядок ввезення громадянами на митну територію України харчових продуктів для власного споживання»": "Nariadenie Kabinetu ministrov Ukrajiny z 21. mája 2012 č. 434 o limitoch a postupe dovozu potravín občanmi na colné územie Ukrajiny na vlastnú spotrebu (v ukrajinčine)",
  "Постанова КМУ № 458": "Nariadenie KMU č. 458",
  "постанова Кабінету Міністрів України від 23 травня 2012 р. № 458 «Про обсяги та порядок ввезення громадянами на митну територію України лікарських засобів та спеціального дитячого харчування»": "Nariadenie Kabinetu ministrov Ukrajiny z 23. mája 2012 č. 458 o limitoch a postupe dovozu liekov a špeciálnej detskej výživy občanmi na colné územie Ukrajiny (v ukrajinčine)",
  "Постанова КМУ № 203": "Nariadenie KMU č. 203",
  "постанова Кабінету Міністрів України від 27 лютого 2019 р. № 203 «Деякі питання транскордонного переміщення фізичними особами валютних цінностей»": "Nariadenie Kabinetu ministrov Ukrajiny z 27. februára 2019 č. 203 o niektorých otázkach cezhraničného prenosu devízových hodnôt fyzickými osobami (v ukrajinčine)",
  "Постанова КМУ № 468": "Nariadenie KMU č. 468",
  "постанова Кабінету Міністрів України від 28 травня 2012 р. № 468 «Про затвердження переліку товарів, вивезення (пересилання) яких громадянами за межі митної території України не допускається»": "Nariadenie Kabinetu ministrov Ukrajiny z 28. mája 2012 č. 468, ktorým sa schvaľuje zoznam tovaru zakázaného na vývoz občanmi mimo colného územia Ukrajiny (v ukrajinčine)",
  "Постанова КМУ № 448": "Nariadenie KMU č. 448",
  "постанова Кабінету Міністрів України від 21 травня 2012 р. № 448 «Про порядок вивезення (пересилання) за межі митної території України громадянами дорогоцінних металів (за винятком банківських металів, пам’ятних та ювілейних монет України із дорогоцінних металів), дорогоцінного каміння та виробів із них, а також культурних цінностей з метою їх відчуження»": "Nariadenie Kabinetu ministrov Ukrajiny z 21. mája 2012 č. 448 o postupe vývozu drahých kovov, drahokamov a výrobkov z nich, ako aj kultúrnych pamiatok občanmi na účely ich scudzenia (v ukrajinčine)",
  "Ст. 366 МКУ": "Čl. 366 CZU",
  "двоканальна система митного контролю: проходження «зеленим коридором» є декларуванням шляхом вчинення дій і не звільняє від дотримання порядку переміщення товарів та адміністративної відповідальності за порушення митних правил.": "dvojkanálový systém colnej kontroly: prechod „zeleným pruhom“ je colným vyhlásením konaním a nezbavuje povinnosti dodržiavať pravidlá prepravy tovaru ani priestupkovej zodpovednosti za porušenie colných predpisov.",
  "Ст. 471 МКУ": "Čl. 471 CZU",
  "недекларування товарів і валютних цінностей громадянами (зокрема при проходженні «зеленим коридором»): штраф 20% суми перевищення для валютних цінностей; 30% вартості для звичайних товарів; 300 НМДГ (5 100 грн) з конфіскацією або без такої для товарів під заборонами чи обмеженнями.": "neprihlásenie tovaru a devízových hodnôt občanmi (vrátane prechodu „zeleným pruhom“): pokuta 20 % zo sumy prevyšujúcej limit pri hotovosti; 30 % z hodnoty pri bežnom tovare; 300 nezdaniteľných miním (5 100 UAH) s prepadnutím veci alebo bez neho pri zakázanom alebo obmedzenom tovare.",
  "Ст. 472 МКУ": "Čl. 472 CZU",
  "недекларування товарів і транспортних засобів комерційного призначення: штраф від 50% до 100% вартості з конфіскацією або без такої.": "neprihlásenie tovaru a dopravných prostriedkov na komerčné účely: pokuta od 50 % do 100 % ich hodnoty s prepadnutím veci alebo bez neho.",
  "Ст. 483 МКУ": "Čl. 483 CZU",
  "переміщення з приховуванням від митного контролю (тайники, підроблені чи неправдиві документи, надання одним товарам вигляду інших): штраф від 50% до 100% вартості з конфіскацією товарів і транспорту зі сховищами (за повторне порушення протягом року — від 150% до 200% з конфіскацією).": "preprava s ukrývaním pred colnou kontrolou (tajné úkryty, falšované alebo nepravdivé doklady, vydávanie jedného tovaru za iný): pokuta od 50 % do 100 % hodnoty s prepadnutím tovaru a dopravných prostriedkov s úkrytmi (pri opakovanom porušení do jedného roka od 150 % do 200 % s prepadnutím).",
  "Митний кодекс України (ст. 366, 371–380)": "Colný zákonník Ukrajiny (čl. 366, 371–380, v ukrajinčine)",
  "Постанова КМУ від 21.05.2012 № 434 (ввезення харчових продуктів)": "Nariadenie KMU z 21. 05. 2012 č. 434 (dovoz potravín, v ukrajinčine)",
  "Постанова КМУ від 23.05.2012 № 458 (ввезення лікарських засобів)": "Nariadenie KMU z 23. 05. 2012 č. 458 (dovoz liekov, v ukrajinčine)",
  "Постанова КМУ від 27.02.2019 № 203 (переміщення валютних цінностей)": "Nariadenie KMU z 27. 02. 2019 č. 203 (prenos devízových hodnôt, v ukrajinčine)",
  "Постанова КМУ від 28.05.2012 № 468 (перелік заборонених до вивезення товарів)": "Nariadenie KMU z 28. 05. 2012 č. 468 (zoznam zakázaného vývozu, v ukrajinčine)",
  "Постанова КМУ від 21.05.2012 № 448 (дорогоцінні метали та культурні цінності)": "Nariadenie KMU z 21. 05. 2012 č. 448 (drahé kovy a kultúrne pamiatky, v ukrajinčine)",
  "Тимчасове ввезення авто (консульський облік)": "Dočasný dovoz auta (konzulárna evidencia)",
  "Обов’язкове письмове декларування та письмове зобов’язання про зворотне вивезення на строк до 60 днів протягом календарного року без сплати митних платежів (абз. 5 ч. 4 ст. 380 МКУ). Потрібні документи, що підтверджують право власності та реєстрацію за кордоном (один легковий автомобіль коду 8703, крім 8703 10, та за умови ввезення разом із ним — один причіп коду 8716 10).": "Povinné písomné colné vyhlásenie a písomný záväzok o spätnom vývoze v lehote do 60 dní počas kalendárneho roka bez platenia colných poplatkov (čl. 380 ods. 4 písm. 5 CZU). Vyžadujú sa doklady potvrdzujúce vlastníctvo a registráciu v zahraničí (jedno osobné auto položky 8703 okrem 8703 10 a pri spoločnom dovoze jeden príves podpoložky 8716 10).",
  "Зброя та боєприпаси": "Zbrane a strelivo",
  "Як отримати дозвіл на переміщення зброї (Дія)": "Ako získať povolenie na prepravu zbraní (Diia, v ukrajinčine)",
  "Готівка від 10 000 €": "Hotovosť od 10 000 €",
  "Правила переміщення валюти громадянами (НБУ)": "Pravidlá prenosu hotovosti občanmi (NBU, v ukrajinčine)",
  "Бланк декларації валютних цінностей (файл .doc)": "Tlačivo colného vyhlásenia pre hotovosť (.doc, v ukrajinčine)",
  "Товари з обмеженнями": "Tovar s obmedzeniami",
  "Перелік товарів з обмеженнями та заборонами (Держмитслужба)": "Zoznam obmedzeného a zakázaného tovaru (Colná správa Ukrajiny)",
  "Товари з переліку заборонених до вивезення": "Tovar zakázaný na vývoz",
  "Товарів понад 10 000 €": "Tovar v hodnote nad 10 000 €",
  "Декларування за порядком для підприємств (ст. 374 ч. 4 МКУ). Калькулятор громадян тут не застосовується.": "Colné konanie podľa režimu pre podnikateľov (čl. 374 ods. 4 CZU). Kalkulačka pre občanov sa tu neuplatňuje.",
  "Повторний в’їзд менш ніж за добу": "Opakovaný vstup za menej ako 24 hodín",
  "Письмове декларування, мито 10% і ПДВ на повну вартість товарів (ст. 374 ч. 2 МКУ).": "Písomné vyhlásenie, clo 10 % a DPH z celej hodnoty tovaru (čl. 374 ods. 2 CZU).",
  "Понад 50 € за умов 24/72 години": "Nad 50 € pri podmienkach 24/72 hodín",
  "Через перебування за кордоном менше 24 год або в’їзд протягом 72 год поріг для ПДВ становить 50 € (п. 191.2.3 ПКУ). Потрібне письмове декларування.": "Z dôvodu pobytu v zahraničí kratšieho ako 24 hodín alebo vstupu do 72 hodín je limit pre DPH 50 € (bod 191.2.3 Daňového zákonníka). Vyžaduje sa písomné vyhlásenie.",
  "Перевищено поріг для товарів:": "Prekročený limit pre tovar:",
  "кг": "kg",
  "Потрібне письмове декларування. Оподатковується лише частина понад поріг; повторність в’їзду й умови 24/72 години тут не впливають.": "Vyžaduje sa písomné vyhlásenie. Zdaňuje sa iba časť nad limit; opakovaný vstup a podmienky 24/72 hodín tu nemajú vplyv.",
  "Алкоголь і тютюн до 18 років": "Alkohol a tabak do 18 rokov",
  "Ввезення особами до 18 років не допускається (ст. 376 МКУ).": "Osoby mladšie ako 18 rokov nesmú dovážať alkohol ani tabak (čl. 376 CZU).",
  "Алкоголь і тютюн після виїзду менш ніж на 24 год": "Alkohol a tabak po pobyte v zahraničí kratšom ako 24 hodín",
  "У такому разі вони оподатковуються за будь-якої кількості (ст. 376 ч. 3 МКУ). Акциз розраховує митниця.": "V takom prípade podliehajú zdaneniu v akomkoľvek množstve (čl. 376 ods. 3 CZU). Spotrebnú daň vypočíta colný úrad.",
  "Алкоголь або тютюн понад норму": "Alkohol alebo tabak nad povolený limit",
  "Норма на особу: 5 л пива, 2 л вина, 1 л міцних; 200 сигарет, або 50 сигар, або 250 г тютюну. Понад норму є письмове декларування й акциз.": "Limit na osobu: 5 l piva, 2 l vína, 1 l liehovín; 200 cigariet alebo 50 cigár alebo 250 g tabaku. Nad limit sa vyžaduje písomné vyhlásenie a spotrebná daň.",
  "Харчові продукти понад норму": "Potraviny nad povolený limit",
  "Не допускається (ст. 378 МКУ, постанова КМУ № 434): до 200 € на особу, до 2 кг або однієї упаковки кожного найменування.": "Nepovoľuje sa (čl. 378 CZU, nariadenie KMU č. 434): do 200 € na osobu, do 2 kg alebo jedného balenia z každého druhu.",
  "Ліки понад норму або наркотичні": "Lieky nad limit alebo omamné látky",
  "Потрібен рецепт або довідка на ваше ім’я з підписом і особистою печаткою лікаря. Наркотичні й психотропні лише за рецептом (постанова КМУ № 458). Радимо уточнити в митниці.": "Vyžaduje sa lekársky predpis alebo potvrdenie na vaše meno s podpisom a osobnou pečiatkou lekára. Omamné a psychotropné látky iba na lekársky predpis (nariadenie KMU č. 458). Odporúčame overiť na colnici.",
  "Обов’язкове письмове декларування за будь-якого способу й напрямку. Потрібен дозвіл: для громадян України від МВС або Національної поліції, для іноземців лише від МВС. Зброя армійських зразків сюди не належить, її порядок уточніть у митниці.": "Povinné písomné vyhlásenie pri akomkoľvek spôsobe a smere prepravy. Vyžaduje sa povolenie: pre občanov Ukrajiny od MV alebo Národnej polície, pre cudzincov iba od MV. Vojenské zbrane sem nepatria, postup si overte na colnici.",
  "Домашня тварина": "Spoločenské zviera",
  "Обов’язкове письмове декларування й ветеринарний контроль (ст. 375 МКУ). Вимоги до ветеринарних документів дивіться за посиланням нижче.": "Povinné písomné vyhlásenie a veterinárna kontrola (čl. 375 CZU). Požiadavky na veterinárne doklady nájdete na odkaze nižšie.",
  "Письмова декларація за формою постанови КМУ № 203 і документи, що посвідчують особу.": "Písomné vyhlásenie na tlačive podľa nariadenia KMU č. 203 a doklad totožnosti.",
  "Підтвердження зняття готівки й обміну потрібне на суму понад 10 000 €:": "Potvrdenie o výbere hotovosti a zmenárenskej operácii sa vyžaduje na sumu nad 10 000 €:",
  "Цінні папери й платіжні документи понад поріг": "Cenné papiere a platobné doklady nad limit",
  "Потрібне письмове декларування (ст. 374 МКУ).": "Vyžaduje sa písomné vyhlásenie (čl. 374 CZU).",
  "Потрібні дозволи, ліцензії чи свідоцтва. Перелік кодів і документів публікує Держмитслужба: «Товари, щодо яких діють обмеження».": "Vyžadujú sa povolenia, licencie alebo osvedčenia. Zoznam kódov a dokladov zverejňuje Colná správa Ukrajiny.",
  "Письмове декларування за порядком для підприємств (ст. 371 ч. 3 МКУ). Для переїзду на постійне проживання, спадщини, тимчасового вивезення чи призів діє порядок для громадян (ч. 4).": "Písomné vyhlásenie v režime pre podnikateľov (čl. 371 ods. 3 CZU). Pri sťahovaní na trvalý pobyt, dedičstve, dočasnom vývoze alebo cenách platí režim pre občanov (ods. 4).",
  "Не допускається незалежно від вартості (ст. 373 ч. 1 МКУ, постанова КМУ № 468). Виняток для медичних засобів: особисті речі в ручній поклажі чи супроводжуваному багажі.": "Nepovoľuje sa bez ohľadu na hodnotu (čl. 373 ods. 1 CZU, nariadenie KMU č. 468). Výnimka pre zdravotnícke pomôcky: osobné veci v príručnej alebo sprevádzanej batožine.",
  "Вивезення особами до 18 років не допускається (ст. 373 ч. 4 МКУ).": "Osoby mladšie ako 18 rokov nesmú vyvážať alkohol ani tabak (čl. 373 ods. 4 CZU).",
  "Дорогоцінні метали, каміння чи вироби з них": "Drahé kovy, drahokamy alebo výrobky z nich",
  "Необроблені й напівоброблені метали та брухт заборонені до вивезення. Для виробів і особистих прикрас радимо уточнити в митниці. З метою продажу чи передачі: до 10 000 € усне декларування, понад 10 000 € режим експорту (постанова КМУ № 448).": "Nespracované a polotovarové kovy a šrot sú zakázané na vývoz. Pri výrobkoch a osobných šperkoch odporúčame overiť na colnici. Na účely predaja alebo prevodu: do 10 000 € ústne vyhlásenie, nad 10 000 € vývozný režim (nariadenie KMU č. 448).",
  "Культурні цінності": "Kultúrne pamiatky",
  "Потрібні свідоцтво на право вивезення й письмове декларування незалежно від вартості (ст. 371–372 МКУ, постанова КМУ № 448).": "Vyžaduje sa osvedčenie o práve na vývoz a písomné vyhlásenie bez ohľadu na hodnotu (čl. 371–372 CZU, nariadenie KMU č. 448).",
  "Обов’язкове письмове декларування за будь-якого способу й напрямку. Потрібен дозвіл: для громадян України від МВС або Національної поліції, для іноземців лише від МВС.": "Povinné písomné vyhlásenie pri akomkoľvek spôsobe a smere prepravy. Vyžaduje sa povolenie: pre občanov Ukrajiny od MV alebo Národnej polície, pre cudzincov iba od MV.",
  "Домашні тварини підлягають декларуванню. Підготуйте ветеринарні документи й заздалегідь уточніть вимоги країни призначення.": "Spoločenské zvieratá podliehajú vyhláseniu. Pripravte si veterinárne doklady a vopred si overte požiadavky cieľovej krajiny.",
  "Потрібні дозволи, ліцензії чи свідоцтва. Перелік кодів і документів публікує Держмитслужба: «Товари, щодо яких діють заборони й обмеження», з окремими переліками для вивезення.": "Vyžadujú sa povolenia, licencie alebo osvedčenia. Zoznam kódov a dokladov zverejňuje Colná správa Ukrajiny so samostatnými zoznamami pre vývoz.",
  "Червоний коридор": "Červený pruh",
  "Потрібне письмове декларування": "Vyžaduje sa písomné colné vyhlásenie",
  "Ви можете обрати зелений коридор. Початок проходження або проїзду цим каналом є декларуванням шляхом вчинення дій (ч. 5 ст. 366 МКУ): ваші товари не підлягають письмовому декларуванню й оподаткуванню, але ви зобов’язані дотримуватися правил їх переміщення.": "Môžete si zvoliť zelený pruh. Vstup alebo vjazd do tohto pruhu sa považuje za colné vyhlásenie konaním (čl. 366 ods. 5 CZU): váš tovar nepodlieha písomnému vyhláseniu ani clu a daniam, ste však povinní dodržiavať pravidlá jeho prepravy.",
  "Чому червоний": "Prečo červený pruh",
  "Не допускається": "Nepovoľuje sa",
  "Вимоги Держпродспоживслужби до переміщення тварин": "Požiadavky ukrajinskej veterinárnej správy na prepravu zvierat (v ukrajinčine)",
  "Розрахувати мито й ПДВ": "Vypočítať clo a DPH",
  "Їду до країни ЄС і везу продукти харчування: м’ясо й м’ясні вироби, молоко, сир, масло, рибу, мед": "Cestujem do krajiny EÚ a veziem potraviny: mäso a mäsové výrobky, mlieko, syr, maslo, ryby, med",
  "Їду до країни ЄС і везу рослини, саджанці, фрукти чи овочі": "Cestujem do krajiny EÚ a veziem rastliny, sadenice, ovocie alebo zeleninu",
  "Словаччина: заборони й обмеження (Фінансова адміністрація)": "Slovensko: zákazy a obmedzenia (Finančná správa)",
  "Угорщина: правила для мандрівників (NAV)": "Maďarsko: pravidlá pre cestujúcich (NAV, v maďarčine)",
  "Румунія: в’їзд із країни поза ЄС (Митна служба)": "Rumunsko: vstup z krajiny mimo EÚ (Colná správa, v rumunčine)",
  "Польща: товари, які ввозять мандрівники (Податковий портал)": "Poľsko: tovar dovážaný cestujúcimi (Daňový portál, v poľštine)",
  "Продукти харчування в ЄС": "Potraviny v EÚ",
  "М’ясо, молоко та вироби з них ввозити в ЄС заборонено. Виняток: сухе молоко для немовлят, дитяче харчування та спеціальні продукти, потрібні з медичних причин: до 2 кг на особу, у цілій заводській упаковці. Риба: до 20 кг на особу (свіжа випотрошена), ікра осетрових до 125 г. Мед, живі устриці, равлики й інші продукти тваринного походження: до 2 кг на особу. Хліб, печиво, цукерки й шоколад без м’ясної начинки не обмежуються. Заборонене доведеться здати на утилізацію, а за неповідомлення можливі штраф чи кримінальна відповідальність. За матеріалами Фінансової адміністрації Словаччини; у країні призначення уточніть деталі.": "Dovoz mäsa, mlieka a výrobkov z nich do EÚ je zakázaný. Výnimka: sušené dojčenské mlieko, detská výživa a špeciálne potraviny zo zdravotných dôvodov do 2 kg na osobu v neporušenom originálnom balení. Ryby: do 20 kg na osobu (čerstvé pitvané), kaviár z jesetera do 125 g. Med, živé ustrice, slimáky a iné živočíšne produkty: do 2 kg na osobu. Chlieb, pečivo, cukríky a čokoláda bez mäsovej náplne nie sú obmedzené. Zakázaný tovar je potrebné odovzdať na likvidáciu a pri neprihlásení hrozí pokuta alebo trestné stíhanie. Podľa informácií Finančnej správy SR; podrobnosti si overte v cieľovej krajine.",
  "Рослини та рослинна продукція в ЄС": "Rastliny a rastlinné produkty v EÚ",
  "Рослини й рослинна продукція, як правило, мають супроводжуватися фітосанітарним сертифікатом країни походження й підлягають фітосанітарному контролю. Без сертифіката дозволено лише ананаси, кокоси, дуріани, банани та фініки. Винятки для малих кількостей уточніть у фітосанітарній службі країни призначення.": "Rastliny a rastlinné produkty musia byť spravidla sprevádzané rastlinolekárskym osvedčením krajiny pôvodu a podliehajú fytosanitárnej kontrole. Bez osvedčenia sú povolené iba ananásy, kokosové orechy, duriany, banány a datle. Výnimky pre malé množstvá si overte u fytosanitárnej služby cieľovej krajiny.",
  "Тварина: вимоги ЄС": "Zviera: požiadavky EÚ",
  "Для собак, котів і тхорів потрібні: мікрочип, чинне щеплення від сказу (на момент щеплення не молодше 12 тижнів), ветеринарний сертифікат для некомерційного переміщення, письмова заява власника та тест на антитіла до сказу (не менше 0,5 МО/мл; кров беруть не раніше ніж через 30 днів після щеплення й не пізніше ніж за 3 місяці до поїздки). Не більше 5 тварин, в’їзд лише через визначені пункти. Бездомних тварин і тварин із притулків не пропускають. За матеріалами Словаччини; у країні призначення уточніть.": "Pre psy, mačky a fretky sa vyžaduje: mikročip, platné očkovanie proti besnote (zviera musí mať v čase očkovania najmenej 12 týždňov), veterinárne osvedčenie na nekomerčný presun, písomné vyhlásenie vlastníka a test na protilátky proti besnote (najmenej 0,5 IU/ml; odber krvi najskôr 30 dní po očkovaní a najneskôr 3 mesiace pred cestou). Najviac 5 zvierat, vstup iba cez určené miesta vstupu. Túlavé zvieratá a zvieratá z útulkov nie sú povolené. Podľa podkladov SR; overte si v cieľovej krajine.",
  "Готівка від 10 000 € і ЄС": "Hotovosť od 10 000 € a EÚ",
  "За регламентом ЄС 2018/1672 готівку від 10 000 € (чи еквівалент) також потрібно задекларувати митним органам країни ЄС, через яку ви в’їжджаєте.": "Podľa nariadenia EÚ 2018/1672 je potrebné hotovosť vo výške 10 000 € alebo viac (alebo ekvivalent) ohlásiť aj colným orgánom členského štátu EÚ, cez ktorý vstupujete.",
  "Алкоголь, тютюн і товари: норми ЄС": "Alkohol, tabak a tovar: limity EÚ",
  "При ввезенні в ЄС з країн поза Союзом (за матеріалами Польщі, Угорщини й Румунії) без мита й податків: товари до 300 € (сухопутний кордон) або 430 € (авіа й море); алкоголь (з 17 років): до 4 л вина, 16 л пива та 1 л міцних напоїв понад 22% або 2 л до 22% (можна комбінувати, сума часток не більше 100%); тютюн (з 17 років) на сухопутному кордоні: 40 сигарет, або 20 сигарил, або 10 сигар, або 50 г тютюну (у літаку: 200 / 100 / 50 / 250 г); пальне: стандартний бак і до 10 л у каністрі. Для мешканців прикордонної зони норми менші. Ввезення має бути разовим і не вказувати на торгівлю.": "Pri dovoze do EÚ z tretích krajín (podľa podkladov Poľska, Maďarska a Rumunska) bez cla a daní: tovar do 300 € (pozemná hranica) alebo 430 € (letecká a námorná doprava); alkohol (od 17 rokov): do 4 l vína, 16 l piva a 1 l liehovín nad 22 % alebo 2 l do 22 % (možno kombinovať, súčet podielov najviac 100 %); tabak (od 17 rokov) na pozemnej hranici: 40 cigariet alebo 20 cigariek alebo 10 cigár alebo 50 g tabaku (v lietadle: 200 / 100 / 50 / 250 g); pohonné látky: štandardná nádrž a do 10 l v kanistri. Pre obyvateľov pohraničného pásma platia nižšie limity. Dovoz musí byť príležitostný a nesmie mať obchodný charakter.",
  "До уваги в ЄС": "Užitočné informácie pre EÚ",
  "Офіційні сторінки митних служб країн ЄС": "Oficiálne stránky colných správ krajín EÚ",
  "Валюта, цінні папери, рослини, тварини, інше": "Hotovost' (mena), cenné papiere, rastliny, zvieratá, ine",
  "Більше, без документів, або із вмістом наркотичних чи психотропних речовин": "Viac, bez dokladov alebo s obsahom omamných či psychotropných látok",
  "Тимчасово ввожу власний легковий автомобіль (і за потреби причіп) як резидент на тимчасовому консульському обліку (на строк до 60 днів протягом року)": "Dočasne dovážam vlastné osobné auto (a v prípade potreby príves) ako rezident na dočasnej konzulárnej evidencii (na dobu najviac 60 dní v roku, len pre rezidentov Ukrajiny)",
  "Є товари з обмеженнями: дикі тварини, живі рослини, культурні цінності, дорогоцінні метали, наркотичні засоби та інші": "Mám tovar s obmedzeniami: voľne žijúce zvieratá, živé rastliny, kultúrne statky, drahé kovy, omamné látky a iné" 
  "МКУ": "CZU",
  "ПКУ": "DZU" 
 },
 "ro": {
  "Який коридор обрати?": "Ce culoar vamal să aleg?",
  "Зелений коридор": "Culoarul verde",
  "Усе в межах норм": "Totul se încadrează în limitele permise",
  "Відповідайте на питання, а підсумок зверху оновлюється одразу. Заповнюйте лише те, що везете.": "Răspundeți la întrebări, iar rezumatul de sus se actualizează imediat. Completați doar ceea ce transportați.",
  "Напрямок": "Direcția călătoriei",
  "В’їзд в Україну": "Intrare în Ucraina",
  "Виїзд з України": "Ieșire din Ucraina",
  "Поїздка (в’їзд в Україну)": "Călătoria (intrare în Ucraina)",
  "Пункт пропуску": "Punct de trecere a frontierei",
  "Автомобільний, залізничний, водний або піший": "Rutier, feroviar, naval sau pietonal",
  "Повітряний": "Aerian",
  "Автомобільний, залізничний або піший": "Rutier, feroviar sau pietonal",
  "Аеропорт": "Aeroport",
  "Ви в’їжджали в Україну востаннє понад 72 години тому або вперше?": "Ați intrat ultima dată în Ucraina acum mai mult de 72 de ore sau este prima intrare?",
  "Так": "Da",
  "Ні": "Nu",
  "Це було менше ніж 24 години тому?": "A fost acum mai puțin de 24 de ore?",
  "Ви перебували за межами України понад 24 години?": "Ați stat în afara Ucrainei mai mult de 24 de ore?",
  "Звичайні товари": "Bunuri obișnuite",
  "Вартість, €": "Valoare, €",
  "Вага, кг": "Greutate, kg",
  "Без алкоголю й тютюну, їжі та ліків: для них є окремі розділи нижче.": "Fără alcool, tutun, alimente și medicamente: acestea au secțiuni separate mai jos.",
  "Алкоголь і тютюн": "Alcool și tutun",
  "Вам є 18 років?": "Aveți cel puțin 18 ani?",
  "Везу алкоголь або тютюн": "Transport alcool sau tutun",
  "Пиво, л": "Bere, l",
  "Вино, л": "Vin, l",
  "Міцні (понад 22%), л": "Băuturi spirtoase (peste 22%), l",
  "Сигарети, шт": "Țigarete, buc.",
  "Сигари, шт": "Trabucuri, buc.",
  "Тютюн, г": "Tutun, g",
  "Харчові продукти": "Produse alimentare",
  "Не везу": "Nu transport",
  "Для себе: до 200 €, до 2 кг (або однієї упаковки) кожного найменування": "Pentru uz personal: până la 200 €, până la 2 kg (sau un ambalaj) din fiecare produs",
  "Більше цих норм": "Peste aceste limite",
  "Ліки": "Medicamente",
  "До 5 упаковок кожної назви, або за рецептом чи довідкою на моє ім’я": "Până la 5 ambalaje din fiecare denumire sau pe bază de rețetă ori adeverință pe numele meu",
  "Більше, без документів, або наркотичні чи психотропні": "Mai mult, fără documente, ori substanțe stupefiante sau psihotrope",
  "Валюта, цінні папери, тварини, інше": "Numerar, valori mobiliare, animale, altele",
  "Готівка й банківські метали, € (еквівалент)": "Numerar și metale bancare, € (echivalent)",
  "Платіжні документи й цінні папери, €": "Instrumente de plată și valori mobiliare, €",
  "Тимчасово ввожу власний легковий автомобіль (і за потреби причіп) як резидент на тимчасовому консульському обліку (до 60 днів на рік)": "Introduc temporar autoturismul personal (și remorca, după caz) ca rezident ucrainean aflat în evidență consulară temporară în străinătate (până la 60 de zile pe an)",
  "Везу домашню тварину": "Transport un animal de companie",
  "Везу зброю чи боєприпаси: вогнепальну, пневматичну, холодну зброю, патрони": "Transport arme sau muniții: arme de foc, pneumatice, arme albe, cartușe",
  "Є товари з обмеженнями: радіообладнання, культурні цінності, дорогоцінні метали, наркотичні засоби, дикі тварини чи рослини": "Am bunuri supuse restricțiilor: echipamente radio, bunuri culturale, metale prețioase, stupefiante, animale sau plante sălbatice",
  "Везу товари з переліку заборонених до вивезення: метали й брухт, мідні чи нікелеві вироби, лісоматеріали, необроблені шкури, пух і пір’я, медичні маски чи рукавички (не особисті)": "Transport bunuri din lista celor interzise la scoatere: metale și deșeuri metalice, articole din cupru sau nichel, material lemnos, piei brute, puf și pene, măști sau mănuși medicale (nu pentru uz personal)",
  "Везу дорогоцінні метали, каміння чи вироби з них": "Transport metale prețioase, pietre prețioase sau articole din acestea",
  "Везу культурні цінності (картини, антикваріат, старовинні книги)": "Transport bunuri culturale (tablouri, antichități, cărți vechi)",
  "Підказка має довідковий характер і не замінює рішення митного органу. Правила складено станом на 26.11.2026 відповідно до": "Acest ghid are caracter informativ și nu înlocuiește decizia autorității vamale. Regulile sunt actualizate la 26.11.2026 în conformitate cu",
  "Митного кодексу України": "Codul vamal al Ucrainei",
  "(далі — МКУ) та актів Кабінету Міністрів України (далі — КМУ). Якщо сумніваєтеся, оберіть червоний коридор або зверніться до посадової особи митниці в пункті пропуску.": "(denumit în continuare „CVU”) și actele Cabinetului de Miniștri al Ucrainei (denumit în continuare „CMU”). Dacă aveți dubii, alegeți culoarul roșu sau adresați-vă unui inspector vamal în punctul de trecere.",
  "Зверніть увагу: початок проходження або проїзду «зеленим коридором» є декларуванням шляхом вчинення дій (ч. 5 ст. 366 МКУ) про відсутність товарів, що підлягають письмовому декларуванню, оподаткуванню чи обмеженням. Недекларування тягне за собою адміністративну відповідальність (ст. 471 МКУ): штраф 20% від суми перевищення валюти, 30% вартості незадекларованих товарів або 300 НМДГ (5 100 грн) з можливою конфіскацією для товарів під заборонами чи обмеженнями.": "Atenție: intrarea sau trecerea pe „culoarul verde” constituie declarare prin acțiune (art. 366 alin. 5 CVU) a faptului că nu transportați bunuri supuse declarării scrise, taxelor vamale sau restricțiilor. Nedeclararea atrage răspunderea contravențională (art. 471 CVU): amendă de 20% din suma care depășește plafonul pentru valută, 30% din valoarea bunurilor nedeclarate sau 300 de venituri minime neimpozabile (5 100 UAH), cu posibila confiscare în cazul bunurilor interzise sau restricționate.",
  "Нормативно-правові акти, скорочення та відповідальність": "Acte normative, abrevieri și răspundere",
  "Митний кодекс України від 13 березня 2012 року № 4495-VI": "Codul vamal al Ucrainei din 13 martie 2012 nr. 4495-VI (în ucraineană)",
  "Податковий кодекс України від 2 грудня 2010 року № 2755-VI": "Codul fiscal al Ucrainei din 2 decembrie 2010 nr. 2755-VI (în ucraineană)",
  "Постанова КМУ № 434": "Hotărârea CMU nr. 434",
  "постанова Кабінету Міністрів України від 21 травня 2012 року № 434 «Про обсяги та порядок ввезення громадянами на митну територію України харчових продуктів для власного споживання»": "Hotărârea Cabinetului de Miniștri al Ucrainei din 21 mai 2012 nr. 434 privind volumele și procedura introducerii de către cetățeni pe teritoriul vamal al Ucrainei a produselor alimentare pentru consum propriu (în ucraineană)",
  "Постанова КМУ № 458": "Hotărârea CMU nr. 458",
  "постанова Кабінету Міністрів України від 23 травня 2012 р. № 458 «Про обсяги та порядок ввезення громадянами на митну територію України лікарських засобів та спеціального дитячого харчування»": "Hotărârea Cabinetului de Miniștri al Ucrainei din 23 mai 2012 nr. 458 privind volumele și procedura introducerii de către cetățeni pe teritoriul vamal al Ucrainei a medicamentelor și alimentației speciale pentru copii (în ucraineană)",
  "Постанова КМУ № 203": "Hotărârea CMU nr. 203",
  "постанова Кабінету Міністрів України від 27 лютого 2019 р. № 203 «Деякі питання транскордонного переміщення фізичними особами валютних цінностей»": "Hotărârea Cabinetului de Miniștri al Ucrainei din 27 februarie 2019 nr. 203 privind unele aspecte ale trecerii transfrontaliere a valorilor valutare de către persoanele fizice (în ucraineană)",
  "Постанова КМУ № 468": "Hotărârea CMU nr. 468",
  "постанова Кабінету Міністрів України від 28 травня 2012 р. № 468 «Про затвердження переліку товарів, вивезення (пересилання) яких громадянами за межі митної території України не допускається»": "Hotărârea Cabinetului de Miniștri al Ucrainei din 28 mai 2012 nr. 468 privind aprobarea listei bunurilor a căror scoatere de către cetățeni în afara teritoriului vamal al Ucrainei nu este permisă (în ucraineană)",
  "Постанова КМУ № 448": "Hotărârea CMU nr. 448",
  "постанова Кабінету Міністрів України від 21 травня 2012 р. № 448 «Про порядок вивезення (пересилання) за межі митної території України громадянами дорогоцінних металів (за винятком банківських металів, пам’ятних та ювілейних монет України із дорогоцінних металів), дорогоцінного каміння та виробів із них, а також культурних цінностей з метою їх відчуження»": "Hotărârea Cabinetului de Miniștri al Ucrainei din 21 mai 2012 nr. 448 privind procedura scoaterii de către cetățeni în afara teritoriului vamal al Ucrainei a metalelor prețioase, pietrelor prețioase și articolelor din acestea, precum și a bunurilor culturale în scopul înstrăinării (în ucraineană)",
  "Ст. 366 МКУ": "Art. 366 CVU",
  "двоканальна система митного контролю: проходження «зеленим коридором» є декларуванням шляхом вчинення дій і не звільняє від дотримання порядку переміщення товарів та адміністративної відповідальності за порушення митних правил.": "sistemul cu două culoare de control vamal: trecerea pe „culoarul verde” reprezintă declarare prin acțiune și nu exonerează de obligația respectării regulilor de trecere a bunurilor și de răspunderea contravențională pentru încălcarea regulilor vamale.",
  "Ст. 471 МКУ": "Art. 471 CVU",
  "недекларування товарів і валютних цінностей громадянами (зокрема при проходженні «зеленим коридором»): штраф 20% суми перевищення для валютних цінностей; 30% вартості для звичайних товарів; 300 НМДГ (5 100 грн) з конфіскацією або без такої для товарів під заборонами чи обмеженнями.": "nedeclararea bunurilor și valorilor valutare de către cetățeni (inclusiv la trecerea pe „culoarul verde”): amendă de 20% din suma excedentară pentru valută; 30% din valoare pentru bunuri obișnuite; 300 de venituri minime neimpozabile (5 100 UAH) cu sau fără confiscare pentru bunuri supuse interdicțiilor sau restricțiilor.",
  "Ст. 472 МКУ": "Art. 472 CVU",
  "недекларування товарів і транспортних засобів комерційного призначення: штраф від 50% до 100% вартості з конфіскацією або без такої.": "nedeclararea bunurilor și mijloacelor de transport cu destinație comercială: amendă de la 50% la 100% din valoare, cu sau fără confiscare.",
  "Ст. 483 МКУ": "Art. 483 CVU",
  "переміщення з приховуванням від митного контролю (тайники, підроблені чи неправдиві документи, надання одним товарам вигляду інших): штраф від 50% до 100% вартості з конфіскацією товарів і транспорту зі сховищами (за повторне порушення протягом року — від 150% до 200% з конфіскацією).": "trecerea cu sustragere de la controlul vamal (ascunzători special amenajate, documente false sau neautentice, prezentarea unor bunuri drept altele): amendă de la 50% la 100% din valoare cu confiscarea bunurilor și a mijloacelor de transport cu ascunzători (pentru repetare în decurs de un an — de la 150% la 200% cu confiscare).",
  "Митний кодекс України (ст. 366, 371–380)": "Codul vamal al Ucrainei (art. 366, 371–380, în ucraineană)",
  "Постанова КМУ від 21.05.2012 № 434 (ввезення харчових продуктів)": "Hotărârea CMU din 21.05.2012 nr. 434 (introducerea produselor alimentare, în ucraineană)",
  "Постанова КМУ від 23.05.2012 № 458 (ввезення лікарських засобів)": "Hotărârea CMU din 23.05.2012 nr. 458 (introducerea medicamentelor, în ucraineană)",
  "Постанова КМУ від 27.02.2019 № 203 (переміщення валютних цінностей)": "Hotărârea CMU din 27.02.2019 nr. 203 (trecerea valorilor valutare, în ucraineană)",
  "Постанова КМУ від 28.05.2012 № 468 (перелік заборонених до вивезення товарів)": "Hotărârea CMU din 28.05.2012 nr. 468 (lista bunurilor interzise la scoatere, în ucraineană)",
  "Постанова КМУ від 21.05.2012 № 448 (дорогоцінні метали та культурні цінності)": "Hotărârea CMU din 21.05.2012 nr. 448 (metale prețioase și bunuri culturale, în ucraineană)",
  "Тимчасове ввезення авто (консульський облік)": "Admitere temporară a autoturismului (evidență consulară)",
  "Обов’язкове письмове декларування та письмове зобов’язання про зворотне вивезення на строк до 60 днів протягом календарного року без сплати митних платежів (абз. 5 ч. 4 ст. 380 МКУ). Потрібні документи, що підтверджують право власності та реєстрацію за кордоном (один легковий автомобіль коду 8703, крім 8703 10, та за умови ввезення разом із ним — один причіп коду 8716 10).": "Declarare scrisă obligatorie și angajament scris de reexport în termen de până la 60 de zile într-un an calendaristic fără plata drepturilor vamale (art. 380 alin. 4 paragraful 5 CVU). Sunt necesare documentele care atestă dreptul de proprietate și înmatricularea în străinătate (un autoturism de la poziția 8703, cu excepția 8703 10, și, dacă este introdus împreună cu acesta, o remorcă de la subpoziția 8716 10).",
  "Зброя та боєприпаси": "Arme și muniții",
  "Як отримати дозвіл на переміщення зброї (Дія)": "Cum se obține permisul pentru transportul armelor (Diia, în ucraineană)",
  "Готівка від 10 000 €": "Numerar de la 10 000 €",
  "Правила переміщення валюти громадянами (НБУ)": "Reguli privind trecerea valutei de către cetățeni (BNU, în ucraineană)",
  "Бланк декларації валютних цінностей (файл .doc)": "Formularul declarației valutare (.doc, în ucraineană)",
  "Товари з обмеженнями": "Bunuri cu restricții",
  "Перелік товарів з обмеженнями та заборонами (Держмитслужба)": "Lista bunurilor supuse restricțiilor și interdicțiilor (Serviciul Vamal al Ucrainei)",
  "Товари з переліку заборонених до вивезення": "Bunuri interzise la scoatere",
  "Товарів понад 10 000 €": "Bunuri în valoare de peste 10 000 €",
  "Декларування за порядком для підприємств (ст. 374 ч. 4 МКУ). Калькулятор громадян тут не застосовується.": "Declarare conform procedurii pentru agenți economici (art. 374 alin. 4 CVU). Calculatorul pentru cetățeni nu se aplică aici.",
  "Повторний в’їзд менш ніж за добу": "Reintrare în mai puțin de 24 de ore",
  "Письмове декларування, мито 10% і ПДВ на повну вартість товарів (ст. 374 ч. 2 МКУ).": "Declarare scrisă, taxă vamală de 10% și TVA la întreaga valoare a bunurilor (art. 374 alin. 2 CVU).",
  "Понад 50 € за умов 24/72 години": "Peste 50 € în condițiile 24/72 de ore",
  "Через перебування за кордоном менше 24 год або в’їзд протягом 72 год поріг для ПДВ становить 50 € (п. 191.2.3 ПКУ). Потрібне письмове декларування.": "Din cauza șederii în străinătate sub 24 de ore sau a intrării în decurs de 72 de ore, plafonul pentru TVA este de 50 € (pct. 191.2.3 Codul fiscal). Este necesară declararea scrisă.",
  "Перевищено поріг для товарів:": "Plafon depășit pentru bunuri:",
  "кг": "kg",
  "Потрібне письмове декларування. Оподатковується лише частина понад поріг; повторність в’їзду й умови 24/72 години тут не впливають.": "Este necesară declararea scrisă. Se taxează doar partea care depășește plafonul; intrările repetate și condițiile 24/72 de ore nu influențează aici.",
  "Алкоголь і тютюн до 18 років": "Alcool și tutun sub 18 ani",
  "Ввезення особами до 18 років не допускається (ст. 376 МКУ).": "Persoanele sub 18 ani nu au dreptul să introducă alcool sau tutun (art. 376 CVU).",
  "Алкоголь і тютюн після виїзду менш ніж на 24 год": "Alcool și tutun după o absență din țară sub 24 de ore",
  "У такому разі вони оподатковуються за будь-якої кількості (ст. 376 ч. 3 МКУ). Акциз розраховує митниця.": "În acest caz se taxează indiferent de cantitate (art. 376 alin. 3 CVU). Acciza este calculată de autoritatea vamală.",
  "Алкоголь або тютюн понад норму": "Alcool sau tutun peste limită",
  "Норма на особу: 5 л пива, 2 л вина, 1 л міцних; 200 сигарет, або 50 сигар, або 250 г тютюну. Понад норму є письмове декларування й акциз.": "Limită per persoană: 5 l de bere, 2 l de vin, 1 l de băuturi spirtoase; 200 de țigarete sau 50 de trabucuri sau 250 g de tutun. Peste limită se aplică declararea scrisă și acciza.",
  "Харчові продукти понад норму": "Produse alimentare peste limită",
  "Не допускається (ст. 378 МКУ, постанова КМУ № 434): до 200 € на особу, до 2 кг або однієї упаковки кожного найменування.": "Nu se permite (art. 378 CVU, Hotărârea CMU nr. 434): până la 200 € per persoană, până la 2 kg sau un ambalaj din fiecare produs.",
  "Ліки понад норму або наркотичні": "Medicamente peste limită sau stupefiante",
  "Потрібен рецепт або довідка на ваше ім’я з підписом і особистою печаткою лікаря. Наркотичні й психотропні лише за рецептом (постанова КМУ № 458). Радимо уточнити в митниці.": "Este necesară o rețetă sau o adeverință pe numele dvs., semnată și parafată de medic. Substanțele stupefiante și psihotrope doar pe bază de rețetă (Hotărârea CMU nr. 458). Recomandăm verificarea la vamă.",
  "Обов’язкове письмове декларування за будь-якого способу й напрямку. Потрібен дозвіл: для громадян України від МВС або Національної поліції, для іноземців лише від МВС. Зброя армійських зразків сюди не належить, її порядок уточніть у митниці.": "Declarare scrisă obligatorie indiferent de modalitate și direcție. Este necesar permis: pentru cetățenii Ucrainei de la MAI sau Poliția Națională, pentru străini doar de la MAI. Armele de tip militar nu intră aici; verificați procedura la vamă.",
  "Домашня тварина": "Animal de companie",
  "Обов’язкове письмове декларування й ветеринарний контроль (ст. 375 МКУ). Вимоги до ветеринарних документів дивіться за посиланням нижче.": "Declarare scrisă obligatorie și control sanitar-veterinar (art. 375 CVU). Consultați cerințele privind documentele veterinare la linkul de mai jos.",
  "Письмова декларація за формою постанови КМУ № 203 і документи, що посвідчують особу.": "Declarație scrisă conform formularului din Hotărârea CMU nr. 203 și acte de identitate.",
  "Підтвердження зняття готівки й обміну потрібне на суму понад 10 000 €:": "Dovada retragerii numerarului și a schimbului valutar este necesară pentru suma care depășește 10 000 €:",
  "Цінні папери й платіжні документи понад поріг": "Valori mobiliare și instrumente de plată peste plafon",
  "Потрібне письмове декларування (ст. 374 МКУ).": "Este necesară declararea scrisă (art. 374 CVU).",
  "Потрібні дозволи, ліцензії чи свідоцтва. Перелік кодів і документів публікує Держмитслужба: «Товари, щодо яких діють обмеження».": "Sunt necesare autorizații, licențe sau certificate. Lista codurilor și documentelor este publicată de Serviciul Vamal al Ucrainei.",
  "Письмове декларування за порядком для підприємств (ст. 371 ч. 3 МКУ). Для переїзду на постійне проживання, спадщини, тимчасового вивезення чи призів діє порядок для громадян (ч. 4).": "Declarare scrisă conform procedurii pentru agenți economici (art. 371 alin. 3 CVU). Pentru stabilirea domiciliului în străinătate, moștenire, scoatere temporară sau premii se aplică procedura pentru cetățeni (alin. 4).",
  "Не допускається незалежно від вартості (ст. 373 ч. 1 МКУ, постанова КМУ № 468). Виняток для медичних засобів: особисті речі в ручній поклажі чи супроводжуваному багажі.": "Nu se permite indiferent de valoare (art. 373 alin. 1 CVU, Hotărârea CMU nr. 468). Excepție pentru articole medicale: efecte personale în bagajul de mână sau însoțit.",
  "Вивезення особами до 18 років не допускається (ст. 373 ч. 4 МКУ).": "Persoanele sub 18 ani nu au dreptul să scoată alcool sau tutun din Ucraina (art. 373 alin. 4 CVU).",
  "Дорогоцінні метали, каміння чи вироби з них": "Metale prețioase, pietre prețioase sau articole din acestea",
  "Необроблені й напівоброблені метали та брухт заборонені до вивезення. Для виробів і особистих прикрас радимо уточнити в митниці. З метою продажу чи передачі: до 10 000 € усне декларування, понад 10 000 € режим експорту (постанова КМУ № 448).": "Metalele neprelucrate, semiprelucrate și deșeurile sunt interzise la scoatere. Pentru articole și bijuterii personale recomandăm verificarea la vamă. În scop de vânzare sau transfer: până la 10 000 € declarare verbală, peste 10 000 € regim de export (Hotărârea CMU nr. 448).",
  "Культурні цінності": "Bunuri culturale",
  "Потрібні свідоцтво на право вивезення й письмове декларування незалежно від вартості (ст. 371–372 МКУ, постанова КМУ № 448).": "Sunt necesare certificatul de drept de export și declararea scrisă indiferent de valoare (art. 371–372 CVU, Hotărârea CMU nr. 448).",
  "Обов’язкове письмове декларування за будь-якого способу й напрямку. Потрібен дозвіл: для громадян України від МВС або Національної поліції, для іноземців лише від МВС.": "Declarare scrisă obligatorie indiferent de modalitate și direcție. Este necesar permis: pentru cetățenii Ucrainei de la MAI sau Poliția Națională, pentru străini doar de la MAI.",
  "Домашні тварини підлягають декларуванню. Підготуйте ветеринарні документи й заздалегідь уточніть вимоги країни призначення.": "Animalele de companie trebuie declarate. Pregătiți documentele veterinare și verificați din timp cerințele țării de destinație.",
  "Потрібні дозволи, ліцензії чи свідоцтва. Перелік кодів і документів публікує Держмитслужба: «Товари, щодо яких діють заборони й обмеження», з окремими переліками для вивезення.": "Sunt necesare autorizații, licențe sau certificate. Lista codurilor și documentelor este publicată de Serviciul Vamal al Ucrainei, cu liste separate pentru export.",
  "Червоний коридор": "Culoarul roșu",
  "Потрібне письмове декларування": "Este necesară declararea scrisă",
  "Ви можете обрати зелений коридор. Початок проходження або проїзду цим каналом є декларуванням шляхом вчинення дій (ч. 5 ст. 366 МКУ): ваші товари не підлягають письмовому декларуванню й оподаткуванню, але ви зобов’язані дотримуватися правил їх переміщення.": "Puteți alege culoarul verde. Intrarea sau trecerea pe acest culoar constituie declarare prin acțiune (art. 366 alin. 5 CVU): bunurile dvs. nu sunt supuse declarării scrise sau taxării, dar aveți obligația de a respecta regulile de trecere a acestora.",
  "Чому червоний": "De ce culoarul roșu",
  "Не допускається": "Nu se permite",
  "Вимоги Держпродспоживслужби до переміщення тварин": "Cerințele autorității veterinare din Ucraina privind circulația animalelor (în ucraineană)",
  "Розрахувати мито й ПДВ": "Calculează taxa vamală și TVA",
  "Їду до країни ЄС і везу продукти харчування: м’ясо й м’ясні вироби, молоко, сир, масло, рибу, мед": "Merg într-o țară UE și transport alimente: carne și produse din carne, lapte, brânză, unt, pește, miere",
  "Їду до країни ЄС і везу рослини, саджанці, фрукти чи овочі": "Merg într-o țară UE și transport plante, puieți, fructe sau legume",
  "Словаччина: заборони й обмеження (Фінансова адміністрація)": "Slovacia: interdicții și restricții (Administrația Financiară, în slovacă)",
  "Угорщина: правила для мандрівників (NAV)": "Ungaria: reguli pentru călători (NAV, în maghiară)",
  "Румунія: в’їзд із країни поза ЄС (Митна служба)": "România: intrarea dintr-o țară din afara UE (Autoritatea Vamală)",
  "Польща: товари, які ввозять мандрівники (Податковий портал)": "Polonia: bunuri introduse de călători (Portalul Fiscal, în poloneză)",
  "Продукти харчування в ЄС": "Produse alimentare în UE",
  "М’ясо, молоко та вироби з них ввозити в ЄС заборонено. Виняток: сухе молоко для немовлят, дитяче харчування та спеціальні продукти, потрібні з медичних причин: до 2 кг на особу, у цілій заводській упаковці. Риба: до 20 кг на особу (свіжа випотрошена), ікра осетрових до 125 г. Мед, живі устриці, равлики й інші продукти тваринного походження: до 2 кг на особу. Хліб, печиво, цукерки й шоколад без м’ясної начинки не обмежуються. Заборонене доведеться здати на утилізацію, а за неповідомлення можливі штраф чи кримінальна відповідальність. За матеріалами Фінансової адміністрації Словаччини; у країні призначення уточніть деталі.": "Introducerea cărnii, laptelui și a produselor derivate în UE este interzisă. Excepție: laptele praf pentru sugari, alimentele pentru copii și produsele speciale necesare din motive medicale, până la 2 kg per persoană, în ambalaj original intact. Pește: până la 20 kg per persoană (proaspăt eviscerat), icre de sturion până la 125 g. Miere, stridii vii, melci și alte produse de origine animală: până la 2 kg per persoană. Pâinea, biscuiții, dulciurile și ciocolata fără umplutură de carne nu sunt restricționate. Produsele interzise trebuie predate spre distrugere, iar nedeclararea poate atrage amendă sau răspundere penală. Conform datelor Administrației Financiare a Slovaciei; verificați detaliile în țara de destinație.",
  "Рослини та рослинна продукція в ЄС": "Plante și produse vegetale în UE",
  "Рослини й рослинна продукція, як правило, мають супроводжуватися фітосанітарним сертифікатом країни походження й підлягають фітосанітарному контролю. Без сертифіката дозволено лише ананаси, кокоси, дуріани, банани та фініки. Винятки для малих кількостей уточніть у фітосанітарній службі країни призначення.": "Plantele și produsele vegetale trebuie, de regulă, să fie însoțite de certificat fitosanitar din țara de origine și sunt supuse controlului fitosanitar. Fără certificat sunt permise doar ananasul, nuca de cocos, durianul, bananele și curmalele. Excepțiile pentru cantități mici trebuie verificate la serviciul fitosanitar al țării de destinație.",
  "Тварина: вимоги ЄС": "Animal de companie: cerințe UE",
  "Для собак, котів і тхорів потрібні: мікрочип, чинне щеплення від сказу (на момент щеплення не молодше 12 тижнів), ветеринарний сертифікат для некомерційного переміщення, письмова заява власника та тест на антитіла до сказу (не менше 0,5 МО/мл; кров беруть не раніше ніж через 30 днів після щеплення й не пізніше ніж за 3 місяці до поїздки). Не більше 5 тварин, в’їзд лише через визначені пункти. Бездомних тварин і тварин із притулків не пропускають. За матеріалами Словаччини; у країні призначення уточніть.": "Pentru câini, pisici și dihori domestici sunt necesare: microcip, vaccinare antirabică valabilă (animalul să fi avut cel puțin 12 săptămâni la vaccinare), certificat sanitar-veterinar pentru circulație necomercială, declarația scrisă a proprietarului și test de titrare a anticorpilor antirabici (cel puțin 0,5 UI/ml; proba de sânge prelevată la cel puțin 30 de zile după vaccinare și cu cel puțin 3 luni înainte de călătorie). Cel mult 5 animale, intrare doar prin punctele desemnate. Animalele fără stăpân și cele din adăposturi nu sunt admise. Conform datelor din Slovacia; verificați în țara de destinație.",
  "Готівка від 10 000 € і ЄС": "Numerar de la 10 000 € și UE",
  "За регламентом ЄС 2018/1672 готівку від 10 000 € (чи еквівалент) також потрібно задекларувати митним органам країни ЄС, через яку ви в’їжджаєте.": "Conform Regulamentului UE 2018/1672, numerarul de 10 000 € sau mai mult (ori echivalentul) trebuie declarat și autorităților vamale ale statului membru UE prin care intrați.",
  "Алкоголь, тютюн і товари: норми ЄС": "Alcool, tutun și bunuri: limite UE",
  "При ввезенні в ЄС з країн поза Союзом (за матеріалами Польщі, Угорщини й Румунії) без мита й податків: товари до 300 € (сухопутний кордон) або 430 € (авіа й море); алкоголь (з 17 років): до 4 л вина, 16 л пива та 1 л міцних напоїв понад 22% або 2 л до 22% (можна комбінувати, сума часток не більше 100%); тютюн (з 17 років) на сухопутному кордоні: 40 сигарет, або 20 сигарил, або 10 сигар, або 50 г тютюну (у літаку: 200 / 100 / 50 / 250 г); пальне: стандартний бак і до 10 л у каністрі. Для мешканців прикордонної зони норми менші. Ввезення має бути разовим і не вказувати на торгівлю.": "La introducerea în UE din țări din afara Uniunii (conform datelor din Polonia, Ungaria și România), fără taxe vamale și TVA: bunuri până la 300 € (frontieră terestră) sau 430 € (aerian și maritim); alcool (de la 17 ani): până la 4 l de vin, 16 l de bere și 1 l de băuturi spirtoase peste 22% sau 2 l până la 22% (se pot combina, suma cotelor cel mult 100%); tutun (de la 17 ani) la frontiera terestră: 40 de țigarete sau 20 de țigări de foi sau 10 trabucuri sau 50 g de tutun (în avion: 200 / 100 / 50 / 250 g); carburant: rezervorul standard și până la 10 l într-o canistră. Pentru locuitorii zonei de frontieră limitele sunt mai mici. Introducerea trebuie să fie ocazională și să nu indice caracter comercial.",
  "До уваги в ЄС": "De reținut în UE",
  "Офіційні сторінки митних служб країн ЄС": "Paginile oficiale ale autorităților vamale din țările UE",
  "Валюта, цінні папери, рослини, тварини, інше": "Numerar (valută), valori mobiliare, plante, animale, altele",
  "Більше, без документів, або із вмістом наркотичних чи психотропних речовин": "Mai mult, fără documente sau cu conținut de substanțe narcitice ori psihotrope",
  "Тимчасово ввожу власний легковий автомобіль (і за потреби причіп) як резидент на тимчасовому консульському обліку (на строк до 60 днів протягом року)": "Introduc temporar autoturismul propriu (și, dacă este cazul, o remorcă) în calitate de rezident aflat la evidența consulară temporară (pe o perioadă de până la 60 de zile pe an, doar pentru rezidenții Ucrainei)",
  "Є товари з обмеженнями: дикі тварини, живі рослини, культурні цінності, дорогоцінні метали, наркотичні засоби та інші": "Transport bunuri supuse restricțiilor: animale sălbatice, plante vii, bunuri culturale, metale prețioase, substanțe stupefiante și altele"
  "МКУ": "CVU",
  "ПКУ": "CFU"
 }
};
const LANGS = ['uk', 'en', 'sk', 'ro'];
let lang = '';
try { lang = new URLSearchParams(location.search).get('lang') || localStorage.getItem('lang') || ''; } catch (e) {}
if (!LANGS.includes(lang)) {
  const nav = typeof navigator !== 'undefined' ? (navigator.language || '') : '';
  lang = /^(uk|ru)/i.test(nav) ? 'uk' : /^sk/i.test(nav) ? 'sk' : /^ro/i.test(nav) ? 'ro' : 'en';
}
const TITLE0 = document.title;
const RULES_CACHE = {};
function rulesFor(l) {
  if (!RULES_CACHE[l]) {
    const L = '[А-Яа-яЇїІіЄєҐґ]';
    RULES_CACHE[l] = Object.keys(DICT[l]).sort((a, b) => b.length - a.length).map(k =>
      [new RegExp('(?<!' + L + ')' + k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?!' + L + ')', 'g'), DICT[l][k]]);
  }
  return RULES_CACHE[l];
}
function tx(s, l) {
  if (!DICT[l]) return s;
  for (const [re, v] of rulesFor(l)) s = s.replace(re, () => v);
  return s;
}
const ORIG = new WeakMap();
function applyLang() {
  document.documentElement.lang = lang;
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  let n;
  while ((n = walker.nextNode())) {
    if (n.parentElement.closest('.lang, script, style')) continue;
    if (!ORIG.has(n)) ORIG.set(n, n.nodeValue);
    const v = tx(ORIG.get(n), lang);
    if (n.nodeValue !== v) n.nodeValue = v;
  }
  document.title = tx(TITLE0, lang);
  document.querySelectorAll('.lang button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.l === lang)));
}
document.querySelectorAll('.lang button').forEach(b => b.addEventListener('click', () => {
  lang = b.dataset.l;
  try { localStorage.setItem('lang', lang); } catch (e) {}
  applyLang();
}));

f.addEventListener('input', render);
render();

// Самоперевірка меж (результат у консолі браузера)
(function(){
  const base = {air: false, lt24abroad: false, last: 'never', val: 0, kg: 0, adult: true, beer: 0, wine: 0, spirits: 0, cig: 0, cigar: 0, tob: 0, food: 'none', med: 'none', cash: 0, sec: 0, carConsul: false, pet: false, other: false};
  const T = (n, o, exp) => console.assert(evaluate(Object.assign({}, base, o)).level === exp, 'FAIL: ' + n);
  T('порожньо', {}, 'green'); T('500 €', {val: 500}, 'green'); T('500,01 €', {val: 500.01}, 'red');
  T('50 кг', {kg: 50}, 'green'); T('50,1 кг', {kg: 50.1}, 'red');
  T('авіа 1000 €', {air: true, val: 1000}, 'green'); T('авіа 1000,01 €', {air: true, val: 1000.01}, 'red');
  T('<24 год, 50 €', {lt24abroad: true, val: 50}, 'green'); T('<24 год, 50,01 €', {lt24abroad: true, val: 50.01}, 'red');
  T('повторний в’їзд', {last: 'lt24', val: 10}, 'red');
  T('готівка 9999,99', {cash: 9999.99}, 'green'); T('готівка 10000', {cash: 10000}, 'red');
  T('вино 2 л', {wine: 2}, 'green'); T('вино 2,1 л', {wine: 2.1}, 'red');
  T('алкоголь <24 год', {lt24abroad: true, beer: 1}, 'red'); T('до 18', {adult: false, beer: 1}, 'red');
  T('тимчасове авто на консульському обліку', {carConsul: true}, 'red');
  T('вивіз 10000 €', {out: true, val: 10000}, 'green'); T('вивіз 10000,01 €', {out: true, val: 10000.01}, 'red');
  T('вивіз готівка 9999,99', {out: true, cash: 9999.99}, 'green'); T('вивіз готівка 10000', {out: true, cash: 10000}, 'red');
  T('вивіз золото', {out: true, metals: true}, 'red'); T('вивіз лише продукти до ЄС', {out: true, euFood: true}, 'green'); T('вивіз 400 €', {out: true, val: 400}, 'green'); T('вивіз алкоголь до 18', {out: true, alcOut: true, adult: false}, 'red');
})();
