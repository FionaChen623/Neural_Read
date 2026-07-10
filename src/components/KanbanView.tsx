import { useState } from 'react';
import { BookCard } from './BookCard';
import { BookPlus, Search } from 'lucide-react';
import type { Book, Category } from '@/types';
import { categoryInfo } from '@/data/mockData';

interface KanbanViewProps {
  books: Book[];
  onBookClick: (book: Book) => void;
  onAddBook: () => void;
  selectedBookId?: string;
}

export function KanbanView({ books, onBookClick, onAddBook, selectedBookId }: KanbanViewProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [activeCategory, setActiveCategory] = useState<Category | 'all'>('all');

  const categories: (Category | 'all')[] = ['all', 'art', 'ai', 'investment', 'literature', 'science', 'history', 'other'];

  const filteredBooks = books.filter(book => {
    const matchesSearch = book.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      book.author?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      book.tags?.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesCategory = activeCategory === 'all' || book.category === activeCategory;
    return matchesSearch && matchesCategory;
  });

  const booksByCategory = categories.slice(1).reduce((acc, category) => {
    acc[category] = filteredBooks.filter(book => book.category === category);
    return acc;
  }, {} as Record<string, Book[]>);

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          <div className="relative">
            <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-morandi-textLight" />
            <input
              type="text"
              placeholder="搜索书籍..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 bg-morandi-card rounded-lg text-sm text-morandi-text placeholder-morandi-textLight border-none focus:outline-none focus:ring-2 focus:ring-morandi-accent/30"
            />
          </div>
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`
                  px-3 py-1.5 rounded-full text-xs whitespace-nowrap transition-all
                  ${activeCategory === cat
                    ? 'bg-morandi-accent text-white'
                    : 'bg-morandi-card text-morandi-textLight hover:bg-morandi-accent/20'
                  }
                `}
              >
                {cat === 'all' ? '全部' : categoryInfo[cat].name}
              </button>
            ))}
          </div>
        </div>
        <button
          onClick={onAddBook}
          className="flex items-center gap-2 px-4 py-2 bg-morandi-accent text-white rounded-lg text-sm hover:bg-morandi-accentDark transition-colors"
        >
          <BookPlus size={16} />
          添加书籍
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {filteredBooks.length === 0 ? (
          <div className="col-span-full flex flex-col items-center justify-center py-12 text-morandi-textLight">
            <BookPlus size={48} className="mb-4 opacity-50" />
            <p>暂无书籍，点击上方按钮添加</p>
          </div>
        ) : (
          filteredBooks.map(book => (
            <BookCard
              key={book.id}
              book={book}
              onClick={() => onBookClick(book)}
              selected={book.id === selectedBookId}
            />
          ))
        )}
      </div>

      {activeCategory === 'all' && (
        <div className="mt-8">
          <h2 className="text-lg font-medium text-morandi-text mb-4">按分类浏览</h2>
          <div className="space-y-6">
            {categories.slice(1).map(cat => {
              const categoryBooks = booksByCategory[cat];
              if (categoryBooks.length === 0) return null;
              const info = categoryInfo[cat];
              return (
                <div key={cat}>
                  <div className="flex items-center gap-2 mb-3">
                    <div
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: info.color }}
                    />
                    <h3 className="text-morandi-text font-medium">{info.name}</h3>
                    <span className="text-sm text-morandi-textLight">({categoryBooks.length})</span>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                    {categoryBooks.map(book => (
                      <BookCard
                        key={book.id}
                        book={book}
                        onClick={() => onBookClick(book)}
                        selected={book.id === selectedBookId}
                      />
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
