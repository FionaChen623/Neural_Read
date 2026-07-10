import { BookOpen, Calendar, Tag, Link as LinkIcon } from 'lucide-react';
import type { Book } from '@/types';
import type { CategoryInfo } from '@/types';

interface BookCardProps {
  book: Book;
  onClick?: () => void;
  selected?: boolean;
  categoryRecord: Record<string, CategoryInfo>;
}

export function BookCard({ book, onClick, selected, categoryRecord }: BookCardProps) {
  const category = categoryRecord[book.category];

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
          style={{ backgroundColor: `${category?.color || '#B8A89A'}20` }}
        >
          <BookOpen size={24} style={{ color: category?.color || '#B8A89A' }} />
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
              style={{ backgroundColor: category?.color || '#B8A89A' }}
            >
              {category?.name || book.category}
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
        {book.source && (
          <div className="flex items-center gap-1">
            <LinkIcon size={12} />
            <span className="truncate max-w-[100px]">{book.source}</span>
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
