# 🎵 Lyrics Organizer - Premium Song Management Platform

A sophisticated, elegant platform for organizing songs across multiple genres with hierarchical categorization (Genre → Deity → Language), automated lyrics extraction from the web, and beautiful PWA support.

## 🌟 Project Vision

Create the ultimate song organization platform for devotional and traditional music enthusiasts - particularly focused on Marathi devotional music (Abhang, Bhajan, Bhavgeet), but designed to expand to all genres and languages.

### Core Philosophy
- **Preserve Musical Heritage**: Digitally preserve traditional songs with proper categorization
- **Enhance Accessibility**: Make devotional music easily searchable and accessible
- **Community-Driven**: Enable users to contribute and organize collective knowledge
- **Premium Experience**: Beautiful, intuitive design that respects the spiritual nature of the content

## ✨ Implementation Status

| Feature | Status | Details |
|---------|--------|---------|
| **Project Foundation** | ✅ Complete | Next.js 16.5 (App Router, Turbopack), React 19, TypeScript, Prisma, PostgreSQL |
| **Database Schema** | ✅ Complete | Category, Song, SongImage, ScrapedSource models |
| **Database Seeding** | ✅ Complete | 5 genres, 8 deities, 8 languages seeded with proper hierarchy |
| **Production Deployment** | ✅ Complete | Live on Vercel (`https://organized-k8tp.vercel.app`) with Prisma Postgres & auto-deploy on `master` |
| **API Layer** | ✅ Complete | REST endpoints with full CRUD operations |
| **Homepage** | ✅ Updated | Premium design with gradient background |
| **Genre Pages** | ✅ Updated | Category tree sidebar with filtering |
| **Song Detail Pages** | ✅ Updated | Premium card design with badge styling |
| **Song Creation** | ✅ Updated | Enhanced form with premium styling |
| **Lyrics Scraper** | ✅ Complete | Multi-source extraction (SaReGaMa, LyricsMint, etc.) |
| **Image Upload** | ✅ Complete | With Sharp processing and compression |
| **PWA Support** | ✅ Complete | Manifest, icons, installability |
| **Search Functionality** | ✅ Complete | Client-side search with real-time results |
| **Category Tree** | ✅ Complete | Hierarchical navigation with expand/collapse |

### ⏳ Planned Features
| Feature | Status | Details |
|---------|--------|---------|
| **Authentication** | ❌ Planned | User accounts, favorites, collections |
| **Theme Toggle** | ❌ Planned | Light/dark mode toggle |
| **Favorites/Bookmarks** | ❌ Planned | Save favorite songs and collections |
| **User Collections** | ❌ Planned | Personal playlists and curated collections |
| **Advanced Filtering** | ❌ Planned | Multi-level filters, advanced search |
| **Offline PWA** | ❌ Planned | Service workers for offline access |
| **Export/Import** | ❌ Planned | JSON export, backup/restore |
| **Testing Suite** | ❌ Planned | Unit tests, integration tests, E2E |
| **Performance Optimizations** | ❌ Planned | Lazy loading, code splitting |
| **Mobile App** | ❌ Planned | React Native companion app |

## 🏗️ Architecture

