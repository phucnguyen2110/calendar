// ============================================================
// NHẮC NGÀY QUAN TRỌNG — PWA App
// ============================================================

'use strict';

// --- HOLIDAYS (Vietnamese + International) ---
const HOLIDAYS = [
  { name: 'Tết Dương lịch', day: 1, month: 1, icon: '🎆', remindDays: 3 },
  { name: 'Ngày Quốc tế Phụ nữ', day: 8, month: 3, icon: '🌸', remindDays: 2 },
  { name: 'Ngày Quốc tế Lao động', day: 1, month: 5, icon: '✊', remindDays: 2 },
  { name: 'Ngày Quốc khánh Việt Nam', day: 2, month: 9, icon: '🇻🇳', remindDays: 3 },
  { name: 'Ngày Nhà giáo Việt Nam', day: 20, month: 11, icon: '📚', remindDays: 3 },
  { name: 'Ngày Valentine', day: 14, month: 2, icon: '💕', remindDays: 2 },
  { name: 'Ngày Quốc tế Thiếu nhi', day: 1, month: 6, icon: '🎈', remindDays: 2 },
  { name: 'Ngày Giải phóng miền Nam', day: 30, month: 4, icon: '🎉', remindDays: 2 },
  { name: 'Halloween', day: 31, month: 10, icon: '🎃', remindDays: 2 },
  { name: 'Giáng sinh', day: 25, month: 12, icon: '🎄', remindDays: 3 },
  { name: 'Đêm Giao thừa', day: 31, month: 12, icon: '🎆', remindDays: 2 },
];

// Lunar Tet approximation for coming years
const TET_DATES = {
  2025: { day: 29, month: 1 },
  2026: { day: 17, month: 2 },
  2027: { day: 6,  month: 2 },
  2028: { day: 26, month: 1 },
};

// --- STORAGE ---
const STORAGE_KEY = 'nnd_events_v1';
const NOTIFY_DISMISSED_KEY = 'nnd_notify_dismissed';

function loadEvents() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
  } catch { return []; }
}

function saveEvents(events) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(events));
}

// --- DATE HELPERS ---
function today() {
  const d = new Date();
  return { day: d.getDate(), month: d.getMonth() + 1, year: d.getFullYear() };
}

// Days until next occurrence of a recurring date (month/day), or a one-time event
function daysUntil(day, month, year = null) {
  const t = new Date();
  t.setHours(0, 0, 0, 0);

  if (year) {
    // One-time event with specific year
    const target = new Date(year, month - 1, day);
    target.setHours(0, 0, 0, 0);
    return Math.round((target - t) / 86400000);
  }

  // Recurring: find next occurrence
  const thisYear = new Date(t.getFullYear(), month - 1, day);
  thisYear.setHours(0, 0, 0, 0);
  if (thisYear >= t) {
    return Math.round((thisYear - t) / 86400000);
  }
  const nextYear = new Date(t.getFullYear() + 1, month - 1, day);
  nextYear.setHours(0, 0, 0, 0);
  return Math.round((nextYear - t) / 86400000);
}

function formatDate(day, month, year = null) {
  const months = ['Tháng 1','Tháng 2','Tháng 3','Tháng 4','Tháng 5','Tháng 6',
                  'Tháng 7','Tháng 8','Tháng 9','Tháng 10','Tháng 11','Tháng 12'];
  if (year) return `${day} ${months[month-1]}, ${year}`;
  return `${day} ${months[month-1]}`;
}

function todayLong() {
  const d = new Date();
  const days = ['Chủ Nhật','Thứ Hai','Thứ Ba','Thứ Tư','Thứ Năm','Thứ Sáu','Thứ Bảy'];
  const months = ['Tháng 1','Tháng 2','Tháng 3','Tháng 4','Tháng 5','Tháng 6',
                  'Tháng 7','Tháng 8','Tháng 9','Tháng 10','Tháng 11','Tháng 12'];
  return `${days[d.getDay()]}, ${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`;
}

