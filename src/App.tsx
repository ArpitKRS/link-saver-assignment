import React from 'react';
import { Auth } from './components/Auth';
import { Header } from './components/Header';
import { AddBookmarkForm } from './components/AddBookmarkForm';
import { BookmarkList } from './components/BookmarkList';
import { useAuth } from './hooks/useAuth';
import { useTheme } from './hooks/useTheme';

function App() {
  const { user, loading } = useAuth();
  const { isDark } = useTheme();

  // Initialize theme on first load
  React.useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDark]);

  if (loading) {
    return (
      <div className="min-h-screen gradient-bg flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-primary-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-neutral-600 dark:text-neutral-400">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Auth />;
  }

  return (
    <div className="min-h-screen gradient-bg transition-colors">
      <Header />
      
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="space-y-8">
          <div className="text-center">
            <h2 className="text-3xl font-bold font-display text-neutral-900 dark:text-white mb-2">
              Your Bookmarks
            </h2>
            <p className="text-neutral-600 dark:text-neutral-400 max-w-2xl mx-auto">
              Save any link and get an AI-generated summary instantly. Organize with tags and search through your collection.
            </p>
          </div>

          <div className="flex justify-center">
            <AddBookmarkForm />
          </div>

          <BookmarkList />
        </div>
      </main>
    </div>
  );
}

export default App;