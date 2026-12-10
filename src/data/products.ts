import { AllergenOption, FamilyProfile, Product, SafetyVerdict, ScanHistoryItem } from '../types';

export const STANDARD_ALLERGENS: AllergenOption[] = [
  { id: 'lactose', label: 'Лактоза и молоко', keywords: ['лактоза', 'молоко', 'сливочное', 'сыворотка', 'сливки'] },
  { id: 'nuts', label: 'Арахис и орехи', keywords: ['арахис', 'фундук', 'миндаль', 'орех'] },
  { id: 'gluten', label: 'Глютен', keywords: ['глютен', 'пшеничная', 'ржаная', 'овёс', 'овсяная', 'ячмень'] },
  { id: 'eggs', label: 'Яйца', keywords: ['яйцо', 'яичный', 'меланж'] },
  { id: 'fish', label: 'Рыба и морепродукты', keywords: ['рыба', 'креветки', 'морепродукты'] },
  { id: 'soy', label: 'Соя', keywords: ['соя', 'соевый', 'лецитин соевый'] },
];

export const INITIAL_PROFILES: FamilyProfile[] = [
  {
    id: 'mom',
    name: 'Анна М.',
    initials: 'АМ',
    isChild: false,
    subtitle: 'Основной защитник',
    allergens: ['lactose', 'nuts'],
    rules: {
      warnExcessSugar: true,
      excludePalmOil: true,
      flagCriticalEAdditives: false,
      strictChildColorants: false,
      strictChildSugar: false,
      hideTraces: false,
    },
  },
  {
    id: 'artem',
    name: 'Артём',
    initials: 'А',
    isChild: true,
    ageGroup: '4to7',
    ageLabel: '4 года',
    subtitle: 'Без сахара и аллергенов',
    allergens: ['lactose', 'nuts', 'gluten'],
    rules: {
      warnExcessSugar: true,
      excludePalmOil: true,
      flagCriticalEAdditives: true,
      strictChildColorants: true,
      strictChildSugar: true,
      hideTraces: true,
    },
  },
];

