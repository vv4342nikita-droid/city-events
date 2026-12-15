const eventsContainer = document.querySelector('#events-list');
const eventsCount = document.querySelector('#events-count');

eventsContainer.innerHTML = '';

console.log('app.js підключено');
const events = [
  { title: 'Концерт симфонічного оркестру', category: 'Концерт' },
  { title: 'Виставка сучасного мистецтва', category: 'Виставка' },
  { title: 'Вистава «Лісова пісня»', category: 'Театр' },
  { title: 'Джазовий вечір у філармонії', category: 'Концерт' }
];
function renderEvents(list) {
  eventsContainer.innerHTML = '';

  for (const event of list) {
    const article = document.createElement('article');
    article.classList.add('card');
    article.dataset.category = event.category;

    if (event.category === 'Концерт') {
      article.classList.add('concert');
    } else if (event.category === 'Виставка') {
      article.classList.add('exhibition');
    } else if (event.category === 'Театр') {
      article.classList.add('theater');
    }

    const titleEl = document.createElement('h3');
    titleEl.textContent = event.title;

    const categoryEl = document.createElement('p');
    categoryEl.textContent = `Категорія: ${event.category}`;

    article.appendChild(titleEl);
    article.appendChild(categoryEl);
    eventsContainer.appendChild(article);
  
  }

  eventsCount.textContent = `Всього подій: ${list.length}`;
}

renderEvents(events);
console.log('Кількість подій:', events.length);
function describeCategory(event) {
  if (event.category === 'Концерт') {
    return `${event.title} — музична подія у філармонії`;
  } else if (event.category === 'Виставка') {
    return `${event.title} — експозиція в арт-галереї`;
  } else if (event.category === 'Театр') {
    return `${event.title} — сценічна вистава`;
  } else {
    return `${event.title} — культурна подія міста`;
  }
}

console.log(describeCategory(events[0]));
function showByCategory(list, category) {
  console.log(`Події категорії «${category}»:`);
  for (const item of list) {
    if (item.category === category) {
      console.log(`- ${item.title}`);
    }
  }
}

showByCategory(events, 'Концерт');
const shorten = (text, n) => (text.length > n ? text.slice(0, n) + '…' : text);

console.log('Скорочена назва:', shorten(events[0].title, 18));
const addEventForm = document.querySelector('#add-event-form');
const titleInput = document.querySelector('#event-title');
const categoryFilters = document.querySelector('#category-filters');

titleInput.addEventListener('input', () => {
  if (titleInput.validity.patternMismatch || titleInput.value.trim().length < 3) {
    titleInput.setCustomValidity('Назва події має містити щонайменше 3 символи.');
  } else {
    titleInput.setCustomValidity('');
  }
});
addEventForm.addEventListener('submit', (e) => {
  e.preventDefault();

  if (!addEventForm.checkValidity()) {
    addEventForm.reportValidity();
    return;
  }

  const formData = new FormData(addEventForm);
  const newEvent = {
    title: formData.get('title').trim(),
    category: formData.get('category'),
    date: formData.get('date')
  };

  events.push(newEvent);
  renderEvents(events);
  addEventForm.reset();
});
categoryFilters.addEventListener('click', (e) => {
  const button = e.target.closest('button');
  if (!button) return;

  const selectedCategory = button.dataset.category;

  if (selectedCategory === 'all') {
    renderEvents(events);
  } else {
    const filteredEvents = events.filter((event) => event.category === selectedCategory);
    renderEvents(filteredEvents);
  }
});     
const refreshButton = document.querySelector('#refresh-events');
const loadingStatus = document.querySelector('#loading-status');
const errorMessage = document.querySelector('#error-message');

async function loadPublicEvents(countryCode = 'UA') {
  loadingStatus.hidden = false;
  errorMessage.hidden = true;
  errorMessage.textContent = '';

  try {
    const response = await fetch(`https://date.nager.at/api/v3/PublicHolidays/2026/${countryCode}`);

    if (response.status === 404) {
      throw new Error('Дані про події не знайдено');
    }
    if (!response.ok) {
      throw new Error(`Помилка сервера: ${response.status}`);
    }

    const data = await response.json();
    const apiEvents = data.map((item) => ({
      title: `${item.localName} (${item.name})`,
      category: 'Концерт',
      date: item.date
    }));

    events.length = 0;
    events.push(...apiEvents);
    renderEvents(events);
  } catch (error) {
    errorMessage.textContent = error.message || 'Не вдалося завантажити дані з API.';
    errorMessage.hidden = false;
  } finally {
    loadingStatus.hidden = true;
  }
}

refreshButton.addEventListener('click', () => {
  loadPublicEvents('UA');
});

loadPublicEvents('XX');