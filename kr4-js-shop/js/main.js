console.log('JavaScript подключён');
console.table(product);

function formatPrice(price) {
  if (!Number.isFinite(price) || price < 0) throw new TypeError('Цена должна быть неотрицательным числом.');
  return new Intl.NumberFormat('ru-RU', { style: 'currency', currency: 'RUB', maximumFractionDigits: 0 }).format(price);
}

function calculateDiscount(price, discountPercent) {
  if (!Number.isFinite(price) || price < 0) throw new TypeError('Цена должна быть неотрицательным числом.');
  if (!Number.isFinite(discountPercent) || discountPercent < 0 || discountPercent > 100) throw new RangeError('Скидка должна быть от 0 до 100%.');
  return price * discountPercent / 100;
}

function calculateFinalPrice(price, discountPercent) {
  return price - calculateDiscount(price, discountPercent);
}

function getProductStatus(item) {
  return item.isAvailable && item.price > 0 ? 'В наличии' : 'Нет в наличии';
}

function createProductSummary(item) {
  const finalPrice = calculateFinalPrice(item.price, item.discountPercent);
  return `${item.title}: ${formatPrice(finalPrice)}. Статус: ${getProductStatus(item)}.`;
}

const discountValue = calculateDiscount(product.price, product.discountPercent);
const finalPrice = calculateFinalPrice(product.price, product.discountPercent);
const canBuy = product.isAvailable && finalPrice > 0;
const productSummary = createProductSummary(product);
console.log('Арифметика:', { discountValue, finalPrice, priceWithDelivery: finalPrice + 500, halfPrice: finalPrice / 2, remainderExample: product.id % 2 });
console.log('Сравнения и логика:', { priceIsPositive: product.price > 0, discountIsSet: product.discountPercent !== 0, canBuy });
console.log('Скидка:', formatPrice(discountValue));
console.log('Итоговая цена:', formatPrice(finalPrice));
console.log('Статус:', getProductStatus(product));
console.log('Краткое описание:', productSummary);

const messageElement = document.querySelector('.js-message');
const productOutputElement = document.querySelector('.product-output');
if (messageElement) messageElement.textContent = 'JavaScript подключён корректно.';
if (productOutputElement) productOutputElement.textContent = productSummary;

const orderDialog = document.getElementById('order-dialog');
const closeDialogButton = document.getElementById('close-order-dialog');
const selectedProductInput = document.getElementById('selected-product');
const orderForm = document.getElementById('order-form');
const successMessage = document.getElementById('success-message');
if (orderDialog && selectedProductInput) {
  document.querySelectorAll('.product-card__button').forEach((button) => {
    button.addEventListener('click', () => {
      selectedProductInput.value = button.dataset.product || product.title;
      orderDialog.showModal();
    });
  });
}
if (closeDialogButton && orderDialog) closeDialogButton.addEventListener('click', () => orderDialog.close());
if (orderForm) {
  orderForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const fields = Array.from(orderForm.elements).filter((field) => field.willValidate);
    fields.forEach((field) => field.removeAttribute('aria-invalid'));
    if (!orderForm.checkValidity()) {
      fields.filter((field) => !field.checkValidity()).forEach((field) => field.setAttribute('aria-invalid', 'true'));
      orderForm.reportValidity();
      return;
    }
    if (successMessage) successMessage.hidden = false;
    orderForm.reset();
    if (orderDialog?.open) orderDialog.close();
  });
}
const scrollTopButton = document.getElementById('scroll-top-button');
if (scrollTopButton) scrollTopButton.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
