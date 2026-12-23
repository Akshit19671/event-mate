const EVENTS_KEY = 'event_mate_v3_events';
const TICKETS_KEY = 'event_mate_v3_tickets';
const SAVED_KEY = 'event_mate_v3_saved';
const COMMENTS_KEY = 'event_mate_v3_comments';
const THEME_KEY = 'event_mate_v3_theme';

const PROMOS = [
  { code: 'EARLY50', desc: '50% off VIP passes' },
  { code: 'CAMPUSVIP', desc: 'Free Student VIP upgrade' },
];

const TIERS = [
  { id: 'student', name: 'Student Pass', price: 'Free' },
  { id: 'general', name: 'General', price: 'Free' },
  { id: 'vip', name: 'VIP Front Row', price: 'Rs. 299' },
];

const SEED_EVENTS = [
  { id: 'evt-101', title: 'AI & WebGL Build Sprint 2027', category: 'Hackathon', date: '2027-01-18', time: '09:30 AM', location: 'Turing Auditorium, Chitkara University', host: 'Akshit & DSC Core', price: 'Free', capacity: 120, rsvps: 94, banner: 'indigo', description: 'A 24-hour intensive build sprint focused on Gemini API agents, real-time Three.js 3D interfaces, and high-craft shipping. Mentorship, API credits, and demo day prizes included.', agenda: ['09:30 AM — Check-in & Team Formation', '11:00 AM — Problem Statements & API Workshop', '06:00 PM — Mentor Checkpoints', '09:00 AM (Day 2) — Final Demos & Judging'] },
  { id: 'evt-102', title: 'Global Exchange Cultural Night', category: 'Community', date: '2027-01-25', time: '06:00 PM', location: 'Main Amphitheater, Campus Plaza', host: 'International Relations Office', price: 'Free', capacity: 200, rsvps: 148, banner: 'amber', description: 'Celebrating cross-cultural stories, food booths, music, and student experiences from partner universities including Telkom University, Indonesia.', agenda: ['06:00 PM — Opening Showcase', '07:00 PM — Exchange Scholar Fireside Chat', '08:00 PM — Acoustic Live Set & Food Tasting'] },
  { id: 'evt-103', title: 'Low-Level Networking & Wireshark Lab', category: 'Workshop', date: '2027-01-29', time: '02:00 PM', location: 'Systems Lab 304', host: 'ACM Systems Chapter', price: 'Free', capacity: 60, rsvps: 44, banner: 'emerald', description: 'Hands-on engineering workshop dissecting TCP handshakes, HTTP caching proxies, UDP datagrams, and live packet captures using Python sockets and Wireshark.', agenda: ['02:00 PM — Packet Capture Setup', '02:45 PM — Building a Caching Proxy in Python', '03:45 PM — Live Benchmark & Q&A'] },
  { id: 'evt-104', title: 'Design Systems & Interactive UX Night', category: 'Tech', date: '2027-02-12', time: '05:00 PM', location: 'Innovation Studio B2', host: 'Product Guild', price: 'Free', capacity: 80, rsvps: 57, banner: 'rose', description: 'From raw wireframes to production design tokens and interactive micro-prototypes. Bring your portfolio for live design critiques.', agenda: ['05:00 PM — Designing Without Clutter', '05:45 PM — Live Critique Session', '06:45 PM — Networking Mixer'] },
  { id: 'evt-105', title: 'Founders & Student Builders Meetup', category: 'Networking', date: '2027-02-20', time: '04:00 PM', location: 'Incubation Hub Lounge', host: 'Startup Cell', price: 'Free', capacity: 50, rsvps: 39, banner: 'cyan', description: 'Connect with alumni engineers, indie makers, and student founders shipping real SaaS tools, AI workflows, and open-source libraries.', agenda: ['04:00 PM — Lightning Product Pitches', '05:00 PM — Open Roundtable & Hiring Leads'] },
  { id: 'evt-106', title: 'Applied Fuzzy Logic & AI Symposium', category: 'Tech', date: '2027-03-02', time: '10:30 AM', location: 'Seminar Hall C', host: 'AI Research Forum', price: 'Free', capacity: 100, rsvps: 61, banner: 'violet', description: 'Exploring interpretable AI, soft computing, Mamdani vs. Sugeno inference models, and healthcare risk modeling using real clinical datasets.', agenda: ['10:30 AM — Keynote: Interpretable Medical AI', '11:30 AM — Notebook Walkthrough & Evaluation', '12:30 PM — Poster Presentations'] },
];

