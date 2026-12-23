let allEvents = [];
let activeCategory = 'All';

async function loadEvents() {
  const res = await fetch('/api/events');
  allEvents = await res.json();
  renderEvents();
}

function renderEvents() {
  const list = document.getElementById('events-list');
  const filtered =
    activeCategory === 'All'
      ? allEvents
      : allEvents.filter((e) => e.category === activeCategory);

  list.innerHTML = filtered
    .map(
      (evt) => `
      <article class="card">
        <div class="evt-top">
          <h3>${evt.title}</h3>
          <span class="badge">${evt.category}</span>
        </div>
        <div class="evt-meta">${evt.date} &bull; ${evt.location}</div>
        <p>${evt.description}</p>
        <div class="evt-actions">
          <button onclick="rsvpEvent('${evt.id}')">RSVP (${evt.rsvps})</button>
          <button class="btn-del" onclick="deleteEvent('${evt.id}')">Remove</button>
        </div>
      </article>
    `
    )
    .join('');
}

window.rsvpEvent = async (id) => {
  await fetch(`/api/events/${id}/rsvp`, { method: 'POST' });
  await loadEvents();
};

window.deleteEvent = async (id) => {
  await fetch(`/api/events/${id}`, { method: 'DELETE' });
  await loadEvents();
};

document.getElementById('event-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const payload = {
    title: document.getElementById('title').value,
    category: document.getElementById('category').value,
    date: document.getElementById('date').value,
    location: document.getElementById('location').value,
    description: document.getElementById('description').value,
  };
  await fetch('/api/events', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  e.target.reset();
  await loadEvents();
});

document.getElementById('filters').addEventListener('click', (e) => {
  if (!e.target.dataset.cat) return;
  activeCategory = e.target.dataset.cat;
  document.querySelectorAll('#filters .pill').forEach((b) => b.classList.remove('active'));
  e.target.classList.add('active');
  renderEvents();
});

loadEvents();
