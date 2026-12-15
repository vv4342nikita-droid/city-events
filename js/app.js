console.log('app.js підключено');
const events = [
  { title: 'Концерт симфонічного оркестру', category: 'Концерт' },
  { title: 'Виставка сучасного мистецтва', category: 'Виставка' },
  { title: 'Вистава «Лісова пісня»', category: 'Театр' },
  { title: 'Джазовий вечір у філармонії', category: 'Концерт' }
];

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