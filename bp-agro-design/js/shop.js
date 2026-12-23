const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem('shop.' + k)) ?? d } catch { return d } },
  set(k, v) { try { localStorage.setItem('shop.' + k, JSON.stringify(v)) } catch {} },
};
const S = {
  tractor: store.get('tractor', 'mtz'), trade: store.get('trade', false),
  cart: store.get('cart', { generator: 1, clutch: 2, pto: 1, basket: 1 }),
};
const V = +document.body.dataset.v, page = document.body.dataset.page, query = new URLSearchParams(location.search);

const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const num = n => n.toLocaleString('uk-UA').replace(/\s/g, '\u00a0');
const money = n => `${num(n)}\u00a0<small>грн</small>`;
const prod = id => PRODUCTS.find(p => p.id === id);
const tractor = id => TRACTORS.find(t => t.id === id);
const node = id => NODES.find(n => n.id === id);
const tradePrice = p => Math.round(p.price * .9); // sample wholesale rule for the mockup
const cost = p => S.trade ? tradePrice(p) : p.price;
const fits = (p, t = S.tractor) => p.fit === 'any' || p.fit.includes(t);
const count = () => Object.values(S.cart).reduce((a, b) => a + b, 0);
const total = () => Object.entries(S.cart).reduce((a, [id, q]) => a + cost(prod(id)) * q, 0);
const plural = (n, a, b, c) => n % 10 === 1 && n % 100 !== 11 ? a : [2, 3, 4].includes(n % 10) && ![12, 13, 14].includes(n % 100) ? b : c;