export const PRODUCTS: Product[] = [
  {
    id: 'cookie-oatmeal',
    barcode: '4607001234567',
    name: 'Печенье овсяное с молочным шоколадом',
    shortName: 'Печенье овсяное с шок.',
    brand: 'Сладкий край',
    categoryLabel: 'Кондитерские изделия',
    category: 'snacks',
    weight: '250 г',
    standard: 'ГОСТ 24901',
    image: '/src/assets/images/cookie_oatmeal_chocolate_1796943370163.jpg',
    hasPalmOil: false,
    hasHiddenTraces: true,
    hiddenTracesText: 'Может содержать следы орехов и кунжута',
    allergens: ['lactose', 'gluten', 'soy'],
    allergenLabels: {
      lactose: 'Лактоза',
      gluten: 'Глютен (овёс)',
      soy: 'Соевый лецитин',
    },
    ingredientsText:
      'Мука овсяная, сахар, масло растительное, шоколад молочный (сахар, сухое цельное молоко [ЛАКТОЗА], какао-масло, лецитин соевый), разрыхлитель (E500), краситель кармин (Е120), ароматизатор ванилин.',
    ingredientTokens: [
      { text: 'Мука овсяная', allergenId: 'gluten', allergenTag: 'ГЛЮТЕН', riskType: 'caution' },
      { text: ', сахар, масло растительное, шоколад молочный (сахар, ' },
      { text: 'сухое цельное молоко [ЛАКТОЗА]', allergenId: 'lactose', allergenTag: 'ЛАКТОЗА', riskType: 'danger' },
      { text: ', какао-масло, ' },
      { text: 'лецитин соевый', allergenId: 'soy', allergenTag: 'СОЯ', riskType: 'caution' },
      { text: '), разрыхлитель (E500), ' },
      { text: 'краситель кармин (Е120)', additiveCode: 'E120', riskType: 'caution' },
      { text: ', ароматизатор ванилин.' },
    ],
    additives: [
      {
        code: 'E120',
        name: 'E120 (Кармин)',
        category: 'Краситель природный',
        safetyLevel: 'caution',
        badgeLabel: 'Животное происхождение',
        description:
          'Натуральный краситель из кошенили. Может вызывать аллергические реакции у чувствительных людей и не подходит для веганской и строгой детской диеты.',
        isChildRestricted: true,
      },
      {
        code: 'E500',
        name: 'E500 (Сода)',
        category: 'Гидрокарбонат натрия',
        safetyLevel: 'safe',
        badgeLabel: 'Безопасно',
        description:
          'Безопасный минеральный разрыхлитель теста. Ограничений по здоровью и суточной дозировке не имеет.',
      },
    ],
    nutrition: {
      calories: 478,
      sugar: 34,
      fat: 18,
      protein: 6.2,
    },
    advantages: [
      { title: 'Цельнозерновой овёс', subtitle: 'Источник пищевых волокон', icon: 'grain' },
      { title: 'Без пальмового масла', subtitle: 'Использовано подсолнечное масло', icon: 'eco' },
    ],
    safeAlternativeId: 'cookie-cereal-sugarfree',
  },
  {
    id: 'bread-borodinsky',
    barcode: '4601234567890',
    name: 'Хлеб зерновой «Бородинский» на закваске',
    shortName: 'Хлеб «Бородинский»',
    brand: 'Пекарня №1',
    categoryLabel: 'Хлебобулочные изделия',
    category: 'bread',
    weight: '300 г',
    standard: 'ГОСТ 2077-84',
    image: '/src/assets/images/bread_borodinsky_1796943370958.jpg',
    isOrganic: true,
    hasPalmOil: false,
    hasHiddenTraces: false,
    allergens: ['gluten'],
    allergenLabels: {
      gluten: 'Глютен (рожь, пшеница)',
    },
    ingredientsText:
      'Мука ржаная хлебопекарная сеяная, мука пшеничная первого сорта, вода питьевая, солод ржаной ферментированный, патока крахмальная, сахар, соль поваренная пищевая, кориандр молотый, закваска натуральная.',
    ingredientTokens: [
      { text: 'Мука ржаная хлебопекарная сеяная, мука пшеничная первого сорта', allergenId: 'gluten', allergenTag: 'ГЛЮТЕН', riskType: 'caution' },
      { text: ', вода питьевая, солод ржаной ферментированный, патока крахмальная, сахар, соль поваренная пищевая, кориандр молотый, закваска натуральная.' },
    ],
    additives: [],
    nutrition: {
      calories: 210,
      sugar: 1.2,
      fat: 1.5,
      protein: 8.5,
    },
    advantages: [
      { title: 'Чистый состав без Е-кодов', subtitle: 'Без искусственных консервантов', icon: 'sparkles' },
      { title: 'Без добавленного сахара', subtitle: 'Природная сладость солода', icon: 'nutrition' },
      { title: 'Подходит для вашего профиля', subtitle: 'Без следов орехов и молока', icon: 'check' },
      { title: 'На натуральной закваске', subtitle: 'Традиционная ферментация', icon: 'grain' },
    ],
  },
  {
    id: 'yogurt-strawberry',
    barcode: '4605551112233',
    name: 'Йогурт клубничный био с кусочками ягод',
    shortName: 'Йогурт клубничный био',
    brand: 'Чистая Ферма',
    categoryLabel: 'Молочная продукция',
    category: 'dairy',
    weight: '150 г',
    standard: 'ГОСТ 31981',
    image: '/src/assets/images/yogurt_strawberry_1796943370924.jpg',
    hasPalmOil: false,
    hasHiddenTraces: false,
    allergens: ['lactose'],
    allergenLabels: {
      lactose: 'Молоко (лактоза)',
    },
    ingredientsText:
      'Молоко нормализованное, наполнитель «Клубника» (клубника, сахар, пектин E440, сок красной свеклы, натуральный ароматизатор), закваска йогуртовая и бифидобактерии.',
    ingredientTokens: [
      { text: 'Молоко нормализованное [ЛАКТОЗА]', allergenId: 'lactose', allergenTag: 'ЛАКТОЗА', riskType: 'danger' },
      { text: ', наполнитель «Клубника» (клубника, сахар, ' },
      { text: 'пектин (E440)', additiveCode: 'E440', riskType: 'caution' },
      { text: ', сок красной свеклы, натуральный ароматизатор), закваска йогуртовая и бифидобактерии.' },
    ],
    additives: [
      {
        code: 'E440',
        name: 'E440 (Пектин)',
        category: 'Загуститель природный',
        safetyLevel: 'safe',
        badgeLabel: 'Безопасно',
        description:
          'Природный полисахарид из яблок и цитрусовых. Способствует нормализации пищеварения и не вызывает побочных эффектов.',
      },
    ],
    nutrition: {
      calories: 98,
      sugar: 16.5,
      fat: 2.7,
      protein: 3.4,
    },
    advantages: [
      { title: 'Живые пробиотики', subtitle: 'Содержит бифидобактерии', icon: 'eco' },
      { title: 'Натуральный краситель', subtitle: 'Сок красной свеклы вместо кармина', icon: 'sparkles' },
    ],
    safeAlternativeId: 'water-shishkin',
  },
  {
    id: 'milk-domik',
    barcode: '4602223334455',
    name: 'Молоко пастеризованное 3.2% отборное',
    shortName: 'Молоко 3.2%',
    brand: 'Домик в деревне',
    categoryLabel: 'Молочная продукция',
    category: 'dairy',
    weight: '950 мл',
    standard: 'ГОСТ 31450',
    image: '/src/assets/images/milk_carton_1796943371636.jpg',
    hasPalmOil: false,
    hasHiddenTraces: false,
    allergens: ['lactose'],
    allergenLabels: {
      lactose: 'Цельное молоко (лактоза)',
    },
    ingredientsText: 'Молоко цельное пастеризованное, молоко обезжиренное.',
    ingredientTokens: [
      { text: 'Молоко цельное пастеризованное [ЛАКТОЗА]', allergenId: 'lactose', allergenTag: 'ЛАКТОЗА', riskType: 'danger' },
      { text: ', молоко обезжиренное.' },
    ],
    additives: [],
    nutrition: {
      calories: 59,
      sugar: 4.7,
      fat: 3.2,
      protein: 2.9,
    },
    advantages: [
      { title: 'Без сухого молока', subtitle: '100% натуральное фермерское сырьё', icon: 'eco' },
      { title: 'Без ЗМЖ и добавок', subtitle: 'Не содержит растительных жиров', icon: 'check' },
    ],
  },
  {
    id: 'water-shishkin',
    barcode: '4603334445566',
    name: 'Вода артезианская природная негазированная',
    shortName: 'Вода артезианская',
    brand: 'Шишкин Лес',
    categoryLabel: 'Напитки',
    category: 'drinks',
    weight: '1500 мл',
    standard: 'ТУ 0131-001',
    image: '/src/assets/images/water_bottle_1796943371419.jpg',
    isOrganic: true,
    hasPalmOil: false,
    hasHiddenTraces: false,
    allergens: [],
    allergenLabels: {},
    ingredientsText: 'Вода питьевая артезианская первой категории природной минерализации.',
    ingredientTokens: [
      { text: 'Вода питьевая артезианская первой категории природной минерализации.' },
    ],
    additives: [],
    nutrition: {
      calories: 0,
      sugar: 0,
      fat: 0,
      protein: 0,
    },
    advantages: [
      { title: 'Чистый состав без добавок', subtitle: '0 ккал и 0 аллергенов', icon: 'sparkles' },
      { title: 'Безопасно для всех профилей', subtitle: 'Подходит детям с рождения', icon: 'check' },
    ],
  },
  {
    id: 'cookie-cereal-sugarfree',
    barcode: '4604445556677',
    name: 'Печенье злаковое без сахара с семенами чиа',
    shortName: 'Печенье злаковое б/сах.',
    brand: 'Здоровое Меню',
    categoryLabel: 'Диетическая выпечка',
    category: 'bread',
    weight: '180 г',
    standard: 'ГОСТ Р 52499',
    image: '/src/assets/images/healthy_cereal_cookies_1796943372067.jpg',
    isOrganic: true,
    hasPalmOil: false,
    hasHiddenTraces: false,
    allergens: [],
    allergenLabels: {},
    ingredientsText:
      'Хлопья злаковые безглютеновые, семена льна, семена чиа, масло кокосовое холодного отжима, экстракт стевии натуральный, соль морская.',
    ingredientTokens: [
      { text: 'Хлопья злаковые безглютеновые, семена льна, семена чиа, масло кокосовое холодного отжима, экстракт стевии натуральный, соль морская.' },
    ],
    additives: [],
    nutrition: {
      calories: 310,
      sugar: 2.1,
      fat: 11.4,
      protein: 9.8,
    },
    advantages: [
      { title: 'Без сахара и лактозы', subtitle: 'Подслащено натуральной стевией', icon: 'eco' },
      { title: '0 пищевых добавок', subtitle: 'Без красителей и консервантов', icon: 'sparkles' },
      { title: 'Омега-3 и клетчатка', subtitle: 'С семенами чиа и льна', icon: 'nutrition' },
      { title: 'Безопасный аналог', subtitle: 'Замена классическому овсяному печенью', icon: 'check' },
    ],
  },
];

