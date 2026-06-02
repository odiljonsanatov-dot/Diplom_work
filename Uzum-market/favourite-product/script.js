let logo = document.querySelector('.logo')
logo.onclick = () => {
  window.location.href = '/uzum-market/index.html';
}

let basket = document.querySelector('.basket')
basket.onclick = () => {
  window.location.href = '/buy/index.html';
}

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

getCodeBtn.addEventListener('click', async () => {
  if (!isValidPhone()) {
    showMsg(phoneError, 'Введите корректный номер телефона');
    phoneInput.focus();
    return;
  }

  setLoading(getCodeBtn, true);
  const rawPhone = getDigits();

  try {
    const response = await fetch('/api/send-otp', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ phone: rawPhone })
    });
    
    const data = await response.json();

    if (response.ok && data.success) {
      showOtpScreen();
    } else {
      showMsg(phoneError, data.error || 'Ошибка при отправке SMS');
    }
  } catch (err) {
    showMsg(phoneError, 'Не удалось связаться с сервером');
  } finally {
    setLoading(getCodeBtn, false);
  }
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

verifyBtn.addEventListener('click', async () => {
  const enteredCode = otpBoxes.map(b => b.value).join('');
  const rawPhone = getDigits();
  setLoading(verifyBtn, true);

  try {
    const response = await fetch('/api/verify-otp', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ phone: rawPhone, otp: enteredCode })
    });

    const data = await response.json();

    if (response.ok && data.success) {
      clearInterval(timerInterval);
      otpScreen.classList.remove('active');
      successScreen.classList.add('active');

      setTimeout(() => {
        closeModal();
        updateNavbarLoggedIn(loggedInPhone);
      }, 1400);
    } else {
      otpBoxes.forEach(b => b.classList.add('error'));
      showMsg(otpError, data.error || 'Неверный код.');
    }
  } catch (err) {
    showMsg(otpError, 'Ошибка подключения к серверу');
  } finally {
    setLoading(verifyBtn, false);
  }
});

function updateNavbarLoggedIn(phone) {
  const loginBtn = $('openLoginBtn');
  if (!loginBtn) return;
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

resendBtn.addEventListener('click', async () => {
  if (resendBtn.disabled) return;
  const rawPhone = getDigits();
  startTimer();
  try {
    await fetch('/api/send-otp', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ phone: rawPhone })
    });
  } catch (err) {
    showMsg(otpError, 'Не удалось отправить код повторно');
  }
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

// ── Search dropdown ──────────────────────────────────────────
const searchOverlay = document.getElementById('searchOverlay');
const searchInput   = document.getElementById('searchInput');
const dropdown      = document.getElementById('dropdown');

const searchItems = [
  { name: 'Бытовая техника', count: 33 },
  { name: 'Электроника',     count: 8  },
  { name: 'Одежда',          count: 21 }
];

if (searchInput) {
  searchInput.addEventListener('focus', () => {
    if (searchOverlay) searchOverlay.style.display = 'block';
  });

  searchInput.addEventListener('input', e => {
    const val = e.target.value.toLowerCase().trim();
    if (val.length > 0) {
      const filtered = searchItems.filter(i => i.name.toLowerCase().includes(val));
      renderDropdown(filtered);
    } else {
      dropdown.style.display = 'none';
    }
  });
}

function renderDropdown(list) {
  if (!list.length) { dropdown.style.display = 'none'; return; }
  dropdown.innerHTML = list.map(item => `
    <li>
      <span>${item.name}</span>
      <span class="badge">${item.count} товара</span>
    </li>
  `).join('');
  dropdown.style.display = 'block';
}

if (searchOverlay) {
  searchOverlay.addEventListener('click', () => {
    searchOverlay.style.display = 'none';
    if (dropdown) dropdown.style.display = 'none';
  });
}

async function loadFavs() {
  const container = document.querySelector('.favorites-container');
  if (!container) return;
  try {
    const res  = await fetch('https://69fcafbe30ad0a6fd1c0017d.mockapi.io/favourite_list');
    const data = await res.json();
    container.innerHTML = data.map(item => `
      <div class="product-card">
        <div class="image-wrapper">
          <img src="../src/assets/img/alisaImg.png" class="product-image" alt="${item.title}">
        </div>
        <div class="product-info">
          <h3 class="product-name">${item.title}</h3>
          <span class="current-price">${item.price}</span>
        </div>
      </div>
    `).join('');
  } catch (err) {
    console.error('Failed to load favourites:', err);
  }
}
loadFavs();