const PATHS = {
  search: '<circle cx="11" cy="11" r="7"/><path d="M16.500 16.500 21 21"/>', cart: '<path d="M2 3h3l2.600 12h11L21 7H6"/><circle cx="9" cy="20" r="1.500"/><circle cx="17" cy="20" r="1.500"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.500-6.500 8-6.500s8 2.500 8 6.500"/>', check: '<path d="m4 12.500 5 5L20 6.500"/>', x: '<path d="M5 5l14 14M19 5 5 19"/>', menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
  ask: '<circle cx="12" cy="12" r="9"/><path d="M9.500 9.500c0-3 5-3 5 0 0 2-2.500 2-2.500 4M12 17v.01"/>', bell: '<path d="M6 10a6 6 0 0 1 12 0c0 6 2 7 2 7H4s2-1 2-7M10 21h4"/>', trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
  truck: '<path d="M2 6h12v10H2zM14 10h4l4 3v3h-8"/><circle cx="6.500" cy="18" r="2"/><circle cx="17.500" cy="18" r="2"/>', bill: '<path d="M5 3h14v18l-3-2-2 2-2-2-2 2-2-2-3 2zM9 8h6M9 12h6"/>', shield: '<path d="M12 3 4 6v6c0 5 3.500 8 8 9 4.500-1 8-4 8-9V6zM8.500 12l2.500 2.500 4.500-5"/>',
  back: '<path d="M4 9h11a5 5 0 0 1 0 10H8M4 9l4-4M4 9l4 4"/>', warn: '<path d="M12 3 2 20h20zM12 10v4M12 17v.01"/>', tiles: '<path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z"/>', rows: '<path d="M4 6h16M4 12h16M4 18h16"/>', play: '<path d="M8 5v14l11-7z" fill="currentColor"/>', phone: '<path d="M5 3h4l2 5-2.500 1.500a12 12 0 0 0 6 6L16 13l5 2v4c0 1-1 2-2 2A16 16 0 0 1 3 5c0-1 1-2 2-2z"/>',
};
const ic = n => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${PATHS[n]}</svg>`;
const pic = (p, alt = '') => `<img decoding="sync" src="../img/${p.img}.webp" alt="${esc(alt)}">`;
const url = p => `product.html?id=${p.id}`;

const fitLine = p => fits(p) && p.fit !== 'any' ? `<p class="fit">${ic('check')}Підходить до ${tractor(S.tractor).name}</p>`
  : p.fit === 'any' ? `<p class="fit">${ic('check')}Універсальна деталь</p>`
  : p.fit.length ? `<p class="fit no">${ic('x')}Не для ${tractor(S.tractor).name}</p>`
  : `<p class="fit ask">${ic('ask')}Перевіримо сумісність</p>`;
const stock = p => p.out ? '<span class="stock out">Немає в наявності</span>' : `<span class="stock">В наявності${p.stock ? ': ' + p.stock : ''}</span>`;
const was = p => S.trade ? `<span class="was">роздріб ${num(p.price)} грн</span>` : p.old ? `<span class="was"><s>${num(p.old)}</s>−${Math.round((1 - p.price / p.old) * 100)}%</span>` : '';
const addBtn = p => p.out
  ? `<button class="add bell" data-bell="${p.id}" aria-label="Повідомити про появу: ${esc(p.name)}">${ic('bell')}</button>`
  : `<button class="add ${S.cart[p.id] ? 'in' : ''}" data-add="${p.id}" aria-label="Додати в кошик: ${esc(p.name)}">${ic(S.cart[p.id] ? 'check' : 'cart')}</button>`;
let card = p => `<li class="card">${p.old ? '<span class="tag sale">Акція</span>' : p.hit ? '<span class="tag">Хіт</span>' : ''}
  <div class="pic">${pic(p)}</div><p class="code">Код ${esc(p.code)}</p><h3><a href="${url(p)}">${esc(p.name)}</a></h3>${fitLine(p)}${p.out ? stock(p) : ''}
  <div class="buy-row"><div>${was(p)}<span class="price">${money(cost(p))}</span></div>${addBtn(p)}</div></li>`;
const qty = (id, q) => `<div class="qty"><button data-step="-1" data-id="${id}" aria-label="Менше">−</button><input inputmode="numeric" value="${q}" data-qty="${id}" aria-label="Кількість"><button data-step="1" data-id="${id}" aria-label="Більше">+</button></div>`;

/* ---------- frame ---------- */
const VERSIONS = ['Поле', 'Схема', 'Вітрина'];
function strip() {
  const note = page === 'account' ? 'Макет. Кабінет: наступний етап, суми й накладні для прикладу.' : 'Макет. Фото, гуртові ціни, умови оплати, доставки й гарантії для прикладу.';
  const file = location.pathname.split('/').pop() || 'index.html';
  $('#top').innerHTML = `<div class="demo"><div class="wrap"><p>${note}</p><nav class="seg" aria-label="Варіант дизайну">${VERSIONS.map((n, i) => `<a href="../v${i + 1}/${file}${esc(location.search)}" ${V === i + 1 ? 'aria-current="page"' : ''}>${i + 1}. ${n}</a>`).join('')}</nav><div class="seg" role="group" aria-label="Які ціни показати"><button data-trade="0" aria-pressed="${!S.trade}">Роздріб</button><button data-trade="1" aria-pressed="${S.trade}">Гурт</button></div></div></div>`;
}
let frame = () => {
  const h = $('header.top');
  h.innerHTML = `<div class="wrap top-row"><a class="logo" href="index.html"><b>BP</b>AGRO</a>
    <a class="btn btn-ink menu" href="catalog.html">${ic('menu')}Каталог</a>
    <form class="search" role="search" action="catalog.html"><label class="sr" for="q">Пошук</label><input id="q" name="q" autocomplete="off" placeholder="Назва або код деталі" value="${esc(F.q)}"><button class="go" aria-label="Знайти">${ic('search')}</button><div class="sugg" hidden></div></form>
    <a class="phone" href="tel:+380684750756">068 475-07-56<span>Пн-Пт 9-18, Сб 10-17</span></a>
    <nav class="acts" aria-label="Мій магазин"><a class="act only-s" href="catalog.html">${ic('menu')}Каталог</a><a class="act call" href="tel:+380684750756">${ic('phone')}Дзвінок</a><a class="act" href="account.html">${ic('user')}Кабінет</a><a class="act" href="cart.html">${ic('cart')}Кошик${count() ? `<i>${count()}</i>` : ''}</a></nav></div>
    <div class="garage"><div class="wrap"><span>Мій трактор</span>${TRACTORS.map(t => `<button data-tractor="${t.id}" aria-pressed="${t.id === S.tractor}">${t.name}</button>`).join('')}<a href="catalog.html?all=1">Деталі до всіх тракторів</a></div></div>`;
  $('footer').innerHTML = `<div class="wrap"><div><a class="logo" href="index.html"><b>BP</b>AGRO</a><p>Запчастини до тракторів МТЗ, ЮМЗ, Т-40, Т-25 і Т-16.</p></div>
    <div><h3>Каталог</h3>${TRACTORS.slice(0, 4).map(t => `<a href="catalog.html?tractor=${t.id}">${t.name}</a>`).join('')}</div>
    <div><h3>Покупцям</h3><a href="index.html#terms">Доставка і оплата</a><a href="index.html#terms">Гарантія і повернення</a><a href="index.html#trade">Гуртовим покупцям</a><a href="account.html">Кабінет</a></div>
    <div><h3>Зв'язок</h3><a href="tel:+380684750756">068 475-07-56</a><a href="tel:+380930496893">093 049-68-93</a><a href="mailto:info@bp-agro.com.ua">info@bp-agro.com.ua</a></div></div>`;
};
function suggest() {
  const q = $('#q').value.trim().toLowerCase(), box = $('.sugg');
  if (q.length < 2) return box.hidden = true;
  const r = find(q).slice(0, 5);
  box.innerHTML = r.length ? r.map(p => `<a href="${url(p)}">${pic(p)}<span>${esc(p.name)}<br><span class="code">Код ${esc(p.code)}</span></span><b>${num(cost(p))} грн</b></a>`).join('')
    : '<p>Нічого не знайшли. Перевірте код або подзвоніть: 068 475-07-56.</p>';
  box.hidden = false;
}
const norm = s => s.toLowerCase().replace(/[\s.-]/g, '');
const find = q => PRODUCTS.filter(p => norm(p.name + p.code + (p.brand || '')).includes(norm(q)));

let toastT;
function toast(html) { $('.toast')?.remove(); document.body.insertAdjacentHTML('beforeend', `<div class="toast" role="status">${html}</div>`); clearTimeout(toastT); toastT = setTimeout(() => $('.toast')?.remove(), 5000); }