function typeIcon(type) {
  const icons = {
    birthday: '🎂', anniversary: '💕', meeting: '📅',
    deadline: '⚡', other: '◈', holiday: ''
  };
  return icons[type] || '◈';
}

// --- UI HELPERS ---
let toastTimer;
function showToast(msg, type = '') {
  const el = document.getElementById('toast');
  clearTimeout(toastTimer);
  el.textContent = msg;
  el.className = 'toast show' + (type ? ' ' + type : '');
  toastTimer = setTimeout(() => { el.className = 'toast'; }, 3000);
}

function openModal(editId = null) {
  const overlay = document.getElementById('modal-overlay');
  const form = document.getElementById('event-form');
  document.getElementById('modal-title').textContent = editId ? 'Chỉnh sửa sự kiện' : 'Thêm sự kiện';
  form.reset();
  form.dataset.editId = editId || '';
  if (editId) {
    const ev = loadEvents().find(e => e.id === editId);
    if (ev) {
      document.getElementById('event-name').value = ev.name;
      document.getElementById('event-type').value = ev.type;
      document.getElementById('event-day').value = ev.day;
      document.getElementById('event-month').value = ev.month;
      if (ev.year) document.getElementById('event-year').value = ev.year;
      document.getElementById('event-remind').value = ev.remindDays || 7;
      document.getElementById('event-note').value = ev.note || '';
    }
  }
  overlay.style.display = 'flex';
  setTimeout(() => document.getElementById('event-name').focus(), 100);
}

function closeModal() {
  document.getElementById('modal-overlay').style.display = 'none';
}

// --- BUILD HOLIDAY LIST (add Tet dynamically) ---
function getHolidays() {
  const yr = new Date().getFullYear();
  const all = [...HOLIDAYS];
  const tet = TET_DATES[yr] || TET_DATES[yr - 1];
  if (tet) {
    all.unshift({ name: 'Tết Nguyên Đán', day: tet.day, month: tet.month, icon: '🧧', remindDays: 5 });
  }
  return all;
}

// --- RENDER ENGINE ---
function buildCard(event, daysLeft, options = {}) {
  const card = document.createElement('div');
  const typeClass = 'type-' + (event.type || 'other');
  const isToday = daysLeft === 0;
  const isUrgent = options.urgent;

  card.className = `event-card ${typeClass}${isUrgent ? ' urgent-card' : ''}${isToday ? ' today-card' : ''}`;
  card.setAttribute('role', 'article');
  card.style.animationDelay = (options.index || 0) * 0.05 + 's';

  const icon = event.icon || typeIcon(event.type);
  const dateStr = formatDate(event.day, event.month, event.year);

  let badgesHTML = '';
  if (isToday) {
    badgesHTML += `<span class="badge badge-today">HÔM NAY!</span>`;
  } else if (daysLeft > 0) {
    badgesHTML += `<span class="badge badge-days">${daysLeft} ngày nữa</span>`;
    if (daysLeft <= 1) badgesHTML += `<span class="badge badge-urgent">NGÀY MAI!</span>`;
  }
  if (options.isHoliday) badgesHTML += `<span class="badge badge-holiday">Ngày lễ</span>`;
  if (event.note) badgesHTML += `<span class="badge badge-note">"${event.note}"</span>`;

  const deleteBtn = !options.isHoliday
    ? `<button class="btn-delete" data-id="${event.id}" aria-label="Xóa sự kiện" title="Xóa">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>
        </svg>
      </button>`
    : '';

  card.innerHTML = `
    <div class="event-icon">${icon}</div>
    <div class="event-body">
      <div class="event-name">${escHtml(event.name)}</div>
      <div class="event-date-str">${dateStr}</div>
      <div class="event-badges">${badgesHTML}</div>
    </div>
    ${deleteBtn ? `<div class="event-actions">${deleteBtn}</div>` : ''}
  `;

  if (!options.isHoliday) {
    card.querySelector('.btn-delete')?.addEventListener('click', (e) => {
      e.stopPropagation();
      deleteEvent(event.id);
    });
    card.style.cursor = 'pointer';
    card.addEventListener('click', () => openModal(event.id));
  }

  return card;
}

