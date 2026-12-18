const DB_NAME = 'CityEventsDB';
const DB_VERSION = 1;
const STORE_NAME = 'savedEvents';

const appContainer = document.querySelector('#app');

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

const eventsCatalog = [
  {
    id: 1,
    name: 'Концерт симфонічного оркестру',
    location: 'Національна філармонія України',
    date: '2026-12-25',
    description: 'Вечір класичної музики. У програмі твори всесвітньо відомих композиторів.'
  },
  {
    id: 2,
    name: 'Виставка сучасного мистецтва',
    location: 'Мистецький Арсенал',
    date: '2026-12-30',
    description: 'Сучасні інсталяції, живопис та скульптури українських митців.'
  },
  {
    id: 3,
    name: 'Вистава «Лісова пісня»',
    location: 'Театр імені Івана Франка',
    date: '2027-01-10',
    description: 'Сучасна постановка класичної драми-феєрії Лесі Українки.'
  },
  {
    id: 4,
    name: 'Джазовий вечір у філармонії',
    location: 'Київська філармонія',
    date: '2027-01-18',
    description: 'Жива музика та імпровізації від провідних джазових виконавців.'
  }
];

function openDB() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = (event) => {
      const db = event.target.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function addEventItem(item) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).put(item);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

async function getAllEvents() {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly');
    const request = tx.objectStore(STORE_NAME).getAll();
    request.onsuccess = () => resolve(request.result || []);
    request.onerror = () => reject(request.error);
  });
}

async function deleteEventItem(id) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).delete(id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

function getCurrentPath() {
  const hash = location.hash.slice(1);
  return hash || '/';
}

function matchRoute(path) {
  if (path === '/') return { view: 'home' };
  if (path === '/saved') return { view: 'saved' };
  const eventMatch = path.match(/^\/events\/(\d+)$/);
  if (eventMatch) return { view: 'details', id: Number(eventMatch[1]) };
  return { view: 'notfound' };
}

function renderHome() {
  appContainer.innerHTML = `
    <section id="events">
      <h2>Найближчі події</h2>
      <div class="cards">
        ${eventsCatalog.map((ev) => `
          <article class="card">
            <h3>${escapeHtml(ev.name)}</h3>
            <p>Локація: ${escapeHtml(ev.location)}</p>
            <p class="event-date">Дата: ${escapeHtml(ev.date)}</p>
            <a href="#/events/${Number(ev.id)}" data-link>Детальніше</a>
          </article>
        `).join('')}
      </div>
    </section>
  `;
}

async function renderDetails(id) {
  const eventItem = eventsCatalog.find((ev) => ev.id === id);
  if (!eventItem) {
    renderNotFound();
    return;
  }

  const saved = await getAllEvents();
  const isSaved = saved.some((item) => item.id === eventItem.id);

  appContainer.innerHTML = `
    <section id="event-details">
      <a href="#/" data-link>← Назад до списку подій</a>
      <h2>${escapeHtml(eventItem.name)}</h2>
      <article class="card">
        <p><strong>Дата:</strong> ${escapeHtml(eventItem.date)}</p>
        <p><strong>Місце проведення:</strong> ${escapeHtml(eventItem.location)}</p>
        <p><strong>Опис:</strong> ${escapeHtml(eventItem.description)}</p>
        <button type="button" id="save-btn" ${isSaved ? 'disabled' : ''}>
          ${isSaved ? 'Вже у збережених' : 'Додати у збережені'}
        </button>
      </article>
    </section>
  `;

  const saveBtn = document.querySelector('#save-btn');
  if (saveBtn && !isSaved) {
    saveBtn.addEventListener('click', async () => {
      await addEventItem({
        id: eventItem.id,
        name: eventItem.name,
        location: eventItem.location,
        date: eventItem.date
      });
      saveBtn.textContent = 'Вже у збережених';
      saveBtn.disabled = true;
    });
  }
}

async function renderSaved() {
  const items = await getAllEvents();
  appContainer.innerHTML = `
    <section id="saved-events">
      <h2>Збережені події</h2>
      ${items.length === 0 ? '<p>Список збережених подій порожній.</p>' : `
        <div class="cards">
          ${items.map((item) => `
            <article class="card">
              <h3>${escapeHtml(item.name)}</h3>
              <p>Локація: ${escapeHtml(item.location)}</p>
              <p class="event-date">Дата: ${escapeHtml(item.date)}</p>
              <button type="button" data-delete-id="${Number(item.id)}">Видалити</button>
            </article>
          `).join('')}
        </div>
      `}
      <p>Всього збережених: ${items.length}</p>
    </section>
  `;

  appContainer.querySelectorAll('[data-delete-id]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      await deleteEventItem(Number(btn.dataset.deleteId));
      renderSaved();
    });
  });
}

function renderNotFound() {
  appContainer.innerHTML = `
    <section>
      <h2>404 — Сторінку не знайдено</h2>
      <p>Запитуваного маршруту не існує.</p>
      <a href="#/" data-link>Повернутися на головну</a>
    </section>
  `;
}

async function router() {
  const route = matchRoute(getCurrentPath());
  if (route.view === 'home') renderHome();
  else if (route.view === 'details') await renderDetails(route.id);
  else if (route.view === 'saved') await renderSaved();
  else renderNotFound();
}

window.addEventListener('hashchange', router);
window.addEventListener('DOMContentLoaded', () => {
  if (!location.hash) location.hash = '#/';
  router();
});