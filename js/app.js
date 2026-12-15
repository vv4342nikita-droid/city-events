const STORAGE_KEY = 'savedEvents';
const DB_NAME = 'CityEventsDB';
const DB_VERSION = 1;
const STORE_NAME = 'savedEvents';

const saveEventForm = document.querySelector('#save-event-form');
const eventsList = document.querySelector('#events-list');
const eventsCount = document.querySelector('#events-count');
const storageError = document.querySelector('#storage-error');

function showStorageError(message) {
  storageError.textContent = message;
  storageError.hidden = false;
}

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

async function migrateFromLocalStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const legacyItems = JSON.parse(raw);
    if (Array.isArray(legacyItems) && legacyItems.length > 0) {
      for (const item of legacyItems) {
        await addEventItem(item);
      }
    }
    localStorage.removeItem(STORAGE_KEY);
  } catch (error) {
    console.error('Помилка міграції з localStorage:', error);
  }
}

function renderSavedEvents(items) {
  eventsList.innerHTML = items.map((item) => `
    <article class="card">
      <h3>${item.name}</h3>
      <p>Локація: ${item.location}</p>
      <p class="event-date">Дата: ${item.date}</p>
      <button type="button" data-delete-id="${item.id}">Видалити</button>
    </article>
  `).join('');
  eventsCount.textContent = `Всього обраних подій: ${items.length}`;
}

async function refreshSavedEvents() {
  try {
    const items = await getAllEvents();
    renderSavedEvents(items);
  } catch (error) {
    showStorageError('Не вдалося зчитати дані з IndexedDB.');
  }
}

saveEventForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const formData = new FormData(saveEventForm);
  const newItem = {
    id: Date.now(),
    name: formData.get('name').trim(),
    location: formData.get('location').trim(),
    date: formData.get('date')
  };

  try {
    await addEventItem(newItem);
    await refreshSavedEvents();
    saveEventForm.reset();
  } catch (error) {
    showStorageError('Помилка збереження події у IndexedDB.');
  }
});

eventsList.addEventListener('click', async (e) => {
  const deleteBtn = e.target.closest('[data-delete-id]');
  if (!deleteBtn) return;
  const idToDelete = Number(deleteBtn.dataset.deleteId);

  try {
    await deleteEventItem(idToDelete);
    await refreshSavedEvents();
  } catch (error) {
    showStorageError('Не вдалося видалити подію з IndexedDB.');
  }
});

(async function initStorage() {
  await migrateFromLocalStorage();
  await refreshSavedEvents();
})();