const SEED_TICKETS = [
  { code: 'EM-94A2KD', eventId: 'evt-101', title: 'AI & WebGL Build Sprint 2027', date: '2027-01-18', time: '09:30 AM', location: 'Turing Auditorium', attendee: 'Riya Sharma', tier: 'Student Pass', checkedIn: true },
  { code: 'EM-71B8PX', eventId: 'evt-101', title: 'AI & WebGL Build Sprint 2027', date: '2027-01-18', time: '09:30 AM', location: 'Turing Auditorium', attendee: 'Arjun Mehta', tier: 'VIP Front Row', checkedIn: false },
];

let events = [];
let tickets = JSON.parse(localStorage.getItem(TICKETS_KEY) || JSON.stringify(SEED_TICKETS));
let saved = new Set(JSON.parse(localStorage.getItem(SAVED_KEY) || '["evt-101"]'));
let comments = JSON.parse(localStorage.getItem(COMMENTS_KEY) || JSON.stringify({
  'evt-101': [{ author: 'Karan', text: 'Are solo participants allowed or teams of 2-4 only?', time: '2h ago' }],
}));
let activeCat = 'All';
let searchTerm = '';
let sortMode = 'date';
let layoutMode = 'grid';
let calYear = 2027;
let calMonth = 0; // Jan 2027
let attendeeFilter = '';
let useLocal = window.location.hostname.includes('github.io');

document.documentElement.setAttribute('data-theme', localStorage.getItem(THEME_KEY) || 'dark');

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
function writeLocalEvents(data) { localStorage.setItem(EVENTS_KEY, JSON.stringify(data)); }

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
  const d = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(d.getTime())) return { mon: 'TBD', day: '--' };
  return { mon: d.toLocaleString('en', { month: 'short' }).toUpperCase(), day: String(d.getDate()).padStart(2, '0') };
}

function makeQrSvg(seed) {
  let rects = '';
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  for (let r = 0; r < 7; r += 1) {
    for (let c = 0; c < 7; c += 1) {
      const corner = (r < 2 && c < 2) || (r < 2 && c > 4) || (r > 4 && c < 2);
      if (corner || (((hash >> ((r * 7 + c) % 24)) & 1) === 1)) {
        rects += `<rect x="${c * 10 + 4}" y="${r * 10 + 4}" width="8" height="8" rx="1.5" fill="#08090f"/>`;
      }
    }
  }
  return `<svg width="78" height="78" viewBox="0 0 78 78">${rects}</svg>`;
}

