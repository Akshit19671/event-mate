const STORAGE_KEY = 'event_mate_events_v1';
const SEED_EVENTS = [
  {
    id: 'evt-1',
    title: 'AI & WebGL Hackathon',
    category: 'Tech',
    date: '2026-04-12',
    location: 'Chitkara University Auditorium',
    description: '24-hour student build sprint exploring Gemini API and Three.js.',
    rsvps: 42,
  },
  {
    id: 'evt-2',
    title: 'Global Exchange Cultural Night',
    category: 'Community',
    date: '2026-05-03',
    location: 'Campus Amphitheater',
    description: 'Celebrating international collaboration and student stories.',
    rsvps: 68,
  },
  {
    id: 'evt-3',
    title: 'Computer Networks Workshop',
    category: 'Workshop',
    date: '2026-05-18',
    location: 'Lab 304',
    description: 'Hands-on TCP/HTTP socket programming and Wireshark packet analysis.',
    rsvps: 31,
  },
];

let allEvents = [];
let activeCategory = 'All';
let useLocalFallback = window.location.hostname.includes('github.io');

function readLocal() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(SEED_EVENTS));
    return [...SEED_EVENTS];
  }
  return JSON.parse(raw);
}

function writeLocal(events) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(events));
}

async function loadEvents() {
  if (!useLocalFallback) {
    try {
      const res = await fetch('/api/events');
      if (!res.ok) throw new Error('API unavailable');
      allEvents = await res.json();
      renderEvents();
      return;
    } catch {
      useLocalFallback = true;
    }
  }
  allEvents = readLocal();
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
  if (useLocalFallback) {
    allEvents = readLocal().map((e) => (e.id === id ? { ...e, rsvps: e.rsvps + 1 } : e));
    writeLocal(allEvents);
    renderEvents();
    return;
  }
  await fetch(`/api/events/${id}/rsvp`, { method: 'POST' });
  await loadEvents();
};

window.deleteEvent = async (id) => {
  if (useLocalFallback) {
    allEvents = readLocal().filter((e) => e.id !== id);
    writeLocal(allEvents);
    renderEvents();
    return;
  }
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
  if (useLocalFallback) {
    allEvents = [{ id: `evt-${Date.now()}`, ...payload, rsvps: 1 }, ...readLocal()];
    writeLocal(allEvents);
    e.target.reset();
    renderEvents();
    return;
  }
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