```
lyrics-organizer/
├── src/
│   ├── app/                    # Next.js App Router pages
│   │   ├── api/               # REST API endpoints
│   │   │   ├── categories/route.ts    # Genre/Deity/Language CRUD
│   │   │   ├── songs/route.ts         # Song CRUD operations
│   │   │   ├── scrape/route.ts        # Lyrics extraction service
│   │   │   └── upload/route.ts        # Image upload/processing
│   │   ├── genre/[genre]/page.tsx     # Genre browsing with category tree
│   │   ├── song/[id]/page.tsx         # Individual song pages
│   │   ├── add-song/page.tsx          # Song creation form
│   │   └── page.tsx                   # Homepage
│   │
│   ├── components/            # Reusable UI components
│   │   ├── CategoryTree.tsx   # Hierarchical category browser
│   │   ├── RecentSongs.tsx    # Recent songs list/grid
│   │   └── SearchBar.tsx      # Search component
│   │
│   ├── lib/                   # Business logic
│   │   ├── prisma.ts          # Database client
│   │   └── scraper.ts         # Lyrics scraping utilities
│   │
│   ├── styles/                # Global styles (globals.css)
│   └── types/                 # TypeScript type definitions
│
├── prisma/                    # Database schema
│   ├── schema.prisma          # Prisma schema
│   └── seed.ts                # Database seeding script (8 deities with 3 languages each, proper parent-child relationships)
│
├── public/                    # Static assets
│   ├── manifest.json          # PWA manifest
│   └── icons/                 # PWA icons (192x192, 512x512)
│
├── next.config.ts             # Next.js configuration
├── vercel.json                # Vercel build & deployment configuration
├── tsconfig.json              # TypeScript configuration
└── package.json
```

## 🔧 Technical Stack

| Layer | Technology | Why |
|-------|------------|-----|
| **Frontend** | Next.js 16.5 (Turbopack), React 19, TypeScript | Modern React, Server Components, TypeScript safety |
| **Styling** | Tailwind CSS, CSS Variables | Utility-first CSS, design system ready |
| **Database** | PostgreSQL (Prisma Postgres), Prisma ORM | Managed cloud Postgres, type-safe database |
| **Backend** | Next.js API Routes | Full-stack React framework |
| **Scraping** | Cheerio, Axios | Lightweight HTML parsing |
| **Image Processing** | Sharp | High-performance image manipulation |
| **PWA** | next-pwa | Progressive Web App support |
| **Deployment** | Vercel (`organized-k8tp`) | Auto-deployed on every push to `master` |

## 📚 Data Model

### Category
Hierarchical categories for organizing songs:
- **GENRE**: Abhang, Bhajan, Bollywood, Natya Sangeet, Bhavgeet
- **DEITY**: Krishna, Vitthal, Ganesh, Shiva, Devi, Hanuman, Rama, Dattatreya
- **LANGUAGE**: Marathi, Hindi, Sanskrit, English, Gujarati, Kannada

### Song
A devotional song entry:
- `id`: Unique identifier (cuid)
- `title`: Song title
- `lyrics`: Full lyrics text
- `genreId`: Reference to Category (GENRE type)
- `deityId`: Reference to Category (DEITY type) - optional
- `languageId`: Reference to Category (LANGUAGE type)
- `sourceUrl`: Original source URL
- `sourceName`: Source website name
- `images`: Song images (artwork, photos)

### SongImage
Song-associated images:
- `filePath`: Local storage path
- `fileName`: Original filename
- `mimeType`: Image type (jpg, png, etc.)
- `width`, `height`: Dimensions
- `size`: File size in bytes
- `isCover`: Primary image flag

## 🎨 Design System

### Premium Components Implemented

#### CategoryTree Component
- Hierarchical tree view with expand/collapse functionality
- Color-coded category types (Genre: indigo, Deity: purple, Language: emerald)
- Song count badges
- Smooth animations and transitions
- Responsive layout

#### RecentSongs Component
- Grid layout with responsive columns (1-4 columns)
- Gradient background images
- Hover effects and transitions
- Color-coded badges for genre/deity/language

#### SearchBar Component
- Animated search icon
- Clear button functionality
- Styled input with shadow and focus states
- Dropdown results with click-to-add functionality

#### SongDetail Page
- Premium card design with border
- Cover image display with fallback
- Badge-based metadata display
- Gradient lyrics background
- Image gallery with lazy loading

#### AddSong Page
- Enhanced form styling with premium inputs
- Color-coded select fields
- Action buttons with hover states
- Responsive layout

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- npm/yarn/pnpm

### Installation

