// Здесь храню текущий этап и выбранные данные, чтобы не терять их при возврате.
let step = 0;
let tariff = null;
let date = null;
let time = '';
const today = new Date();
today.setHours(0, 0, 0, 0);
let month = new Date(today.getFullYear(), today.getMonth(), 1);
const stages = document.querySelectorAll('.stage');
const steps = document.querySelectorAll('.step');
const tariffs = document.querySelectorAll('.tariff-choice');
const error = document.getElementById('stage-error');
const visitors = document.getElementById('visitors');
let count = 1;
const minus = document.getElementById('minus');
const plus = document.getElementById('plus');
// При каждом нажатии меняю число и пересчитываю заказ.
minus.addEventListener('click', () => { if (count > 1) count--; updateOrder(); });
plus.addEventListener('click', () => { count++; updateOrder(); });
const next = document.getElementById('continue');
const back = document.getElementById('back');
const form = document.getElementById('contacts-form');

// Обновляю правую карточку после каждого выбора.
function updateOrder() {
  visitors.textContent = count;
  minus.disabled = count === 1;
  document.getElementById('order-tariff').textContent = tariff ? tariff.dataset.name : '—';
  document.getElementById('order-price').textContent = tariff ? Number(tariff.dataset.price) * count + ' ₽' : '—';
  document.getElementById('order-date').textContent = date ? date.toLocaleDateString('ru-RU') : '—';
  document.getElementById('order-time').textContent = time || '—';
}
function showStep(number) {
  step = number;
  // Скрываю остальные блоки, но не удаляю их из HTML.
  stages.forEach((stage, i) => stage.hidden = i !== step);
  steps.forEach((button, i) => {
    button.disabled = i > step;
    if (i === step) button.setAttribute('aria-current', 'step');
    else button.removeAttribute('aria-current');
  });
  back.hidden = step === 0;
  next.textContent = step === 3 ? 'Подтвердить' : 'Продолжить →';
  error.textContent = '';
}
steps.forEach((button, i) => button.addEventListener('click', () => showStep(i)));
back.addEventListener('click', () => showStep(step - 1));

function chooseTariff(button) {
  tariff = button;
  tariffs.forEach(item => item.setAttribute('aria-pressed', item === button));
  // Количество сохраняю при смене тарифа. Цена за одного берётся из data-price.
  error.textContent = '';
  updateOrder();
}
tariffs.forEach(button => {
  button.setAttribute('aria-pressed', 'false');
  button.addEventListener('click', () => chooseTariff(button));
});
// Если пришла со страницы тарифов, беру выбранный тариф из адреса ссылки.
const selected = new URLSearchParams(location.search).get('tariff');
tariffs.forEach(button => { if (button.dataset.tariff === selected) chooseTariff(button); });

function drawCalendar() {
  const calendar = document.getElementById('calendar');
  calendar.innerHTML = '';
  document.getElementById('month').textContent = month.toLocaleDateString('ru-RU', {month:'long', year:'numeric'});
  // Сначала вывожу дни недели, потом пустые клетки до первого числа.
  ['пн','вт','ср','чт','пт','сб','вс'].forEach(day => {
    const label = document.createElement('span'); label.textContent = day; calendar.append(label);
  });
  const offset = (month.getDay() + 6) % 7;
  for (let i = 0; i < offset; i++) calendar.append(document.createElement('span'));
  const days = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  for (let day = 1; day <= days; day++) {
    const value = new Date(month.getFullYear(), month.getMonth(), day);
    const button = document.createElement('button');
    button.type = 'button'; button.className = 'choice'; button.textContent = day;
    button.disabled = value < today;
    button.setAttribute('aria-label', value.toLocaleDateString('ru-RU'));
    button.setAttribute('aria-pressed', date !== null && +date === +value);
    button.addEventListener('click', () => {
      if (!date || +date !== +value) time = '';
      date = value; error.textContent = ''; drawCalendar(); drawTimes(); updateOrder();
    });
    calendar.append(button);
  }
  document.getElementById('prev-month').disabled = month.getFullYear() === today.getFullYear() && month.getMonth() === today.getMonth();
}
document.getElementById('prev-month').addEventListener('click', () => { month.setMonth(month.getMonth()-1); drawCalendar(); });
document.getElementById('next-month').addEventListener('click', () => { month.setMonth(month.getMonth()+1); drawCalendar(); });
function drawTimes() {
  const times = document.getElementById('times'); times.innerHTML = '';
  // Оставляю именно те часы, которые есть в моём макете.
  ['10:00','11:00','12:00','14:00','15:00','16:00','17:00','18:00','19:00','20:00','21:00'].forEach(hour => {
    const button = document.createElement('button'); button.type = 'button'; button.className = 'choice p3'; button.textContent = hour;
    button.setAttribute('aria-pressed', time === hour);
    const now = new Date();
    if (date && +date === +today) button.disabled = Number(hour.slice(0,2)) <= now.getHours();
    button.addEventListener('click', () => { time = hour; error.textContent = ''; drawTimes(); updateOrder(); });
    times.append(button);
  });
}
// Проверяю каждое поле отдельно и пишу подсказку прямо под ним.
function validateContacts() {
  let valid = true;
  const name = document.getElementById('name');
  const phone = document.getElementById('phone');
  const email = document.getElementById('email');
  const checks = [
    [name, name.value.trim().length >= 2, 'Введите ваше имя (минимум 2 символа).'],
    [phone, /^\+?[\d\s()-]+$/.test(phone.value.trim()) && phone.value.replace(/\D/g,'').length >= 10 && phone.value.replace(/\D/g,'').length <= 15, 'Введите корректный номер телефона.'],
    [email, email.value.trim() !== '' && email.validity.valid, 'Введите корректную почту.']
  ];
  checks.forEach(([field, ok, message]) => {
    field.setAttribute('aria-invalid', !ok);
    field.setAttribute('aria-describedby', field.id + '-error');
    document.getElementById(field.id + '-error').textContent = ok ? '' : message;
    if (!ok) valid = false;
  });
  if (!valid) form.querySelector('[aria-invalid="true"]').focus();
  return valid;
}
form.addEventListener('input', event => {
  event.target.removeAttribute('aria-invalid');
  document.getElementById(event.target.id + '-error').textContent = '';
});
form.addEventListener('submit', event => { event.preventDefault(); next.click(); });
next.addEventListener('click', () => {
  if (step === 0 && !tariff) { error.textContent = 'Сначала выберите тариф.'; return; }
  if (step === 1 && !date) { error.textContent = 'Сначала выберите дату.'; return; }
  if (step === 2 && !time) { error.textContent = 'Сначала выберите время.'; return; }
  if (step < 3) { showStep(step + 1); return; }
  if (!validateContacts()) return;
  // Это учебная форма: данные не отправляю на сервер. Показываю результат поверх страницы.
  const modal = new bootstrap.Modal(document.getElementById('success'));
  modal.show();
});
drawCalendar(); drawTimes(); updateOrder(); showStep(0);
