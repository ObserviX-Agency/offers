/* Version 3 "Вітрина": big product pictures, soft tiles, app-like bottom menu on phones. */
let pickI = 0;
const pickTractor = () => `<label class="tr3"><span>Мій трактор</span><select data-tr aria-label="Мій трактор">${TRACTORS.map(t => `<option value="${t.id}" ${t.id === S.tractor ? 'selected' : ''}>${t.name}</option>`).join('')}</select></label>`;
frame = () => {
  const cur = (...p) => p.includes(page) ? 'aria-current="page"' : '';
  $('header.top').innerHTML = `<div class="wrap"><div class="pill"><a class="logo" href="index.html"><b>BP</b>AGRO</a><nav class="nav3" aria-label="Меню"><a href="catalog.html" ${cur('catalog', 'product')}>Каталог</a><a href="index.html#trade">Гурт</a><a href="index.html#terms">Доставка</a></nav>
    <form class="search" role="search" action="catalog.html"><label class="sr" for="q">Пошук</label><input id="q" name="q" autocomplete="off" placeholder="Назва або код деталі" value="${esc(F.q)}"><button class="go" aria-label="Знайти">${ic('search')}</button><div class="sugg" hidden></div></form>
    ${pickTractor()}<nav class="acts" aria-label="Мій магазин"><a class="act home3" href="index.html" ${cur('home')}>${ic('tiles')}<span>Головна</span></a><a class="act home3" href="catalog.html" ${cur('catalog', 'product')}>${ic('menu')}<span>Каталог</span></a><a class="act" href="account.html" aria-label="Кабінет" ${cur('account')}>${ic('user')}<span>Кабінет</span></a><a class="act" href="cart.html" aria-label="Кошик" ${cur('cart', 'checkout')}>${ic('cart')}<span>Кошик</span>${count() ? `<i>${count()}</i>` : ''}</a></nav></div></div>`;
  $('footer').innerHTML = `<div class="wrap"><div class="foot3"><div><a class="logo" href="index.html"><b>BP</b>AGRO</a><p>Запчастини до тракторів МТЗ, ЮМЗ, Т-40, Т-25 і Т-16.</p></div><a class="tel3" href="tel:+380684750756">068 475-07-56</a><nav aria-label="Нижнє меню"><a href="catalog.html">Каталог</a><a href="index.html#terms">Доставка і оплата</a><a href="account.html">Кабінет</a><a href="mailto:info@bp-agro.com.ua">info@bp-agro.com.ua</a></nav></div></div>`;
};
/* one big part at a time; small pictures switch between the parts of the node */
nodeCard = () => { const n = node(spot), L = nodeParts(), p = L[pickI] || L[0];
  return `<div class="node-head"><h2>${n.name}</h2><a href="${nodeHref()}">Усі</a></div><a class="big3" href="${url(p)}">${pic(p, p.name)}</a><div class="pick3">${L.length > 1 ? L.map((x, i) => `<button data-pick="${i}" aria-pressed="${x === p}" aria-label="${esc(x.name)}">${pic(x)}</button>`).join('') : ''}</div>
    <p class="name3"><a href="${url(p)}">${esc(p.name)}</a></p>${fitLine(p)}<div class="buy-row"><div>${was(p)}<span class="price">${money(cost(p))}</span></div>${addBtn(p)}</div>`; };
card = p => `<li class="card">${p.old ? '<span class="tag sale">Акція</span>' : p.hit ? '<span class="tag">Хіт</span>' : ''}<div class="pic">${pic(p)}</div><h3><a href="${url(p)}">${esc(p.name)}</a></h3>${p.out ? stock(p) : fitLine(p)}<div class="buy-row"><div>${was(p)}<span class="price">${money(cost(p))}</span></div>${addBtn(p)}</div></li>`;

const nodePic = { electro: 'generator', engine: 'turbo', front: 'knuckle', clutch: 'clutch', rear: 'bearings', hydro: 'valve', pto: 'pto' };
const nodeTiles = (cur, all) => `<div class="tiles3">${all ? `<button data-node3="" aria-pressed="${!cur}"><span class="all3">${ic('tiles')}</span>Усі</button>` : ''}${SPOTS.map(n => all ? `<button data-node3="${n.id}" aria-pressed="${cur === n.id}"><img decoding="sync" src="../img/${nodePic[n.id]}.webp" alt="">${n.name}</button>` : `<a href="${nodeHref(n.id)}"><img decoding="sync" src="../img/${nodePic[n.id]}.webp" alt="">${n.name}</a>`).join('')}</div>`;

