import { useState, useCallback, useMemo } from 'react';
import { LayoutGrid, Network, BookOpen, Settings } from 'lucide-react';
import { KanbanView } from './components/KanbanView';
import { GraphView } from './components/GraphView';
import { BookDetail } from './components/BookDetail';
import { AddBookModal } from './components/AddBookModal';
import { AddConnectionModal } from './components/AddConnectionModal';
import { CategoryManager } from './components/CategoryManager';
import { useLocalStorage } from './hooks/useLocalStorage';
import type { Book, Connection, CategoryInfo } from './types';
import { mockBooks, mockConnections, categoryInfo, initialTagLibrary } from './data/mockData';

type ViewMode = 'kanban' | 'graph';

function App() {
  const [books, setBooks] = useLocalStorage<Book[]>('my-books', mockBooks);
  const [connections, setConnections] = useLocalStorage<Connection[]>('my-connections', mockConnections);
  const [viewMode, setViewMode] = useState<ViewMode>('kanban');
  const [selectedBook, setSelectedBook] = useState<Book | null>(null);
  const [isAddBookModalOpen, setIsAddBookModalOpen] = useState(false);
  const [isAddConnectionModalOpen, setIsAddConnectionModalOpen] = useState(false);
  const [connectionBooks, setConnectionBooks] = useState<[Book, Book] | null>(null);
  const [editingBook, setEditingBook] = useState<Book | null>(null);
  const [categories, setCategories] = useLocalStorage<CategoryInfo[]>('my-categories', Object.values(categoryInfo));
  const [tagLibrary, setTagLibrary] = useLocalStorage<string[]>('my-tags', initialTagLibrary);
  const [isCategoryManagerOpen, setIsCategoryManagerOpen] = useState(false);

  const categoryRecord = useMemo(() => {
    const record: Record<string, CategoryInfo> = {};
    categories.forEach((c) => { record[c.key] = c; });
    return record;
  }, [categories]);

  const booksCountByCategory = useMemo(() => {
    const counts: Record<string, number> = {};
    books.forEach((b) => {
      counts[b.category] = (counts[b.category] || 0) + 1;
    });
    return counts;
  }, [books]);

  const handleAddBook = useCallback((book: Book) => {
    setBooks((prev) => [...prev, book]);
    if (book.tags) {
      setTagLibrary((prev) => {
        const newTags = [...prev];
        book.tags!.forEach((t) => {
          if (!newTags.includes(t)) newTags.push(t);
        });
        return newTags;
      });
    }
  }, []);

  const handleEditBook = useCallback((book: Book) => {
    setBooks((prev) => prev.map((b) => (b.id === book.id ? book : b)));
    setSelectedBook(book);
    if (book.tags) {
      setTagLibrary((prev) => {
        const newTags = [...prev];
        book.tags!.forEach((t) => {
          if (!newTags.includes(t)) newTags.push(t);
        });
        return newTags;
      });
    }
  }, []);

  const handleDeleteBook = useCallback((id: string) => {
    setBooks((prev) => prev.filter((b) => b.id !== id));
    setConnections((prev) => prev.filter((c) => c.from !== id && c.to !== id));
    setSelectedBook(null);
  }, []);

  const handleUpdateCategories = useCallback((newCategories: CategoryInfo[]) => {
    setCategories(newCategories);
  }, []);

  const handleDeleteCategory = useCallback((key: string) => {
    setCategories((prev) => prev.filter((c) => c.key !== key));
    setBooks((prev) =>
      prev.map((b) => (b.category === key ? { ...b, category: 'other' } : b))
    );
  }, []);

  const handleAddConnection = useCallback((fromId: string, toId: string) => {
    const fromBook = books.find((b) => b.id === fromId);
    const toBook = books.find((b) => b.id === toId);
    if (fromBook && toBook) {
      setConnectionBooks([fromBook, toBook]);
      setIsAddConnectionModalOpen(true);
    }
  }, [books]);

  const handleCreateConnection = useCallback((connection: Connection) => {
    setConnections((prev) => [...prev, connection]);
    setConnectionBooks(null);
  }, []);

  return (
    <div className="min-h-screen bg-morandi-bg">
      <header className="sticky top-0 z-30 bg-morandi-card/80 backdrop-blur-sm border-b border-morandi-accent/20">
        <div className="max-w-screen-2xl mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-morandi-accent/20 flex items-center justify-center">
                <BookOpen size={22} className="text-morandi-accent" />
              </div>
              <div>
                <h1 className="text-xl font-medium text-morandi-text">我的书架</h1>
                <p className="text-xs text-morandi-textLight">记录阅读，连接知识</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setViewMode('kanban')}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm transition-all ${
                  viewMode === 'kanban'
                    ? 'bg-morandi-accent text-white'
                    : 'bg-morandi-bg text-morandi-textLight hover:bg-morandi-accent/20'
                }`}
              >
                <LayoutGrid size={18} />
                看板视图
              </button>
              <button
                onClick={() => setViewMode('graph')}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm transition-all ${
                  viewMode === 'graph'
                    ? 'bg-morandi-accent text-white'
                    : 'bg-morandi-bg text-morandi-textLight hover:bg-morandi-accent/20'
                }`}
              >
                <Network size={18} />
                知识图谱
              </button>
              <button
                onClick={() => setIsCategoryManagerOpen(true)}
                className="p-2 bg-morandi-bg rounded-lg text-morandi-textLight hover:bg-morandi-accent/20 transition-colors"
                title="管理分类"
              >
                <Settings size={18} />
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-screen-2xl mx-auto">
        {viewMode === 'kanban' ? (
          <KanbanView
            books={books}
            onBookClick={setSelectedBook}
            onAddBook={() => { setEditingBook(null); setIsAddBookModalOpen(true); }}
            selectedBookId={selectedBook?.id}
            categories={categories}
            categoryRecord={categoryRecord}
            onOpenCategoryManager={() => setIsCategoryManagerOpen(true)}
          />
        ) : (
          <div className="p-4 h-[calc(100vh-120px)]">
            <GraphView
              books={books}
              connections={connections}
              onSelectBook={setSelectedBook}
              onAddConnection={handleAddConnection}
              selectedBookId={selectedBook?.id}
              categoryRecord={categoryRecord}
            />
          </div>
        )}
      </main>

      {selectedBook && (
        <BookDetail
          book={selectedBook}
          connections={connections}
          books={books}
          onClose={() => setSelectedBook(null)}
          categoryRecord={categoryRecord}
          onEdit={(book) => { setEditingBook(book); setIsAddBookModalOpen(true); }}
          onDelete={handleDeleteBook}
        />
      )}

      <AddBookModal
        isOpen={isAddBookModalOpen}
        onClose={() => { setIsAddBookModalOpen(false); setEditingBook(null); }}
        onSubmit={(book) => {
          if (editingBook) {
            handleEditBook(book);
          } else {
            handleAddBook(book);
          }
          setEditingBook(null);
        }}
        categories={categories}
        tagLibrary={tagLibrary}
        onUpdateTagLibrary={setTagLibrary}
        editBook={editingBook}
      />

      {connectionBooks && (
        <AddConnectionModal
          isOpen={isAddConnectionModalOpen}
          onClose={() => {
            setIsAddConnectionModalOpen(false);
            setConnectionBooks(null);
          }}
          onSubmit={handleCreateConnection}
          fromBook={connectionBooks[0]}
          toBook={connectionBooks[1]}
        />
      )}

      <CategoryManager
        isOpen={isCategoryManagerOpen}
        onClose={() => setIsCategoryManagerOpen(false)}
        categories={categories}
        onUpdateCategories={handleUpdateCategories}
        onDeleteCategory={handleDeleteCategory}
        booksCountByCategory={booksCountByCategory}
      />
    </div>
  );
}

export default App;
