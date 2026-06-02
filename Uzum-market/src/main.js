import './style.css'

let products = document.querySelectorAll('.cart-btn')
products.forEach(products => {
    products.onclick = () => {
        window.location.href = "/buy/index.html"
    }
});

let fav = document.querySelector('.fav')
if (fav) fav.onclick = () => {
    window.location.href = "/favourite-product/index.html"
}

let basket = document.querySelector('.basket')
if (basket) basket.onclick = () => {
    window.location.href = "/buy/index.html"
}

let cart_btn = document.querySelectorAll('.product-image')
if (cart_btn.length) cart_btn.forEach(elem => {
    elem.onclick = () => {
        window.location.href = "/products/index.html"
    }
});

const API_PREFIX = "https://69fcafbe30ad0a6fd1c0017d.mockapi.io/favourite_list";
console.log(API_PREFIX);


const data = {
    favorite: {
        product: "tide",
        price: "230,000 сум"
    },
    favorite_list: []
};

let heart_btns = document.querySelectorAll('.heart-btn');

heart_btns.forEach(element => {
    element.addEventListener('click', () => {
        if (element.classList.contains('active')) {
            // Was active (filled), now removing — show empty heart
            element.innerHTML = '<img class="heart-btn" src="./src/assets/img/heart-act.png" alt="Empty">';
            element.classList.remove('active');
        } else {
            // Was inactive, now adding — show filled heart
            element.innerHTML = '<img class="heart-btn" src="./src/assets/img/Vector.png" alt="Filled">';
            element.classList.add('active');
        }
    });
});

async function loadFavs() {
    const container = document.querySelector('.favorites-container');
    if (!container) return;
    const res = await fetch('https://69fcafbe30ad0a6fd1c0017d.mockapi.io/favourite_list');
    const data = await res.json();

    container.innerHTML = data.map(item => `
    <div class="product-card">
        <div class="image-wrapper">
             <img src="${item.img}" class="product-image">
        </div>
        <div class="product-info">
            <h3 class="product-name">${item.title}</h3>
            <span class="current-price">${item.price}</span>
        </div>
    </div>
`).join('');
}
loadFavs();

const heartBtns = document.querySelectorAll('.wishlist-btn');

heartBtns.forEach(btn => {
    btn.addEventListener('click', async (event) => {
        event.preventDefault();
        const card = btn.closest('.product-card');

        const productData = {
            title: card.querySelector('.product-name').textContent,
            price: card.querySelector('.current-price').textContent,
            img: card.querySelector('.product-image').src,
            type: 'favorite'
        };

        await fetch('https://69fcafbe30ad0a6fd1c0017d.mockapi.io/favourite_list', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(productData)
        });

    });
});

const items = [
    { name: 'Бытовая техника', count: 33 },
    { name: 'Электроника', count: 8 },
    { name: 'Одежда', count: 21 }
];

const input = document.getElementById('searchInput');
const dropdown = document.getElementById('dropdown');
const searchOverlay = document.getElementById('searchOverlay');

