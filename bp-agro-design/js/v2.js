/* Version 2 "Схема": works like a printed parts book. Numbered drawing, permanent side menu, order rows. */
const sideTractors = () => `<div class="side-tr"><label for="tr">Мій трактор</label><select id="tr" class="inp" data-tr>${TRACTORS.map(t => `<option value="${t.id}" ${t.id === S.tractor ? 'selected' : ''}>${t.name}</option>`).join('')}</select></div>`;
const side = () => `<aside class="menu2">${sideTractors()}<nav aria-label="Вузли трактора"><h2>Вузли</h2>${SPOTS.map((n, i) => {
  const c = PRODUCTS.filter(p => p.node === n.id && fits(p)).length, inner = `<b>${i + 1}</b><span>${n.name}</span><i>${c}</i>`;
  return page === 'home' ? `<button data-spot="${n.id}" aria-pressed="${n.id === spot}">${inner}</button>`
    : `<a href="${nodeHref(n.id)}" ${(page === 'catalog' ? F.node : prod(query.get('id'))?.node) === n.id ? 'aria-current="true"' : ''}>${inner}</a>`; }).join('')}</nav>
  <div class="side-help"><p>Не знаєте код?</p><a href="tel:+380684750756">068 475-07-56</a><span>Пн-Пт 9-18, Сб 10-17</span></div></aside>`;
const shell = html => `<div class="shell">${side()}<div class="body2">${html}</div></div>`;

nodeCard = () => { const n = node(spot), i = SPOTS.findIndex(x => x.id === spot) + 1;
  return `<div class="node-head"><b class="num">${i}</b><h2>${n.name}</h2></div><p class="muted small">${n.hint}</p><ul>${nodeParts().map(p => `<li>${pic(p)}<div><a href="${url(p)}">${esc(p.name)}</a>${fitLine(p)}</div><b>${num(cost(p))} грн</b>${addBtn(p)}</li>`).join('')}</ul><a class="btn btn-ink wide" href="${nodeHref()}">Відкрити вузол у каталозі</a>`; };

frame = () => {
  $('header.top').innerHTML = `<div class="wrap top-row"><a class="logo" href="index.html"><b>BP</b>AGRO</a>
    <form class="search" role="search" action="catalog.html"><label class="sr" for="q">Пошук</label><input id="q" name="q" autocomplete="off" placeholder="Назва або код деталі" value="${esc(F.q)}"><button class="go" aria-label="Знайти">${ic('search')}</button><div class="sugg" hidden></div></form>
    <nav class="acts" aria-label="Мій магазин"><a class="act" href="catalog.html">${ic('menu')}Каталог</a><a class="act call" href="tel:+380684750756">${ic('phone')}Дзвінок</a><a class="act" href="account.html">${ic('user')}Кабінет</a><a class="act" href="cart.html">${ic('cart')}<span>${count() ? num(total()) + ' грн' : 'Кошик'}</span>${count() ? `<i>${count()}</i>` : ''}</a></nav></div>`;
  $('footer').innerHTML = `<div class="wrap"><a class="logo" href="index.html"><b>BP</b>AGRO</a><nav aria-label="Нижнє меню"><a href="catalog.html">Каталог</a><a href="index.html#terms">Доставка і оплата</a><a href="index.html#trade">Гурт</a><a href="account.html">Кабінет</a></nav><p><a href="tel:+380684750756">068 475-07-56</a> <a href="mailto:info@bp-agro.com.ua">info@bp-agro.com.ua</a></p></div>`;
};

const base2 = { cart: VIEWS.cart };
VIEWS.home = () => shell(`<section class="sheet"><div class="sheet-draw"><h1>Знайдіть деталь за схемою</h1><p>Виберіть номер на тракторі або в меню.</p>${rig(true)}</div><div class="node" aria-live="polite">${nodeCard()}</div></section>
  <section class="sec2"><div class="sec-head"><h2>Швидке замовлення</h2><a href="catalog.html?all=1">Увесь каталог</a></div><div class="list">${['starter', 'led', 'clutch', 'turbo', 'heater', 'valve'].map(id => rowItem(prod(id))).join('')}</div></section>
  <section class="sec2 duo" id="trade"><div><h2>Гуртовий кабінет</h2><p>Ваші ціни в каталозі, накладні після пакування, нестачі й борг в одному місці.</p><a class="btn btn-buy" href="account.html">Подивитися кабінет</a></div><div class="paper">${packTable(true)}</div></section>
  <section class="sec2"><h2>Розділи</h2><div class="cats">${CATEGORIES.map(([n, f, to]) => `<a href="catalog.html?${to}">${n}${f ? `<span>від ${f} грн</span>` : ''}</a>`).join('')}</div></section>
  <section class="sec2" id="terms"><h2>Умови</h2><dl class="spec"><dt>Доставка</dt><dd>Нова пошта, Укрпошта або самовивіз</dd><dt>Оплата</dt><dd>Рахунок IBAN, картка або післяплата</dd><dt>Гарантія</dt><dd>12 місяців</dd><dt>Повернення</dt><dd>14 днів, якщо деталь не підійшла</dd></dl></section>`);

