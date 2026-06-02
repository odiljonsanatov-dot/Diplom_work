document.addEventListener('DOMContentLoaded', () => {

  const logo = document.querySelector(".logo");
  if (logo) logo.onclick = () => { window.location.href = "/uzum-market/index.html"; };

  const fav = document.querySelector('.fav');
  if (fav) fav.onclick = () => { window.location.href = "/favourite-product/index.html"; };

  const basket = document.querySelector('.basket');
  if (basket) basket.onclick = () => { window.location.href = "/buy/index.html"; };

  const minusBtn = document.querySelector('.qty-btn.minus');
  const plusBtn = document.querySelector('.qty-btn.plus');
  const qtyInput = document.querySelector('.qty-input');
  const priceDisplay = document.querySelector('.price-block .current-price');
  const basePrice = 230000;

  function updateTotalPrice(quantity) {
    if (priceDisplay) {
      priceDisplay.textContent = (quantity * basePrice).toLocaleString('ru-RU') + ' сум';
    }
  }

  if (minusBtn && plusBtn && qtyInput) {
    plusBtn.addEventListener('click', () => {
      let value = parseInt(qtyInput.value) || 1;
      if (value < 10) {
        qtyInput.value = ++value;
        updateTotalPrice(value);
      } else {
        alert("Максимальное количество для заказа — 10 шт.");
      }
    });

    minusBtn.addEventListener('click', () => {
      let value = parseInt(qtyInput.value) || 1;
      if (value > 1) {
        qtyInput.value = --value;
        updateTotalPrice(value);
      }
    });

    qtyInput.addEventListener('change', () => {
      let value = parseInt(qtyInput.value);
      if (isNaN(value) || value < 1) value = 1;
      else if (value > 10) {
        value = 10;
        alert("Максимальное количество для заказа — 10 шт.");
      }
      qtyInput.value = value;
      updateTotalPrice(value);
    });
  }

  // Add to Cart — single handler with basket counter update
  const addToCartBtn = document.querySelector('.add-to-cart');
  if (addToCartBtn) {
    addToCartBtn.addEventListener('click', () => {
      const quantity = qtyInput ? parseInt(qtyInput.value) || 1 : 1;
      const productName = document.querySelector('.product-title')?.textContent;

      console.log(`Добавлено в корзину: ${productName} — ${quantity} шт.`);

      const originalText = addToCartBtn.textContent;
      addToCartBtn.textContent = 'Добавлено!';
      addToCartBtn.style.background = '#00c853';

      const basketSpan = document.querySelector('.basket span');
      if (basketSpan) {
        basketSpan.innerHTML = `<strong>(${quantity})</strong>`;
      }

      setTimeout(() => {
        addToCartBtn.textContent = originalText;
        addToCartBtn.style.background = '#7000ff';
      }, 2000);

      const product = {
        title: productName,
        price: priceDisplay?.innerText,
        quantity,
        id: Date.now()
      };

      fetch('https://69fcafbe30ad0a6fd1c0017d.mockapi.io/favourite_list', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(product)
      }).catch(err => console.error("Ошибка сети:", err));
    });
  }

  // Add to Favourites — single handler with full style update
  const addToFavBtn = document.querySelector('.add-to-favorites');
  if (addToFavBtn) {
    addToFavBtn.addEventListener('click', () => {
      addToFavBtn.classList.toggle('active');
      if (addToFavBtn.classList.contains('active')) {
        addToFavBtn.textContent = '❤️ В избранном';
        addToFavBtn.style.color = '#7000ff';
        addToFavBtn.style.backgroundColor = '#f3e8ff';
        addToFavBtn.style.borderColor = '#7000ff';
      } else {
        addToFavBtn.textContent = 'Добавить в избранное';
        addToFavBtn.style.color = '#7000ff';
        addToFavBtn.style.backgroundColor = '#ffffff';
        addToFavBtn.style.borderColor = '#7000ff';
      }
    });
  }

  // Live Search
  const searchInput = document.getElementById('searchInput');
  const dropdown = document.getElementById('dropdown');
  const overlay = document.getElementById('overlay');

  if (searchInput && dropdown && overlay) {
    const items = [
      { name: 'Бытовая техника', count: 33 },
      { name: 'Электроника', count: 8 },
      { name: 'Одежда', count: 21 }
    ];

    function renderDropdown(list) {
      if (list.length === 0) {
        dropdown.style.display = 'none';
        return;
      }
      dropdown.innerHTML = list.map(item => `
        <li>
          <span>${item.name}</span>
          <span class="badge">${item.count} товара</span>
        </li>
      `).join('');
      dropdown.style.display = 'block';
    }

    searchInput.addEventListener('focus', () => {
      overlay.style.display = 'block';
    });

    searchInput.addEventListener('input', (e) => {
      const val = e.target.value.toLowerCase().trim();
      if (val.length > 0) {
        renderDropdown(items.filter(i => i.name.toLowerCase().includes(val)));
      } else {
        dropdown.style.display = 'none';
      }
    });

    overlay.addEventListener('click', () => {
      overlay.style.display = 'none';
      dropdown.style.display = 'none';
    });
  }

  const thumbs = document.querySelectorAll('.thumbnails-column .thumb');
  const mainImg = document.querySelector('.main-img');
  const dots = document.querySelectorAll('.pagination-dots .dot');
  const prevArrow = document.querySelector('.prev-arrow');
  const nextArrow = document.querySelector('.next-arrow');

  const images = Array.from(thumbs).map(t => t.querySelector('img')?.src).filter(Boolean);
 images
  let currentIndex = 0;

  function goTo(index) {
    if (!images.length) return;
    currentIndex = (index + images.length) % images.length;
    if (mainImg) mainImg.src = images[currentIndex];
    thumbs.forEach((t, i) => t.classList.toggle('active', i === currentIndex));
    dots.forEach((d, i) => d.classList.toggle('active', i === currentIndex));
  }

  thumbs.forEach((thumb, i) => {
    thumb.addEventListener('click', () => goTo(i));
  });

  if (prevArrow) prevArrow.addEventListener('click', () => goTo(currentIndex - 1));
  if (nextArrow) nextArrow.addEventListener('click', () => goTo(currentIndex + 1));

  dots.forEach((dot, i) => {
    dot.addEventListener('click', () => goTo(i));
  });

  goTo(0);
});