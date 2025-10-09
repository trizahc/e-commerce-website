// ---------- ADD TO CART FUNCTIONALITY ----------
const addToCartButtons = document.querySelectorAll('.add-to-cart');
addToCartButtons.forEach(button => {
  button.addEventListener('click', () => {
    const productCard = button.closest('.product-card');
    if (!productCard) return;

    const name = productCard.querySelector('h3').textContent;
    const priceText = productCard.querySelector('p').textContent;
    const priceMatch = priceText.match(/[\d\.]+/);
    const price = priceMatch ? parseFloat(priceMatch[0]) : 0;
    const image = productCard.querySelector('img').src;

    const product = { name, price, image, quantity: 1 };

    let cart = JSON.parse(localStorage.getItem('cart')) || [];

    const existing = cart.find(item => item.name === name);
    if (existing) {
      existing.quantity += 1;
    } else {
      cart.push(product);
    }

    localStorage.setItem('cart', JSON.stringify(cart));
    alert(`${name} added to cart!`);
  });
});

// ---------- DISPLAY CART ITEMS ----------
function displayCart() {
  const cartContainer = document.getElementById('cart-items');
  const totalElement = document.getElementById('cart-total');
  if (!cartContainer) return;

  const cart = JSON.parse(localStorage.getItem('cart')) || [];
  cartContainer.innerHTML = '';

  if (cart.length === 0) {
    cartContainer.innerHTML = '<p>Your cart is empty.</p>';
    if (totalElement) totalElement.textContent = '0.00';
    return;
  }

  let total = 0;
  cart.forEach((item, index) => {
    const validPrice = parseFloat(item.price) || 0;

    const itemDiv = document.createElement('div');
    itemDiv.classList.add('cart-item');
    itemDiv.innerHTML = `
      <img src="${item.image}" alt="${item.name}" width="80">
      <div>
        <h3>${item.name}</h3>
        <p>Price: $${validPrice.toFixed(2)}</p>
        <p>Quantity: ${item.quantity}</p>
        <button class="remove-btn" data-index="${index}">Remove</button>
      </div>
    `;
    cartContainer.appendChild(itemDiv);
    total += validPrice * item.quantity;
  });

  if (totalElement) totalElement.textContent = total.toFixed(2);

  document.querySelectorAll('.remove-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const index = e.target.dataset.index;
      cart.splice(index, 1);
      localStorage.setItem('cart', JSON.stringify(cart));
      displayCart();
    });
  });
}

displayCart();

// ---------- PAYMENT MODAL FUNCTIONALITY ----------
const modal = document.getElementById('payment-modal');
const checkoutBtn = document.getElementById('checkout');
const closeBtn = document.querySelector('.close-btn');
const paymentMethodSelect = document.getElementById('payment-method');
const confirmPaymentBtn = document.getElementById('confirm-payment');

// Open modal on checkout
if (checkoutBtn && modal) {
  checkoutBtn.addEventListener('click', () => {
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    if (cart.length === 0) {
      alert('Your cart is empty!');
      return;
    }
    modal.style.display = 'block';
  });
}

// Close modal
if (closeBtn) {
  closeBtn.addEventListener('click', () => {
    modal.style.display = 'none';
  });
}

// Hide/Show payment fields
if (paymentMethodSelect) {
  paymentMethodSelect.addEventListener('change', () => {
    document.querySelectorAll('.payment-details').forEach(div => {
      div.style.display = 'none';
    });
    const selected = paymentMethodSelect.value;
    if (selected) {
      document.getElementById(`${selected}-details`).style.display = 'block';
    }
  });
}

// Confirm payment
if (confirmPaymentBtn) {
  confirmPaymentBtn.addEventListener('click', () => {
    const selected = paymentMethodSelect.value;
    if (!selected) {
      alert('Please select a payment method.');
      return;
    }

    let valid = false;
    if (selected === 'mpesa') {
      const num = document.getElementById('mpesa-number').value.trim();
      if (num.match(/^07\d{8}$/)) valid = true;
      else alert('Enter a valid M-Pesa number.');
    } else if (selected === 'card') {
      const cardNum = document.getElementById('card-number').value.trim();
      const cvv = document.getElementById('cvv').value.trim();
      if (cardNum.length >= 12 && cvv.length === 3) valid = true;
      else alert('Please check your card details.');
    } else if (selected === 'paypal') {
      const email = document.getElementById('paypal-email').value.trim();
      if (email.includes('@')) valid = true;
      else alert('Enter a valid PayPal email.');
    }

    if (valid) {
      alert(`Payment successful via ${selected.toUpperCase()}! Thank you for shopping.`);
      localStorage.removeItem('cart');
      modal.style.display = 'none';
      displayCart();
    }
  });
}

// ---------- FILTERING & SORTING ----------
const categoryFilter = document.getElementById('filter-category');
const brandFilter = document.getElementById('filter-brand');
const sortSelect = document.getElementById('sort-products');
const productsContainer = document.getElementById('products-container');

function filterAndSortProducts() {
  const category = categoryFilter ? categoryFilter.value : '';
  const brand = brandFilter ? brandFilter.value : '';
  const sort = sortSelect ? sortSelect.value : '';

  let products = Array.from(productsContainer.querySelectorAll('.product-card'));

  // Filter
  products.forEach(prod => {
    const matchesCategory = !category || prod.dataset.category === category;
    const matchesBrand = !brand || prod.dataset.brand === brand;
    prod.style.display = matchesCategory && matchesBrand ? 'block' : 'none';
  });

  // Sort
  let visibleProducts = products.filter(p => p.style.display === 'block');
  if (sort === 'low-high') {
    visibleProducts.sort((a, b) => parseFloat(a.dataset.price) - parseFloat(b.dataset.price));
  } else if (sort === 'high-low') {
    visibleProducts.sort((a, b) => parseFloat(b.dataset.price) - parseFloat(a.dataset.price));
  } else if (sort === 'name') {
    visibleProducts.sort((a, b) => a.querySelector('h3').textContent.localeCompare(b.querySelector('h3').textContent));
  }

  visibleProducts.forEach(p => productsContainer.appendChild(p));
}

if (categoryFilter) categoryFilter.addEventListener('change', filterAndSortProducts);
if (brandFilter) brandFilter.addEventListener('change', filterAndSortProducts);
if (sortSelect) sortSelect.addEventListener('change', filterAndSortProducts);

// ---------- CONTACT FORM ----------
const contactForm = document.getElementById('contact-form');
if (contactForm) {
  contactForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const name = document.getElementById('name').value.trim();
    const email = document.getElementById('email').value.trim();
    const message = document.getElementById('message').value.trim();
    const feedback = document.getElementById('form-feedback');

    if (!name || !email || !message) {
      feedback.textContent = "Please fill in all fields.";
      feedback.style.color = "red";
      return;
    }

    const messages = JSON.parse(localStorage.getItem('messages')) || [];
    messages.push({ name, email, message, date: new Date().toLocaleString() });
    localStorage.setItem('messages', JSON.stringify(messages));

    feedback.textContent = "Thank you for contacting us! We’ll get back to you soon.";
    feedback.style.color = "green";
    contactForm.reset();
  });
}
