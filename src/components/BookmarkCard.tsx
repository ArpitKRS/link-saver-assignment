import React, { useState } from 'react';
import { ExternalLink, Trash2, Eye, EyeOff, Clock, Tag } from 'lucide-react';
import { Bookmark } from '../lib/supabase';
import { useBookmarks } from '../hooks/useBookmarks';

interface BookmarkCardProps {
  bookmark: Bookmark;
}

export function BookmarkCard({ bookmark }: BookmarkCardProps) {
  const [showSummary, setShowSummary] = useState(false);
  const [loading, setLoading] = useState(false);
  const { deleteBookmark } = useBookmarks();

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete this bookmark?')) return;
    
    setLoading(true);
    await deleteBookmark(bookmark.id);
    setLoading(false);
  };

  const handleVisit = () => {
    window.open(bookmark.url, '_blank', 'noopener,noreferrer');
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="card p-6 group hover:shadow-large animate-fade-in">
      <div className="flex items-start gap-4">
        {/* Favicon */}
        <div className="flex-shrink-0">
          <img
            src={bookmark.favicon || `https://www.google.com/s2/favicons?domain=${new URL(bookmark.url).hostname}&sz=64`}
            alt="Favicon"
            className="w-12 h-12 rounded-xl bg-neutral-100 dark:bg-neutral-700 object-contain shadow-soft"
            onError={(e) => {
              (e.target as HTMLImageElement).src = `https://www.google.com/s2/favicons?domain=${new URL(bookmark.url).hostname}&sz=64`;
            }}
          />
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2 mb-2">
            <h3 className="text-lg font-semibold font-display text-neutral-900 dark:text-white line-clamp-2">
              {bookmark.title || new URL(bookmark.url).hostname}
            </h3>
            
            <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
              <button
                onClick={() => setShowSummary(!showSummary)}
                className="p-2 text-neutral-400 hover:text-primary-600 dark:hover:text-primary-400 hover:bg-primary-50 dark:hover:bg-primary-900/20 rounded-xl transition-all duration-200 hover:scale-105"
                title={showSummary ? 'Hide summary' : 'Show summary'}
              >
                {showSummary ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
              
              <button
                onClick={handleVisit}
                className="p-2 text-neutral-400 hover:text-accent-600 dark:hover:text-accent-400 hover:bg-accent-50 dark:hover:bg-accent-900/20 rounded-xl transition-all duration-200 hover:scale-105"
                title="Visit link"
              >
                <ExternalLink className="w-4 h-4" />
              </button>
              
              <button
                onClick={handleDelete}
                disabled={loading}
                className="p-2 text-neutral-400 hover:text-coral-600 dark:hover:text-coral-400 hover:bg-coral-50 dark:hover:bg-coral-900/20 rounded-xl transition-all duration-200 hover:scale-105 disabled:opacity-50"
                title="Delete bookmark"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* URL */}
          <p className="text-sm text-primary-600 dark:text-primary-400 mb-3 truncate font-mono">
            {bookmark.url}
          </p>

          {/* Tags */}
          {bookmark.tags && bookmark.tags.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-3">
              {bookmark.tags.map((tag) => (
                <span
                  key={tag}
                  className="inline-flex items-center gap-1 px-2 py-1 bg-accent-100 dark:bg-accent-700 text-accent-700 dark:text-accent-300 text-xs rounded-full shadow-soft"
                >
                  <Tag className="w-3 h-3" />
                  {tag}
                </span>
              ))}
            </div>
          )}

          {/* Summary */}
          {showSummary && bookmark.summary && (
            <div className="mb-3 p-4 bg-gradient-to-r from-primary-50 to-accent-50 dark:from-primary-900/20 dark:to-accent-900/20 rounded-xl border-l-4 border-primary-500 shadow-soft animate-slide-up">
              <h4 className="text-sm font-medium font-display text-neutral-900 dark:text-white mb-2">
                AI Summary:
              </h4>
              <p className="text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed">
                {bookmark.summary}
              </p>
            </div>
          )}

          {/* Timestamp */}
          <div className="flex items-center gap-1 text-xs text-neutral-500 dark:text-neutral-400">
            <Clock className="w-3 h-3" />
            Added {formatDate(bookmark.created_at)}
          </div>
        </div>
      </div>
    </div>
  );
}