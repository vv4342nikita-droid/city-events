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