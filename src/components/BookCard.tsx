import React from 'react';
import { Book, UserProgress } from '../types';
import { BookCover } from './BookCover';
import { Clock, CheckCircle2, ChevronRight, Sparkles, Volume2, Heart, BookOpen } from 'lucide-react';

interface BookCardProps {
  book: Book;
  progress?: UserProgress;
  onSelect: (book: Book) => void;
  onStartAudio?: (book: Book) => void;
  onToggleFavorite?: (bookId: string) => void;
  onToggleCurrentlyReading?: (bookId: string) => void;
}

export const BookCard: React.FC<BookCardProps> = ({ 
  book, 
  progress, 
  onSelect, 
  onStartAudio,
  onToggleFavorite,
  onToggleCurrentlyReading
}) => {
  const totalBlinks = book.totalChapters || book.blinks?.length || 0;
  const completedBlinks = progress?.completedBlinkIds.length ?? 0;
  const isCompleted = progress?.isCompleted || (totalBlinks > 0 && completedBlinks === totalBlinks);
  const percent = totalBlinks > 0 ? Math.round((completedBlinks / totalBlinks) * 100) : 0;
  const isFavorite = !!progress?.isFavorite;
  const isCurrentlyReading = progress?.isCurrentlyReading ?? (completedBlinks > 0 && !isCompleted);

  return (
    <div
      onClick={() => onSelect(book)}
      className={`group relative flex flex-col rounded-2xl border p-5 shadow-xs hover:shadow-lg transition-all duration-300 cursor-pointer overflow-hidden ${
        isCompleted
          ? 'bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-400 dark:border-emerald-600 ring-1 ring-emerald-200/70 dark:ring-emerald-800/60 hover:border-emerald-500 dark:hover:border-emerald-400'
          : isCurrentlyReading
          ? 'bg-blue-50/25 dark:bg-slate-800/90 border-blue-200/90 dark:border-blue-800/70 hover:border-blue-400 dark:hover:border-blue-500'
          : 'bg-white dark:bg-slate-800/90 border-slate-200/80 dark:border-slate-700/80 hover:border-blue-400 dark:hover:border-blue-500'
      }`}
    >
      {/* Top Status Accent Bar */}
      {isCompleted && (
        <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-emerald-500 to-teal-500" />
      )}
      {!isCompleted && isCurrentlyReading && (
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-blue-500 to-indigo-500" />
      )}

      {/* Top Header: Actual Book Cover & Action Buttons / Category Badge */}
      <div className={`flex items-start justify-between gap-3 mb-4 ${isCompleted ? 'pt-1' : ''}`}>
        <BookCover
          title={book.title}
          author={book.author}
          category={book.category}
          bookFormat={book.bookFormat}
          totalItems={totalBlinks}
          coverImageUrl={book.coverImageUrl}
          size="md"
        />

        <div className="flex flex-col items-end gap-1.5">
          <div className="flex items-center space-x-1">
            {/* Quick Favorite Toggle */}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onToggleFavorite?.(book.id);
              }}
              className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                isFavorite
                  ? 'text-rose-500 bg-rose-50 dark:bg-rose-950/60 hover:bg-rose-100 dark:hover:bg-rose-900/60'
                  : 'text-slate-400 hover:text-rose-500 hover:bg-rose-50/60 dark:hover:bg-slate-700/60'
              }`}
              title={isFavorite ? "Remove from Favorites" : "Add to Favorites"}
              aria-label={isFavorite ? "Remove from Favorites" : "Add to Favorites"}
            >
              <Heart className={`w-4 h-4 ${isFavorite ? 'fill-rose-500 text-rose-500' : ''}`} />
            </button>

            {/* Quick Currently Reading Toggle */}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onToggleCurrentlyReading?.(book.id);
              }}
              className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                isCurrentlyReading
                  ? 'text-blue-600 bg-blue-50 dark:bg-blue-950/60 hover:bg-blue-100 dark:hover:bg-blue-900/60'
                  : 'text-slate-400 hover:text-blue-600 hover:bg-blue-50/60 dark:hover:bg-slate-700/60'
              }`}
              title={isCurrentlyReading ? "Remove from Currently Reading" : "Add to Currently Reading"}
              aria-label={isCurrentlyReading ? "Remove from Currently Reading" : "Add to Currently Reading"}
            >
              <BookOpen className={`w-4 h-4 ${isCurrentlyReading ? 'text-blue-600 fill-blue-100 dark:fill-blue-950' : ''}`} />
            </button>

            {/* Category Badge */}
            <span className="text-[11px] font-semibold tracking-wide uppercase px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-600">
              {book.category}
            </span>
          </div>

          <div className="flex items-center space-x-2 text-xs text-slate-500 dark:text-slate-400">
            {book.subcategory && (
              <span className="text-[10px] text-slate-500 dark:text-slate-400 font-medium text-right line-clamp-1 max-w-[120px]" title={book.subcategory}>
                {book.subcategory}
              </span>
            )}
            <div className="flex items-center space-x-1">
              <Clock className="w-3 h-3" />
              <span>
                {book.bookFormat === 'stories'
                  ? `${totalBlinks} stories`
                  : book.bookFormat === 'jokes'
                  ? `${totalBlinks} jokes`
                  : `${book.readingTimeMinutes} min`}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Book Title & Author */}
      <div className="flex-1 mb-4">
        <div className="flex items-start justify-between gap-2">
          <h3 className={`font-bold text-lg text-slate-900 dark:text-slate-100 leading-snug transition-colors line-clamp-1 ${
            isCompleted
              ? 'group-hover:text-emerald-700 dark:group-hover:text-emerald-400'
              : 'group-hover:text-blue-600 dark:group-hover:text-blue-400'
          }`}>
            {book.title}
          </h3>
          {isCompleted && (
            <span className="shrink-0 inline-flex items-center space-x-1 px-2 py-0.5 rounded-full bg-emerald-600 text-white text-[10px] font-bold uppercase tracking-wide shadow-xs">
              <CheckCircle2 className="w-3 h-3" />
              <span>Done</span>
            </span>
          )}
        </div>
        <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mt-0.5 mb-2">
          {book.author} · {book.publishedYear}
        </p>
        <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2 leading-relaxed">
          {book.onePageSummary.elevatorPitch}
        </p>
      </div>

      {/* Tags */}
      <div className="flex flex-wrap gap-1.5 mb-4">
        {book.tags.slice(0, 3).map((tag, idx) => (
          <span key={idx} className="text-[10px] font-medium px-2 py-0.5 rounded bg-slate-50 dark:bg-slate-900 text-slate-600 dark:text-slate-400 border border-slate-200/60 dark:border-slate-800">
            #{tag}
          </span>
        ))}
      </div>

      {/* Footer: Progress, Audio Preview and CTA */}
      <div className={`pt-3 border-t flex items-center justify-between ${
        isCompleted
          ? 'border-emerald-200/80 dark:border-emerald-800/60'
          : 'border-slate-100 dark:border-slate-700/80'
      }`}>
        {isCompleted ? (
          <div className="inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-full bg-emerald-600 text-white text-[11px] font-bold shadow-xs">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Completed</span>
          </div>
        ) : isCurrentlyReading ? (
          <div className="flex items-center space-x-2">
            <div className="w-16 h-1.5 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
              <div
                className="h-full bg-blue-600 rounded-full"
                style={{ width: `${Math.max(5, percent)}%` }}
              />
            </div>
            <span className="text-[11px] font-semibold text-blue-600 dark:text-blue-400">
              Reading ({completedBlinks}/{totalBlinks})
            </span>
          </div>
        ) : (
          <div className="flex items-center space-x-1 text-xs text-blue-600 dark:text-blue-400 font-medium">
            <Sparkles className="w-3.5 h-3.5" />
            <span>
              {book.bookFormat === 'stories'
                ? 'Performer Stories'
                : book.bookFormat === 'jokes'
                ? 'Comedy Bits & Cues'
                : '15-min Read'}
            </span>
          </div>
        )}

        <div className="flex items-center space-x-2">
          {onStartAudio && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onStartAudio(book);
              }}
              className="p-1.5 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-slate-700 transition"
              title="Listen to summary"
            >
              <Volume2 className="w-4 h-4 text-blue-500" />
            </button>
          )}

          <div className={`flex items-center space-x-1 text-xs font-semibold group-hover:translate-x-1 transition-transform ${
            isCompleted
              ? 'text-emerald-700 dark:text-emerald-400'
              : 'text-blue-600 dark:text-blue-400'
          }`}>
            <span>{isCompleted ? 'Re-read' : 'Read'}</span>
            <ChevronRight className="w-4 h-4" />
          </div>
        </div>
      </div>
    </div>
  );
};
