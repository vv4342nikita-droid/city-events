const express = require('express');
const path = require('path');

const app = express();
const PORT = 3000;

app.use(express.static(path.join(__dirname)));

const events = [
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
  },
  {
    id: 5,
    name: 'Кінопоказ просто неба',
    location: 'ВДНГ, Київ',
    date: '2027-01-24',
    description: 'Показ кращих українських короткометражних фільмів.'
  }
];

app.get('/api/events', (req, res) => {
  res.json(events);
});

app.get('/api/events/:id', (req, res) => {
  const id = Number(req.params.id);
  const eventItem = events.find((ev) => ev.id === id);

  if (!eventItem) {
    return res.status(404).json({ error: 'Подію не знайдено' });
  }

  res.json(eventItem);
});

app.listen(PORT, () => {
  console.log(`Сервер запущено: http://localhost:${PORT}`);
});