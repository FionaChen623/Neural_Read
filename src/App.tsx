import { useState, useCallback } from 'react';
import { LayoutGrid, Network, BookOpen } from 'lucide-react';
import { KanbanView } from './components/KanbanView';
import { GraphView } from './components/GraphView';
import { BookDetail } from './components/BookDetail';
import { AddBookModal } from './components/AddBookModal';
import { AddConnectionModal } from './components/AddConnectionModal';
import type { Book, Connection } from './types';
import { mockBooks, mockConnections } from './data/mockData';

type ViewMode = 'kanban' | 'graph';

function App() {
  const [books, setBooks] = useState<Book[]>(mockBooks);
  const [connections, setConnections] = useState<Connection[]>(mockConnections);
  const [viewMode, setViewMode] = useState<ViewMode>('kanban');
  const [selectedBook, setSelectedBook] = useState<Book | null>(null);
  const [isAddBookModalOpen, setIsAddBookModalOpen] = useState(false);
  const [isAddConnectionModalOpen, setIsAddConnectionModalOpen] = useState(false);
  const [connectionBooks, setConnectionBooks] = useState<[Book, Book] | null>(null);

  const handleAddBook = useCallback((book: Book) => {
    setBooks(prev => [...prev, book]);
  }, []);

  const handleAddConnection = useCallback((fromId: string, toId: string) => {
    const fromBook = books.find(b => b.id === fromId);
    const toBook = books.find(b => b.id === toId);
    if (fromBook && toBook) {
      setConnectionBooks([fromBook, toBook]);
      setIsAddConnectionModalOpen(true);
    }
  }, [books]);

  const handleCreateConnection = useCallback((connection: Connection) => {
    setConnections(prev => [...prev, connection]);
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
                className={`
                  flex items-center gap-2 px-4 py-2 rounded-lg text-sm transition-all
                  ${viewMode === 'kanban'
                    ? 'bg-morandi-accent text-white'
                    : 'bg-morandi-bg text-morandi-textLight hover:bg-morandi-accent/20'
                  }
                `}
              >
                <LayoutGrid size={18} />
                看板视图
              </button>
              <button
                onClick={() => setViewMode('graph')}
                className={`
                  flex items-center gap-2 px-4 py-2 rounded-lg text-sm transition-all
                  ${viewMode === 'graph'
                    ? 'bg-morandi-accent text-white'
                    : 'bg-morandi-bg text-morandi-textLight hover:bg-morandi-accent/20'
                  }
                `}
              >
                <Network size={18} />
                知识图谱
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
            onAddBook={() => setIsAddBookModalOpen(true)}
            selectedBookId={selectedBook?.id}
          />
        ) : (
          <div className="p-4 h-[calc(100vh-120px)]">
            <GraphView
              books={books}
              connections={connections}
              onSelectBook={setSelectedBook}
              onAddConnection={handleAddConnection}
              selectedBookId={selectedBook?.id}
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
        />
      )}

      <AddBookModal
        isOpen={isAddBookModalOpen}
        onClose={() => setIsAddBookModalOpen(false)}
        onSubmit={handleAddBook}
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
    </div>
  );
}

export default App;