let cdInterval = null;
function renderSpotlight() {
  const upcoming = [...events].sort((a, b) => a.date.localeCompare(b.date))[0];
  const box = document.getElementById('spotlight-banner');
  if (!upcoming) { box.style.display = 'none'; return; }
  box.style.display = 'grid';

  box.innerHTML = `
    <div>
      <span class="eyebrow">FEATURED UPCOMING EVENT &bull; ${upcoming.category.toUpperCase()}</span>
      <h1>${upcoming.title}</h1>
      <p>${upcoming.description}</p>
      <div style="display:flex;gap:10px;flex-wrap:wrap;">
        <button class="btn-white" id="spot-reg-btn">Register Now &rarr;</button>
        <button class="btn-outline" style="background:rgba(255,255,255,0.12);border-color:rgba(255,255,255,0.28);color:#fff;" id="spot-ics-btn">Save to Calendar</button>
      </div>
    </div>
    <div class="countdown-box">
      <div style="font-size:0.74rem;letter-spacing:0.12em;text-transform:uppercase;opacity:0.85;">Starts In (${upcoming.date})</div>
      <div class="cd-grid">
        <div class="cd-cell"><strong id="cd-d">--</strong><span>Days</span></div>
        <div class="cd-cell"><strong id="cd-h">--</strong><span>Hrs</span></div>
        <div class="cd-cell"><strong id="cd-m">--</strong><span>Min</span></div>
        <div class="cd-cell"><strong id="cd-s">--</strong><span>Sec</span></div>
      </div>
    </div>
  `;

  document.getElementById('spot-reg-btn').onclick = () => openDetail(upcoming.id);
  document.getElementById('spot-ics-btn').onclick = () => downloadIcs(upcoming);

  clearInterval(cdInterval);
  const tick = () => {
    const target = new Date(`${upcoming.date}T09:30:00`).getTime();
    const diff = Math.max(0, target - Date.now());
    const d = Math.floor(diff / 86400000);
    const h = Math.floor((diff % 86400000) / 3600000);
    const m = Math.floor((diff % 3600000) / 60000);
    const s = Math.floor((diff % 60000) / 1000);
    const ed = document.getElementById('cd-d');
    if (!ed) return;
    ed.textContent = d;
    document.getElementById('cd-h').textContent = String(h).padStart(2, '0');
    document.getElementById('cd-m').textContent = String(m).padStart(2, '0');
    document.getElementById('cd-s').textContent = String(s).padStart(2, '0');
  };
  tick();
  cdInterval = setInterval(tick, 1000);
}

function downloadIcs(evt) {
  const dt = `${evt.date.replace(/-/g, '')}T100000Z`;
  const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'BEGIN:VEVENT', `SUMMARY:${evt.title}`, `DTSTART:${dt}`, `LOCATION:${evt.location}`, `DESCRIPTION:${evt.description}`, 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
  a.download = `${evt.id}.ics`;
  a.click();
  toast('Calendar invite (.ics) downloaded');
}

function getFilteredEvents() {
  const list = events.filter((e) => {
    const okCat = activeCat === 'All' ? true : activeCat === 'Saved' ? saved.has(e.id) : e.category === activeCat;
    const q = searchTerm.toLowerCase();
    const okQ = !q || e.title.toLowerCase().includes(q) || e.location.toLowerCase().includes(q) || (e.host || '').toLowerCase().includes(q);
    return okCat && okQ;
  });
  if (sortMode === 'popular') list.sort((a, b) => b.rsvps - a.rsvps);
  else if (sortMode === 'seats') list.sort((a, b) => (b.capacity - b.rsvps) - (a.capacity - a.rsvps));
  else list.sort((a, b) => a.date.localeCompare(b.date));
  return list;
}