function escHtml(str) {
  return String(str).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

// --- MAIN RENDER ---
function render() {
  const events = loadEvents();
  const holidays = getHolidays();

  // Today date display
  document.getElementById('today-date').textContent = todayLong();

  // --- Alerts (today + very urgent from personal events) ---
  const alertsList = document.getElementById('alerts-list');
  const alertsSection = document.getElementById('alerts-section');
  alertsList.innerHTML = '';
  const alerts = [];

  // Check personal events - today or within remind window
  events.forEach(ev => {
    const d = daysUntil(ev.day, ev.month, ev.year || null);
    const remind = ev.remindDays || 7;
    if (d === 0 || d === 1 || (d <= remind && d <= 2)) {
      alerts.push({ ev, daysLeft: d });
    }
  });

  // Check holidays for today and alert window
  holidays.forEach(h => {
    const d = daysUntil(h.day, h.month);
    if (d === 0 || d <= h.remindDays) {
      alerts.push({ ev: { ...h, id: 'h_' + h.day + '_' + h.month, type: 'holiday' }, daysLeft: d, isHoliday: true });
    }
  });

  // Sort alerts: today first, then by days
  alerts.sort((a, b) => a.daysLeft - b.daysLeft);

  if (alerts.length > 0) {
    alertsSection.style.display = '';
    alerts.forEach((a, i) => {
      alertsList.appendChild(buildCard(a.ev, a.daysLeft, { urgent: a.daysLeft <= 1, isHoliday: a.isHoliday, index: i }));
    });
  } else {
    alertsSection.style.display = 'none';
  }

  // --- Upcoming personal events (next 60 days, not already in alerts) ---
  const upcomingList = document.getElementById('upcoming-list');
  const emptyUpcoming = document.getElementById('empty-upcoming');
  upcomingList.innerHTML = '';

  const upcoming = events
    .map(ev => ({ ev, daysLeft: daysUntil(ev.day, ev.month, ev.year || null) }))
    .filter(x => x.daysLeft > 0 && x.daysLeft <= 60)
    .sort((a, b) => a.daysLeft - b.daysLeft);

  if (upcoming.length === 0) {
    upcomingList.appendChild(emptyUpcoming || createEmptyState('◈', 'Không có sự kiện trong 60 ngày tới'));
    if (emptyUpcoming) emptyUpcoming.style.display = '';
  } else {
    if (emptyUpcoming) emptyUpcoming.style.display = 'none';
    upcoming.forEach((u, i) => {
      upcomingList.appendChild(buildCard(u.ev, u.daysLeft, { index: i }));
    });
  }

  // --- Holidays list ---
  const holidaysList = document.getElementById('holidays-list');
  holidaysList.innerHTML = '';
  const sortedHolidays = holidays
    .map(h => ({ h, d: daysUntil(h.day, h.month) }))
    .sort((a, b) => a.d - b.d);

  sortedHolidays.forEach(({ h, d }, i) => {
    const card = buildCard(
      { ...h, id: 'h_' + h.day + '_' + h.month, type: 'holiday' },
      d,
      { isHoliday: true, index: i }
    );
    holidaysList.appendChild(card);
  });

  // --- My personal events (all) ---
  const myList = document.getElementById('my-events-list');
  const emptyPersonal = document.getElementById('empty-personal');
  myList.innerHTML = '';

  if (events.length === 0) {
    if (emptyPersonal) { emptyPersonal.style.display = ''; myList.appendChild(emptyPersonal); }
  } else {
    if (emptyPersonal) emptyPersonal.style.display = 'none';
    events
      .map(ev => ({ ev, daysLeft: daysUntil(ev.day, ev.month, ev.year || null) }))
      .sort((a, b) => a.daysLeft - b.daysLeft)
      .forEach(({ ev, daysLeft }, i) => {
        myList.appendChild(buildCard(ev, daysLeft, { index: i }));
      });
  }
}

function createEmptyState(icon, text) {
  const el = document.createElement('div');
  el.className = 'empty-state';
  el.innerHTML = `<div class="empty-icon">${icon}</div><p>${text}</p>`;
  return el;
}

// --- EVENT CRUD ---
function saveEvent(data) {
  const events = loadEvents();
  if (data.id) {
    const idx = events.findIndex(e => e.id === data.id);
    if (idx !== -1) events[idx] = data;
    else events.push(data);
  } else {
    data.id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    events.push(data);
  }
  saveEvents(events);
}

function deleteEvent(id) {
  const events = loadEvents().filter(e => e.id !== id);
  saveEvents(events);
  showToast('Đã xóa sự kiện', 'error');
  render();
}

// --- FORM SUBMIT ---
function handleFormSubmit(e) {
  e.preventDefault();
  const name = document.getElementById('event-name').value.trim();
  const day = parseInt(document.getElementById('event-day').value, 10);
  const month = parseInt(document.getElementById('event-month').value, 10);
  const year = parseInt(document.getElementById('event-year').value, 10) || null;
  const type = document.getElementById('event-type').value;
  const remindDays = parseInt(document.getElementById('event-remind').value, 10);
  const note = document.getElementById('event-note').value.trim();

  // Validation
  let valid = true;
  if (!name) { document.getElementById('event-name').classList.add('error'); valid = false; }
  else document.getElementById('event-name').classList.remove('error');
  if (!day || day < 1 || day > 31) { document.getElementById('event-day').classList.add('error'); valid = false; }
  else document.getElementById('event-day').classList.remove('error');
  if (!month || month < 1 || month > 12) { document.getElementById('event-month').classList.add('error'); valid = false; }
  else document.getElementById('event-month').classList.remove('error');

  if (!valid) { showToast('Vui lòng điền đầy đủ thông tin', 'error'); return; }

  const editId = document.getElementById('event-form').dataset.editId;
  const data = { id: editId || null, name, day, month, year, type, remindDays, note };
  saveEvent(data);
  closeModal();
  showToast(editId ? '✓ Đã cập nhật sự kiện' : '✓ Đã thêm sự kiện', 'success');
  render();
  scheduleNotificationsCheck();
}

// --- NOTIFICATIONS ---
async function requestNotificationPermission() {
  if (!('Notification' in window)) {
    showToast('Trình duyệt không hỗ trợ thông báo', 'error');
    return false;
  }
  if (Notification.permission === 'granted') return true;
  const result = await Notification.requestPermission();
  return result === 'granted';
}

function sendNotification(title, body, icon = 'icons/icon-192.png') {
  if (Notification.permission !== 'granted') return;
  try {
    new Notification(title, { body, icon, badge: icon, vibrate: [200, 100, 200] });
  } catch (ex) {
    // Some browsers require service worker for notifications
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.ready.then(reg => {
        reg.showNotification(title, { body, icon, badge: icon });
      }).catch(() => {});
    }
  }
}

