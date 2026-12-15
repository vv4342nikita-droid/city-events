const { createApp, ref, computed } = Vue;

const EventCard = {
  props: {
    title: { type: String, required: true },
    category: { type: String, required: true },
    date: { type: String, required: true }
  },
  setup(props) {
    const categoryClass = computed(() => {
      if (props.category === 'Концерт') return 'concert';
      if (props.category === 'Виставка') return 'exhibition';
      if (props.category === 'Театр') return 'theater';
      return '';
    });

    const daysLeft = computed(() => {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const eventDate = new Date(props.date);
      eventDate.setHours(0, 0, 0, 0);
      const diffMs = eventDate - today;
      const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));

      if (diffDays > 0) return `Залишилось днів: ${diffDays}`;
      if (diffDays === 0) return 'Подія сьогодні!';
      return `Подія минула (${Math.abs(diffDays)} дн. тому)`;
    });

    return { categoryClass, daysLeft };
  },
  template: `
    <article class="card" :class="categoryClass" :data-category="category">
      <h3>{{ title }}</h3>
      <p>Категорія: {{ category }}</p>
      <p class="event-date">Дата: {{ date }}</p>
      <p><strong>{{ daysLeft }}</strong></p>
    </article>
  `
};
const app = createApp({
  components: { EventCard },
  setup() {
    const selectedCategory = ref('all');
    const newTitle = ref('');
    const newCategory = ref('Концерт');
    const newDate = ref('');

    const events = ref([
      { id: 1, title: 'Концерт симфонічного оркестру', category: 'Концерт', date: '2026-12-25' },
      { id: 2, title: 'Виставка сучасного мистецтва', category: 'Виставка', date: '2026-12-30' },
      { id: 3, title: 'Вистава «Лісова пісня»', category: 'Театр', date: '2027-01-10' },
      { id: 4, title: 'Джазовий вечір у філармонії', category: 'Концерт', date: '2027-01-18' }
    ]);

    const filteredEvents = computed(() => {
      if (selectedCategory.value === 'all') return events.value;
      return events.value.filter((event) => event.category === selectedCategory.value);
    });

    function addEvent() {
      const trimmed = newTitle.value.trim();
      if (trimmed.length < 3 || !newDate.value) return;

      events.value.push({
        id: Date.now(),
        title: trimmed,
        category: newCategory.value,
        date: newDate.value
      });

      newTitle.value = '';
      newDate.value = '';
    }

    return {
      selectedCategory,
      newTitle,
      newCategory,
      newDate,
      filteredEvents,
      addEvent
    };
  },
  template: `
    <div class="vue-controls">
      <div id="category-filters">
        <button type="button" @click="selectedCategory = 'all'">Усі</button>
        <button type="button" @click="selectedCategory = 'Концерт'">Концерт</button>
        <button type="button" @click="selectedCategory = 'Виставка'">Виставка</button>
        <button type="button" @click="selectedCategory = 'Театр'">Театр</button>
      </div>

      <form @submit.prevent="addEvent" style="margin: 16px 0;">
        <input type="text" v-model="newTitle" placeholder="Назва події (мін. 3 символи)" required minlength="3">
        <select v-model="newCategory">
          <option value="Концерт">Концерт</option>
          <option value="Виставка">Виставка</option>
          <option value="Театр">Театр</option>
        </select>
        <input type="date" v-model="newDate" required>
        <button type="submit">Додати подію</button>
      </form>
    </div>

    <div class="cards" id="events-list">
      <event-card
        v-for="event in filteredEvents"
        :key="event.id"
        :title="event.title"
        :category="event.category"
        :date="event.date"
      />
    </div>
    <p id="events-count">Всього подій: {{ filteredEvents.length }}</p>
  `
});

app.mount('#app');