VIEWS.catalog = () => {
  const r = results(), n = r.length, T = tractor(S.tractor).name;
  const title = F.section ? esc(F.section) : F.q ? `Пошук: ${esc(F.q)}` : F.node ? node(F.node).name : 'Каталог запчастин';
  const brands = [...new Set(PRODUCTS.map(p => p.brand).filter(Boolean))].sort();
  return shell(`<p class="crumbs"><a href="index.html">Головна</a><i>/</i>Каталог</p><h1>${title}</h1>
    <div class="tools"><label class="check"><input type="checkbox" data-c="fit" ${F.fit ? 'checked' : ''}>Тільки до ${T}</label><label class="check"><input type="checkbox" data-c="stock" ${F.stock ? 'checked' : ''}>В наявності</label><label class="check"><input type="checkbox" data-c="sale" ${F.sale ? 'checked' : ''}>З акцією</label>
      <select class="inp" data-f="brand" aria-label="Виробник"><option value="">Усі виробники</option>${brands.map(b => `<option ${F.brand === b ? 'selected' : ''}>${b}</option>`).join('')}</select>
      <select class="inp" id="sort" aria-label="Сортування"><option value="">Спершу популярні</option><option value="up">Спершу дешевші</option><option value="down">Спершу дорожчі</option></select>
      <div class="views" role="group" aria-label="Вигляд"><button data-view="list" aria-pressed="${F.view === 'list'}" aria-label="Списком">${ic('rows')}</button><button data-view="tiles" aria-pressed="${F.view === 'tiles'}" aria-label="Плиткою">${ic('tiles')}</button></div></div>
    <p class="found"><span class="muted small">${n} ${plural(n, 'товар', 'товари', 'товарів')}</span>${F.node || F.q || F.section || F.brand ? '<button class="link" data-off="all">Скинути фільтри</button>' : ''}</p>
    ${!n ? `<div class="empty"><h2>У макеті немає таких деталей</h2><p>У магазині тут будуть товари з вашої бази.</p><button class="btn btn-buy" data-off="all">Показати всі приклади</button></div>`
    : F.view === 'tiles' ? `<ul class="grid">${r.map(card).join('')}</ul>` : `<div class="list">${r.map(rowItem).join('')}</div>`}`);
};

VIEWS.product = () => {
  const p = prod(query.get('id')) || PRODUCTS[0], n = node(p.node), ok = fits(p), T = tractor(S.tractor).name;
  const near = PRODUCTS.filter(x => x.id !== p.id && !x.out).sort((a, b) => (b.node === p.node) - (a.node === p.node) || fits(b) - fits(a)).slice(0, 4);
  return shell(`<p class="crumbs"><a href="index.html">Головна</a><i>/</i><a href="catalog.html">Каталог</a><i>/</i><a href="${nodeHref(n.id)}">${n.name}</a></p><h1>${esc(p.name)}</h1>
    <div class="prod2"><div><div class="stage">${pic(p, p.name)}</div><div class="thumbs"><button data-shot="photo" aria-pressed="true" aria-label="Фото">${pic(p)}</button><button data-shot="video" aria-pressed="false">${ic('play')}Відео</button></div></div>
      <div class="order"><p class="code">Код ${esc(p.code)}</p>${stock(p)}<p class="price">${money(cost(p))}</p>${was(p)}
        ${p.out ? `<button class="btn btn-ink wide" data-bell="${p.id}">Повідомити, коли з'явиться</button>` : `<div class="do">${qty(p.id, S.cart[p.id] || 1)}<button class="btn btn-buy" data-buy="${p.id}">У кошик</button></div>`}
        <p class="fit ${ok ? '' : p.fit.length ? 'no' : 'ask'}">${ic(ok ? 'check' : p.fit.length ? 'x' : 'ask')}${ok ? `Підходить до ${T}` : p.fit.length ? `Не для ${T}` : 'Перевіримо сумісність'}</p>
        <ul class="mini-terms"><li>${ic('truck')}Нова пошта, Укрпошта, самовивіз</li><li>${ic('bill')}Рахунок IBAN, картка, післяплата</li><li>${ic('back')}Повернення 14 днів</li></ul></div></div>
    <div class="duo2"><section><h2>Характеристики</h2><dl class="spec">${specOf(p).map(([a, b]) => `<dt>${a}</dt><dd>${esc(b)}</dd>`).join('')}</dl></section>
      <section><h2>Де стоїть деталь</h2><div class="where"><div class="mini"><img decoding="sync" src="../img/tractor.webp" alt="Місце деталі на тракторі"><i style="left:${n.x}%;top:${n.y}%"></i></div><p>${SPOTS.findIndex(x => x.id === n.id) + 1}. ${n.name}</p></div></section></div>
    <section class="sec2"><h2>З цього ж вузла та інші</h2><div class="list">${near.map(rowItem).join('')}</div></section>
    ${p.out ? '' : `<div class="stick only-s"><span class="price">${money(cost(p))}</span><button class="btn btn-buy" data-buy="${p.id}">У кошик</button></div>`}`);
};
if (!store.get('view', null)) F.view = 'list';
document.addEventListener('change', e => { if ('tr' in e.target.dataset) { S.tractor = e.target.value; store.set('tractor', S.tractor); F.fit = true; render(); } });
