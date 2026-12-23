const EVENTS_KEY = 'event_mate_v2_events';
const TICKETS_KEY = 'event_mate_v2_tickets';
const SAVED_KEY = 'event_mate_v2_saved';

const SEED_EVENTS = [
  {
    id: 'evt-101',
    title: 'AI & WebGL Build Sprint 2027',
    category: 'Hackathon',
    date: '2027-01-18',
    time: '09:30 AM',
    location: 'Turing Auditorium, Chitkara University',
    host: 'Akshit & DSC Core',
    price: 'Free',
    capacity: 120,
    rsvps: 94,
    banner: 'indigo',
    description: 'A 24-hour intensive build sprint focused on Gemini API agents, real-time Three.js 3D interfaces, and high-craft shipping. Mentorship, API credits, and demo day prizes included.',
    agenda: ['09:30 AM — Check-in & Team Formation', '11:00 AM — Problem Statements & API Workshop', '06:00 PM — Mentor Checkpoints', '09:00 AM (Day 2) — Final Demos & Judging'],
  },
  {
    id: 'evt-102',
    title: 'Global Exchange Cultural Night',
    category: 'Community',
    date: '2027-01-25',
    time: '06:00 PM',
    location: 'Main Amphitheater, Campus Plaza',
    host: 'International Relations Office',
    price: 'Free',
    capacity: 200,
    rsvps: 148,
    banner: 'amber',
    description: 'Celebrating cross-cultural stories, food booths, music, and student experiences from partner universities including Telkom University, Indonesia.',
    agenda: ['06:00 PM — Opening Showcase', '07:00 PM — Exchange Scholar Fireside Chat', '08:00 PM — Acoustic Live Set & Food Tasting'],
  },
  {
    id: 'evt-103',
    title: 'Low-Level Networking & Wireshark Lab',
    category: 'Workshop',
    date: '2027-02-04',
    time: '02:00 PM',
    location: 'Systems Lab 304',
    host: 'ACM Systems Chapter',
    price: 'Free',
    capacity: 60,
    rsvps: 44,
    banner: 'emerald',
    description: 'Hands-on engineering workshop dissecting TCP handshakes, HTTP caching proxies, UDP datagrams, and live packet captures using Python sockets and Wireshark.',
    agenda: ['02:00 PM — Packet Capture Setup', '02:45 PM — Building a Caching Proxy in Python', '03:45 PM — Live Benchmark & Q&A'],
  },
  {
    id: 'evt-104',
    title: 'Design Systems & Interactive UX Night',
    category: 'Tech',
    date: '2027-02-12',
    time: '05:00 PM',
    location: 'Innovation Studio B2',
    host: 'Product Guild',
    price: 'Free',
    capacity: 80,
    rsvps: 57,
    banner: 'rose',
    description: 'From raw wireframes to production design tokens and interactive micro-prototypes. Bring your current portfolio or app for live design critiques.',
    agenda: ['05:00 PM — Talk: Designing Without Clutter', '05:45 PM — Live Critique Session', '06:45 PM — Networking Mixer'],
  },
  {
    id: 'evt-105',
    title: 'Founders & Student Builders Meetup',
    category: 'Networking',
    date: '2027-02-20',
    time: '04:00 PM',
    location: 'Incubation Hub Lounge',
    host: 'Startup Cell',
    price: 'Free',
    capacity: 50,
    rsvps: 39,
    banner: 'cyan',
    description: 'Connect with alumni engineers, indie makers, and student founders shipping real SaaS tools, AI workflows, and open-source libraries.',
    agenda: ['04:00 PM — Lightning Product Pitches', '05:00 PM — Open Roundtable & Hiring Leads'],
  },
  {
    id: 'evt-106',
    title: 'Applied Fuzzy Logic & AI Symposium',
    category: 'Tech',
    date: '2027-03-02',
    time: '10:30 AM',
    location: 'Seminar Hall C',
    host: 'AI Research Forum',
    price: 'Free',
    capacity: 100,
    rsvps: 61,
    banner: 'violet',
    description: 'Exploring interpretable AI, soft computing, Mamdani vs. Sugeno inference models, and healthcare risk modeling using real clinical datasets.',
    agenda: ['10:30 AM — Keynote: Interpretable Medical AI', '11:30 AM — Notebook Walkthrough & Evaluation', '12:30 PM — Poster Presentations'],
  },
];

