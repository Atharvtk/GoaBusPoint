# GoaBusPoint

**GoaBusPoint** — Local Bus Stop Finder & Navigator for the Mapusa ↔ Casarvarnem route in North Goa.

A full-stack web application helping users find bus stops, view routes on an interactive map, and navigate North Goa's local bus network.

---

## 🎯 Overview

GoaBusPoint is a 26-stop bus finder for the **Mapusa ↔ Casarvarnem** route in North Goa. Built with a modern tech stack, it provides:

- **Interactive Map** — Leaflet + OpenStreetMap showing all 26 bus stops
- **Stop Search** — Find stops by name with fuzzy matching
- **Route Visualization** — View the complete route with stop sequence
- **Stop Details** — Detailed information for each stop (name, location, sequence)
- **Responsive Design** — Works on desktop and mobile

---

## 🛠 Tech Stack

| Layer | Technology | Details |
|-------|------------|---------|
| **Backend** | Express.js | REST API on port 5000 |
| **Database** | MySQL 8.0 | Schema + seed data for 26 stops |
| **Frontend** | React 18 + Vite | SPA on port 5173 |
| **Map** | Leaflet + React-Leaflet | OpenStreetMap tiles |
| **Styling** | CSS Modules / Vanilla CSS | Modern, responsive design |

---

## 📁 Project Structure

```
GoaBusPoint/
├── backend/          # Express.js API server
│   ├── src/
│   │   ├── config/       # Database configuration
│   │   ├── controllers/  # Route handlers
│   │   ├── models/       # Data models
│   │   └── routes/       # API routes
│   ├── .env              # Environment variables (create from .env.example)
│   ├── package.json
│   └── server.js
├── database/         # MySQL schema & seed data
│   ├── schema.sql        # Table definitions
│   └── seed.sql          # 26 bus stops for Mapusa ↔ Casarvarnem
├── docs/             # Documentation
│   ├── api-endpoints.md
│   ├── architecture.md
│   └── field-verification-checklist.md
├── frontend/         # React 18 + Vite app
│   ├── src/
│   │   ├── components/   # Reusable UI components
│   │   ├── pages/        # Page components
│   │   ├── data/         # Static data (stops)
│   │   ├── utils/        # Hooks & utilities
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── styles.css
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── .gitignore
└── README.md
```

---

## 🚀 Quick Start

### Prerequisites

- **Node.js** 18+ and npm
- **MySQL** 8.0+ running locally
- **Git** (for cloning)

---

### 1. Database Setup

```bash
# Start MySQL and create the database
mysql -u root -p

# In MySQL shell:
CREATE DATABASE goabuspoint;
EXIT;

# Run schema and seed
mysql -u root -p goabuspoint < database/schema.sql
mysql -u root -p goabuspoint < database/seed.sql
```

---

### 2. Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Configure environment
cp .env.example .env
# Edit .env with your MySQL credentials:
# DB_HOST=localhost
# DB_USER=root
# DB_PASSWORD=your_password
# DB_NAME=goabuspoint
# PORT=5000

# Start development server (with nodemon)
npm run dev
```

The backend API will be available at **http://localhost:5000**

**API Endpoints:**
- `GET /api/stops` — List all 26 stops
- `GET /api/stops/:id` — Get stop by ID
- `GET /api/stops/search?q=<query>` — Search stops by name

---

### 3. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

The frontend will be available at **http://localhost:5173**

---

## 🗺 Features

### Interactive Map (Leaflet + OpenStreetMap)
- All 26 stops plotted with custom markers
- Click any marker for stop details
- Responsive zoom/pan controls

### Stop Search
- Real-time fuzzy search by stop name
- Keyboard navigation support
- Results highlight on map

### Route View
- Complete Mapusa ↔ Casarvarnem route visualization
- Stop sequence numbering
- Direction indicators

### Stop Details Page
- Stop name, sequence number, coordinates
- Nearby landmarks (from seed data)
- Navigation to previous/next stops

---

## 📦 Available Scripts

### Backend (`/backend`)
| Command | Description |
|---------|-------------|
| `npm run dev` | Start with nodemon (auto-reload) |
| `npm start` | Start production server |

### Frontend (`/frontend`)
| Command | Description |
|---------|-------------|
| `npm run dev` | Start Vite dev server (port 5173) |
| `npm run build` | Build for production |
| `npm run preview` | Preview production build |

---

## 🌐 Deployment

### Backend
- Set `NODE_ENV=production`
- Use a process manager (PM2, systemd)
- Configure reverse proxy (Nginx)
- Set secure `.env` values

### Frontend
```bash
cd frontend
npm run build
# Deploy dist/ folder to static hosting (Vercel, Netlify, etc.)
```

### Database
- Use managed MySQL (AWS RDS, Azure Database, etc.)
- Run migrations from `database/schema.sql`
- Seed initial data from `database/seed.sql`

---

## 📚 Documentation

- [API Endpoints](docs/api-endpoints.md) — Full API reference
- [Architecture](docs/architecture.md) — System design overview
- [Field Verification Checklist](docs/field-verification-checklist.md) — Data validation guide

---

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'feat: add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## 📄 License

MIT License — feel free to use and modify for your projects.

---

## 🙏 Acknowledgments

- **OpenStreetMap** contributors for map tiles
- **Leaflet** for the mapping library
- **React-Leaflet** for React bindings
- Local Goa bus network data

---

**Made for North Goa commuters** 🚌