function scheduleNotificationsCheck() {
  // Called on load and after save — fires notifications for today's reminders
  if (Notification.permission !== 'granted') return;

  const events = loadEvents();
  const holidays = getHolidays();
  const notified = JSON.parse(sessionStorage.getItem('nnd_notified') || '[]');

  const checks = [];

  events.forEach(ev => {
    const d = daysUntil(ev.day, ev.month, ev.year || null);
    const remind = ev.remindDays || 7;
    const key = `ev_${ev.id}_${d}`;
    if (!notified.includes(key)) {
      if (d === 0) {
        checks.push({ key, title: `🎉 Hôm nay: ${ev.name}!`, body: 'Đừng quên nhé!' });
      } else if (d === 1) {
        checks.push({ key, title: `⏰ Ngày mai: ${ev.name}`, body: 'Còn 1 ngày nữa!' });
      } else if (d === remind) {
        checks.push({ key, title: `📅 Nhắc nhở: ${ev.name}`, body: `Còn ${d} ngày nữa (${formatDate(ev.day, ev.month, ev.year)})` });
      }
    }
  });

  holidays.forEach(h => {
    const d = daysUntil(h.day, h.month);
    const key = `hol_${h.day}_${h.month}_${d}`;
    if (!notified.includes(key)) {
      if (d === 0) {
        checks.push({ key, title: `${h.icon} Hôm nay: ${h.name}!`, body: 'Chúc mừng ngày lễ!' });
      } else if (d <= h.remindDays && d > 0) {
        checks.push({ key, title: `${h.icon} Sắp tới: ${h.name}`, body: `Còn ${d} ngày nữa (${formatDate(h.day, h.month)})` });
      }
    }
  });

  checks.forEach(c => {
    sendNotification(c.title, c.body);
    notified.push(c.key);
  });
  sessionStorage.setItem('nnd_notified', JSON.stringify(notified));
}

