# BigQuery Release Notes Dashboard

A modern, interactive, and responsive web application designed to help teams track, search, filter, and share Google Cloud BigQuery release updates in real time.

---

## ✨ Features

- **Automated RSS/Atom Parsing**: Pulls data directly from the official Google Cloud BigQuery release notes feeds.
- **Header Parsing (Regex-based)**: Automatically parses release categories (Features, Announcements, Changes, Deprecations, and Bug Fixes) using Regex.
- **Real-Time Client-Side Search**: Instantly searches release titles, descriptions, and categories.
- **Categorical Filtering**: Quick-access category badges to filter updates by type.
- **Social Sharing Integration**: Built-in tweet draft composer modal with automatic text generation, character counts, and direct sharing to X (Twitter).
- **Light/Dark Theme Toggler**: Smooth, persistent theme switching by dynamically overriding CSS root variables.
- **Copy to Clipboard**: Instant action on each card to copy release note metadata and content formatted for text sharing.
- **Export to CSV**: Dynamically packages the currently searched/filtered list of release notes into a downloadable CSV file.
- **Responsive Premium Design**: Adaptive glassmorphic layout using CSS variables, custom scrollbars, hover micro-animations, and a toast feedback notification module.

---

## 🛠️ Tech Stack

- **Backend**: Python 3, Flask, XML ElementTree (`xml.etree.ElementTree`), `urllib.request`, Regular Expressions (`re`).
- **Frontend**: HTML5, Vanilla CSS3 (Custom Design System), JavaScript (ES6+), FontAwesome Icons, Outfit Font.

---

## 🚀 Getting Started

### Prerequisites

You need Python 3 installed. If you do not have `Flask` installed, run:

```bash
pip install Flask
```

### Running the Project

1. Navigate to the project root directory:
   ```bash
   cd scratch/bigquery_release_notes
   ```

2. Start the local Flask development server:
   ```bash
   python app.py
   ```

3. Open your browser and navigate to:
   ```
   http://127.0.0.1:5000
   ```

---

## 📁 Project Structure

```text
bigquery_release_notes/
│
├── app.py              # Flask backend server, XML feed parser, and API endpoints
├── README.md           # Project documentation and quickstart guide
│
├── templates/
│   └── index.html      # UI structure, skeleton loaders, and composer modal
│
└── static/
    ├── app.js          # App state logic, fetch client, filtering, and event listeners
    └── style.css       # Core design tokens, layout styles, and animations
```

---

## 🔌 API Endpoints

### `GET /`
Serves the frontend dashboard application interface.

### `GET /api/releases`
Fetches and processes the RSS feed, returning parsed release notes in JSON format.

**Sample JSON Response:**
```json
{
  "feed_updated": "2026-06-16T00:00:00-07:00",
  "entries": [
    {
      "id": "tag:google.com,2026:gcp:bq:release-notes:12345",
      "title": "BigQuery Release Notes: June 16, 2026",
      "date": "June 16, 2026",
      "iso_date": "2026-06-16T00:00:00-07:00",
      "category": "Feature",
      "content": "BigQuery search index performance improvements are now available...",
      "link": "https://cloud.google.com/bigquery/docs/release-notes"
    }
  ]
}
```