VIEWS.home = () => `<div class="wrap"><section class="bento"><div class="stage3"><h1>Торкніться вузла, який треба замінити</h1>${rig()}</div><div class="node" aria-live="polite">${nodeCard()}</div></section>
  <section class="sec"><h2>Вузли трактора</h2>${nodeTiles()}</section>
  <section class="sec"><div class="sec-head"><h2>Хіти й акції</h2><a href="catalog.html?all=1">Увесь каталог</a></div><ul class="grid">${['turbo', 'led', 'clutch', 'starter'].map(id => card(prod(id))).join('')}</ul></section>
  <section class="sec trade3" id="trade"><div><h2>Гуртовим клієнтам</h2><p>Свої ціни в каталозі, накладні після пакування, нестачі й борг.</p><a class="btn btn-buy" href="account.html">Подивитися кабінет</a></div><div class="paper">${packTable(true)}</div></section>
  <section class="sec" id="terms"><h2>Доставка і оплата</h2><div class="terms"><div>${ic('truck')}<h3>По всій Україні</h3><p>Нова пошта, Укрпошта або самовивіз.</p></div><div>${ic('bill')}<h3>Рахунок або картка</h3><p>IBAN для ФОП і ТОВ, картка, післяплата.</p></div><div>${ic('shield')}<h3>Гарантія 12 місяців</h3><p>Умови вказані в картці товару.</p></div><div>${ic('back')}<h3>Повернення 14 днів</h3><p>Якщо деталь не підійшла.</p></div></div></section></div>`;

VIEWS.catalog = () => {
  const r = results(), n = r.length, T = tractor(S.tractor).name;
  const title = F.section ? esc(F.section) : F.q ? `Пошук: ${esc(F.q)}` : F.node ? node(F.node).name : F.fit ? `Деталі до ${T}` : 'Усі деталі';
  const tog = (k, l) => `<label class="tog"><input type="checkbox" data-c="${k}" ${F[k] ? 'checked' : ''}><span>${l}</span></label>`;
  return `<div class="wrap cat3"><h1>${title}</h1>${nodeTiles(F.node, true)}
    <div class="bar3">${tog('fit', `Тільки до ${T}`)}${tog('stock', 'В наявності')}${tog('sale', 'Акція')}<span class="muted small">${n} ${plural(n, 'товар', 'товари', 'товарів')}</span><select class="inp" id="sort" aria-label="Сортування"><option value="">Спершу популярні</option><option value="up">Спершу дешевші</option><option value="down">Спершу дорожчі</option></select></div>
    ${n ? `<ul class="grid">${r.map(card).join('')}</ul>` : `<div class="empty"><h2>У макеті немає таких деталей</h2><p>У магазині тут будуть товари з вашої бази.</p><button class="btn btn-buy" data-off="all">Показати всі приклади</button></div>`}</div>`;
};

VIEWS.product = () => {
  const p = prod(query.get('id')) || PRODUCTS[0], n = node(p.node), ok = fits(p), T = tractor(S.tractor).name;
  const near = PRODUCTS.filter(x => x.id !== p.id && !x.out).sort((a, b) => (b.node === p.node) - (a.node === p.node) || fits(b) - fits(a)).slice(0, 4);
  return `<div class="wrap"><div class="show3"><div class="show-pic"><p class="crumbs"><a href="catalog.html">Каталог</a><i>/</i><a href="${nodeHref(n.id)}">${n.name}</a></p><div class="stage">${pic(p, p.name)}</div><div class="thumbs"><button data-shot="photo" aria-pressed="true" aria-label="Фото">${pic(p)}</button><button data-shot="video" aria-pressed="false">${ic('play')}Відео</button></div></div>
    <div class="buy3"><h1>${esc(p.name)}</h1><p class="code">Код ${esc(p.code)}</p><p class="badge3 ${ok ? '' : 'ask'}">${ic(ok ? 'check' : p.fit.length ? 'x' : 'ask')}${ok ? `Підходить до ${T}` : p.fit.length ? `Не для ${T}` : 'Перевіримо сумісність'}</p>
      <p class="price">${money(cost(p))}</p>${was(p)}${stock(p)}${p.out ? `<button class="btn btn-ink wide" data-bell="${p.id}">Повідомити, коли з'явиться</button>` : `<div class="do">${qty(p.id, S.cart[p.id] || 1)}<button class="btn btn-buy" data-buy="${p.id}">У кошик</button></div>`}
      <ul class="mini-terms"><li>${ic('truck')}Нова пошта, Укрпошта, самовивіз</li><li>${ic('bill')}Рахунок IBAN, картка, післяплата</li></ul></div></div>
    <section class="sec"><h2>Про деталь</h2><dl class="facts3">${specOf(p).map(([a, b]) => `<div><dt>${a}</dt><dd>${esc(b)}</dd></div>`).join('')}<div class="where3"><dt>Місце на тракторі</dt><dd><span class="mini"><img decoding="sync" src="../img/tractor.webp" alt=""><i style="left:${n.x}%;top:${n.y}%"></i></span></dd></div></dl></section>
    <section class="sec"><h2>Дивіться також</h2><ul class="grid">${near.map(card).join('')}</ul></section></div>
    ${p.out ? '' : `<div class="stick only-s"><span class="price">${money(cost(p))}</span><button class="btn btn-buy" data-buy="${p.id}">У кошик</button></div>`}`;
};
document.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return;
  if ('pick' in b.dataset) { pickI = +b.dataset.pick; $('.node').innerHTML = nodeCard(); $(`[data-pick="${pickI}"]`).focus({ preventScroll: true }); }
  if ('node3' in b.dataset) { Object.assign(F, { node: b.dataset.node3, section: '', q: '' }); render(); } });
document.addEventListener('click', e => { if (e.target.closest('[data-spot]')) pickI = 0; }, true);
document.addEventListener('change', e => { if ('tr' in e.target.dataset) { S.tractor = e.target.value; store.set('tractor', S.tractor); F.fit = true; pickI = 0; render(); } });