let events = [];
let tickets = JSON.parse(localStorage.getItem(TICKETS_KEY) || '[]');
let saved = new Set(JSON.parse(localStorage.getItem(SAVED_KEY) || '[]'));
let activeCat = 'All';
let searchTerm = '';
let sortMode = 'date';
let useLocal = window.location.hostname.includes('github.io');

function toast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toast._t);
  toast._t = setTimeout(() => el.classList.remove('show'), 2400);
}

function readLocalEvents() {
  const raw = localStorage.getItem(EVENTS_KEY);
  if (!raw) {
    localStorage.setItem(EVENTS_KEY, JSON.stringify(SEED_EVENTS));
    return structuredClone(SEED_EVENTS);
  }
  return JSON.parse(raw);
}

function writeLocalEvents(data) {
  localStorage.setItem(EVENTS_KEY, JSON.stringify(data));
}

async function fetchEvents() {
  if (!useLocal) {
    try {
      const res = await fetch('/api/events');
      if (!res.ok) throw new Error();
      events = await res.json();
      renderAll();
      return;
    } catch {
      useLocal = true;
    }
  }
  events = readLocalEvents();
  renderAll();
}

function fmtMonthDay(dateStr) {
  const d = new Date(dateStr + 'T00:00:00');
  if (Number.isNaN(d.getTime())) return { mon: 'TBD', day: '--' };
  return {
    mon: d.toLocaleString('en', { month: 'short' }).toUpperCase(),
    day: String(d.getDate()).padStart(2, '0'),
  };
}

function makeQrSvg(seed) {
  let rects = '';
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  for (let r = 0; r < 7; r += 1) {
    for (let c = 0; c < 7; c += 1) {
      const corner = (r < 2 && c < 2) || (r < 2 && c > 4) || (r > 4 && c < 2);
      const on = corner || (((hash >> ((r * 7 + c) % 24)) & 1) === 1);
      if (on) rects += `<rect x="${c * 10 + 4}" y="${r * 10 + 4}" width="8" height="8" rx="1.5" fill="#08090f"/>`;
    }
  }
  return `<svg width="78" height="78" viewBox="0 0 78 78">${rects}</svg>`;
}

