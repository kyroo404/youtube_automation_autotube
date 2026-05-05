# 🎬 AutoTube — YouTube Automation Platform

> **AI-powered video generation & YouTube automation built with Flask + Google Gemini**

AutoTube is a full-stack web application that streamlines YouTube content creation from idea to upload. It uses Google Gemini to generate scripts, research topics, build video metadata, and manage your entire video production pipeline through a clean web dashboard.

---

## ✨ Features

- **AI Script Generation** — Automatically generate full video scripts with configurable tone, duration, character, and voice using Google Gemini
- **Topic Research** — Built-in research pipeline that enriches your content before scripting
- **Video Metadata Builder** — Auto-generate titles, descriptions, and tags optimized for YouTube
- **Thumbnail Text Generator** — Suggests compelling thumbnail copy for each video
- **User Dashboard** — Manage your video library, track statuses, and view channel info
- **Upload Pipeline** — Track videos through `draft → generating → ready → uploaded` statuses
- **Suggestion System** — Collect feedback from users (anonymous or authenticated)
- **REST API** — Clean `/api` endpoints for programmatic access to all features
- **Auth System** — User registration & login with session management
- **File Management** — Handles audio and video file uploads (up to 50MB)

---

## 🏗️ Project Structure

```
youtube_automation_autotube/
├── app.py                  # Application factory & entry point
├── config.py               # Environment config (Gemini API key, DB, secret key)
├── models.py               # SQLAlchemy models: User, Video, Suggestion
├── routes/
│   ├── auth_routes.py      # Login, register, logout
│   ├── dashboard_routes.py # User dashboard views
│   ├── generator_routes.py # AI generation endpoints
│   └── api_routes.py       # REST API (mounted at /api)
├── services/               # Business logic & Gemini integration
├── templates/              # Jinja2 HTML templates
│   ├── splash.html         # Root landing/splash page
│   └── landing.html        # /home marketing page
├── static/
│   └── uploads/
│       ├── audio/          # Generated/uploaded audio files
│       └── videos/         # Generated/uploaded video files
├── requirements.txt
└── .gitignore
```

---

## 🚀 Getting Started

### Prerequisites

- Python 3.9+
- A [Google Gemini API key](https://aistudio.google.com/app/apikey)

### Installation

```bash
# 1. Clone the repository
git clone https://github.com/kyroo404/youtube_automation_autotube.git
cd youtube_automation_autotube

# 2. Create and activate a virtual environment
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate

# 3. Install dependencies
pip install -r requirements.txt

# 4. Create a .env file
cp .env.example .env            # or create manually (see below)
```

### Environment Variables

Create a `.env` file in the project root:

```env
SECRET_KEY=your-super-secret-key
GEMINI_API_KEY=your-gemini-api-key-here
```

| Variable | Description | Default |
|---|---|---|
| `SECRET_KEY` | Flask session secret | `autotube-default-secret` |
| `GEMINI_API_KEY` | Google Gemini API key | *(required for AI features)* |

### Run the App

```bash
python app.py
```

Visit `http://localhost:5000` to open the splash page, or `http://localhost:5000/home` for the landing page.

---

## 🗄️ Database

AutoTube uses **SQLite** out of the box — no setup required. The database file (`autotube.db`) is auto-created on first run.

### Models

**User** — Stores account info and links to a YouTube channel.  
**Video** — Full video record including script, research, tags, character, voice, tone, duration, and file paths.  
**Suggestion** — User feedback entries (can be anonymous).

---

## 🔌 API Reference

All API routes are mounted under `/api`.

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/...` | See `routes/api_routes.py` for full endpoint list |

The API returns JSON for all responses, making it easy to integrate with external tools or a frontend framework.

---

## 🧠 AI Generation Pipeline

AutoTube uses **Google Gemini** to power:

1. **Research** — Gathers context and talking points for a given topic
2. **Script Writing** — Produces a full video script with the selected tone and duration
3. **Metadata** — Generates YouTube-optimized titles, descriptions, and tags
4. **Thumbnail Copy** — Suggests punchy text for thumbnails

Configure generation options (character, voice, tone, duration) per video from the dashboard.

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Backend | Python, Flask, Flask-SQLAlchemy |
| Database | SQLite |
| AI | Google Gemini API |
| Frontend | HTML, CSS, JavaScript (Jinja2 templates) |
| Config | python-dotenv |

---

## 🤝 Contributing

Contributions are welcome! To get started:

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/your-feature`
3. Commit your changes: `git commit -m "Add your feature"`
4. Push to your branch: `git push origin feature/your-feature`
5. Open a Pull Request

---

## 📄 License

This project is open source. See the repository for license details.

---

## 🙋 Author

Made by [@kyroo404](https://github.com/kyroo404)