export const INITIAL_HISTORY: ScanHistoryItem[] = [
  {
    id: 'hist-1',
    productId: 'cookie-oatmeal',
    barcode: '4607001234567',
    scannedAt: 'Сегодня, 14:15',
    timestamp: Date.now() - 1000 * 60 * 15,
  },
  {
    id: 'hist-2',
    productId: 'bread-borodinsky',
    barcode: '4601234567890',
    scannedAt: 'Сегодня, 12:30',
    timestamp: Date.now() - 1000 * 60 * 120,
  },
  {
    id: 'hist-3',
    productId: 'yogurt-strawberry',
    barcode: '4605551112233',
    scannedAt: 'Вчера, 18:40',
    timestamp: Date.now() - 1000 * 60 * 60 * 20,
  },
  {
    id: 'hist-4',
    productId: 'milk-domik',
    barcode: '4602223334455',
    scannedAt: 'Вчера, 12:15',
    timestamp: Date.now() - 1000 * 60 * 60 * 26,
  },
  {
    id: 'hist-5',
    productId: 'cookie-cereal-sugarfree',
    barcode: '4604445556677',
    scannedAt: '3 дня назад',
    timestamp: Date.now() - 1000 * 60 * 60 * 72,
  },
];

export const INITIAL_FAVORITE_IDS: string[] = [
  'bread-borodinsky',
  'water-shishkin',
  'cookie-cereal-sugarfree',
];

