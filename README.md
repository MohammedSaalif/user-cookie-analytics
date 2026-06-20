# User Analytics Application

A full-stack application built for CausalFunnel to track user interactions on a webpage (such as page views and specific mouse clicks) and visualize them dynamically through an interactive dashboard.

## Architecture

This project is divided into three key components:

1. **Tracker (Client-Side)**
   - A lightweight Vanilla JS script (`tracker.js`) embedded into a webpage.
   - Automatically generates/manages a unique `session_id` via `localStorage`.
   - Listens to `load` (for page views) and `click` (for capturing X/Y pixel coordinates).
   - Transmits data asynchronously via REST POST requests to the backend.

2. **Backend API (Node.js / Express)**
   - Responsible for ingesting tracker payloads and querying data for the dashboard.
   - Stores data using **SQLite**, providing a structured, robust, and file-based relational database suitable for analytics querying without heavy infrastructure.
   - Endpoints include logging events, aggregating sessions, fetching specific user journeys, and gathering spatial click data for heatmaps.

3. **Dashboard (Frontend React / Vite)**
   - A fast, modern React SPA built with Vite and TailwindCSS v4.
   - Designed with premium, glassmorphic dark-mode aesthetics.
   - **Sessions View:** Displays tabular session data with a drill-down into specific timeline journeys.
   - **Heatmap View:** Overlays tracked `click_x` and `click_y` coordinates on a visual grid representing the tracked page.

## Workflow & Data Flow

1. **User Interaction**: A user visits a page where `tracker.js` is installed (e.g., the Demo Store). The tracker immediately logs a `page_view` event.
2. **Behavior Logging**: As the user interacts and clicks around, the tracker logs `click` events along with the exact screen coordinates.
3. **Data Ingestion**: These payloads are sent to `POST /api/events` where they are validated and saved into the `events` SQLite table.
4. **Visualization**: Product managers open the React Dashboard (`http://localhost:5173`).
   - The dashboard calls `GET /api/sessions` to list active users.
   - The heatmap view calls `GET /api/heatmap` for a specific URL, retrieving coordinate arrays and rendering them as glowing hotspots.

## Project Structure

```
user-analytics/
├── backend/
│   ├── analytics.db      # SQLite database (auto-generated)
│   ├── package.json
│   └── server.js         # Express Server & API logic
├── frontend/
│   ├── src/              # React Application (Views: Sessions, Heatmap)
│   ├── index.html
│   ├── tailwind.config.js
│   └── package.json
├── demo/
│   ├── index.html        # Demo E-Commerce Store
│   └── tracker.js        # The analytics tracking script
└── README.md
```

## Setup & Run Instructions

### Prerequisites
- Node.js (v18 or higher recommended)
- NPM

### 1. Start the Backend API
The backend runs on port 3001 and also serves the demo store.
```bash
cd backend
npm install
npm start
```
*The API is now running on `http://localhost:3001`*

### 2. Run the Demo Store
With the backend running, the demo store is hosted automatically. Open this link in your browser:
**[http://localhost:3001/demo/index.html](http://localhost:3001/demo/index.html)**
*(Click around this page a few times to generate some dummy analytics data!)*

### 3. Start the Frontend Dashboard
Open a new terminal window for the frontend.
```bash
cd frontend
npm install
npm run dev
```
*The Dashboard is now running on `http://localhost:5173`*

## Assumptions & Trade-Offs

- **Database Choice:** SQLite was chosen over MongoDB per user request to keep the application entirely localized and avoid requiring users to set up a Mongo daemon or cloud cluster. SQLite is perfect for this scope.
- **Tracker Injection:** The tracker currently uses standard asynchronous `fetch`. In a massive production environment, `navigator.sendBeacon` would be preferred to ensure data is sent even if the user closes the tab midway.
- **Frontend Architecture:** Vite and React were used to ensure a lightweight, extremely fast dashboard environment rather than relying on Next.js, which would be overkill for a pure Client-Side Rendered dashboard tool.