input.addEventListener('focus', () => {
    searchOverlay.style.display = 'block';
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

function render(list) {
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

searchOverlay.addEventListener('click', () => {
    searchOverlay.style.display = 'none';
    dropdown.style.display = 'none';
});
const TEST_CODE = "4563";
const $ = id => document.getElementById(id);

const phoneInput    = $('phoneInput');
const getCodeBtn    = $('getCodeBtn');
const phoneScreen   = $('phoneScreen');
const otpScreen     = $('otpScreen');
const successScreen = $('successScreen');
const otpBoxes      = [...document.querySelectorAll('.otp-box')];
const verifyBtn     = $('verifyBtn');
const resendBtn     = $('resendBtn');
const phoneError    = $('phoneError');
const otpError      = $('otpError');
const overlay       = $('overlay');

let timerInterval = null;
let loggedInPhone = null;

$('openLoginBtn').addEventListener('click', () => {
  overlay.classList.remove('hidden');
  overlay.style.animation = 'fadeIn .25s ease forwards';
  phoneInput.focus();
});

phoneInput.addEventListener('input', () => {
  let raw = phoneInput.value.replace(/\D/g, '');
  if (!raw.startsWith('998')) raw = '998' + raw;
  raw = raw.slice(0, 12);

  let fmt = '+998';
  if (raw.length > 3)  fmt += ' '  + raw.slice(3, 5);
  if (raw.length > 5)  fmt += ' '  + raw.slice(5, 8);
  if (raw.length > 8)  fmt += '-'  + raw.slice(8, 10);
  if (raw.length > 10) fmt += '-'  + raw.slice(10, 12);

  phoneInput.value = fmt;
  showMsg(phoneError, '', false);
});

function getDigits() { return phoneInput.value.replace(/\D/g, ''); }
function isValidPhone() { return getDigits().length === 12; }

function showMsg(el, text, isError = true) {
  el.textContent = text;
  el.className = `msg ${isError ? 'error' : 'success'} ${text ? 'visible' : ''}`;
}

function setLoading(btn, loading) {
  btn.classList.toggle('loading', loading);
  btn.disabled = loading;
}

getCodeBtn.addEventListener('click', () => {
  if (!isValidPhone()) {
    showMsg(phoneError, 'Введите корректный номер телефона');
    phoneInput.focus();
    return;
  }
  setLoading(getCodeBtn, true);
  setTimeout(() => {
    setLoading(getCodeBtn, false);
    showOtpScreen();
  }, 800);
});

function showOtpScreen() {
  $('phonePlaceholder').textContent = phoneInput.value;
  loggedInPhone = phoneInput.value;
  phoneScreen.classList.add('hidden');
  otpScreen.classList.add('active');
  otpBoxes.forEach(b => { b.value = ''; b.classList.remove('filled', 'error'); });
  verifyBtn.disabled = true;
  showMsg(otpError, '', false);
  otpBoxes[0].focus();
  startTimer();
}

$('backBtn').addEventListener('click', () => {
  otpScreen.classList.remove('active');
  phoneScreen.classList.remove('hidden');
  clearInterval(timerInterval);
});
otpBoxes.forEach((box, i) => {
  box.addEventListener('input', () => {
    box.value = box.value.replace(/\D/g, '').slice(-1);
    box.classList.toggle('filled', box.value !== '');
    box.classList.remove('error');
    showMsg(otpError, '', false);
    if (box.value && i < otpBoxes.length - 1) otpBoxes[i + 1].focus();
    verifyBtn.disabled = !otpBoxes.every(b => b.value);
  });

  box.addEventListener('keydown', e => {
    if (e.key === 'Backspace' && !box.value && i > 0) {
      otpBoxes[i - 1].value = '';
      otpBoxes[i - 1].classList.remove('filled');
      otpBoxes[i - 1].focus();
      verifyBtn.disabled = true;
    }
  });

  box.addEventListener('paste', e => {
    e.preventDefault();
    const pasted = (e.clipboardData || window.clipboardData).getData('text').replace(/\D/g, '');
    pasted.split('').slice(0, 4).forEach((ch, j) => {
      if (otpBoxes[j]) { otpBoxes[j].value = ch; otpBoxes[j].classList.add('filled'); }
    });
    verifyBtn.disabled = !otpBoxes.every(b => b.value);
  });
});

verifyBtn.addEventListener('click', () => {
  const entered = otpBoxes.map(b => b.value).join('');
  setLoading(verifyBtn, true);

  setTimeout(() => {
    if (entered === TEST_CODE) {
      clearInterval(timerInterval);
      otpScreen.classList.remove('active');
      successScreen.classList.add('active');

      setTimeout(() => {
        closeModal();
        updateNavbarLoggedIn(loggedInPhone);
      }, 1400);

    } else {
      otpBoxes.forEach(b => b.classList.add('error'));
      showMsg(otpError, `Неверный код. Правильный код: ${TEST_CODE}`);
      setLoading(verifyBtn, false);
      verifyBtn.disabled = false;
    }
  }, 600);
});

function updateNavbarLoggedIn(phone) {
  const loginBtn = $('openLoginBtn');
  loginBtn.classList.add('hidden');

  const userEl = document.createElement('div');
  userEl.className = 'nav-user visible';
  userEl.innerHTML = `
    <div class="nav-user-avatar">У</div>
    <span>${phone}</span>
  `;
  loginBtn.parentNode.insertBefore(userEl, loginBtn);
}

function startTimer() {
  let secs = 60;
  resendBtn.disabled = true;
  resendBtn.textContent = `Отправить снова (${secs}с)`;
  clearInterval(timerInterval);

  timerInterval = setInterval(() => {
    secs--;
    resendBtn.textContent = `Отправить снова (${secs}с)`;
    if (secs <= 0) {
      clearInterval(timerInterval);
      resendBtn.textContent = 'Отправить снова';
      resendBtn.disabled = false;
    }
  }, 1000);
}

resendBtn.addEventListener('click', () => {
  if (!resendBtn.disabled) startTimer();
});

function closeModal() {
  overlay.style.animation = 'fadeIn .2s ease reverse forwards';
  setTimeout(() => {
    overlay.classList.add('hidden');
    overlay.style.animation = '';
    phoneScreen.classList.remove('hidden');
    otpScreen.classList.remove('active');
    successScreen.classList.remove('active');
    phoneInput.value = '';
    otpBoxes.forEach(b => { b.value = ''; b.classList.remove('filled', 'error'); });
    showMsg(phoneError, '', false);
    showMsg(otpError, '', false);
    clearInterval(timerInterval);
  }, 200);
}

$('closeBtn').addEventListener('click', closeModal);

overlay.addEventListener('click', e => {
  if (e.target === overlay) closeModal();
});