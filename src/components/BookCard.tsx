import { BookOpen, Calendar, Tag } from 'lucide-react';
import type { Book } from '@/types';
import { categoryInfo } from '@/data/mockData';

interface BookCardProps {
  book: Book;
  onClick?: () => void;
  selected?: boolean;
}

export function BookCard({ book, onClick, selected }: BookCardProps) {
  const category = categoryInfo[book.category];

  return (
    <div
      onClick={onClick}
      className={`
        bg-morandi-card rounded-xl p-4 cursor-pointer transition-all duration-300
        hover:shadow-lg hover:-translate-y-1 hover:bg-white/60
        ${selected ? 'ring-2 ring-morandi-accent shadow-md' : ''}
      `}
    >
      <div className="flex items-start gap-3">
        <div
          className="w-12 h-16 rounded-lg flex items-center justify-center flex-shrink-0"
          style={{ backgroundColor: `${category.color}20` }}
        >
          <BookOpen size={24} style={{ color: category.color }} />
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="font-medium text-morandi-text truncate">{book.title}</h3>
          {book.author && (
            <p className="text-sm text-morandi-textLight mt-0.5 truncate">
              {book.author}
            </p>
          )}
          <div className="flex items-center gap-1 mt-2">
            <span
              className="px-2 py-0.5 rounded-full text-xs text-white"
              style={{ backgroundColor: category.color }}
            >
              {category.name}
            </span>
          </div>
        </div>
      </div>

      {book.inspiration && (
        <p className="text-sm text-morandi-textLight mt-3 line-clamp-2 leading-relaxed">
          "{book.inspiration}"
        </p>
      )}

      <div className="flex items-center gap-4 mt-3 text-xs text-morandi-textLight">
        {book.tags && book.tags.length > 0 && (
          <div className="flex items-center gap-1">
            <Tag size={12} />
            <span>{book.tags.slice(0, 2).join('、')}</span>
          </div>
        )}
        {book.readDate && (
          <div className="flex items-center gap-1">
            <Calendar size={12} />
            <span>{book.readDate}</span>
          </div>
        )}
      </div>
    </div>
  );
}
