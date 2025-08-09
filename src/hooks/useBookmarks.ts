import { useEffect, useState } from 'react';
import { supabase, Bookmark } from '../lib/supabase';
import { useAuth } from './useAuth';

export function useBookmarks() {
  const { user } = useAuth();
  const [bookmarks, setBookmarks] = useState<Bookmark[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      fetchBookmarks();
      
      // Set up real-time subscription
      const subscription = supabase
        .channel('bookmarks_changes')
        .on('postgres_changes', 
          { 
            event: '*', 
            schema: 'public', 
            table: 'bookmarks',
            filter: `user_id=eq.${user.id}`
          }, 
          (payload) => {
            if (payload.eventType === 'INSERT') {
              setBookmarks(prev => [...prev, payload.new as Bookmark]);
            } else if (payload.eventType === 'UPDATE') {
              setBookmarks(prev => prev.map(b => 
                b.id === payload.new.id ? payload.new as Bookmark : b
              ));
            } else if (payload.eventType === 'DELETE') {
              setBookmarks(prev => prev.filter(b => b.id !== payload.old.id));
            }
          }
        )
        .subscribe();

      return () => {
        subscription.unsubscribe();
      };
    } else {
      setBookmarks([]);
      setLoading(false);
    }
  }, [user]);

  const fetchBookmarks = async () => {
    if (!user) return;

    setLoading(true);
    const { data, error } = await supabase
      .from('bookmarks')
      .select('*')
      .order('position', { ascending: true })
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching bookmarks:', error);
    } else {
      setBookmarks(data || []);
    }
    setLoading(false);
  };

  const addBookmark = async (url: string, tags: string[] = []) => {
    if (!user) return { error: new Error('User not authenticated') };

    setLoading(true);
    
    try {
      // Extract title and favicon
      const { title, favicon } = await extractMetadata(url);
      
      // Generate summary using Jina AI
      const summary = await generateSummary(url);

      // Get next position
      const maxPosition = Math.max(...bookmarks.map(b => b.position), -1);

      const { data, error } = await supabase
        .from('bookmarks')
        .insert({
          user_id: user.id,
          url,
          title,
          favicon,
          summary,
          tags,
          position: maxPosition + 1,
        })
        .select()
        .single();

      if (error) {
        console.error('Error adding bookmark:', error);
        return { error };
      }

      setBookmarks(prev => [...prev, data]);
      return { data, error: null };
    } catch (err) {
      console.error('Error processing bookmark:', err);
      return { error: err as Error };
    } finally {
      setLoading(false);
    }
  };

  const updateBookmark = async (id: string, updates: Partial<Bookmark>) => {
    if (!user) return { error: new Error('User not authenticated') };

    const { data, error } = await supabase
      .from('bookmarks')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      console.error('Error updating bookmark:', error);
      return { error };
    }

    // Don't manually update state here - let real-time subscription handle it
    return { data, error: null };
  };

  const deleteBookmark = async (id: string) => {
    if (!user) return { error: new Error('User not authenticated') };

    const { error } = await supabase
      .from('bookmarks')
      .delete()
      .eq('id', id);

    if (error) {
      console.error('Error deleting bookmark:', error);
      return { error };
    }

    // Don't manually update state here - let real-time subscription handle it
    return { error: null };
  };

  const reorderBookmarks = async (newOrder: Bookmark[]) => {
    if (!user) return;

    const updates = newOrder.map((bookmark, index) => ({
      id: bookmark.id,
      position: index,
    }));

    // Optimistically update UI
    setBookmarks(newOrder);

    // Update positions in database
    for (const update of updates) {
      await supabase
        .from('bookmarks')
        .update({ position: update.position })
        .eq('id', update.id);
    }
  };

  return {
    bookmarks,
    loading,
    addBookmark,
    updateBookmark,
    deleteBookmark,
    reorderBookmarks,
    refetch: fetchBookmarks,
  };
}

async function extractMetadata(url: string) {
  try {
    // Try to fetch the page and extract title and favicon
    const response = await fetch(url, { mode: 'no-cors' });
    // Since we can't actually parse the HTML due to CORS, we'll use fallbacks
    const title = new URL(url).hostname.replace('www.', '');
    const favicon = `https://www.google.com/s2/favicons?domain=${new URL(url).hostname}&sz=64`;
    
    return { title, favicon };
  } catch (error) {
    console.error('Error extracting metadata:', error);
    const title = new URL(url).hostname.replace('www.', '');
    const favicon = `https://www.google.com/s2/favicons?domain=${new URL(url).hostname}&sz=64`;
    return { title, favicon };
  }
}