```bash
# Clone the repository
git clone https://github.com/meetvardiwale23/organized.git
cd organized

# Install dependencies
npm install

# Set up environment
# Configure DATABASE_URL in .env to point to your PostgreSQL instance

# Run database schema push
npx prisma db push

# Seed the database (5 genres, 8 deities, 8 languages with proper hierarchy)
npm run db:seed

# Start development server
npm run dev
```

### Deployment (Vercel)

- **Live Production URL:** https://organized-k8tp.vercel.app
- **Automatic Deployments:** The `organized-k8tp` Vercel project is connected to `meetvardiwale23/organized` on GitHub. Every push to `master` automatically triggers a new production build and deployment.
- **Database:** Connected to **Prisma Postgres** (`DATABASE_URL` injected in Vercel environment variables).
- **Build Command (`vercel.json`):** `npx prisma generate && npx prisma db push --accept-data-loss && npm run db:seed && npm run build`

### Development

```bash
# Run development server (Turbopack)
npm run dev

# Run production build
npm run build

# Start production server
npm start

# Run linting
npm run lint

# Run type checking
npx tsc --noEmit

# Open Prisma Studio (GUI for database)
npx prisma studio
```

## 🔌 API Reference

### Categories
```
GET    /api/categories          - List all categories (filter by ?type=GENRE|DEITY|LANGUAGE)
GET    /api/categories/tree     - Get categories as a tree structure with nested children
POST   /api/categories          - Create new category
GET    /api/categories/[id]     - Get single category
PUT    /api/categories/[id]     - Update category
DELETE /api/categories/[id]     - Delete category
```

### Songs
```
GET    /api/songs               - List songs (filter by genreId, deityId, languageId, search)
POST   /api/songs               - Create new song
GET    /api/songs/[id]          - Get song with images
PUT    /api/songs/[id]          - Update song
DELETE /api/songs/[id]          - Delete song
```

### Scraping
```
POST   /api/scrape              - Search and extract lyrics from web sources
Body: { query: string }
Response: { results: SearchedSong[] }
```

### Upload
```
POST   /api/upload              - Upload image (multipart/form-data)
GET    /api/upload/[id]         - Get uploaded image info
DELETE /api/upload/[id]         - Delete uploaded image
```

## 🗺️ Roadmap

### Phase 1: Foundation (✅ Complete)
- [x] Project setup and architecture
- [x] Database schema design
- [x] Basic CRUD operations
- [x] Homepage and genre pages
- [x] Song creation form
- [x] Lyrics scraping integration
- [x] Image upload capability

### Phase 2: Polish & UX (In Progress)
- [x] Premium design system implementation
- [x] Category tree with hierarchical navigation
- [x] Enhanced visual components (RecentSongs, SearchBar)
- [x] Badge styling for metadata
- [ ] Theme support (light/dark mode toggle)
- [ ] Advanced search and filtering
- [ ] Error handling improvements
- [ ] Loading states and animations

### Phase 3: User Features (Planned)
- [ ] User authentication (NextAuth)
- [ ] User accounts and profiles
- [ ] Favorites and bookmarks
- [ ] Personal collections/playlists
- [ ] Contribution and curation tools
- [ ] Search history and suggestions

### Phase 4: Community & Sharing (Planned)
- [ ] Public profiles
- [ ] Share songs/collections
- [ ] Commenting system
- [ ] Community contributions
- [ ] Leaderboards for contributors

### Phase 5: Offline & Mobile (Planned)
- [ ] Full offline PWA support
- [ ] Background sync
- [ ] Mobile app (React Native)
- [ ] Push notifications
- [ ] Native install prompts

## 🤝 Contributing

We welcome contributions! Please:

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🙏 Acknowledgments

This project is dedicated to preserving and sharing devotional music traditions. Built with love for the Marathi devotional music community and all who seek spiritual connection through sacred songs.

---

**Ready to start collecting songs?** Visit `/add-song` or browse genres on the homepage.