function renderDiscover() {
  renderSpotlight();
  const grid = document.getElementById('events-grid');
  const cal = document.getElementById('events-calendar');

  if (layoutMode === 'calendar') {
    grid.style.display = 'none';
    cal.style.display = 'block';
    renderCalendar();
    return;
  }

  cal.style.display = 'none';
  grid.style.display = 'grid';
  grid.classList.toggle('list-mode', layoutMode === 'list');

  const list = getFilteredEvents();
  if (!list.length) {
    grid.innerHTML = '<div class="panel" style="grid-column:1/-1;text-align:center;"><h3>No matching events</h3><p class="muted">Try adjusting your filters or search term.</p></div>';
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
          <button type="button" class="save-btn ${isSaved ? 'saved' : ''}" data-save-id="${evt.id}" title="Bookmark">${isSaved ? '&#9829;' : '&#9825;'}</button>
        </div>
        <div class="evt-body">
          <div class="evt-tags">
            <span class="cat-tag">${evt.category}</span>
            <span class="price-tag">${evt.price || 'Free'}</span>
          </div>
          <h3 class="evt-title">${evt.title}</h3>
          <div class="evt-meta">${evt.time} &bull; ${evt.location}</div>
          <div class="evt-meta">Hosted by <strong>${evt.host}</strong></div>
          <div class="evt-foot">
            <div class="cap-top"><span>${evt.rsvps} going</span><span>${left} seats left</span></div>
            <div class="cap-track"><div class="cap-fill" style="width:${pct}%"></div></div>
          </div>
        </div>
      </article>
    `;
  }).join('');
}

function renderCalendar() {
  const cal = document.getElementById('events-calendar');
  const firstDay = new Date(calYear, calMonth, 1).getDay();
  const daysInMonth = new Date(calYear, calMonth + 1, 0).getDate();
  const monthLabel = new Date(calYear, calMonth, 1).toLocaleString('en', { month: 'long', year: 'numeric' });
  const prefix = `${calYear}-${String(calMonth + 1).padStart(2, '0')}-`;

  let cells = '';
  for (let i = 0; i < firstDay; i += 1) cells += '<div class="cal-day empty"></div>';
  for (let d = 1; d <= daysInMonth; d += 1) {
    const iso = `${prefix}${String(d).padStart(2, '0')}`;
    const dayEvts = events.filter((e) => e.date === iso);
    cells += `<div class="cal-day"><strong>${d}</strong>${dayEvts.map((e) => `<div class="cal-evt-pill" data-open-id="${e.id}" title="${e.title}">${e.title}</div>`).join('')}</div>`;
  }

  cal.innerHTML = `
    <div class="cal-head">
      <button class="btn-outline" id="cal-prev">&larr; Prev</button>
      <h3>${monthLabel}</h3>
      <button class="btn-outline" id="cal-next">Next &rarr;</button>
    </div>
    <div class="cal-grid">
      ${['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => `<div class="cal-dow">${d}</div>`).join('')}
      ${cells}
    </div>
  `;
  document.getElementById('cal-prev').onclick = () => { calMonth -= 1; if (calMonth < 0) { calMonth = 11; calYear -= 1; } renderCalendar(); };
  document.getElementById('cal-next').onclick = () => { calMonth += 1; if (calMonth > 11) { calMonth = 0; calYear += 1; } renderCalendar(); };
}

function renderTickets() {
  document.getElementById('ticket-count').textContent = tickets.length;
  const grid = document.getElementById('tickets-grid');
  if (!tickets.length) {
    grid.innerHTML = '<div class="panel" style="grid-column:1/-1;text-align:center;"><h3>No tickets claimed yet</h3><p class="muted">Register for any event to generate a digital QR pass.</p></div>';
    return;
  }
  grid.innerHTML = [...tickets].reverse().map((tk) => `
    <article class="ticket-card">
      <div class="ticket-left">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <span class="cat-tag">${tk.tier || 'General'}</span>
          <span style="font-size:0.74rem;font-weight:700;color:${tk.checkedIn ? 'var(--emerald)' : 'var(--amber)'};">${tk.checkedIn ? '&#10003; Checked In' : 'Pending Check-In'}</span>
        </div>
        <h3>${tk.title}</h3>
        <div class="evt-meta">${tk.date} &bull; ${tk.time}</div>
        <div class="evt-meta">${tk.location}</div>
        <div class="evt-meta">Attendee: <strong>${tk.attendee}</strong></div>
        <div style="margin-top:8px;">
          <button class="btn-danger" data-cancel-tk="${tk.code}">Cancel Ticket</button>
        </div>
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
  const checkedInCount = tickets.filter((t) => t.checkedIn).length;
  document.getElementById('kpi-events').textContent = events.length;
  document.getElementById('kpi-rsvps').textContent = totalRsvps;
  document.getElementById('kpi-fill').textContent = `${Math.round((totalRsvps / totalCap) * 100)}%`;
  document.getElementById('kpi-checkin').textContent = tickets.length ? `${Math.round((checkedInCount / tickets.length) * 100)}%` : '0%';

  const byCat = {};
  events.forEach((e) => { byCat[e.category] = (byCat[e.category] || 0) + (e.rsvps || 0); });
  const maxVal = Math.max(1, ...Object.values(byCat));
  document.getElementById('category-chart').innerHTML = Object.entries(byCat).map(([cat, val]) => `
    <div>
      <div class="bar-row-top"><span>${cat}</span><strong>${val} RSVPs</strong></div>
      <div class="bar-track"><div class="bar-fill" style="width:${Math.round((val / maxVal) * 100)}%"></div></div>
    </div>
  `).join('');

  document.getElementById('promo-list').innerHTML = PROMOS.map((p) =>
    `<div style="display:flex;justify-content:space-between;padding:8px 10px;border-radius:8px;background:var(--surface-2);"><code>${p.code}</code><span class="muted">${p.desc}</span></div>`
  ).join('');

  document.getElementById('host-table-body').innerHTML = events.map((e) => `
    <tr>
      <td><strong>${e.title}</strong></td>
      <td>${e.date}</td>
      <td>${e.rsvps}/${e.capacity}</td>
      <td style="white-space:nowrap;display:flex;gap:5px;">
        <button class="btn-sm" data-edit-id="${e.id}">Edit</button>
        <button class="btn-sm" data-dup-id="${e.id}">Duplicate</button>
        <button class="btn-danger" data-del-id="${e.id}">Delete</button>
      </td>
    </tr>
  `).join('');

  const q = attendeeFilter.toLowerCase();
  const filteredTk = tickets.filter((t) => !q || t.attendee.toLowerCase().includes(q) || t.code.toLowerCase().includes(q) || t.title.toLowerCase().includes(q));
  document.getElementById('attendee-table-body').innerHTML = filteredTk.length ? filteredTk.map((t) => `
    <tr>
      <td style="font-family:ui-monospace,monospace;">${t.code}</td>
      <td><strong>${t.attendee}</strong></td>
      <td>${t.tier || 'General'}</td>
      <td>${t.title}</td>
      <td><button class="btn-sm ${t.checkedIn ? 'checked' : ''}" data-checkin="${t.code}">${t.checkedIn ? '&#10003; Checked In' : 'Check In'}</button></td>
    </tr>
  `).join('') : '<tr><td colspan="5" class="muted">No attendees found.</td></tr>';
}

function renderAll() {
  renderDiscover();
  renderTickets();
  renderHostStudio();
}

function openDetail(id) {
  const evt = events.find((e) => e.id === id);
  if (!evt) return;
  let selectedTier = TIERS[0].name;
  let ticketQty = 1;
  let promoCode = '';
  const evtComments = comments[id] || [];
  const shareUrl = encodeURIComponent(`${window.location.href.split('#')[0]}#${evt.id}`);
  const shareTxt = encodeURIComponent(`Check out ${evt.title} on Event Mate!`);

  function calcTotal() {
    const unit = selectedTier === 'VIP Front Row' ? 299 : 0;
    const raw = unit * ticketQty;
    if (promoCode === 'CAMPUSVIP') return { raw, discount: raw, total: 0 };
    if (promoCode === 'EARLY50') return { raw, discount: Math.round(raw * 0.5), total: Math.round(raw * 0.5) };
    return { raw, discount: 0, total: raw };
  }

  function draw() {
    const pInfo = calcTotal();
    document.getElementById('detail-content').innerHTML = `
      <div class="banner banner-${evt.banner || 'indigo'}" style="height:165px;">
        <div class="date-chip"><span>${fmtMonthDay(evt.date).mon}</span><strong>${fmtMonthDay(evt.date).day}</strong></div>
      </div>
      <div class="detail-body">
        <div class="evt-tags"><span class="cat-tag">${evt.category}</span><span class="price-tag">${evt.price || 'Free'}</span></div>
        <h2 style="font-size:1.55rem;">${evt.title}</h2>
        <div class="evt-meta">${evt.date} at ${evt.time} &bull; ${evt.location}</div>
        <div class="evt-meta">Hosted by <strong>${evt.host}</strong> &bull; ${evt.rsvps}/${evt.capacity} registered</div>
        <p style="color:var(--muted);line-height:1.6;">${evt.description}</p>
        ${(evt.agenda && evt.agenda.length) ? `<div><h3 style="margin-bottom:6px;font-size:0.95rem;">Agenda</h3><ul class="agenda-list">${evt.agenda.map((a) => `<li>${a}</li>`).join('')}</ul></div>` : ''}

        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button class="btn-outline" id="btn-ics">Add to Calendar (.ics)</button>
          <button class="btn-outline" id="btn-share">Copy Link</button>
          <a class="btn-outline" href="https://wa.me/?text=${shareTxt}%20${shareUrl}" target="_blank" rel="noreferrer">WhatsApp</a>
          <a class="btn-outline" href="https://www.linkedin.com/sharing/share-offsite/?url=${shareUrl}" target="_blank" rel="noreferrer">LinkedIn</a>
        </div>

        <div style="padding-top:10px;border-top:1px solid var(--border);">
          <h3 style="font-size:0.95rem;margin-bottom:8px;">Select Ticket Tier &amp; Register</h3>
          <div class="tier-grid" style="margin-bottom:10px;">
            ${TIERS.map((t) => `<button type="button" class="tier-opt ${selectedTier === t.name ? 'active' : ''}" data-tier="${t.name}"><strong>${t.name}</strong><div class="muted" style="font-size:0.75rem;">${t.price}</div></button>`).join('')}
          </div>
          <form id="rsvp-form" style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
            <input id="rsvp-name" placeholder="Your full name" required style="flex:1;min-width:160px;" />
            <select id="rsvp-qty" style="width:74px;" aria-label="Quantity">
              ${[1, 2, 3, 4, 5].map((q) => `<option value="${q}" ${ticketQty === q ? 'selected' : ''}>${q}x</option>`).join('')}
            </select>
            <input id="rsvp-promo" placeholder="Promo (EARLY50)" value="${promoCode}" style="width:140px;" />
            <button type="submit" class="btn-primary">Claim (${pInfo.total === 0 ? 'Free' : `Rs. ${pInfo.total}`})</button>
          </form>
          ${pInfo.discount > 0 ? `<div style="font-size:0.78rem;color:var(--emerald);margin-top:6px;">Promo <strong>${promoCode}</strong> applied — saved Rs. ${pInfo.discount}!</div>` : ''}
        </div>

        <div class="comment-box">
          <h3 style="font-size:0.95rem;">Event Q&amp;A / Discussion (${evtComments.length})</h3>
          ${evtComments.map((c) => `<div class="comment-item"><strong>${c.author}</strong> <span class="muted" style="font-size:0.74rem;">&bull; ${c.time}</span><div>${c.text}</div></div>`).join('') || '<p class="muted" style="font-size:0.82rem;">No questions yet. Ask the host below!</p>'}
          <form id="comment-form" style="display:flex;gap:8px;margin-top:4px;">
            <input id="c-author" placeholder="Name" style="width:120px;" required />
            <input id="c-text" placeholder="Ask a question..." style="flex:1;" required />
            <button type="submit" class="btn-outline">Post</button>
          </form>
        </div>
      </div>
    `;

    document.querySelectorAll('[data-tier]').forEach((b) => b.onclick = () => { selectedTier = b.dataset.tier; draw(); });
    document.getElementById('rsvp-qty').onchange = (e) => { ticketQty = +e.target.value; draw(); };
    document.getElementById('rsvp-promo').onchange = (e) => { promoCode = e.target.value.trim().toUpperCase(); draw(); };
    document.getElementById('btn-ics').onclick = () => downloadIcs(evt);
    document.getElementById('btn-share').onclick = async () => { await navigator.clipboard.writeText(`${window.location.href.split('#')[0]}#${evt.id}`); toast('Event link copied!'); };

    document.getElementById('rsvp-form').onsubmit = async (e) => {
      e.preventDefault();
      const attendee = document.getElementById('rsvp-name').value.trim();
      promoCode = document.getElementById('rsvp-promo').value.trim().toUpperCase();
      if (useLocal) {
        events = readLocalEvents().map((x) => (x.id === id ? { ...x, rsvps: Math.min(x.capacity, x.rsvps + ticketQty) } : x));
        writeLocalEvents(events);
      } else {
        for (let i = 0; i < ticketQty; i += 1) {
          await fetch(`/api/events/${id}/rsvp`, { method: 'POST' });
        }
        events = await (await fetch('/api/events')).json();
      }
      const code = `EM-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
      tickets.push({ code, eventId: id, title: evt.title, date: evt.date, time: evt.time, location: evt.location, attendee, tier: `${ticketQty}x ${selectedTier}`, checkedIn: false });
      localStorage.setItem(TICKETS_KEY, JSON.stringify(tickets));
      renderAll();
      document.getElementById('detail-modal').classList.remove('open');
      toast(`Ticket ${code} (${ticketQty}x ${selectedTier}) confirmed!`);
    };

    document.getElementById('comment-form').onsubmit = (e) => {
      e.preventDefault();
      const author = document.getElementById('c-author').value.trim();
      const text = document.getElementById('c-text').value.trim();
      comments[id] = [...(comments[id] || []), { author, text, time: 'Just now' }];
      localStorage.setItem(COMMENTS_KEY, JSON.stringify(comments));
      evtComments.push({ author, text, time: 'Just now' });
      draw();
      toast('Question posted');
    };
  }

  draw();
  document.getElementById('detail-modal').classList.add('open');
}

function openFormModal(evt = null) {
  document.getElementById('form-modal-title').textContent = evt ? 'Edit Event' : 'Host a New Event';
  document.getElementById('f-id').value = evt?.id || '';
  document.getElementById('f-title').value = evt?.title || '';
  document.getElementById('f-category').value = evt?.category || 'Tech';
  document.getElementById('f-banner').value = evt?.banner || 'indigo';
  document.getElementById('f-date').value = evt?.date || '2027-01-22';
  document.getElementById('f-time').value = evt?.time || '05:30 PM';
  document.getElementById('f-location').value = evt?.location || '';
  document.getElementById('f-capacity').value = evt?.capacity || 80;
  document.getElementById('f-host').value = evt?.host || 'Akshit';
  document.getElementById('f-price').value = evt?.price || 'Free';
  document.getElementById('f-desc').value = evt?.description || '';
  document.getElementById('f-agenda').value = (evt?.agenda || []).join('\n');
  document.getElementById('form-modal').classList.add('open');
}

// Listeners
document.querySelectorAll('.nav-tab').forEach((tab) => tab.addEventListener('click', () => {
  document.querySelectorAll('.nav-tab').forEach((t) => t.classList.remove('active'));
  document.querySelectorAll('.view').forEach((v) => v.classList.remove('active'));
  tab.classList.add('active');
  document.getElementById(`view-${tab.dataset.view}`).classList.add('active');
}));
document.getElementById('logo-home').onclick = () => document.querySelector('[data-view="discover"]').click();
document.getElementById('theme-toggle').onclick = () => {
  const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', next);
  localStorage.setItem(THEME_KEY, next);
};
document.getElementById('search-input').oninput = (e) => { searchTerm = e.target.value; renderDiscover(); };
document.getElementById('sort-select').onchange = (e) => { sortMode = e.target.value; renderDiscover(); };
document.getElementById('layout-switch').onclick = (e) => {
  if (!e.target.dataset.layout) return;
  layoutMode = e.target.dataset.layout;
  document.querySelectorAll('#layout-switch .v-btn').forEach((b) => b.classList.toggle('active', b === e.target));
  renderDiscover();
};
document.getElementById('category-filters').onclick = (e) => {
  if (!e.target.dataset.cat) return;
  activeCat = e.target.dataset.cat;
  document.querySelectorAll('#category-filters .chip').forEach((c) => c.classList.toggle('active', c === e.target));
  renderDiscover();
};
document.getElementById('events-grid').onclick = (e) => {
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
};
document.getElementById('events-calendar').onclick = (e) => {
  const pill = e.target.closest('[data-open-id]');
  if (pill) openDetail(pill.dataset.openId);
};
document.getElementById('tickets-grid').onclick = (e) => {
  const code = e.target.dataset.cancelTk;
  if (!code) return;
  tickets = tickets.filter((t) => t.code !== code);
  localStorage.setItem(TICKETS_KEY, JSON.stringify(tickets));
  renderAll();
  toast(`Ticket ${code} canceled`);
};
document.getElementById('attendee-search').oninput = (e) => { attendeeFilter = e.target.value; renderHostStudio(); };
document.getElementById('attendee-table-body').onclick = (e) => {
  const code = e.target.dataset.checkin;
  if (!code) return;
  const tk = tickets.find((t) => t.code === code);
  if (tk) tk.checkedIn = !tk.checkedIn;
  localStorage.setItem(TICKETS_KEY, JSON.stringify(tickets));
  renderAll();
  toast(tk?.checkedIn ? `${tk.attendee} checked in!` : 'Check-in reverted');
};
document.getElementById('host-table-body').onclick = async (e) => {
  const editId = e.target.dataset.editId;
  if (editId) { openFormModal(events.find((x) => x.id === editId)); return; }
  const dupId = e.target.dataset.dupId;
  if (dupId) {
    const src = events.find((x) => x.id === dupId);
    if (src) {
      const copy = { ...src, id: `evt-${Date.now()}`, title: `${src.title} (Copy)`, rsvps: 1 };
      if (useLocal) { events = [copy, ...readLocalEvents()]; writeLocalEvents(events); }
      else { await fetch('/api/events', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(copy) }); events = await (await fetch('/api/events')).json(); }
      renderAll();
      toast('Event duplicated');
    }
    return;
  }
  const delId = e.target.dataset.delId;
  if (delId) {
    if (useLocal) { events = readLocalEvents().filter((x) => x.id !== delId); writeLocalEvents(events); }
    else { await fetch(`/api/events/${delId}`, { method: 'DELETE' }); events = await (await fetch('/api/events')).json(); }
    renderAll();
    toast('Event deleted');
  }
};
document.getElementById('open-create-btn').onclick = () => openFormModal();
document.getElementById('host-create-btn').onclick = () => openFormModal();
document.querySelectorAll('[data-close]').forEach((b) => b.onclick = () => document.getElementById(b.dataset.close).classList.remove('open'));
document.getElementById('event-form').onsubmit = async (e) => {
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
    events = id ? readLocalEvents().map((x) => (x.id === id ? { ...x, ...payload } : x)) : [{ id: `evt-${Date.now()}`, ...payload, rsvps: 1 }, ...readLocalEvents()];
    writeLocalEvents(events);
  } else {
    await fetch(id ? `/api/events/${id}` : '/api/events', { method: id ? 'PUT' : 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
    events = await (await fetch('/api/events')).json();
  }
  document.getElementById('form-modal').classList.remove('open');
  renderAll();
  toast(id ? 'Event updated!' : 'Event published!');
};
document.getElementById('export-events-csv').onclick = () => {
  const csv = 'title,category,date,location,rsvps,capacity\n' + events.map((e) => `"${e.title}",${e.category},${e.date},"${e.location}",${e.rsvps},${e.capacity}`).join('\n');
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })); a.download = 'event-mate-events.csv'; a.click(); toast('Events CSV exported');
};
document.getElementById('export-attendees-csv').onclick = () => {
  const csv = 'code,attendee,tier,event,checked_in\n' + tickets.map((t) => `${t.code},"${t.attendee}","${t.tier}","${t.title}",${t.checkedIn}`).join('\n');
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })); a.download = 'event-mate-attendees.csv'; a.click(); toast('Attendees CSV exported');
};

fetchEvents();
