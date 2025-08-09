import React, { useState, useMemo } from 'react';
import { BookmarkCard } from './BookmarkCard';
import { BookmarkFilters } from './BookmarkFilters';
import { useBookmarks } from '../hooks/useBookmarks';
import { Bookmark } from 'lucide-react';

export function BookmarkList() {
  const { bookmarks, loading } = useBookmarks();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTag, setSelectedTag] = useState<string | null>(null);

  const availableTags = useMemo(() => {
    const allTags = bookmarks.flatMap(bookmark => bookmark.tags || []);
    return [...new Set(allTags)].sort();
  }, [bookmarks]);

  const filteredBookmarks = useMemo(() => {
    return bookmarks.filter(bookmark => {
      const matchesSearch = !searchQuery || 
        bookmark.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        bookmark.url.toLowerCase().includes(searchQuery.toLowerCase()) ||
        bookmark.summary?.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesTag = !selectedTag || 
        (bookmark.tags && bookmark.tags.includes(selectedTag));

      return matchesSearch && matchesTag;
    });
  }, [bookmarks, searchQuery, selectedTag]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-primary-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-neutral-600 dark:text-neutral-400">Loading bookmarks...</p>
        </div>
      </div>
    );
  }

  if (bookmarks.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-primary-100 to-accent-100 dark:from-primary-900 dark:to-accent-900 rounded-2xl mb-4 shadow-soft">
          <Bookmark className="w-8 h-8 text-primary-400" />
        </div>
        <h3 className="text-xl font-semibold font-display text-neutral-900 dark:text-white mb-2">
          No bookmarks yet
        </h3>
        <p className="text-neutral-600 dark:text-neutral-400 max-w-sm mx-auto">
          Start by adding your first bookmark above. Each bookmark will be automatically summarized using AI.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <BookmarkFilters
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        selectedTag={selectedTag}
        onTagChange={setSelectedTag}
        availableTags={availableTags}
      />

      {filteredBookmarks.length === 0 ? (
        <div className="text-center py-8">
          <p className="text-neutral-600 dark:text-neutral-400">
            No bookmarks match your current filters.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredBookmarks.map(bookmark => (
            <BookmarkCard key={bookmark.id} bookmark={bookmark} />
          ))}
        </div>
      )}
    </div>
  );
}