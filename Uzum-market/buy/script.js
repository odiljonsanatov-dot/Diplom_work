let logo = document.querySelector(".logo");
if (logo) {
  logo.onclick = () => {
    window.location.href = "/uzum-market/index.html";
  };
}

let fav = document.querySelector('.fav');
if (fav) {
  fav.onclick = () => {
    window.location.href = "/favourite-product/index.html";
  };
}

document.addEventListener('DOMContentLoaded', () => {
  const cartWrapper = document.querySelector('.cart-wrapper');
  const summaryTotal = document.querySelector('.summary-header');
  const summaryRows = document.querySelectorAll('.summary-row span:last-child');

  if (!cartWrapper) return;

  function updateItemPrice(el, base, count) {
    const newPrice = base * count;
    el.textContent = newPrice.toLocaleString('ru-RU');
  }

  function updateGrandTotal() {
    let total = 0;
    let itemCount = 0;
    const allItems = document.querySelectorAll('.cart-item');

    allItems.forEach(item => {
      const priceSpan = item.querySelector('.price-val');
      if (priceSpan) {
        const priceText = priceSpan.textContent;
        const price = parseInt(priceText.replace(/\D/g, '')) || 0;
        const countSpan = item.querySelector('.count');
        const count = countSpan ? (parseInt(countSpan.textContent) || 0) : 0;
        
        total += price;
        itemCount += count;
      }
    });

    if (summaryTotal) {
      summaryTotal.textContent = total.toLocaleString('ru-RU') + ' сум';
    }

    if (summaryRows && summaryRows[0]) {
      summaryRows[0].textContent = itemCount;
    }
  }

  cartWrapper.addEventListener('click', (e) => {
    const target = e.target;
    const item = target.closest('.cart-item');

    if (!item) return;

    const countSpan = item.querySelector('.count');
    const priceSpan = item.querySelector('.price-val');
    
    if (!countSpan || !priceSpan) return;

    const basePrice = parseInt(priceSpan.getAttribute('data-base-price')) || 0;
    let currentCount = parseInt(countSpan.textContent) || 1;

    if (target.classList.contains('plus')) {
      if (currentCount < 10) {
        currentCount++;
        countSpan.textContent = currentCount;
        updateItemPrice(priceSpan, basePrice, currentCount);
        updateGrandTotal();
      }
    }

    if (target.classList.contains('minus')) {
      if (currentCount > 1) {
        currentCount--;
        countSpan.textContent = currentCount;
        updateItemPrice(priceSpan, basePrice, currentCount);
        updateGrandTotal();
      }
    }

    if (target.classList.contains('delete-link')) {
      item.remove();
      updateGrandTotal();
    }
  });

  const checkoutBtn = document.querySelector('.checkout-btn');
  const orderModal = document.getElementById('orderModal');
  const closeModal = document.getElementById('closeModal');
  const finalCloseBtn = document.getElementById('finalCloseBtn');
  const checkoutForm = document.getElementById('checkoutForm');
  
  const orderStepForm = document.getElementById('orderStepForm');
  const orderStepSuccess = document.getElementById('orderStepSuccess');
  const modalTotalSum = document.getElementById('modalTotalSum');

  if (checkoutBtn && orderModal) {
    checkoutBtn.addEventListener('click', () => {
      const allItems = document.querySelectorAll('.cart-item');
      
      if (allItems.length === 0) {
        alert('Ваша корзина пуста!');
        return;
      }

      if (summaryTotal && modalTotalSum) {
        modalTotalSum.textContent = summaryTotal.textContent;
      }

      if (orderStepForm) orderStepForm.style.display = 'block';
      if (orderStepSuccess) orderStepSuccess.style.display = 'none';
      if (checkoutForm) checkoutForm.reset();

      orderModal.style.display = 'flex';
    });
  }

  if (closeModal && orderModal) {
    closeModal.addEventListener('click', () => {
      orderModal.style.display = 'none';
    });
  }

  if (checkoutForm) {
    checkoutForm.addEventListener('submit', (e) => {
      e.preventDefault();

      const itemsSection = document.querySelector('.items-section');
      if (itemsSection) {
        itemsSection.innerHTML = '<p style="text-align: center; color: #999; padding: 20px 0;">Корзина пуста</p>';
      }

      updateGrandTotal();

      if (orderStepForm) orderStepForm.style.display = 'none';
      if (orderStepSuccess) orderStepSuccess.style.display = 'block';
    });
  }

  if (finalCloseBtn && orderModal) {
    finalCloseBtn.addEventListener('click', () => {
      orderModal.style.display = 'none';
    });
  }

  if (orderModal) {
    orderModal.addEventListener('click', (e) => {
      if (e.target === orderModal) {
        orderModal.style.display = 'none';
      }
    });
  }

  updateGrandTotal();
});

const items = [
  { name: 'Бытовая техника', count: 33 },
  { name: 'Электроника', count: 8 },
  { name: 'Одежда', count: 21 }
];

const input = document.getElementById('searchInput');
const dropdown = document.getElementById('dropdown');
const overlay = document.getElementById('overlay');

if (input && overlay && dropdown) {
  input.addEventListener('focus', () => {
    overlay.style.display = 'block';
  });

  input.addEventListener('input', (e) => {
    const val = e.target.value.toLowerCase().trim();

    if (val.length > 0) {
      const filtered = items.filter(i => i.name.toLowerCase().includes(val));
      render(filtered);
    } else {
      dropdown.style.display = 'none';
    }
  });

  overlay.addEventListener('click', () => {
    overlay.style.display = 'none';
    dropdown.style.display = 'none';
  });
}

function render(list) {
  if (!dropdown) return;
  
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

let productImages = document.querySelectorAll('.product-img');
productImages.forEach(img => {
  img.onclick = () => {
    window.location.href = '../products/index.html';
  };
});