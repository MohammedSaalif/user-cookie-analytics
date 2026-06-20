const express = require('express');
const cors = require('cors');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Initialize SQLite Database
const dbPath = path.resolve(__dirname, 'analytics.db');
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Error opening database:', err.message);
  } else {
    console.log('Connected to the SQLite database.');
    
    // Create events table if it doesn't exist
    db.run(`CREATE TABLE IF NOT EXISTS events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      session_id TEXT NOT NULL,
      event_type TEXT NOT NULL,
      page_url TEXT NOT NULL,
      timestamp INTEGER NOT NULL,
      click_x REAL,
      click_y REAL
    )`);
  }
});

// Routes

// 1. Receive and store events
app.post('/api/events', (req, res) => {
  const { session_id, event_type, page_url, timestamp, click_x, click_y } = req.body;

  if (!session_id || !event_type || !page_url || !timestamp) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  const query = `INSERT INTO events (session_id, event_type, page_url, timestamp, click_x, click_y) VALUES (?, ?, ?, ?, ?, ?)`;
  const params = [session_id, event_type, page_url, timestamp, click_x || null, click_y || null];

  db.run(query, params, function (err) {
    if (err) {
      console.error('Error inserting event:', err.message);
      return res.status(500).json({ error: 'Internal server error' });
    }
    res.status(201).json({ message: 'Event logged', id: this.lastID });
  });
});

// 2. Fetch list of sessions with event counts
app.get('/api/sessions', (req, res) => {
  const query = `
    SELECT session_id, COUNT(id) as total_events, MIN(timestamp) as start_time 
    FROM events 
    GROUP BY session_id 
    ORDER BY start_time DESC
  `;

  db.all(query, [], (err, rows) => {
    if (err) {
      console.error('Error fetching sessions:', err.message);
      return res.status(500).json({ error: 'Internal server error' });
    }
    res.json(rows);
  });
});

// 3. Fetch all events for a specific session
app.get('/api/sessions/:sessionId/events', (req, res) => {
  const { sessionId } = req.params;
  const query = `SELECT * FROM events WHERE session_id = ? ORDER BY timestamp ASC`;

  db.all(query, [sessionId], (err, rows) => {
    if (err) {
      console.error('Error fetching session events:', err.message);
      return res.status(500).json({ error: 'Internal server error' });
    }
    res.json(rows);
  });
});

// 4. Fetch click data for a page (heatmap)
app.get('/api/heatmap', (req, res) => {
  const { page_url } = req.query;
  
  if (!page_url) {
    return res.status(400).json({ error: 'page_url query parameter is required' });
  }

  const query = `SELECT click_x, click_y, timestamp FROM events WHERE page_url = ? AND event_type = 'click'`;

  db.all(query, [page_url], (err, rows) => {
    if (err) {
      console.error('Error fetching heatmap data:', err.message);
      return res.status(500).json({ error: 'Internal server error' });
    }
    res.json(rows);
  });
});

// Serve tracker.js
app.get('/tracker.js', (req, res) => {
  res.sendFile(path.resolve(__dirname, '../demo/tracker.js'));
});

// Serve the demo webpage folder
app.use('/demo', express.static(path.resolve(__dirname, '../demo')));

// Start server
app.listen(PORT, () => {
  console.log(`Backend server running on http://localhost:${PORT}`);
});