/* ---------- home ---------- */
let spot = 'electro';
/* a dot is shown only when the mockup has parts for it */
const SPOTS = NODES.filter(n => PRODUCTS.some(p => p.node === n.id && !p.out));
const nodeParts = () => { const a = PRODUCTS.filter(p => p.node === spot && !p.out); return [...a.filter(p => fits(p)), ...a.filter(p => !fits(p))].slice(0, 3); };
const nodeHref = (id = spot) => `catalog.html?${PRODUCTS.some(p => p.node === id && fits(p)) ? '' : 'all=1&'}node=${id}`;
let nodeCard = () => { const n = node(spot);
  return `<div class="node-head"><h2>${n.name}</h2>${n.from ? `<span class="muted small">від ${n.from} грн</span>` : ''}</div><ul>${nodeParts().map(p => `<li><a href="${url(p)}">${pic(p)}<span>${esc(p.name)}${fitLine(p)}</span><b>${num(cost(p))} грн</b></a></li>`).join('')}</ul><a class="btn btn-ink wide" href="${nodeHref()}">Усі деталі вузла</a>`; };
const rig = mark => `<div class="rig"><img decoding="sync" src="../img/tractor.webp" width="1800" height="1200" alt="Трактор МТЗ, вигляд збоку">${SPOTS.map((n, i) => `<button class="spot ${n.x < 20 ? 'l' : n.x > 80 ? 'r' : ''}" style="left:${n.x}%;top:${n.y}%" data-spot="${n.id}" aria-pressed="${n.id === spot}" aria-label="${n.name}">${mark ? `<b>${i + 1}</b>` : ''}<em>${n.name}</em></button>`).join('')}</div>`;
const rowItem = p => `<div class="row">${pic(p)}<div><a href="${url(p)}">${esc(p.name)}</a><p class="code">Код ${esc(p.code)}</p>${fits(p) ? '' : fitLine(p)}</div>${stock(p)}<span class="price">${money(cost(p))}</span>${p.out ? '<span></span>' : qty(p.id, S.cart[p.id] || 0)}${addBtn(p)}</div>`;
const specOf = p => [['Код товару', p.code], p.brand && ['Виробник', p.brand], ...p.name.split(', ').slice(1).filter(s => !/^(МТЗ|ЛТЗ|ЮМЗ|Т-\d+)$/.test(s)).map(s => [/Вт/.test(s) ? 'Потужність' : / В$/.test(s) ? 'Напруга' : /обмотка/.test(s) ? 'Обмотка' : 'Виконання', s.replace(' обмотка', '')]), ['Вузол', node(p.node).name], ['Підходить до', p.fit === 'any' ? 'Універсальна' : p.fit.map(i => tractor(i).name).join(', ') || 'Уточнюємо за кодом'], ['Гарантія', '12 місяців']].filter(Boolean);
const VIEWS = {
  home() {
    const hits = ['turbo', 'starter', 'heater', 'led', 'clutch', 'valve', 'bearings', 'generator'].map(prod);
    return `<section class="hero"><div class="wrap"><div class="hero-copy"><h1>Що зламалося? Покажіть на тракторі</h1><p>Натисніть на вузол і побачите деталі, ціни та наявність.</p><div class="node" aria-live="polite">${nodeCard()}</div></div>
      ${rig()}</div></section>
    <section class="sec wrap"><div class="sec-head"><h2>Хіти й акції</h2><a href="catalog.html?all=1">Увесь каталог</a></div><ul class="grid">${hits.map(card).join('')}</ul></section>
    <section class="sec wrap" style="padding-top:0"><div class="sec-head"><h2>Розділи каталогу</h2></div><div class="cats">${CATEGORIES.map(([n, f, to]) => `<a href="catalog.html?${to}">${n}${f ? `<span>від ${f} грн</span>` : ''}</a>`).join('')}</div></section>
    <section class="trade" id="trade"><div class="wrap"><div><h2>Купуєте гуртом? Бачите свої ціни одразу</h2><p>Після входу весь каталог показує ваші ціни. У кабінеті: накладні після пакування, нестачі й борг. Без дзвінків менеджеру.</p><div class="btns"><a class="btn btn-buy" href="account.html">Подивитися кабінет</a><button class="btn btn-line" data-trade="1">Показати гуртові ціни</button></div></div>
      <div class="paper"><div class="sec-head" style="margin-bottom:8px"><h3>Накладна № 1047</h3><span class="muted small">приклад</span></div>${packTable(true)}</div></div></section>
    <section class="sec wrap" id="terms"><h2 class="sr">Умови</h2><div class="terms"><div>${ic('truck')}<h3>Доставка по Україні</h3><p>Нова пошта, Укрпошта або самовивіз.</p></div><div>${ic('bill')}<h3>Оплата за рахунком</h3><p>IBAN для ФОП і ТОВ, картка або післяплата.</p></div><div>${ic('shield')}<h3>Гарантія 12 місяців</h3><p>Умови вказані в картці товару.</p></div><div>${ic('back')}<h3>Повернення 14 днів</h3><p>Якщо деталь не підійшла.</p></div></div></section>`;
  },

  /* ---------- catalog ---------- */
  catalog() {
    const r = results(), n = r.length, t = F.fit && tractor(S.tractor).name;
    const title = F.section ? esc(F.section) : F.q ? `Пошук: ${esc(F.q)}` : F.node ? node(F.node).name + (t ? ` ${t}` : '') : t ? `Запчастини до ${t}` : 'Усі запчастини';
    const cnt = (k, v) => results({ ...F, [k]: v }).length;
    const chips = [t && ['fit', t], F.node && ['node', node(F.node).name], F.brand && ['brand', F.brand], F.stock && ['stock', 'В наявності'], F.sale && ['sale', 'Акція'], (F.min || F.max) && ['price', `${F.min || 0}-${F.max || '…'} грн`], F.q && ['q', esc(F.q)], F.section && ['section', esc(F.section)]].filter(Boolean);
    const radio = (k, v, l) => `<label class="check ${cnt(k, v) ? '' : 'nil'}"><input type="radio" name="${k}" data-f="${k}" value="${v}" ${F[k] === v ? 'checked' : ''}>${l}<span>${cnt(k, v)}</span></label>`;
    return `<div class="wrap"><p class="crumbs"><a href="index.html">Головна</a><i>/</i>Каталог</p><h1>${title}</h1><div class="cat">
      <aside class="filters ${F.open ? 'open' : ''}" aria-label="Фільтри">
        <fieldset><legend>Вузол трактора</legend><div>${radio('node', '', 'Усі вузли')}${NODES.map(x => radio('node', x.id, x.name)).join('')}</div></fieldset>
        <fieldset><legend>Ціна, грн</legend><div class="range"><input class="inp" inputmode="numeric" placeholder="від" aria-label="Ціна від" data-n="min" value="${F.min}"><input class="inp" inputmode="numeric" placeholder="до" aria-label="Ціна до" data-n="max" value="${F.max}"></div></fieldset>
        <fieldset><legend>Показати</legend><div><label class="check"><input type="checkbox" data-c="fit" ${F.fit ? 'checked' : ''}>Тільки до ${tractor(S.tractor).name}</label><label class="check"><input type="checkbox" data-c="stock" ${F.stock ? 'checked' : ''}>В наявності</label><label class="check"><input type="checkbox" data-c="sale" ${F.sale ? 'checked' : ''}>З акцією</label></div></fieldset>
        <fieldset><legend>Виробник</legend><div>${radio('brand', '', 'Усі')}${[...new Set(PRODUCTS.map(p => p.brand).filter(Boolean))].sort().map(b => radio('brand', b, b)).join('')}</div></fieldset></aside>
      <div><div class="bar">${chips.map(([k, l]) => `<button class="chip" data-off="${k}">${l}${ic('x')}<span class="sr">прибрати</span></button>`).join('')}${chips.length > 1 ? '<button class="link" data-off="all">Скинути все</button>' : ''}
        <div class="end"><button class="btn btn-line only-s" data-open>Фільтри</button><span class="muted small">${n} ${plural(n, 'товар', 'товари', 'товарів')}</span><label class="sr" for="sort">Сортування</label><select class="inp" id="sort" style="width:auto"><option value="">Спершу популярні</option><option value="up">Спершу дешевші</option><option value="down">Спершу дорожчі</option></select>
        <div class="views" role="group" aria-label="Вигляд"><button data-view="tiles" aria-pressed="${F.view === 'tiles'}" aria-label="Плиткою">${ic('tiles')}</button><button data-view="list" aria-pressed="${F.view === 'list'}" aria-label="Списком">${ic('rows')}</button></div></div></div>
        ${F.section ? `<div class="empty"><h2>У макеті немає прикладів цього розділу</h2><p>У магазині тут будуть товари з вашої бази.</p><button class="btn btn-buy" data-off="all">Показати приклади товарів</button></div>` : !n ? `<div class="empty"><h2>Таких деталей у макеті немає</h2><p>Приберіть один із фільтрів або надішліть нам код, і ми перевіримо склад.</p><button class="btn btn-buy" data-off="all">Скинути фільтри</button></div>`
        : F.view === 'tiles' ? `<ul class="grid">${r.map(card).join('')}</ul>`
        : `<div class="list">${r.map(rowItem).join('')}</div>`}</div></div></div>`;
  },

  /* ---------- product ---------- */
  product() {
    const p = prod(query.get('id')) || PRODUCTS[0], n = node(p.node), q = S.cart[p.id] || 1;
    const near = PRODUCTS.filter(x => x.id !== p.id && x.id !== 'gen25').sort((a, b) => (b.node === p.node) - (a.node === p.node) || fits(b) - fits(a)).slice(0, 4);
    const ok = fits(p), T = tractor(S.tractor).name;
    const spec = specOf(p);
    return `<div class="wrap"><p class="crumbs"><a href="index.html">Головна</a><i>/</i><a href="catalog.html">Каталог</a><i>/</i><a href="${nodeHref(n.id)}">${n.name}</a></p>
      <div class="prod"><div><div class="stage">${pic(p, p.name)}</div><div class="thumbs"><button data-shot="photo" aria-pressed="true" aria-label="Фото">${pic(p)}</button><button data-shot="video" aria-pressed="false">${ic('play')}Відео</button></div></div>
      <div><p class="code">Код ${esc(p.code)}${p.brand ? `, ${p.brand}` : ''}</p><h1>${esc(p.name)}</h1><div class="facts">${stock(p)}<span class="muted">Гарантія 12 місяців</span></div>
        <div class="pbox"><span class="price">${money(cost(p))}</span>${was(p)}${!S.trade ? '<p class="was">Гуртова ціна видна після входу в кабінет</p>' : ''}<div class="do">${p.out ? `<button class="btn btn-ink" data-bell="${p.id}">Повідомити, коли з'явиться</button>` : `${qty(p.id, q)}<button class="btn btn-buy" data-buy="${p.id}">${ic('cart')}У кошик</button>`}</div></div>
        <div class="fitbox"><div><p class="fit">${ic(ok ? 'check' : p.fit.length ? 'x' : 'ask')}${ok ? `Підходить до вашого ${T}` : p.fit.length ? `Не підходить до ${T}` : 'Назвіть модель, ми перевіримо'}</p><p>Вузол: ${n.name.toLowerCase()}</p></div><div class="mini"><img decoding="sync" src="../img/tractor.webp" alt="Місце деталі на тракторі"><i style="left:${n.x}%;top:${n.y}%"></i></div></div></div></div>
      <div class="two"><section><h2>Характеристики</h2><dl class="spec">${spec.map(([a, b]) => `<dt>${a}</dt><dd>${esc(b)}</dd>`).join('')}</dl></section>
        <section><h2>Доставка і оплата</h2><ul class="lines" style="margin-top:18px"><li>${ic('truck')}<div><b>Нова пошта, Укрпошта</b><span>Відділення, поштомат або кур'єр</span></div></li><li>${ic('bill')}<div><b>Рахунок IBAN, картка, післяплата</b><span>Для ФОП і ТОВ надсилаємо рахунок і накладну</span></div></li><li>${ic('back')}<div><b>Повернення 14 днів</b><span>Якщо деталь не підійшла</span></div></li><li>${ic('phone')}<div><b>068 475-07-56</b><span>Підкажемо, чи підійде деталь</span></div></li></ul></section></div>
      <section class="sec"><div class="sec-head"><h2>Дивіться також</h2></div><ul class="grid">${near.map(card).join('')}</ul></section></div>
      ${p.out ? '' : `<div class="stick only-s"><span class="price">${money(cost(p))}</span><button class="btn btn-buy" data-buy="${p.id}">${ic('cart')}У кошик</button></div>`}`;
  },

  /* ---------- cart ---------- */
  cart() {
    const L = Object.entries(S.cart).map(([id, q]) => [prod(id), q]), bad = L.filter(([p]) => p.fit !== 'any' && p.fit.length && !fits(p));
    if (!L.length) return `<div class="wrap sec"><div class="empty"><h2>Кошик порожній</h2><p>Виберіть вузол на тракторі або знайдіть деталь за кодом.</p><a class="btn btn-buy" href="index.html">Знайти деталь</a></div></div>`;
    return `<div class="wrap"><p class="crumbs"><a href="index.html">Головна</a><i>/</i>Кошик</p><h1>Кошик</h1><div class="split"><div>
      ${bad.map(([p]) => `<div class="warn">${ic('warn')}<div><b>${esc(p.name)} не підходить до ${tractor(S.tractor).name}</b><br>Ця деталь для ${p.fit.map(i => tractor(i).name).join(', ')}. Залиште її, якщо берете для іншого трактора.<br><button class="link" data-del="${p.id}">Прибрати з кошика</button></div></div>`).join('')}
      <ul>${L.map(([p, q]) => `<li class="item">${pic(p)}<div><p class="code">Код ${esc(p.code)}</p><h3><a href="${url(p)}">${esc(p.name)}</a></h3>${stock(p)}</div>${qty(p.id, q)}<div class="tot"><p class="price">${money(cost(p) * q)}</p>${q > 1 ? `<p class="each">${num(cost(p))} грн за шт</p>` : ''}</div><button class="del" data-del="${p.id}" aria-label="Прибрати: ${esc(p.name)}">${ic('trash')}</button></li>`).join('')}</ul>
      <form class="quick"><label for="code">Додати за кодом<input class="inp" id="code" placeholder="Напр. 80-4202015" autocomplete="off"></label><button class="btn btn-line">Додати</button><output for="code">Зручно, коли є список кодів із майстерні.</output></form></div>
      <aside class="sum"><h2>Разом</h2>${sums()}<a class="btn btn-buy wide" href="checkout.html">Оформити замовлення</a><p class="small muted">Реєстрація не потрібна. Менеджер перевірить наявність і сумісність перед відправкою.</p></aside></div></div>`;
  },

  /* ---------- checkout ---------- */
  checkout() {
    const L = Object.entries(S.cart).map(([id, q]) => [prod(id), q]);
    if (!L.length) return VIEWS.cart();
    const opt = (n, v, t, d, c) => `<label class="opt"><input type="radio" name="${n}" value="${v}" ${c ? 'checked' : ''}><div><b>${t}</b>${d ? `<span>${d}</span>` : ''}</div></label>`;
    const f = (id, l, a = '', e = '', c = '') => `<label class="${c}" for="${id}">${l}<input class="inp" id="${id}" name="${id}" ${a}>${e ? `<span class="err">${e}</span>` : ''}</label>`;
    return `<div class="wrap"><p class="crumbs"><a href="cart.html">Кошик</a><i>/</i>Оформлення</p><h1>Оформлення замовлення</h1><div class="split"><form id="order" novalidate>
      <section class="step"><h2>Покупець</h2><div class="opts row3 who">${opt('who', 'p', 'Приватна особа', '', !S.trade)}${opt('who', 'f', 'ФОП', '', S.trade)}${opt('who', 't', 'ТОВ', '')}</div><div class="fields">${f('name', "Ім'я та прізвище", 'autocomplete="name" required', "Вкажіть ім'я отримувача")}${f('tel', 'Телефон', 'type="tel" autocomplete="tel" placeholder="+380" required', 'Вкажіть номер, 10 цифр')}<div class="full fields biz" ${S.trade ? '' : 'hidden'}>${f('edr', 'ЄДРПОУ або ІПН', 'inputmode="numeric" required', 'Вкажіть код, 8 або 10 цифр')}${f('mail', 'Пошта для рахунку', 'type="email" autocomplete="email" required', 'Вкажіть пошту, куди надіслати рахунок')}</div></div></section>
      <section class="step"><h2>Доставка</h2><div class="opts row3">${opt('ship', 'np', 'Нова пошта', 'Відділення або поштомат', 1)}${opt('ship', 'up', 'Укрпошта', 'Відділення')}${opt('ship', 'self', 'Самовивіз', 'Зі складу')}</div><div class="fields addr">${f('city', 'Місто або село', 'required', 'Вкажіть населений пункт')}${f('dep', 'Номер відділення', 'required', 'Вкажіть номер відділення')}</div></section>
      <section class="step"><h2>Оплата</h2><div class="opts">${opt('pay', 'iban', 'За рахунком (IBAN)', 'Надішлемо рахунок після перевірки наявності', 1)}${opt('pay', 'cod', 'Післяплата', 'Платите при отриманні на пошті')}${opt('pay', 'card', 'Карткою онлайн', 'Visa, Mastercard, Apple Pay, Google Pay')}</div></section>
      <section class="step">${f('note', 'Коментар до замовлення', 'placeholder="Напр. рік випуску трактора"')}</section></form>
      <aside class="sum"><h2>Ваше замовлення</h2><ul>${L.map(([p, q]) => `<li>${pic(p)}<span>${esc(p.name)}${q > 1 ? `, ${q} шт` : ''}</span><b>${num(cost(p) * q)} грн</b></li>`).join('')}</ul>${sums()}<button class="btn btn-buy wide" form="order">Підтвердити замовлення</button><p class="small"><a href="cart.html">Змінити кошик</a></p></aside></div></div>`;
  },

  /* ---------- account ---------- */
  account() {
    const t = packTotal(), paid = 5000, debt = t - paid;
    return `<div class="wrap"><p class="crumbs"><a href="index.html">Головна</a><i>/</i>Кабінет</p><div class="acc"><nav class="side" aria-label="Кабінет"><a href="#" aria-current="page">Накладні й борг</a><a href="cart.html">Кошик</a><a href="catalog.html">Замовити ще</a></nav>
      <div><h1>Накладні й борг</h1><div class="debt"><div class="main"><p>До сплати</p><p class="price">${money(debt)}</p><button class="btn btn-ink" data-say="У робочій версії тут відкриється рахунок у PDF">Отримати рахунок</button></div><div><p>Сплачено за № 1047</p><p class="price">${money(paid)}</p></div><div><p>Ваші ціни</p><p class="price">Гурт</p><p class="small" style="margin-top:8px">Діють у всьому каталозі</p></div></div>
      <h2>Останні накладні</h2><table class="stackt"><thead><tr><th>Накладна</th><th>Дата</th><th>Стан</th><th class="n">Сума</th></tr></thead><tbody>
        <tr><td><b>№ 1047</b></td><td data-l="Дата">18.12.2026</td><td><span class="st due">Борг ${num(debt)} грн</span></td><td class="n">${num(t)} грн</td></tr>
        <tr><td><b>№ 1031</b></td><td data-l="Дата">04.12.2026</td><td><span class="st">Сплачено</span></td><td class="n">${num(tradePrice(prod('valve')) * 2)} грн</td></tr>
        <tr><td><b>№ 1012</b></td><td data-l="Дата">21.11.2026</td><td><span class="st">Сплачено</span></td><td class="n">${num(tradePrice(prod('starter')))} грн</td></tr></tbody></table>
      <section class="inv" style="margin-top:36px"><div class="inv-head"><div><h2>Накладна № 1047</h2><p class="muted">Спаковано 18.12.2026, Нова пошта</p></div><span class="tag sale">Не вистачає 1 шт</span></div>${packTable()}
        <div class="inv-foot"><div><p class="muted">Сума за спаковане</p><p class="price" style="font-size:44px">${money(t)}</p></div><div class="btns"><button class="btn btn-line" data-say="У робочій версії тут завантажиться накладна в PDF">Завантажити PDF</button><button class="btn btn-buy" data-repeat>Повторити замовлення</button></div></div></section></div></div></div>`;
  },
};

/* packed invoice sample: ordered against packed */
const PACK = [['generator', 2, 2], ['clutch', 4, 3], ['led', 10, 10], ['pto', 1, 1]];
const packTotal = () => PACK.reduce((a, [id, , got]) => a + tradePrice(prod(id)) * got, 0);
const packTable = small => `<table class="stackt"><thead><tr><th>Товар</th><th class="n">Замовили</th><th class="n">Спакували</th>${small ? '' : '<th class="n">Сума</th>'}</tr></thead><tbody>${PACK.map(([id, a, b]) => `<tr class="${a > b ? 'short' : ''}"><td class="f">${esc(small ? prod(id).name.split(',')[0] : prod(id).name)}${a > b ? `<span class="gap">Не вистачає ${a - b} шт, у суму не входить</span>` : ''}</td><td class="n" data-l="Замовили">${a}</td><td class="n" data-l="Спакували"><b>${b}</b></td>${small ? '' : `<td class="n f">${num(tradePrice(prod(id)) * b)} грн</td>`}</tr>`).join('')}</tbody></table>`;
const sums = () => { const n = count(), retail = Object.entries(S.cart).reduce((a, [id, q]) => a + prod(id).price * q, 0); return `<dl><dt>${n} ${plural(n, 'товар', 'товари', 'товарів')}</dt><dd>${num(retail)} грн</dd>${S.trade ? `<dt>Гуртова знижка</dt><dd style="color:var(--ok)">−${num(retail - total())} грн</dd>` : ''}<dt>Доставка</dt><dd id="shipcost">за тарифом пошти</dd></dl><div class="total"><span>До сплати</span><span class="price">${money(total())}</span></div>`; };

/* ---------- catalog state ---------- */
const F = { section: query.get('section') || '', q: query.get('q') || '', node: query.get('node') || '', brand: '', stock: false, sale: false, min: '', max: '', fit: !query.get('all') && !query.get('q') && !query.get('section'), view: store.get('view', 'tiles'), sort: '', open: false };
if (tractor(query.get('tractor'))) { S.tractor = query.get('tractor'); store.set('tractor', S.tractor); }
function results(f = F) {
  const r = (f.section ? [] : f.q ? find(f.q) : PRODUCTS).filter(p => (!f.fit || fits(p)) && (!f.node || p.node === f.node) && (!f.brand || p.brand === f.brand) && (!f.stock || !p.out) && (!f.sale || p.old) && (!f.min || cost(p) >= +f.min) && (!f.max || cost(p) <= +f.max));
  return f.sort ? r.sort((a, b) => (cost(a) - cost(b)) * (f.sort === 'up' ? 1 : -1)) : r;
}

/* ---------- render + events ---------- */
let finished = false;
const ownId = page === 'product' ? (prod(query.get('id')) || PRODUCTS[0]).id : '';
const clampQ = (v, min = 1) => Math.max(min, Math.min(999, parseInt(v) || 0));
const swapUrl = u => { try { history.replaceState(null, '', u); } catch { /* the page still works without a clean address */ } };
function render() {
  const el = document.activeElement, keep = el?.id ? '#' + el.id : el && Object.keys(el.dataset).filter(k => k !== 'page').map(k => `[data-${k}="${CSS.escape(el.dataset[k])}"]`).join('');
  if (page === 'catalog') { const u = new URL(location.href); for (const k of ['section', 'q', 'node']) F[k] ? u.searchParams.set(k, F[k]) : u.searchParams.delete(k); F.fit ? u.searchParams.delete('all') : u.searchParams.set('all', 1); swapUrl(u); }
  strip(); frame(); if (finished) return;
  /* what the visitor typed survives a redraw */
  const typed = $$('#order input, #order textarea').map(i => [i.type === 'radio' ? `[name=${i.name}][value="${i.value}"]` : '#' + i.id, i.value, i.checked]), mine = ownId && $(`[data-qty=${ownId}]`)?.value;
  $('main').innerHTML = VIEWS[page]();
  for (const [s, value, on] of typed) { const i = $('#order ' + s); if (!i) continue; if (i.type === 'radio') { i.checked = on; if (on) i.dispatchEvent(new Event('change', { bubbles: true })); } else i.value = value; }
  if (mine) $(`[data-qty=${ownId}]`).value = mine;
  if (page === 'catalog') $('#sort').value = F.sort;
  if (keep) $(keep + (el.type === 'radio' ? `[value="${CSS.escape(el.value)}"]` : ''))?.focus({ preventScroll: true });
}
function setQty(id, q) { q = Math.max(0, Math.min(999, q | 0)); if (q) S.cart[id] = q; else delete S.cart[id]; store.set('cart', S.cart); }
function remove(id) { const q = S.cart[id]; setQty(id, 0); render(); toast(`Прибрали: ${esc(prod(id).name)} <button data-undo="${id}" data-q="${q}">Повернути</button>`); }
const added = p => toast(`Додали: ${esc(p.name)} <a href="cart.html">До кошика</a>`);

document.addEventListener('click', e => {
  if (!e.target.closest('.search')) { const s = $('.sugg'); if (s) s.hidden = true; }
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.trade) { S.trade = d.trade === '1'; store.set('trade', S.trade); render(); toast(S.trade ? 'Показуємо гуртові ціни (умовні, −10%)' : 'Показуємо роздрібні ціни'); }
  else if (d.tractor) { S.tractor = d.tractor; store.set('tractor', S.tractor); F.fit = true; render(); }
  else if (d.spot) { spot = d.spot; $$('[data-spot]').forEach(s => s.setAttribute('aria-pressed', s.dataset.spot === spot)); $('.node').innerHTML = nodeCard(); }
  else if (d.add) { const p = prod(d.add); if (S.cart[p.id]) return toast(`Вже в кошику: ${esc(p.name)} <a href="cart.html">До кошика</a>`); setQty(p.id, 1); render(); added(p); }
  else if (d.buy) { const p = prod(d.buy); const n = clampQ($(`[data-qty=${p.id}]`)?.value); setQty(p.id, n); $(`[data-qty=${p.id}]`).value = n; render(); added(p); }
  else if (d.bell) toast('У робочій версії тут можна залишити номер, і ми напишемо про появу');
  else if (d.say) toast(d.say);
  else if (d.step) { const i = $(`[data-qty=${d.id}]`), own = d.id === ownId, q = clampQ((parseInt(i.value) || 0) + +d.step, own || page === 'cart' ? 1 : 0); if (own) i.value = q; else { setQty(d.id, q); render(); } }
  else if (d.del) remove(d.del);
  else if (d.undo) { setQty(d.undo, +d.q); render(); $('.toast')?.remove(); }
  else if (d.off) { const z = { section: '', q: '', node: '', brand: '', stock: false, sale: false, fit: false, min: '', max: '' }; if (d.off === 'all') Object.assign(F, z); else if (d.off === 'price') F.min = F.max = ''; else F[d.off] = z[d.off]; render(); }
  else if (d.view) { F.view = d.view; store.set('view', F.view); render(); }
  else if ('open' in d) { F.open = !F.open; render(); }
  else if (d.shot) { $$('.thumbs button').forEach(x => x.setAttribute('aria-pressed', x === b)); const p = prod(query.get('id')) || PRODUCTS[0]; $('.stage').innerHTML = pic(p, p.name) + (d.shot === 'video' ? `<button class="play" data-say="Сюди вставимо ваше відео з YouTube" aria-label="Дивитися відео">${ic('play')}</button><p class="cap">Місце для відео з YouTube</p>` : ''); }
  else if ('repeat' in d) { PACK.forEach(([id, q]) => setQty(id, q)); location.href = 'cart.html?repeat=1047'; }
});
document.addEventListener('input', e => { if (e.target.id === 'q') suggest(); });
/* a click that ends an edit must land before the page redraws */
let down = false;
addEventListener('pointerdown', () => down = true, true);
addEventListener('pointerup', () => setTimeout(() => down = false), true);
const redraw = () => down ? addEventListener('pointerup', () => setTimeout(render), { once: true }) : render();
document.addEventListener('change', e => { const t = e.target, d = t.dataset;
  if (d.f) { F[d.f] = t.value; render(); } else if (d.c) { F[d.c] = t.checked; render(); } else if (d.n) { F[d.n] = t.value.replace(/\D/g, ''); redraw(); }
  else if (t.id === 'sort') { F.sort = t.value; render(); } else if (d.qty && d.qty === ownId) t.value = clampQ(t.value); else if (d.qty) { setQty(d.qty, clampQ(t.value, page === 'cart' ? 1 : 0)); redraw(); }
  else if (t.name === 'who') $('.biz').hidden = t.value === 'p'; else if (t.name === 'ship') { $('.addr').hidden = t.value === 'self'; $('#shipcost').textContent = t.value === 'self' ? 'безкоштовно' : 'за тарифом пошти'; } });
document.addEventListener('submit', e => {
  if (e.target.matches('.quick')) { e.preventDefault(); const v = $('#code').value.trim(), p = v && PRODUCTS.find(x => norm(x.code) === norm(v)); if (p && !p.out) { setQty(p.id, (S.cart[p.id] || 0) + 1); render(); added(p); } else $('.quick output').textContent = p ? 'Цієї деталі зараз немає в наявності.' : v ? `Коду ${v} немає в макеті. Перевірте цифри.` : 'Впишіть код деталі.'; }
  if (e.target.id === 'order') { e.preventDefault(); let first; $$('input[required]', e.target).forEach(i => { const bad = !i.closest('[hidden]') && (i.type === 'tel' ? i.value.replace(/\D/g, '').length < 10 : i.id === 'edr' ? ![8, 10].includes(i.value.replace(/\D/g, '').length) : i.type === 'email' ? !/^\S+@\S+\.\S+$/.test(i.value) : !i.value.trim()); i.closest('label').classList.toggle('bad', bad); i.setAttribute('aria-invalid', bad); if (bad) first ??= i; }); if (first) return first.focus();
    const iban = $('[name=pay]:checked').value === 'iban'; S.cart = {}; store.set('cart', S.cart); finished = true; strip(); frame(); $('main').innerHTML = `<div class="wrap done">${ic('check')}<h1>Замовлення прийнято</h1><p>Менеджер перевірить наявність і сумісність та подзвонить вам. ${iban ? 'Після цього надішлемо рахунок з IBAN.' : ''}</p><div class="btns"><a class="btn btn-buy" href="catalog.html">До каталогу</a><a class="btn btn-line" href="account.html">Мої накладні</a></div></div>`; scrollTo(0, 0); }
});
document.addEventListener('keydown', e => { if (e.key === 'Escape') { const s = $('.sugg'); if (s) s.hidden = true; } });
/* the Back button and other tabs: always show the saved cart, prices and tractor */
const reread = () => { for (const k of ['cart', 'trade', 'tractor']) S[k] = store.get(k, S[k]); render(); };
addEventListener('pageshow', e => { if (e.persisted) reread(); });
addEventListener('storage', reread);
function boot() {
  if (query.get('tractor')) { const u = new URL(location.href); u.searchParams.delete('tractor'); swapUrl(u); }
  if (page === 'account') { S.trade = true; store.set('trade', true); }
  render();
  if (query.get('repeat')) toast(`Додали товари з накладної № ${esc(query.get('repeat'))}`);
}