function downloadIcs(evt) {
  const dt = evt.date.replace(/-/g, '') + 'T100000Z';
  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'BEGIN:VEVENT',
    `SUMMARY:${evt.title}`,
    `DTSTART:${dt}`,
    `LOCATION:${evt.location}`,
    `DESCRIPTION:${evt.description}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
  a.download = `${evt.id}.ics`;
  a.click();
  toast('Calendar invite (.ics) downloaded');
}

function renderDiscover() {
  document.getElementById('hero-total-events').textContent = events.length;
  document.getElementById('hero-total-rsvps').textContent = events.reduce((a, e) => a + (e.rsvps || 0), 0);

  let list = events.filter((e) => {
    const matchCat = activeCat === 'All' ? true : activeCat === 'Saved' ? saved.has(e.id) : e.category === activeCat;
    const q = searchTerm.toLowerCase();
    const matchSearch = !q || e.title.toLowerCase().includes(q) || e.location.toLowerCase().includes(q) || (e.host || '').toLowerCase().includes(q);
    return matchCat && matchSearch;
  });

  if (sortMode === 'popular') list.sort((a, b) => b.rsvps - a.rsvps);
  else if (sortMode === 'seats') list.sort((a, b) => (b.capacity - b.rsvps) - (a.capacity - a.rsvps));
  else list.sort((a, b) => a.date.localeCompare(b.date));

  const grid = document.getElementById('events-grid');
  if (!list.length) {
    grid.innerHTML = '<div class="panel" style="grid-column:1/-1;text-align:center;"><h3>No matching events</h3><p class="muted">Try another search or category filter.</p></div>';
    return;
  }

  grid.innerHTML = list.map((evt) => {
    const { mon, day } = fmtMonthDay(evt.date);
    const pct = Math.min(100, Math.round(((evt.rsvps || 0) / (evt.capacity || 100)) * 100));
    const left = Math.max(0, (evt.capacity || 100) - (evt.rsvps || 0));
    const isSaved = saved.has(evt.id);
    return `
      <article class="evt-card" data-open-id="${evt.id}">
        <div class="banner banner-${evt.banner || 'indigo'}">
          <div class="date-chip"><span>${mon}</span><strong>${day}</strong></div>
          <button type="button" class="save-btn ${isSaved ? 'saved' : ''}" data-save-id="${evt.id}" title="Save event">${isSaved ? '&#9829;' : '&#9825;'}</button>
        </div>
        <div class="evt-body">
          <div class="evt-tags">
            <span class="cat-tag">${evt.category}</span>
            <span class="price-tag">${evt.price || 'Free'}</span>
          </div>
          <h3 class="evt-title">${evt.title}</h3>
          <div class="evt-meta">${evt.time || 'TBA'} &bull; ${evt.location}</div>
          <div class="evt-meta">Hosted by <strong>${evt.host || 'Event Mate'}</strong></div>
          <div class="evt-foot">
            <div class="cap-top"><span>${evt.rsvps} going</span><span>${left} seats left</span></div>
            <div class="cap-track"><div class="cap-fill" style="width:${pct}%"></div></div>
          </div>
        </div>
      </article>
    `;
  }).join('');
}

function renderTickets() {
  document.getElementById('ticket-count').textContent = tickets.length;
  const grid = document.getElementById('tickets-grid');
  if (!tickets.length) {
    grid.innerHTML = '<div class="panel" style="grid-column:1/-1;text-align:center;"><h3>No tickets claimed yet</h3><p class="muted">Open any event in Discover and claim your free digital pass.</p></div>';
    return;
  }
  grid.innerHTML = [...tickets].reverse().map((tk) => `
    <article class="ticket-card">
      <div class="ticket-left">
        <span class="cat-tag" style="width:fit-content;">CONFIRMED PASS</span>
        <h3>${tk.title}</h3>
        <div class="evt-meta">${tk.date} &bull; ${tk.time}</div>
        <div class="evt-meta">${tk.location}</div>
        <div class="evt-meta" style="margin-top:6px;">Attendee: <strong>${tk.attendee}</strong></div>
      </div>
      <div class="ticket-right">
        ${makeQrSvg(tk.code)}
        <span class="ticket-code">${tk.code}</span>
      </div>
    </article>
  `).join('');
}

function renderHostStudio() {
  const totalRsvps = events.reduce((a, e) => a + (e.rsvps || 0), 0);
  const totalCap = events.reduce((a, e) => a + (e.capacity || 100), 0) || 1;
  document.getElementById('kpi-events').textContent = events.length;
  document.getElementById('kpi-rsvps').textContent = totalRsvps;
  document.getElementById('kpi-fill').textContent = `${Math.round((totalRsvps / totalCap) * 100)}%`;
  document.getElementById('kpi-saved').textContent = saved.size;

  const byCat = {};
  events.forEach((e) => { byCat[e.category] = (byCat[e.category] || 0) + (e.rsvps || 0); });
  const maxVal = Math.max(1, ...Object.values(byCat));
  document.getElementById('category-chart').innerHTML = Object.entries(byCat).map(([cat, val]) => `
    <div>
      <div class="bar-row-top"><span>${cat}</span><strong>${val} RSVPs</strong></div>
      <div class="bar-track"><div class="bar-fill" style="width:${Math.round((val / maxVal) * 100)}%"></div></div>
    </div>
  `).join('');

  document.getElementById('host-table-body').innerHTML = events.map((e) => `
    <tr>
      <td><strong>${e.title}</strong></td>
      <td>${e.date}</td>
      <td>${e.rsvps}/${e.capacity}</td>
      <td style="white-space:nowrap;display:flex;gap:6px;">
        <button class="btn-sm" data-edit-id="${e.id}">Edit</button>
        <button class="btn-danger" data-del-id="${e.id}">Delete</button>
      </td>
    </tr>
  `).join('');
}

function renderAll() {
  renderDiscover();
  renderTickets();
  renderHostStudio();
}

function openDetail(id) {
  const evt = events.find((e) => e.id === id);
  if (!evt) return;
  const existing = tickets.find((t) => t.eventId === id);
  const agendaHtml = (evt.agenda && evt.agenda.length)
    ? `<div><h3 style="margin-bottom:8px;font-size:0.98rem;">Schedule &amp; Agenda</h3><ul class="agenda-list">${evt.agenda.map((a) => `<li>${a}</li>`).join('')}</ul></div>`
    : '';

  document.getElementById('detail-content').innerHTML = `
    <div class="banner banner-${evt.banner || 'indigo'}" style="height:170px;">
      <div class="date-chip"><span>${fmtMonthDay(evt.date).mon}</span><strong>${fmtMonthDay(evt.date).day}</strong></div>
    </div>
    <div class="detail-body">
      <div class="evt-tags">
        <span class="cat-tag">${evt.category}</span>
        <span class="price-tag">${evt.price || 'Free'}</span>
      </div>
      <h2 style="font-size:1.6rem;">${evt.title}</h2>
      <div class="evt-meta">${evt.date} at ${evt.time} &bull; ${evt.location}</div>
      <div class="evt-meta">Hosted by <strong>${evt.host}</strong> &bull; ${evt.rsvps}/${evt.capacity} registered</div>
      <p style="color:var(--muted);line-height:1.6;">${evt.description}</p>
      ${agendaHtml}
      <div style="display:flex;gap:10px;flex-wrap:wrap;padding-top:8px;border-top:1px solid var(--border);">
        <button class="btn-outline" id="btn-ics">Add to Calendar (.ics)</button>
        <button class="btn-outline" id="btn-share">Copy Event Link</button>
      </div>
      ${existing
        ? `<div class="panel" style="border-color:var(--emerald);"><strong style="color:var(--emerald);">You're registered!</strong> Ticket ID: <code>${existing.code}</code></div>`
        : `<form id="rsvp-form" style="display:flex;gap:10px;flex-wrap:wrap;padding-top:8px;">
            <input id="rsvp-name" placeholder="Your full name" required style="flex:1;min-width:180px;" />
            <button type="submit" class="btn-primary">Claim Free Ticket</button>
          </form>`}
    </div>
  `;

  document.getElementById('btn-ics').addEventListener('click', () => downloadIcs(evt));
  document.getElementById('btn-share').addEventListener('click', async () => {
    await navigator.clipboard.writeText(`${window.location.href.split('#')[0]}#${evt.id}`);
    toast('Event link copied!');
  });

  const rf = document.getElementById('rsvp-form');
  if (rf) {
    rf.addEventListener('submit', async (e) => {
      e.preventDefault();
      const attendee = document.getElementById('rsvp-name').value.trim();
      if (useLocal) {
        events = readLocalEvents().map((x) => (x.id === id ? { ...x, rsvps: Math.min(x.capacity, x.rsvps + 1) } : x));
        writeLocalEvents(events);
      } else {
        await fetch(`/api/events/${id}/rsvp`, { method: 'POST' });
        events = await (await fetch('/api/events')).json();
      }
      const code = `EM-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
      tickets.push({ code, eventId: id, title: evt.title, date: evt.date, time: evt.time, location: evt.location, attendee });
      localStorage.setItem(TICKETS_KEY, JSON.stringify(tickets));
      renderAll();
      openDetail(id);
      toast(`Ticket ${code} confirmed!`);
    });
  }

  document.getElementById('detail-modal').classList.add('open');
}

function openFormModal(evt = null) {
  document.getElementById('form-modal-title').textContent = evt ? 'Edit Event' : 'Host a New Event';
  document.getElementById('f-id').value = evt?.id || '';
  document.getElementById('f-title').value = evt?.title || '';
  document.getElementById('f-category').value = evt?.category || 'Tech';
  document.getElementById('f-banner').value = evt?.banner || 'indigo';
  document.getElementById('f-date').value = evt?.date || '2027-03-15';
  document.getElementById('f-time').value = evt?.time || '05:30 PM';
  document.getElementById('f-location').value = evt?.location || '';
  document.getElementById('f-capacity').value = evt?.capacity || 80;
  document.getElementById('f-host').value = evt?.host || 'Akshit';
  document.getElementById('f-price').value = evt?.price || 'Free';
  document.getElementById('f-desc').value = evt?.description || '';
  document.getElementById('f-agenda').value = (evt?.agenda || []).join('\n');
  document.getElementById('form-modal').classList.add('open');
}

// Event Listeners
document.querySelectorAll('.nav-tab').forEach((tab) => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.nav-tab').forEach((t) => t.classList.remove('active'));
    document.querySelectorAll('.view').forEach((v) => v.classList.remove('active'));
    tab.classList.add('active');
    document.getElementById(`view-${tab.dataset.view}`).classList.add('active');
  });
});

document.getElementById('logo-home').addEventListener('click', () => document.querySelector('[data-view="discover"]').click());
document.getElementById('search-input').addEventListener('input', (e) => { searchTerm = e.target.value; renderDiscover(); });
document.getElementById('sort-select').addEventListener('change', (e) => { sortMode = e.target.value; renderDiscover(); });
document.getElementById('category-filters').addEventListener('click', (e) => {
  if (!e.target.dataset.cat) return;
  activeCat = e.target.dataset.cat;
  document.querySelectorAll('#category-filters .chip').forEach((c) => c.classList.toggle('active', c === e.target));
  renderDiscover();
});

document.getElementById('events-grid').addEventListener('click', (e) => {
  const saveBtn = e.target.closest('[data-save-id]');
  if (saveBtn) {
    e.stopPropagation();
    const sid = saveBtn.dataset.saveId;
    if (saved.has(sid)) saved.delete(sid); else saved.add(sid);
    localStorage.setItem(SAVED_KEY, JSON.stringify([...saved]));
    renderAll();
    return;
  }
  const card = e.target.closest('[data-open-id]');
  if (card) openDetail(card.dataset.openId);
});

document.getElementById('host-table-body').addEventListener('click', async (e) => {
  const editId = e.target.dataset.editId;
  if (editId) { openFormModal(events.find((x) => x.id === editId)); return; }
  const delId = e.target.dataset.delId;
  if (delId) {
    if (useLocal) {
      events = readLocalEvents().filter((x) => x.id !== delId);
      writeLocalEvents(events);
    } else {
      await fetch(`/api/events/${delId}`, { method: 'DELETE' });
      events = await (await fetch('/api/events')).json();
    }
    renderAll();
    toast('Event removed');
  }
});

document.getElementById('open-create-btn').addEventListener('click', () => openFormModal());
document.getElementById('host-create-btn').addEventListener('click', () => openFormModal());
document.querySelectorAll('[data-close]').forEach((b) => b.addEventListener('click', () => document.getElementById(b.dataset.close).classList.remove('open')));

document.getElementById('event-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const id = document.getElementById('f-id').value;
  const payload = {
    title: document.getElementById('f-title').value.trim(),
    category: document.getElementById('f-category').value,
    banner: document.getElementById('f-banner').value,
    date: document.getElementById('f-date').value,
    time: document.getElementById('f-time').value.trim(),
    location: document.getElementById('f-location').value.trim(),
    capacity: +document.getElementById('f-capacity').value,
    host: document.getElementById('f-host').value.trim(),
    price: document.getElementById('f-price').value.trim(),
    description: document.getElementById('f-desc').value.trim(),
    agenda: document.getElementById('f-agenda').value.split('\n').map((s) => s.trim()).filter(Boolean),
  };

  if (useLocal) {
    if (id) {
      events = readLocalEvents().map((x) => (x.id === id ? { ...x, ...payload } : x));
    } else {
      events = [{ id: `evt-${Date.now()}`, ...payload, rsvps: 1 }, ...readLocalEvents()];
    }
    writeLocalEvents(events);
  } else {
    await fetch(id ? `/api/events/${id}` : '/api/events', {
      method: id ? 'PUT' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    events = await (await fetch('/api/events')).json();
  }

  document.getElementById('form-modal').classList.remove('open');
  renderAll();
  toast(id ? 'Event updated!' : 'Event published!');
});

document.getElementById('export-events-csv').addEventListener('click', () => {
  const csv = 'title,category,date,location,rsvps,capacity\n' + events.map((e) => `"${e.title}",${e.category},${e.date},"${e.location}",${e.rsvps},${e.capacity}`).join('\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
  a.download = 'event-mate-summary.csv';
  a.click();
  toast('CSV exported');
});

fetchEvents();
