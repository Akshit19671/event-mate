const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 3000;
const DATA_FILE = path.join(__dirname, 'data', 'events.json');
const PUBLIC_DIR = path.join(__dirname, 'public');

function readEvents() {
  return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
}

function writeEvents(events) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(events, null, 2));
}

function sendJson(res, status, payload) {
  res.writeHead(status, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(payload));
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url, `http://localhost:${PORT}`);

  if (url.pathname === '/api/events' && req.method === 'GET') {
    return sendJson(res, 200, readEvents());
  }

  if (url.pathname === '/api/events' && req.method === 'POST') {
    let body = '';
    req.on('data', (chunk) => { body += chunk; });
    req.on('end', () => {
      try {
        const data = JSON.parse(body);
        const events = readEvents();
        const newEvent = {
          id: `evt-${Date.now()}`,
          title: String(data.title || '').trim(),
          category: String(data.category || 'Tech'),
          date: String(data.date || ''),
          time: String(data.time || '06:00 PM'),
          location: String(data.location || '').trim(),
          host: String(data.host || 'Event Mate Host'),
          price: String(data.price || 'Free'),
          capacity: Math.max(10, Number(data.capacity) || 100),
          rsvps: 1,
          banner: String(data.banner || 'indigo'),
          description: String(data.description || '').trim(),
          agenda: Array.isArray(data.agenda) ? data.agenda : [],
        };
        events.unshift(newEvent);
        writeEvents(events);
        return sendJson(res, 201, newEvent);
      } catch {
        return sendJson(res, 400, { error: 'Invalid JSON payload' });
      }
    });
    return;
  }

  if (url.pathname.startsWith('/api/events/') && req.method === 'PUT') {
    const id = url.pathname.split('/')[3];
    let body = '';
    req.on('data', (chunk) => { body += chunk; });
    req.on('end', () => {
      try {
        const data = JSON.parse(body);
        const events = readEvents();
        const idx = events.findIndex((e) => e.id === id);
        if (idx === -1) return sendJson(res, 404, { error: 'Event not found' });
        events[idx] = { ...events[idx], ...data, id };
        writeEvents(events);
        return sendJson(res, 200, events[idx]);
      } catch {
        return sendJson(res, 400, { error: 'Invalid JSON payload' });
      }
    });
    return;
  }

  if (url.pathname.startsWith('/api/events/') && req.method === 'POST' && url.pathname.endsWith('/rsvp')) {
    const id = url.pathname.split('/')[3];
    const events = readEvents();
    const target = events.find((e) => e.id === id);
    if (!target) return sendJson(res, 404, { error: 'Event not found' });
    target.rsvps = Math.min(target.capacity || 9999, target.rsvps + 1);
    writeEvents(events);
    return sendJson(res, 200, target);
  }

  if (url.pathname.startsWith('/api/events/') && req.method === 'DELETE') {
    const id = url.pathname.split('/')[3];
    const events = readEvents().filter((e) => e.id !== id);
    writeEvents(events);
    return sendJson(res, 200, { deleted: id });
  }

  const safePath = url.pathname === '/' ? 'index.html' : url.pathname.replace(/^\/+/, '');
  const filePath = path.join(PUBLIC_DIR, safePath);
  if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
    const ext = path.extname(filePath);
    const types = { '.html': 'text/html; charset=utf-8', '.js': 'application/javascript', '.css': 'text/css' };
    res.writeHead(200, { 'Content-Type': types[ext] || 'text/plain' });
    fs.createReadStream(filePath).pipe(res);
  } else {
    res.writeHead(404);
    res.end('Not found');
  }
});

server.listen(PORT, () => {
  console.log(`Event Mate running at http://localhost:${PORT}`);
});
