/* Names, codes and retail prices: public bp-agro.com.ua listings (search snapshot, 2026-12-23).
   Sample only: photos, wholesale prices, account data. */
const TRACTORS = [
  { id: 'mtz', name: 'МТЗ' },
  { id: 'yumz', name: 'ЮМЗ' },
  { id: 't40', name: 'Т-40' },
  { id: 't25', name: 'Т-25' },
  { id: 't16', name: 'Т-16' },
];

/* x, y: point on the tractor photo in percent */
const NODES = [
  { id: 'electro', name: 'Електрообладнання', from: 10, x: 95.5, y: 49, hint: 'Генератори, стартери, фари' },
  { id: 'engine', name: 'Двигун', x: 82, y: 38, hint: 'Турбіни, прокладки, підігрівачі' },
  { id: 'fuel', name: 'Система живлення', from: 6, x: 67, y: 55, hint: 'Паливні насоси, фільтри' },
  { id: 'front', name: 'Передній міст', x: 86, y: 84, hint: 'Цапфи, комплекти прокладок' },
  { id: 'clutch', name: 'Зчеплення і коробка', x: 47.5, y: 68, hint: 'Диски, кошики, важелі' },
  { id: 'rear', name: 'Задній міст', from: 15, x: 24, y: 68, hint: 'Підшипники, шестерні' },
  { id: 'hydro', name: 'Гідравліка', from: 11, x: 7, y: 47, hint: 'Розподільники Р-80, насоси НШ' },
  { id: 'pto', name: 'Вал відбору потужності', from: 22, x: 3.5, y: 76, hint: 'Вали ВОМ, ремкомплекти' },
];

/* name, price from, link */
const CATEGORIES = [
  ['МТЗ', 1, 'tractor=mtz'], ['ЮМЗ', 11, 'tractor=yumz'], ['Т-16', 3, 'tractor=t16'],
  ['Т-25', 0, 'tractor=t25'], ['Т-40', 0, 'tractor=t40'], ['Електрообладнання', 10, 'all=1&node=electro'],
  ['Гідророзподільники', 11, 'q=гідророзподільник'], ['Ремкомплекти', 2, 'section=Ремкомплекти'], ['Система живлення', 6, 'all=1&node=fuel'],
  ['Турбіни', 0, 'q=турбо'], ['Вкладиші THM', 175, 'section=Вкладиші THM'], ['Переобладнання', 171, 'section=Переобладнання'],
];

/* fit: [] = compatibility not stated in the catalog, 'any' = universal */
const PRODUCTS = [
  { id: 'generator', name: 'Генератор МТЗ, 24 В, 1150 Вт, мідна обмотка', brand: 'Jubana', code: 'MTZ 28V 1150W', price: 3779, stock: '46 шт', node: 'electro', fit: ['mtz'], img: 'generator' },
  { id: 'turbo', name: 'Турбокомпресор ТКР-6 для МТЗ, ЛТЗ, ЮМЗ', code: 'ТКР-6', price: 8531, hit: 1, node: 'engine', fit: ['mtz', 'yumz'], img: 'turbo' },
  { id: 'starter', name: 'Стартер посилений 3,5 кВт', brand: 'Slovak PRO', code: '11010085', price: 3636, old: 4150, node: 'electro', fit: ['mtz'], img: 'starter' },
  { id: 'clutch', name: 'Диск зчеплення ведений МТЗ', brand: 'HBR', code: '85-1601130', price: 1105, hit: 1, node: 'clutch', fit: ['mtz'], img: 'clutch' },
  { id: 'valve', name: 'Гідророзподільник Р80-2-ST7D6, 2 секції', code: 'Р80-2-ST7D6', price: 3891, node: 'hydro', fit: 'any', img: 'valve' },
  { id: 'pto', name: 'Вал ВОМ МТЗ, 8 шліців, у зборі', code: '80-4202015', price: 1279, node: 'pto', fit: ['mtz'], img: 'pto' },
  { id: 'heater', name: 'Передпусковий підігрівач блока двигуна МТЗ, 2000 Вт', brand: 'GMP', code: 'SK-2000T', price: 1706, hit: 1, node: 'engine', fit: ['mtz'], img: 'heater' },
  { id: 'led', name: 'Фара LED 48 Вт, робоче світло, 16 діодів', brand: 'GMP', code: 'BP-87', price: 184, old: 245, node: 'electro', fit: 'any', img: 'led' },
  { id: 'bearings', name: 'Комплект підшипників заднього моста МТЗ', brand: 'KINEX', code: '00040613', price: 8900, node: 'rear', fit: ['mtz'], img: 'bearings' },
  { id: 'knuckle', name: 'Цапфа МТЗ поворотна права', code: '70-3001085-01', price: 1941, node: 'front', fit: ['mtz'], img: 'knuckle' },
  { id: 'pump', name: 'Насос НШ-100А правий', brand: 'HIDROPULS-UA', code: 'НШ-100А', price: 7173, node: 'hydro', fit: [], img: 'pump' },
  { id: 'magneton', name: 'Стартер Магнетон 12 В, 3,2 кВт', brand: 'Magneton', code: '9162 780', price: 3631, stock: '50+ шт', node: 'electro', fit: [], img: 'starter' },
  { id: 'basket', name: 'Кошик зчеплення Т-25', code: 'Т-25', price: 2325, node: 'clutch', fit: ['t25'], img: 'basket' },
  { id: 'gen25', name: 'Генератор Т-25, Т-16, 14 В, 700 Вт', brand: 'Slovak PRO', code: 'T-25 14V 700W', price: 2791, out: 1, node: 'electro', fit: ['t25', 't16'], img: 'generator' },
];
