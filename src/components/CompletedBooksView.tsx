import React, { useState } from 'react';
import { Book, UserProgress } from '../types';
import { BookCard } from './BookCard';
import { CheckCircle2, Search, X, BookMarked } from 'lucide-react';
import { AudioPlayerBar } from './AudioPlayerBar';

interface CompletedBooksViewProps {
  books: Book[];
  progressMap: Record<string, UserProgress>;
  onSelectBook: (book: Book) => void;
  onToggleFavorite: (bookId: string) => void;
  onToggleCurrentlyReading: (bookId: string) => void;
  onBrowseLibrary: () => void;
}

export const CompletedBooksView: React.FC<CompletedBooksViewProps> = ({
  books,
  progressMap,
  onSelectBook,
  onToggleFavorite,
  onToggleCurrentlyReading,
  onBrowseLibrary
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeAudioBook, setActiveAudioBook] = useState<Book | null>(null);

  const completedBooks = React.useMemo(() => {
    return books
      .filter(b => {
        const p = progressMap[b.id];
        if (!p) return false;
        const totalBlinks = b.totalChapters || b.blinks?.length || 0;
        const completedBlinks = p.completedBlinkIds?.length ?? 0;
        return p.isCompleted || (totalBlinks > 0 && completedBlinks === totalBlinks);
      })
      .sort((a, b) => (progressMap[b.id]?.lastReadTimestamp || 0) - (progressMap[a.id]?.lastReadTimestamp || 0));
  }, [books, progressMap]);

  const categories = React.useMemo(() => {
    const cats = new Set<string>();
    completedBooks.forEach(b => {
      if (b.category) cats.add(b.category);
    });
    return ['All', ...Array.from(cats).sort()];
  }, [completedBooks]);

  const filteredBooks = completedBooks.filter(b => {
    const matchCat = selectedCategory === 'All' || b.category === selectedCategory;
    const matchSearch =
      searchQuery.trim() === '' ||
      b.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.author.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (b.subcategory && b.subcategory.toLowerCase().includes(searchQuery.toLowerCase()));

    return matchCat && matchSearch;
  });

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-8 w-full max-w-full overflow-x-hidden">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <div className="flex items-center space-x-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shadow-xs">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-slate-100">
              Completed Books
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            {completedBooks.length === 0
              ? 'Books you finish reading will appear here for easy revisiting.'
              : `${completedBooks.length} ${completedBooks.length === 1 ? 'book' : 'books'} finished and mastered.`}
          </p>
        </div>

        {/* Search Input */}
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search completed books..."
            className="w-full pl-9 pr-10 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 shadow-xs placeholder:text-slate-400"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 w-5 h-5 flex items-center justify-center rounded-full bg-slate-200 hover:bg-slate-300 dark:bg-slate-700 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200 cursor-pointer"
              title="Clear search"
            >
              <X className="w-3 h-3 stroke-[2.5]" />
            </button>
          )}
        </div>
      </div>

      {/* Category Pills if more than 1 category */}
      {completedBooks.length > 0 && categories.length > 2 && (
        <div className="flex items-center space-x-2 overflow-x-auto pt-2 pb-4">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-slate-50'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      )}

      {/* Completed Books Grid */}
      {filteredBooks.length > 0 && (
        <div className="space-y-4">
          {searchQuery && (
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
              In Your Completed Shelf ({filteredBooks.length})
            </h3>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredBooks.map((book) => (
              <BookCard
                key={book.id}
                book={book}
                progress={progressMap[book.id]}
                onSelect={onSelectBook}
                onStartAudio={(b) => setActiveAudioBook(b)}
                onToggleFavorite={onToggleFavorite}
                onToggleCurrentlyReading={onToggleCurrentlyReading}
              />
            ))}
          </div>
        </div>
      )}

      {/* Empty State */}
      {completedBooks.length === 0 && !searchQuery && (
        <div className="py-20 text-center max-w-md mx-auto space-y-4">
          <div className="w-16 h-16 mx-auto rounded-3xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200/60 dark:border-emerald-900/60 flex items-center justify-center text-emerald-500 shadow-sm">
            <CheckCircle2 className="w-8 h-8 stroke-[1.75]" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              No Completed Books Yet
            </h3>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1.5 leading-relaxed">
              Finish all insights in a book to mark it complete and track your reading milestones here.
            </p>
          </div>
          <button
            onClick={onBrowseLibrary}
            className="inline-flex items-center space-x-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white text-xs sm:text-sm font-semibold shadow-md transition transform hover:scale-105 cursor-pointer"
          >
            <BookMarked className="w-4 h-4" />
            <span>Browse All Books in Library</span>
          </button>
        </div>
      )}

      {/* When searching but no matches */}
      {searchQuery && filteredBooks.length === 0 && completedBooks.length > 0 && (
        <div className="py-16 text-center text-slate-400">
          <p className="text-base font-medium">No completed books match "{searchQuery}"</p>
          <p className="text-xs mt-1">Try another keyword or author name.</p>
        </div>
      )}

      {/* Floating Audio Player */}
      {activeAudioBook && (
        <AudioPlayerBar
          bookTitle={activeAudioBook.title}
          activeHeadline={`Summary Overview · ${activeAudioBook.title}`}
          activeText={`The 1-Page Summary of ${activeAudioBook.title} by ${activeAudioBook.author}. ${activeAudioBook.onePageSummary.elevatorPitch}. Central thesis: ${activeAudioBook.onePageSummary.coreThesis}. Key conceptual pillars: ${activeAudioBook.onePageSummary.keyPillars.join('. ')}`}
          onClose={() => setActiveAudioBook(null)}
        />
      )}
    </div>
  );
};