// --- SERVICE WORKER REGISTRATION ---
async function registerSW() {
  if ('serviceWorker' in navigator) {
    try {
      await navigator.serviceWorker.register('sw.js');
    } catch (e) {
      console.warn('SW registration failed:', e);
    }
  }
}

// --- NOTIFY BANNER ---
function setupNotifyBanner() {
  const banner = document.getElementById('notify-banner');
  const dismissed = localStorage.getItem(NOTIFY_DISMISSED_KEY);

  if (dismissed || Notification.permission === 'granted' || !('Notification' in window)) return;

  banner.style.display = '';

  document.getElementById('btn-allow-notify').addEventListener('click', async () => {
    const granted = await requestNotificationPermission();
    banner.style.display = 'none';
    if (granted) {
      showToast('✓ Thông báo đã được bật!', 'success');
      scheduleNotificationsCheck();
    }
  });

  document.getElementById('btn-dismiss-notify').addEventListener('click', () => {
    banner.style.display = 'none';
    localStorage.setItem(NOTIFY_DISMISSED_KEY, '1');
  });
}

// --- INIT ---
function init() {
  // Today date
  document.getElementById('today-date').textContent = todayLong();

  // Render all
  render();

  // Event listeners
  document.getElementById('btn-add').addEventListener('click', () => openModal());
  document.getElementById('btn-add-inline').addEventListener('click', () => openModal());
  document.getElementById('modal-close').addEventListener('click', closeModal);
  document.getElementById('btn-cancel').addEventListener('click', closeModal);
  document.getElementById('modal-overlay').addEventListener('click', (e) => {
    if (e.target === e.currentTarget) closeModal();
  });
  document.getElementById('event-form').addEventListener('submit', handleFormSubmit);
  document.getElementById('btn-notify').addEventListener('click', async () => {
    const granted = await requestNotificationPermission();
    if (granted) {
      showToast('✓ Thông báo đã bật! Kiểm tra tin nhắn mới...', 'success');
      document.getElementById('notify-banner').style.display = 'none';
      scheduleNotificationsCheck();
    } else {
      showToast('Không thể bật thông báo', 'error');
    }
  });

  // Input error clear on typing
  ['event-name','event-day','event-month'].forEach(id => {
    document.getElementById(id).addEventListener('input', function() {
      this.classList.remove('error');
    });
  });

  // ESC key closes modal
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeModal();
  });

  // Notify banner
  setupNotifyBanner();

  // Service worker
  registerSW();

  // Schedule notification check
  scheduleNotificationsCheck();

  // Re-render every hour (in case day changes)
  setInterval(render, 3600000);
}

document.addEventListener('DOMContentLoaded', init);
