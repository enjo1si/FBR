import { useEffect, useMemo, useRef, useState } from 'react';
import {
  calculateDiscount,
  calculateFinalPrice,
  createProductSummary,
  formatPrice,
  getProductStatus,
  products
} from './products.js';

// Консольная демонстрация типов, операторов и функций из задания.
const featuredProduct = products[0];
const arithmeticExample = {
  discount: calculateDiscount(featuredProduct.price, featuredProduct.discountPercent),
  finalPrice: calculateFinalPrice(featuredProduct.price, featuredProduct.discountPercent),
  withDelivery: calculateFinalPrice(featuredProduct.price, featuredProduct.discountPercent) + 490,
  halfPrice: Math.round(featuredProduct.price / 2),
  idRemainder: featuredProduct.reviews % 2
};
const comparisonExample = featuredProduct.price > 0 && featuredProduct.available;
console.log('FBR — объект товара:', featuredProduct);
console.log('Арифметические операторы:', arithmeticExample);
console.log('Сравнения и логические операторы:', {
  priceIsPositive: featuredProduct.price > 0,
  hasDiscount: featuredProduct.discountPercent !== 0,
  canOrder: featuredProduct.available && featuredProduct.price > 0,
  hasSaleOrNewArrival: featuredProduct.discountPercent > 0 || featuredProduct.reviews < 50,
  unavailable: !featuredProduct.available,
  comparisonExample
});
console.log('formatPrice:', formatPrice(featuredProduct.price));
console.log('calculateDiscount:', formatPrice(arithmeticExample.discount));
console.log('getProductStatus:', getProductStatus(featuredProduct));
console.log('createProductSummary:', createProductSummary(featuredProduct));
console.table(products.map((item) => ({
  товар: item.name,
  цена: formatPrice(calculateFinalPrice(item.price, item.discountPercent)),
  статус: getProductStatus(item)
})));

const categories = ['Все', ...new Set(products.map((item) => item.category))];

function ProductCard({ product, favorite, compared, onFavorite, onCompare, onAdd, onQuickView }) {
  const discountedPrice = calculateFinalPrice(product.price, product.discountPercent);
  return (
    <article className="product-card reveal-card">
      <div className="product-card__visual">
        {product.discountPercent > 0 && <span className="product-badge">−{product.discountPercent}%</span>}
        <div className="product-card__actions">
          <button className={`icon-button ${favorite ? 'is-active' : ''}`} type="button"
            aria-label={favorite ? `Убрать ${product.name} из избранного` : `Добавить ${product.name} в избранное`}
            aria-pressed={favorite} onClick={() => onFavorite(product.id)}>
            {favorite ? '♥' : '♡'}
          </button>
          <button className={`icon-button ${compared ? 'is-active' : ''}`} type="button"
            aria-label={compared ? `Убрать ${product.name} из сравнения` : `Добавить ${product.name} к сравнению`}
            aria-pressed={compared} onClick={() => onCompare(product.id)}>⇄</button>
        </div>
        <picture>
          <source media="(max-width: 640px)" srcSet={product.imageSmall} />
          <img src={product.image} srcSet={`${product.imageSmall} 480w, ${product.image} 960w`}
            sizes="(max-width: 640px) 90vw, (max-width: 960px) 44vw, 29vw"
            alt={product.alt} width="960" height="720" loading="lazy" />
        </picture>
        <span className={`availability ${product.available ? '' : 'availability--out'}`}>
          <span aria-hidden="true">●</span> {getProductStatus(product)}
        </span>
      </div>
      <div className="product-card__content">
        <p className="eyebrow">{product.category} <span>·</span> {product.rating.toFixed(1)} ★</p>
        <h3>{product.name}</h3>
        <p className="product-card__description">{product.description}</p>
        <div className="product-card__footer">
          <div className="price-stack">
            <strong>{formatPrice(discountedPrice)}</strong>
            {product.oldPrice > 0 && <del>{formatPrice(product.oldPrice)}</del>}
          </div>
          <button className="button button--add" type="button" disabled={!product.available}
            onClick={() => onAdd(product)}>{product.available ? 'В корзину' : 'Нет в наличии'}</button>
        </div>
        <button className="text-button" type="button" onClick={() => onQuickView(product)}>Быстрый просмотр <span aria-hidden="true">↗</span></button>
      </div>
    </article>
  );
}

