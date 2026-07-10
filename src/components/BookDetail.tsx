import { X, BookOpen, Calendar, Tag, Link2, Link as LinkIcon, Pencil, Trash2 } from 'lucide-react';
import type { Book, Connection } from '@/types';
import type { CategoryInfo } from '@/types';

interface BookDetailProps {
  book: Book;
  connections: Connection[];
  books: Book[];
  onClose: () => void;
  categoryRecord: Record<string, CategoryInfo>;
  onEdit: (book: Book) => void;
  onDelete: (id: string) => void;
}

export function BookDetail({ book, connections, books, onClose, categoryRecord, onEdit, onDelete }: BookDetailProps) {
  const category = categoryRecord[book.category];

  const handleDelete = () => {
    const confirmed = window.confirm('确定要删除这本书吗？关联也会一并删除。');
    if (confirmed) {
      onDelete(book.id);
    }
  };
  const relatedConnections = connections.filter(
    (c) => c.from === book.id || c.to === book.id
  );

  const getRelatedBook = (conn: Connection) => {
    const relatedId = conn.from === book.id ? conn.to : conn.from;
    return books.find((b) => b.id === relatedId);
  };

  return (
    <div className="fixed right-0 top-0 h-full w-full max-w-md bg-morandi-card shadow-2xl z-40 flex flex-col animate-slide-in">
      <div className="flex items-center justify-between p-4 border-b border-morandi-accent/20">
        <div className="flex items-center gap-3">
          <div
            className="w-10 h-12 rounded-lg flex items-center justify-center"
            style={{ backgroundColor: `${category?.color || '#B8A89A'}20` }}
          >
            <BookOpen size={20} style={{ color: category?.color || '#B8A89A' }} />
          </div>
          <div>
            <h2 className="font-medium text-morandi-text">{book.title}</h2>
            {book.author && (
              <p className="text-sm text-morandi-textLight">{book.author}</p>
            )}
          </div>
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={() => onEdit(book)}
            className="p-2 hover:bg-morandi-accent/20 rounded-lg transition-colors"
            title="编辑"
          >
            <Pencil size={18} className="text-morandi-textLight" />
          </button>
          <button
            onClick={handleDelete}
            className="p-2 hover:bg-red-100 rounded-lg transition-colors"
            title="删除"
          >
            <Trash2 size={18} className="text-red-400" />
          </button>
          <button
            onClick={onClose}
            className="p-2 hover:bg-morandi-accent/20 rounded-lg transition-colors"
          >
            <X size={20} className="text-morandi-textLight" />
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        <div className="flex items-center gap-2 flex-wrap">
          <span
            className="px-3 py-1 rounded-full text-sm text-white"
            style={{ backgroundColor: category?.color || '#B8A89A' }}
          >
            {category?.name || book.category}
          </span>
          {book.readDate && (
            <div className="flex items-center gap-1 text-sm text-morandi-textLight">
              <Calendar size={14} />
              <span>{book.readDate}</span>
            </div>
          )}
        </div>

        {book.source && (
          <div className="bg-morandi-bg rounded-xl p-4">
            <h3 className="text-sm font-medium text-morandi-text mb-1 flex items-center gap-1">
              <LinkIcon size={14} />
              来源与资料
            </h3>
            <p className="text-sm text-morandi-textLight leading-relaxed">
              {book.source}
            </p>
          </div>
        )}

        {book.summary && (
          <div className="bg-morandi-accent/10 rounded-xl p-4">
            <h3 className="text-sm font-medium text-morandi-accent mb-2">灵感与总结</h3>
            <p className="text-sm text-morandi-text leading-relaxed italic">
              "{book.summary}"
            </p>
          </div>
        )}

        {book.details && (
          <div className="bg-morandi-bg rounded-xl p-4">
            <h3 className="text-sm font-medium text-morandi-text mb-2">具体内容与阐释</h3>
            <p className="text-sm text-morandi-textLight leading-relaxed whitespace-pre-wrap">
              {book.details}
            </p>
          </div>
        )}

        {book.tags && book.tags.length > 0 && (
          <div>
            <h3 className="text-sm font-medium text-morandi-text mb-2 flex items-center gap-1">
              <Tag size={14} />
              标签
            </h3>
            <div className="flex flex-wrap gap-2">
              {book.tags.map((tag) => (
                <span
                  key={tag}
                  className="px-3 py-1 bg-morandi-bg rounded-full text-sm text-morandi-textLight"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
        )}

        {relatedConnections.length > 0 && (
          <div>
            <h3 className="text-sm font-medium text-morandi-text mb-2 flex items-center gap-1">
              <Link2 size={14} />
              关联书籍 ({relatedConnections.length})
            </h3>
            <div className="space-y-2">
              {relatedConnections.map((conn) => {
                const relatedBook = getRelatedBook(conn);
                if (!relatedBook) return null;
                const relatedCategory = categoryRecord[relatedBook.category];
                const isFrom = conn.from === book.id;
                return (
                  <div
                    key={conn.id}
                    className="bg-morandi-bg rounded-lg p-3 flex items-start gap-3"
                  >
                    <div
                      className="w-8 h-10 rounded flex items-center justify-center flex-shrink-0"
                      style={{ backgroundColor: `${relatedCategory?.color || '#B8A89A'}20` }}
                    >
                      <BookOpen size={16} style={{ color: relatedCategory?.color || '#B8A89A' }} />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-morandi-accent">
                          {isFrom ? '→' : '←'}
                        </span>
                        <p className="text-sm font-medium text-morandi-text">
                          {relatedBook.title}
                        </p>
                      </div>
                      {conn.annotation && (
                        <p className="text-xs text-morandi-textLight mt-1">
                          {conn.annotation}
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