async function generateSummary(url: string): Promise<string> {
  try {
    // Use Jina AI API as specified
    const target = encodeURIComponent(url);
    const response = await fetch(`https://r.jina.ai/http://${target}`, {
      method: 'GET',
      headers: {
        'Accept': 'text/plain',
        'User-Agent': 'Mozilla/5.0 (compatible; LinkSaver/1.0)'
      },
      signal: AbortSignal.timeout(15000) // 15 second timeout
    });

    if (!response.ok) {
      return generateFallbackSummary(url);
    }

    const text = await response.text();
    
    if (!text || text.trim().length < 50) {
      return generateFallbackSummary(url);
    }

    // Extract meaningful content from Jina AI response
    return extractSummaryFromJinaResponse(text, url);
  } catch (error) {
    console.error('Error generating summary:', error);
    return generateFallbackSummary(url);
  }
}

function extractSummaryFromJinaResponse(jinaText: string, url: string): string {
  try {
    // Remove the title and URL source lines
    let content = jinaText.replace(/^Title:.*$/m, '').replace(/^URL Source:.*$/m, '').trim();
    
    // Remove "Markdown Content:" header if present
    content = content.replace(/^Markdown Content:\s*/m, '').trim();
    
    // Remove image references and links
    content = content.replace(/!\[Image \d+:.*?\]\(.*?\)/g, '');
    content = content.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1');
    
    // Remove excessive whitespace and newlines
    content = content.replace(/\n{3,}/g, '\n\n').replace(/\s{2,}/g, ' ').trim();
    
    // Extract first meaningful paragraph(s)
    const paragraphs = content.split('\n\n').filter(p => p.trim().length > 30);
    
    if (paragraphs.length === 0) {
      return generateFallbackSummary(url);
    }
    
    // Take first 1-2 meaningful paragraphs
    let summary = paragraphs[0];
    if (summary.length < 200 && paragraphs.length > 1) {
      summary += ' ' + paragraphs[1];
    }
    
    return truncateText(summary, 400);
  } catch (error) {
    console.error('Error extracting summary from Jina response:', error);
    return generateFallbackSummary(url);
  }
}


function generateFallbackSummary(url: string): string {
  try {
    const urlObj = new URL(url);
    const domain = urlObj.hostname.replace('www.', '');
    const path = urlObj.pathname;
    
    // Generate a meaningful description based on URL structure
    let summary = `Content from ${domain}`;
    
    if (path && path !== '/') {
      const pathParts = path.split('/').filter(part => part.length > 0);
      if (pathParts.length > 0) {
        const lastPart = pathParts[pathParts.length - 1]
          .replace(/[-_]/g, ' ')
          .replace(/\.(html|php|aspx?)$/i, '');
        summary += ` - ${lastPart}`;
      }
    }
    
    // Add some context based on domain
    const domainContext = getDomainContext(domain);
    if (domainContext) {
      summary += `. ${domainContext}`;
    }
    
    return summary;
  } catch (error) {
    return 'Bookmark saved successfully. Summary generation temporarily unavailable.';
  }
}

function getDomainContext(domain: string): string {
  const contexts: Record<string, string> = {
    'github.com': 'Code repository and development platform',
    'stackoverflow.com': 'Programming Q&A community',
    'medium.com': 'Online publishing platform',
    'dev.to': 'Developer community and articles',
    'youtube.com': 'Video content platform',
    'twitter.com': 'Social media platform',
    'x.com': 'Social media platform',
    'linkedin.com': 'Professional networking platform',
    'reddit.com': 'Social news and discussion platform',
    'wikipedia.org': 'Collaborative encyclopedia',
    'docs.google.com': 'Google Docs document',
    'notion.so': 'Workspace and documentation platform',
  };
  
  return contexts[domain] || '';
}

function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  
  // Try to cut at a sentence boundary
  const truncated = text.substring(0, maxLength);
  const lastSentence = truncated.lastIndexOf('.');
  
  if (lastSentence > maxLength * 0.7) {
    return truncated.substring(0, lastSentence + 1);
  }
  
  // Otherwise cut at word boundary
  const lastSpace = truncated.lastIndexOf(' ');
  if (lastSpace > maxLength * 0.8) {
    return truncated.substring(0, lastSpace) + '...';
  }
  
  return truncated + '...';
}