function App() {
  const [theme, setTheme] = useState(() => localStorage.getItem('fbr-theme') || 'dark');
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('Все');
  const [sort, setSort] = useState('featured');
  const [favorites, setFavorites] = useState(() => new Set());
  const [compared, setCompared] = useState(() => new Set());
  const [cart, setCart] = useState({});
  const [cartOpen, setCartOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [toast, setToast] = useState('');
  const [chatOpen, setChatOpen] = useState(false);
  const [chatInput, setChatInput] = useState('');
  const [chatMessages, setChatMessages] = useState([
    { from: 'bot', text: 'Привет! Я FBR assistant. Помогу с выбором и заказом.' }
  ]);
  const [orderSent, setOrderSent] = useState(false);
  const cartDialog = useRef(null);
  const productDialog = useRef(null);
  const toastTimer = useRef(null);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem('fbr-theme', theme);
  }, [theme]);

  useEffect(() => {
    if (cartOpen && cartDialog.current && !cartDialog.current.open) cartDialog.current.showModal();
  }, [cartOpen]);
  useEffect(() => {
    if (selectedProduct && productDialog.current && !productDialog.current.open) productDialog.current.showModal();
  }, [selectedProduct]);
  useEffect(() => () => window.clearTimeout(toastTimer.current), []);

  const filteredProducts = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase('ru-RU');
    const result = products.filter((item) => {
      const matchesText = !normalizedQuery || `${item.name} ${item.category} ${item.description}`.toLocaleLowerCase('ru-RU').includes(normalizedQuery);
      const matchesCategory = category === 'Все' || item.category === category;
      return matchesText && matchesCategory;
    });
    if (sort === 'price-asc') result.sort((a, b) => calculateFinalPrice(a.price, a.discountPercent) - calculateFinalPrice(b.price, b.discountPercent));
    if (sort === 'price-desc') result.sort((a, b) => calculateFinalPrice(b.price, b.discountPercent) - calculateFinalPrice(a.price, a.discountPercent));
    if (sort === 'rating') result.sort((a, b) => b.rating - a.rating);
    return result;
  }, [query, category, sort]);

  const cartItems = Object.entries(cart).map(([id, quantity]) => ({
    product: products.find((item) => item.id === id), quantity
  })).filter((item) => item.product);
  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const cartTotal = cartItems.reduce((sum, item) => sum + calculateFinalPrice(item.product.price, item.product.discountPercent) * item.quantity, 0);
  const comparedProducts = products.filter((item) => compared.has(item.id));

  function showToast(message) {
    setToast(message);
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(''), 2600);
  }
  function toggleSet(setter, current, id) {
    const next = new Set(current);
    next.has(id) ? next.delete(id) : next.add(id);
    setter(next);
  }
  function addToCart(product) {
    if (!product.available || product.price <= 0) return;
    setCart((current) => ({ ...current, [product.id]: (current[product.id] || 0) + 1 }));
    showToast(`${product.name} добавлен в корзину`);
  }
  function changeQuantity(id, amount) {
    setCart((current) => {
      const next = { ...current };
      const quantity = (next[id] || 0) + amount;
      if (quantity <= 0) delete next[id]; else next[id] = quantity;
      return next;
    });
  }
  function sendChat(event) {
    event.preventDefault();
    const message = chatInput.trim();
    if (!message) return;
    setChatMessages((current) => [...current, { from: 'user', text: message }]);
    setChatInput('');
    window.setTimeout(() => setChatMessages((current) => [...current, {
      from: 'bot', text: 'Спасибо! Сообщение сохранено в демо-чате. Для заказа добавьте товар в корзину или напишите нам на hello@fbr.store.'
    }]), 500);
  }
  function submitOrder(event) {
    event.preventDefault();
    if (!event.currentTarget.checkValidity()) {
      event.currentTarget.reportValidity();
      return;
    }
    setOrderSent(true);
    setCart({});
    showToast('Заявка оформлена — это демонстрационный режим');
  }

  return (
    <div className="app-shell">
      <a className="skip-link" href="#main">Перейти к содержимому</a>
      <div className="announcement"><span className="announcement__sparkle" aria-hidden="true">✳</span> DIGITAL OBJECTS FOR YOUR EVERYDAY <span>Доставка по всей России · Бесплатно от 15 000 ₽</span></div>
      <header className="site-header">
        <a className="brand" href="#top" aria-label="FBR — на главную"><span className="brand__symbol">✳</span><span>FBR<span className="brand__dot">.</span></span></a>
        <button className="menu-toggle icon-button" type="button" aria-label={menuOpen ? 'Закрыть меню' : 'Открыть меню'} aria-expanded={menuOpen} aria-controls="main-nav" onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? '×' : '☰'}</button>
        <nav className={`main-nav ${menuOpen ? 'main-nav--open' : ''}`} id="main-nav" aria-label="Основная навигация">
          <a href="#catalog" onClick={() => setMenuOpen(false)}>Каталог <sup>06</sup></a>
          <a href="#about" onClick={() => setMenuOpen(false)}>О FBR</a>
          <a href="#contact" onClick={() => setMenuOpen(false)}>Контакты</a>
        </nav>
        <div className="header-tools">
          <button className="icon-button" type="button" aria-label={searchOpen ? 'Скрыть поиск' : 'Открыть поиск'} aria-expanded={searchOpen} onClick={() => { setSearchOpen(!searchOpen); document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth' }); }}>⌕</button>
          <button className="icon-button theme-toggle" type="button" aria-label={theme === 'dark' ? 'Включить светлую тему' : 'Включить тёмную тему'} onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>{theme === 'dark' ? '☼' : '◐'}</button>
          <button className="cart-trigger" type="button" onClick={() => setCartOpen(true)} aria-label={`Корзина, товаров: ${cartCount}`}><span aria-hidden="true">↗</span><span>Корзина</span><b>{String(cartCount).padStart(2, '0')}</b></button>
        </div>
      </header>

      <main id="main">
        <section className="hero" id="top" aria-labelledby="hero-title">
          <div className="hero__grid" aria-hidden="true"></div>
          <div className="hero__copy">
            <p className="eyebrow hero__eyebrow"><span className="status-dot"></span> FBR OBJECTS / SERIES 01</p>
            <h1 id="hero-title">Технологии.<br /><span>С другим</span><br />измерением.</h1>
            <p className="hero__lead">Знакомые вещи. Необычная форма.<br />Коллекция гаджетов на стыке технологий и digital-культуры.</p>
            <div className="hero__actions"><a className="button button--primary" href="#catalog">Открыть коллекцию <span aria-hidden="true">↘</span></a><span className="hero__note">НОВАЯ КОЛЛЕКЦИЯ — 2026</span></div>
          </div>
          <div className="hero-art" aria-label="Голографическая иллюстрация наушников ION">
            <div className="hero-art__orb hero-art__orb--one"></div><div className="hero-art__orb hero-art__orb--two"></div>
            <picture><source media="(max-width: 640px)" srcSet="./images/ion-headphones-480.svg" /><img src="./images/ion-headphones-960.svg" srcSet="./images/ion-headphones-480.svg 480w, /FBR/images/ion-headphones-960.svg 960w" sizes="(max-width: 640px) 90vw, 50vw" alt="Серебристые наушники ION парят перед переливающимся фиолетовым ореолом" width="960" height="720" fetchPriority="high" /></picture>
            <div className="hero-art__label"><span>01 / 06</span><strong>CHROME<br />IN MOTION</strong><span>FBR · OBJECTS</span></div>
            <span className="hero-art__cross hero-art__cross--a" aria-hidden="true">✳</span><span className="hero-art__cross hero-art__cross--b" aria-hidden="true">✦</span>
          </div>
          <div className="hero__bottom"><span>DESIGNED FOR TOMORROW</span><span>SCROLL TO EXPLORE ↓</span><span>55°45' N · 37°37' E</span></div>
        </section>

        <section className="ticker" aria-label="Особенности коллекции"><div className="ticker__track"><span>CHROME FINISH</span><b>✳</b><span>HOLOGRAPHIC LIGHT</span><b>✳</b><span>OBJECTS WITH PURPOSE</span><b>✳</b><span>FUTURE, NOW</span><b>✳</b><span>CHROME FINISH</span><b>✳</b><span>HOLOGRAPHIC LIGHT</span><b>✳</b><span>OBJECTS WITH PURPOSE</span><b>✳</b><span>FUTURE, NOW</span><b>✳</b></div></section>

        <section className="catalog section-wrap" id="catalog" aria-labelledby="catalog-title">
          <div className="section-heading"><div><p className="eyebrow">01 — THE COLLECTION</p><h2 id="catalog-title">Объекты<br /><span>на каждый день.</span></h2></div><p className="section-heading__aside">Новая электроника и предметы, которые хочется оставить на виду.</p></div>
          <div className={`catalog-tools ${searchOpen ? 'catalog-tools--searching' : ''}`}>
            <div className="category-tabs" role="group" aria-label="Фильтр по категории">{categories.map((item) => <button key={item} type="button" className={category === item ? 'is-selected' : ''} aria-pressed={category === item} onClick={() => setCategory(item)}>{item}</button>)}</div>
            <div className="catalog-tools__right">
              {searchOpen && <label className="search-field"><span className="sr-only">Поиск товаров</span><input autoFocus value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Название или категория" /><button type="button" aria-label="Очистить поиск" onClick={() => setQuery('')}>×</button></label>}
              <label className="sort-field"><span className="sr-only">Сортировка товаров</span><select value={sort} onChange={(event) => setSort(event.target.value)}><option value="featured">Сначала избранное</option><option value="price-asc">Сначала дешевле</option><option value="price-desc">Сначала дороже</option><option value="rating">По рейтингу</option></select></label>
            </div>
          </div>
          <p className="results-line">ПОКАЗАНО {String(filteredProducts.length).padStart(2, '0')} / {String(products.length).padStart(2, '0')} <span>Выбрано в избранное: {favorites.size}</span></p>
          {filteredProducts.length ? <div className="products-grid">{filteredProducts.map((item) => <ProductCard key={item.id} product={item} favorite={favorites.has(item.id)} compared={compared.has(item.id)} onFavorite={(id) => toggleSet(setFavorites, favorites, id)} onCompare={(id) => toggleSet(setCompared, compared, id)} onAdd={addToCart} onQuickView={setSelectedProduct} />)}</div> : <div className="empty-state"><span>∅</span><h3>Ничего не найдено</h3><p>Попробуйте другое название или категорию.</p><button className="button button--outline" onClick={() => { setQuery(''); setCategory('Все'); }}>Сбросить фильтры</button></div>}
          {comparedProducts.length > 0 && <div className="compare-panel"><div className="compare-panel__heading"><div><p className="eyebrow">QUICK COMPARISON</p><h3>Сравнение <span>{comparedProducts.length}</span></h3></div><button className="text-button" type="button" onClick={() => setCompared(new Set())}>Очистить ×</button></div><div className="table-scroll" role="region" aria-label="Таблица сравнения выбранных товаров" tabIndex="0"><table><caption className="sr-only">Сравнение товаров FBR</caption><thead><tr><th scope="col">Модель</th>{comparedProducts.map((item) => <th scope="col" key={item.id}>{item.name}</th>)}</tr></thead><tbody><tr><th scope="row">Цена</th>{comparedProducts.map((item) => <td key={item.id}>{formatPrice(calculateFinalPrice(item.price, item.discountPercent))}</td>)}</tr><tr><th scope="row">Рейтинг</th>{comparedProducts.map((item) => <td key={item.id}>{item.rating.toFixed(1)} / 5</td>)}</tr><tr><th scope="row">Статус</th>{comparedProducts.map((item) => <td key={item.id}>{getProductStatus(item)}</td>)}</tr></tbody></table></div></div>}
        </section>

        <section className="manifesto" id="about" aria-labelledby="manifesto-title">
          <div className="manifesto__index">FBR<br />/ 001</div><div className="manifesto__copy"><p className="eyebrow">02 — OUR POINT OF VIEW</p><h2 id="manifesto-title">Не просто<br /><span>гаджеты.</span><br />Личные объекты.</h2><p>Мы ищем баланс между точной инженерией и эмоциональным дизайном. Каждая вещь в коллекции создана, чтобы работать безупречно и выглядеть так, будто прибыла из следующего десятилетия.</p><a className="text-link" href="#contact">Связаться с нами <span aria-hidden="true">↗</span></a></div>
          <div className="manifesto__orb" aria-hidden="true"><div className="orb-ring"></div><div className="orb-core">F<br />B<br />R</div><span className="orb-caption">FORM / FUNCTION / FUTURE</span></div>
        </section>

        <section className="features section-wrap" aria-labelledby="features-title"><div className="section-heading section-heading--compact"><div><p className="eyebrow">03 — THE FBR STANDARD</p><h2 id="features-title">Создано с<br /><span>намерением.</span></h2></div></div><div className="feature-grid"><article><span>01</span><h3>Честные материалы</h3><p>Алюминий, стекло и тактильные поверхности вместо лишнего декора.</p></article><article><span>02</span><h3>Технологии на службе</h3><p>Понятные функции, продуманные детали и поддержка после покупки.</p></article><article><span>03</span><h3>Доставка без ожиданий</h3><p>Бережно упаковываем заказ и отправляем с отслеживанием.</p></article></div></section>

        <section className="contact section-wrap" id="contact" aria-labelledby="contact-title"><div className="contact__copy"><p className="eyebrow">04 — STAY CONNECTED</p><h2 id="contact-title">Есть вопрос?<br /><span>Мы рядом.</span></h2><p>Подскажем с выбором, поможем оформить заказ или просто расскажем о коллекции.</p><a href="mailto:hello@fbr.store" className="text-link">hello@fbr.store <span aria-hidden="true">↗</span></a><p className="contact__small">Ответим в течение одного рабочего дня</p></div><form className="contact-form" onSubmit={(event) => { event.preventDefault(); if (event.currentTarget.reportValidity()) { event.currentTarget.reset(); showToast('Спасибо! Мы скоро напишем вам.'); } }}><label>Ваше имя<input name="name" autoComplete="name" required minLength="2" placeholder="Как к вам обращаться?" /></label><label>E-mail<input name="email" type="email" autoComplete="email" required placeholder="you@example.com" /></label><label>Сообщение<textarea name="message" rows="3" required minLength="8" placeholder="Расскажите, чем можем помочь"></textarea></label><button className="button button--primary" type="submit">Отправить сообщение <span aria-hidden="true">↗</span></button><p className="form-note">Нажимая «Отправить», вы соглашаетесь на обработку данных для ответа на запрос.</p></form></section>
      </main>

      <footer className="site-footer"><a className="brand" href="#top"><span className="brand__symbol">✳</span><span>FBR<span className="brand__dot">.</span></span></a><p>DESIGNED FOR TOMORROW · © 2026</p><a href="#top" className="footer-top">НАВЕРХ ↑</a></footer>

      <dialog className="cart-dialog" ref={cartDialog} onClose={() => setCartOpen(false)} aria-labelledby="cart-title">
        <div className="dialog-head"><div><p className="eyebrow">YOUR SELECTION</p><h2 id="cart-title">Корзина <span>({cartCount})</span></h2></div><button className="icon-button dialog-close" type="button" aria-label="Закрыть корзину" onClick={() => cartDialog.current?.close()}>×</button></div>
        {orderSent ? <div className="empty-state"><span>✳</span><h3>Спасибо за заказ!</h3><p>Это демонстрационный магазин — заказ никуда не отправлен.</p><button className="button button--outline" type="button" onClick={() => { setOrderSent(false); cartDialog.current?.close(); }}>Продолжить покупки</button></div> : cartItems.length ? <><div className="cart-items">{cartItems.map(({ product, quantity }) => <article className="cart-item" key={product.id}><img src={product.imageSmall} alt={product.alt} width="120" height="90" /><div className="cart-item__details"><h3>{product.name}</h3><p>{formatPrice(calculateFinalPrice(product.price, product.discountPercent))}</p><div className="quantity-control"><button type="button" aria-label={`Уменьшить количество ${product.name}`} onClick={() => changeQuantity(product.id, -1)}>−</button><span>{quantity}</span><button type="button" aria-label={`Увеличить количество ${product.name}`} onClick={() => changeQuantity(product.id, 1)}>+</button></div></div><button className="remove-button" type="button" aria-label={`Удалить ${product.name} из корзины`} onClick={() => setCart((current) => { const next = { ...current }; delete next[product.id]; return next; })}>×</button></article>)}</div><div className="cart-total"><span>Итого</span><strong>{formatPrice(cartTotal)}</strong></div><form className="checkout-form" onSubmit={submitOrder}><label>Имя<input name="checkout-name" autoComplete="name" required minLength="2" placeholder="Ваше имя" /></label><label>E-mail<input name="checkout-email" type="email" autoComplete="email" required placeholder="you@example.com" /></label><button className="button button--primary" type="submit">Оформить заказ <span aria-hidden="true">↗</span></button><p className="form-note">Демо: данные не отправляются на сервер.</p></form></> : <div className="empty-state"><span>∅</span><h3>Пока пусто</h3><p>Добавьте объект, который вам понравился.</p><button className="button button--outline" type="button" onClick={() => cartDialog.current?.close()}>Вернуться в каталог</button></div>}
      </dialog>

      <dialog className="quick-dialog" ref={productDialog} onClose={() => setSelectedProduct(null)} aria-labelledby="quick-title">
        {selectedProduct && <><button className="icon-button dialog-close" type="button" aria-label="Закрыть карточку товара" onClick={() => productDialog.current?.close()}>×</button><div className="quick-view"><picture><source media="(max-width: 640px)" srcSet={selectedProduct.imageSmall} /><img src={selectedProduct.image} srcSet={`${selectedProduct.imageSmall} 480w, ${selectedProduct.image} 960w`} sizes="(max-width: 640px) 90vw, 45vw" alt={selectedProduct.alt} width="960" height="720" /></picture><div><p className="eyebrow">{selectedProduct.category} · ★ {selectedProduct.rating.toFixed(1)}</p><h2 id="quick-title">{selectedProduct.name}</h2><p>{selectedProduct.description}</p><p className="quick-price">{formatPrice(calculateFinalPrice(selectedProduct.price, selectedProduct.discountPercent))}</p><button className="button button--primary" type="button" disabled={!selectedProduct.available} onClick={() => { addToCart(selectedProduct); productDialog.current?.close(); }}>Добавить в корзину ↗</button></div></div></>}
      </dialog>

      <div className="chat-widget">
        {chatOpen && <section className="chat-panel" aria-labelledby="chat-title"><div className="chat-panel__head"><div><span className="status-dot"></span><h2 id="chat-title">FBR assistant</h2><p>Обычно отвечает сразу</p></div><button className="icon-button" type="button" aria-label="Закрыть чат" onClick={() => setChatOpen(false)}>×</button></div><div className="chat-messages" aria-live="polite">{chatMessages.map((message, index) => <p className={`chat-message chat-message--${message.from}`} key={index}>{message.text}</p>)}</div><form className="chat-form" onSubmit={sendChat}><label className="sr-only" htmlFor="chat-input">Ваше сообщение</label><input id="chat-input" value={chatInput} onChange={(event) => setChatInput(event.target.value)} placeholder="Напишите сообщение…" /><button className="icon-button" type="submit" aria-label="Отправить сообщение">↗</button></form></section>}
        <button className="chat-launcher" type="button" aria-expanded={chatOpen} aria-label={chatOpen ? 'Свернуть чат поддержки' : 'Открыть чат поддержки'} onClick={() => setChatOpen(!chatOpen)}><span aria-hidden="true">{chatOpen ? '×' : '✳'}</span><span>{chatOpen ? 'Закрыть' : 'Есть вопросы?'}</span></button>
      </div>
      {toast && <div className="toast" role="status">{toast}</div>}
      <button className="scroll-top" type="button" aria-label="Вернуться наверх" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>↑</button>
    </div>
  );
}

export default App;
