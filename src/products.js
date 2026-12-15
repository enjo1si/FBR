export const products = [
  {
    id: 'ion-headphones',
    name: 'ION / Headphones',
    category: 'Аудио',
    price: 24990,
    oldPrice: 29990,
    discountPercent: 17,
    available: true,
    rating: 4.9,
    reviews: 128,
    image: './images/ion-headphones-960.svg',
    imageSmall: './images/ion-headphones-480.svg',
    alt: 'Серебристые беспроводные наушники ION на тёмном голографическом фоне',
    description: 'Пространственный звук, 40 часов автономной работы и алюминиевый корпус с зеркальной полировкой.'
  },
  {
    id: 'halo-speaker',
    name: 'HALO / Speaker',
    category: 'Аудио',
    price: 18990,
    oldPrice: 21990,
    discountPercent: 14,
    available: true,
    rating: 4.8,
    reviews: 86,
    image: './images/halo-speaker-960.svg',
    imageSmall: './images/halo-speaker-480.svg',
    alt: 'Компактная хромированная колонка HALO с кольцевым свечением',
    description: 'Портативная акустика с объёмным звучанием и мягкой подсветкой, реагирующей на музыку.'
  },
  {
    id: 'prism-lamp',
    name: 'PRISM / Light',
    category: 'Свет',
    price: 12990,
    oldPrice: 0,
    discountPercent: 0,
    available: true,
    rating: 4.7,
    reviews: 54,
    image: './images/prism-lamp-960.svg',
    imageSmall: './images/prism-lamp-480.svg',
    alt: 'Настольная лампа PRISM с переливающимся стеклянным куполом',
    description: 'Настольный светильник с градиентным стеклом и плавной регулировкой яркости.'
  },
  {
    id: 'orbit-player',
    name: 'ORBIT / Player',
    category: 'Аудио',
    price: 32990,
    oldPrice: 36990,
    discountPercent: 11,
    available: true,
    rating: 4.9,
    reviews: 62,
    image: './images/orbit-player-960.svg',
    imageSmall: './images/orbit-player-480.svg',
    alt: 'Портативный аудиоплеер ORBIT с круглым дисплеем и металлическим корпусом',
    description: 'Музыкальная библиотека всегда с собой: тактильное управление, lossless и яркий круглый дисплей.'
  },
  {
    id: 'core-watch',
    name: 'CORE / Watch 01',
    category: 'Носимые устройства',
    price: 27990,
    oldPrice: 0,
    discountPercent: 0,
    available: false,
    rating: 4.6,
    reviews: 41,
    image: './images/core-watch-960.svg',
    imageSmall: './images/core-watch-480.svg',
    alt: 'Умные часы CORE с серебристым браслетом и фиолетовым экраном',
    description: 'Минималистичные смарт-часы с ярким AMOLED-дисплеем, уведомлениями и отслеживанием активности.'
  },
  {
    id: 'chroma-mouse',
    name: 'CHROMA / Mouse',
    category: 'Аксессуары',
    price: 8990,
    oldPrice: 9990,
    discountPercent: 10,
    available: true,
    rating: 4.8,
    reviews: 73,
    image: './images/chroma-mouse-960.svg',
    imageSmall: './images/chroma-mouse-480.svg',
    alt: 'Симметричная беспроводная мышь CHROMA с хромированным корпусом',
    description: 'Лёгкая беспроводная мышь с точным сенсором и переключаемой частотой опроса.'
  }
];

export function formatPrice(price) {
  if (!Number.isFinite(price) || price < 0) {
    throw new TypeError('Цена должна быть неотрицательным числом.');
  }
  return new Intl.NumberFormat('ru-RU', {
    style: 'currency',
    currency: 'RUB',
    maximumFractionDigits: 0
  }).format(price);
}

export function calculateDiscount(price, discountPercent) {
  if (!Number.isFinite(price) || price < 0) {
    throw new TypeError('Цена должна быть неотрицательным числом.');
  }
  if (!Number.isFinite(discountPercent) || discountPercent < 0 || discountPercent > 100) {
    throw new RangeError('Скидка должна быть от 0 до 100%.');
  }
  return Math.round(price * discountPercent / 100);
}

export function calculateFinalPrice(price, discountPercent) {
  return price - calculateDiscount(price, discountPercent);
}

export function getProductStatus(product) {
  return product.available && product.price > 0 ? 'В наличии' : 'Нет в наличии';
}

export function createProductSummary(product) {
  return `${product.name}: ${formatPrice(calculateFinalPrice(product.price, product.discountPercent))}. ${getProductStatus(product)}.`;
}
