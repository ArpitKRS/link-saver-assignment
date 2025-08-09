# Link Saver

A modern, AI-powered bookmark management application built with React, TypeScript, and Supabase. Save any link and get an AI-generated summary instantly. Organize your bookmarks with tags and search through your collection with ease.

## ✨ Features

- **AI-Powered Summaries**: Automatically generate summaries for your bookmarks using AI
- **Smart Metadata Extraction**: Automatically extracts titles and favicons from URLs
- **Tag Organization**: Organize bookmarks with custom tags
- **Advanced Search**: Search through titles, URLs, and summaries
- **Real-time Updates**: Live updates with Supabase real-time subscriptions
- **Drag & Drop Reordering**: Reorder bookmarks with drag and drop functionality
- **Dark Mode**: Beautiful dark/light theme support
- **Responsive Design**: Works seamlessly on desktop and mobile devices
- **User Authentication**: Secure user authentication with Supabase Auth

## 🚀 Tech Stack

- **Frontend**: React 18, TypeScript, Vite
- **Styling**: Tailwind CSS
- **Backend**: Supabase (PostgreSQL, Auth, Real-time)
- **AI Integration**: Jina AI for content summarization
- **Icons**: Lucide React
- **Drag & Drop**: React Beautiful DnD

## 📦 Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd link-saver
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   Create a `.env` file in the root directory:
   ```env
   VITE_SUPABASE_URL=your_supabase_url
   VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
   ```

4. **Set up Supabase**
   - Create a new Supabase project
   - Run the migrations in the `supabase/migrations` directory
   - Copy your Supabase URL and anon key to the `.env` file

5. **Start the development server**
   ```bash
   npm run dev
   ```

## 🗄️ Database Schema

The application uses a simple but effective database schema:

```sql
-- Bookmarks table
CREATE TABLE bookmarks (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  url TEXT NOT NULL,
  title TEXT,
  favicon TEXT,
  summary TEXT,
  tags TEXT[] DEFAULT '{}',
  position INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

## 🎯 Usage

1. **Authentication**: Sign up or log in using the authentication system
2. **Adding Bookmarks**: Click "Add Bookmark" and enter a URL. The app will automatically:
   - Extract the page title and favicon
   - Generate an AI summary
   - Allow you to add custom tags
3. **Organizing**: Use tags to categorize your bookmarks
4. **Searching**: Use the search bar to find specific bookmarks
5. **Reordering**: Drag and drop bookmarks to reorder them
6. **Theme**: Toggle between light and dark themes

## 🔧 Development

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

### Project Structure

```
src/
├── components/          # React components
│   ├── AddBookmarkForm.tsx
│   ├── Auth.tsx
│   ├── BookmarkCard.tsx
│   ├── BookmarkFilters.tsx
│   ├── BookmarkList.tsx
│   └── Header.tsx
├── hooks/              # Custom React hooks
│   ├── useAuth.ts
│   ├── useBookmarks.ts
│   └── useTheme.ts
├── lib/                # Utility libraries
│   └── supabase.ts
└── App.tsx            # Main application component
```

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- [Supabase](https://supabase.com) for the backend infrastructure
- [Jina AI](https://jina.ai) for AI-powered content summarization
- [Tailwind CSS](https://tailwindcss.com) for the styling framework
- [Lucide React](https://lucide.dev) for the beautiful icons