export function evaluateProductSafety(product: Product, profile: FamilyProfile): SafetyVerdict {
  const matchedAllergens: { id: string; label: string }[] = [];
  const cautionReasons: string[] = [];

  for (const allergenId of profile.allergens) {
    if (product.allergens.includes(allergenId)) {
      matchedAllergens.push({
        id: allergenId,
        label: product.allergenLabels[allergenId] || allergenId,
      });
    } else {
      // Custom allergen keyword match inside ingredientsText
      const lower = product.ingredientsText.toLowerCase();
      const standard = STANDARD_ALLERGENS.find((a) => a.id === allergenId);
      if (standard) {
        if (standard.keywords.some((kw) => lower.includes(kw))) {
          matchedAllergens.push({ id: allergenId, label: standard.label });
        }
      } else if (allergenId.length > 2 && lower.includes(allergenId.toLowerCase())) {
        matchedAllergens.push({ id: allergenId, label: allergenId });
      }
    }
  }

  // Sugar threshold check
  const sugarLimit = profile.isChild && profile.rules.strictChildSugar ? 5 : 15;
  if (profile.rules.warnExcessSugar && product.nutrition.sugar > sugarLimit) {
    cautionReasons.push(`Избыток сахара (${product.nutrition.sugar} г на 100 г)`);
  }

  // Palm oil check
  if (profile.rules.excludePalmOil && product.hasPalmOil) {
    cautionReasons.push('Содержит пальмовое масло или ЗМЖ');
  }

  // Critical E-additives / child colorants
  const flaggedAdditives = product.additives.filter(
    (a) =>
      a.safetyLevel !== 'safe' &&
      (profile.rules.flagCriticalEAdditives ||
        (profile.isChild && profile.rules.strictChildColorants && a.isChildRestricted))
  );
  if (flaggedAdditives.length > 0) {
    cautionReasons.push(
      `Спорные добавки: ${flaggedAdditives.map((a) => a.code).join(', ')}`
    );
  } else if (product.additives.some((a) => a.safetyLevel === 'caution')) {
    cautionReasons.push(
      `Содержит добавку ${product.additives.find((a) => a.safetyLevel === 'caution')?.code}`
    );
  }

  // Hidden traces check for child profile
  if (profile.rules.hideTraces && product.hasHiddenTraces) {
    cautionReasons.push(product.hiddenTracesText || 'Возможны следы аллергенов');
  }

  if (matchedAllergens.length > 0) {
    const names = matchedAllergens.map((a) => a.label).join(', ');
    return {
      status: 'red',
      headline: 'КРАСНЫЙ: Содержит аллергены!',
      summary: `Обнаружены компоненты (${names}), отмеченные в профиле «${profile.name}».${
        product.additives.length > 0
          ? ` Также содержит ${product.additives.map((a) => a.code).join(', ')}.`
          : ''
      }`,
      guidance: 'Рекомендуем воздержаться от употребления',
      matchedAllergens,
      cautionReasons,
      matchPercent: Math.max(15, 100 - matchedAllergens.length * 40 - cautionReasons.length * 10),
    };
  }

  if (cautionReasons.length > 0) {
    return {
      status: 'yellow',
      headline: 'ЖЁЛТЫЙ: Есть нюансы состава',
      summary: `Аллергены из вашего профиля не обнаружены, однако есть факторы внимания: ${cautionReasons.join('; ').toLowerCase()}.`,
      guidance: 'Употребляйте с осторожностью и сверьте этикетку',
      matchedAllergens: [],
      cautionReasons,
      matchPercent: Math.max(60, 100 - cautionReasons.length * 15),
    };
  }

  return {
    status: 'green',
    headline: 'Зелёный: продукт безопасен!',
    summary: `Не содержит триггеров из профиля «${profile.name}». В составе нет сомнительных добавок и избытка сахара.`,
    guidance: '0 рисков для вашего профиля',
    matchedAllergens: [],
    cautionReasons: [],
    matchPercent: 100,
  };
}
