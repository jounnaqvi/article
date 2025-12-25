# Article Management System

A complete three-phase full-stack application for scraping, enhancing, and managing articles with AI-powered content improvement.

## Features

### Phase 1: Web Scraping & Backend APIs
- Scrapes articles from BeyondChats blog
- Stores article data in Supabase database
- Full CRUD REST APIs using Supabase Edge Functions
- Secure data persistence with Row Level Security (RLS)

### Phase 2: AI-Powered Article Enhancement
- Retrieves the latest article from the database
- Searches Google for the article title
- Scrapes top 2 search results for reference content
- Uses OpenAI GPT-3.5 to rewrite and enhance articles
- Publishes enhanced articles with proper citations

### Phase 3: React Frontend
- Clean, responsive, production-ready UI
- Article listing with card-based layout
- Detailed article view with citations
- Full CRUD operations (Create, Read, Update, Delete)
- One-click scraping and enhancement workflows

## Tech Stack

**Frontend:**
- React 18 with TypeScript
- Vite for build tooling
- Tailwind CSS for styling
- Lucide React for icons

**Backend:**
- Supabase for database and hosting
- Supabase Edge Functions (Deno runtime)
- PostgreSQL with RLS

**APIs & Services:**
- OpenAI GPT-3.5 for article enhancement
- Google Search for research
- Custom web scraping logic

## Project Structure

```
├── src/
│   ├── components/
│   │   ├── ArticleCard.tsx      # Article preview card
│   │   ├── ArticleDetail.tsx    # Full article view modal
│   │   └── ArticleForm.tsx      # Create/edit article form
│   ├── lib/
│   │   ├── api.ts               # API client for edge functions
│   │   └── supabase.ts          # Supabase client configuration
│   ├── App.tsx                  # Main application component
│   ├── main.tsx                 # Application entry point
│   └── index.css                # Global styles
├── supabase/
│   └── functions/
│       ├── articles/            # CRUD operations
│       ├── scrape-beyondchats/  # Web scraping function
│       └── enhance-article/     # AI enhancement function
└── README.md
```

## Database Schema

**articles table:**
- `id` - Unique identifier (UUID)
- `title` - Article title
- `content` - Full article content
- `excerpt` - Short summary
- `author` - Author name
- `published_date` - Publication date
- `source_url` - Original article URL
- `image_url` - Featured image URL
- `status` - Article status (published/enhanced)
- `citations` - Reference articles (JSON)
- `created_at` - Creation timestamp
- `updated_at` - Last update timestamp

## API Endpoints

### Articles CRUD
- `GET /functions/v1/articles` - Get all articles
- `GET /functions/v1/articles/:id` - Get article by ID
- `POST /functions/v1/articles` - Create new article
- `PUT /functions/v1/articles/:id` - Update article
- `DELETE /functions/v1/articles/:id` - Delete article

### Operations
- `POST /functions/v1/scrape-beyondchats` - Scrape BeyondChats blog
- `POST /functions/v1/enhance-article` - Enhance latest article with AI

## Getting Started

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Start development server:**
   The dev server starts automatically.

3. **Initial setup:**
   - Click "Scrape Articles" to fetch articles from BeyondChats
   - Enter an OpenAI API key when using "Enhance Latest"
   - Use the UI to create, edit, and manage articles

## Usage

### Scraping Articles
1. Click the "Scrape Articles" button in the header
2. The system will fetch articles from BeyondChats blog
3. Articles are automatically stored in the database
4. The UI updates to display the scraped articles

### Enhancing Articles
1. Ensure you have at least one article in the database
2. Click the "Enhance Latest" button
3. Enter your OpenAI API key when prompted
4. The system will:
   - Search Google for the article title
   - Scrape the top 2 results
   - Use AI to rewrite and improve the article
   - Add citations to the enhanced article
5. The enhanced article is saved with "enhanced" status

### Managing Articles
- **View:** Click any article card to see full details
- **Create:** Click "New Article" button to create manually
- **Edit:** Click the edit icon in article detail view
- **Delete:** Click the delete icon in article detail view

## Security

- Row Level Security (RLS) enabled on all tables
- Public read access for published/enhanced articles
- Authenticated write operations
- Secure API key handling for external services

## Build for Production

```bash
npm run build
```

The production-ready build will be available in the `dist/` directory.

## Environment Variables

Required environment variables are automatically configured:
- `VITE_SUPABASE_URL` - Supabase project URL
- `VITE_SUPABASE_ANON_KEY` - Supabase anonymous key

## Notes

- OpenAI API key is required for the enhancement feature
- Web scraping may be affected by website structure changes
- Google search scraping is done without API for simplicity
- The application uses a service role key on the backend for full database access
