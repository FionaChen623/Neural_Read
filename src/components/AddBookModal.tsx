import { useState, useRef, useEffect } from 'react';
import { Modal } from './Modal';
import { X, Plus } from 'lucide-react';
import type { Book, Category } from '@/types';

interface AddBookModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (book: Book) => void;
  categories: { name: string; color: string; key: Category }[];
  tagLibrary: string[];
  onUpdateTagLibrary: (tags: string[]) => void;
  editBook?: Book | null;
}

export function AddBookModal({
  isOpen,
  onClose,
  onSubmit,
  categories,
  tagLibrary,
  onUpdateTagLibrary,
  editBook,
}: AddBookModalProps) {
  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [category, setCategory] = useState<Category>('other');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState('');
  const [summary, setSummary] = useState('');
  const [details, setDetails] = useState('');
  const [readDate, setReadDate] = useState('');
  const [source, setSource] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);

  const isEdit = !!editBook;

  useEffect(() => {
    if (isOpen) {
      if (editBook) {
        setTitle(editBook.title || '');
        setAuthor(editBook.author || '');
        setCategory(editBook.category || (categories[0]?.key ?? 'other'));
        setSelectedTags(editBook.tags || []);
        setSummary(editBook.summary || '');
        setDetails(editBook.details || '');
        setReadDate(editBook.readDate || '');
        setSource(editBook.source || '');
      } else {
        setTitle('');
        setAuthor('');
        setCategory(categories[0]?.key || 'other');
        setSelectedTags([]);
        setSummary('');
        setDetails('');
        setReadDate('');
        setSource('');
      }
      setTagInput('');
    }
  }, [isOpen, editBook, categories]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const suggestions = tagLibrary
    .filter(
      (t) =>
        t.toLowerCase().includes(tagInput.toLowerCase()) &&
        !selectedTags.includes(t)
    )
    .slice(0, 6);

  const addTag = (tag: string) => {
    const trimmed = tag.trim();
    if (!trimmed || selectedTags.includes(trimmed)) return;
    const newTags = [...selectedTags, trimmed];
    setSelectedTags(newTags);
    setTagInput('');
    if (!tagLibrary.includes(trimmed)) {
      onUpdateTagLibrary([...tagLibrary, trimmed]);
    }
    inputRef.current?.focus();
  };

  const removeTag = (tag: string) => {
    setSelectedTags(selectedTags.filter((t) => t !== tag));
  };

  const handleTagInputKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      if (tagInput.trim()) {
        addTag(tagInput);
      }
    } else if (e.key === 'Backspace' && !tagInput && selectedTags.length > 0) {
      removeTag(selectedTags[selectedTags.length - 1]);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const bookData: Book = {
      id: editBook?.id || Date.now().toString(),
      title: title.trim(),
      author: author.trim() || undefined,
      category,
      tags: selectedTags.length > 0 ? selectedTags : undefined,
      summary: summary.trim() || undefined,
      details: details.trim() || undefined,
      readDate: readDate || undefined,
      source: source.trim() || undefined,
    };

    onSubmit(bookData);
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={isEdit ? '编辑书籍' : '添加书籍'}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm text-morandi-text mb-1">
            书名 *
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="输入书名"
            className="w-full px-3 py-2 bg-morandi-bg rounded-lg text-sm text-morandi-text border-none focus:outline-none focus:ring-2 focus:ring-morandi-accent/30"
            required
          />
        </div>

        <div>
          <label className="block text-sm text-morandi-text mb-1">作者</label>
          <input
            type="text"
            value={author}
            onChange={(e) => setAuthor(e.target.value)}
            placeholder="输入作者（可选）"
            className="w-full px-3 py-2 bg-morandi-bg rounded-lg text-sm text-morandi-text border-none focus:outline-none focus:ring-2 focus:ring-morandi-accent/30"
          />
        </div>

        <div>
          <label className="block text-sm text-morandi-text mb-1">分类</label>
          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => (
              <button
                key={cat.key}
                type="button"
                onClick={() => setCategory(cat.key)}
                className={`
                  px-3 py-1.5 rounded-full text-xs transition-all
                  ${
                    category === cat.key
                      ? 'text-white'
                      : 'bg-morandi-bg text-morandi-textLight hover:opacity-80'
                  }
                `}
                style={{
                  backgroundColor:
                    category === cat.key ? cat.color : undefined,
                }}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>

        <div ref={wrapperRef} className="relative">
          <label className="block text-sm text-morandi-text mb-1">标签</label>
          <div className="flex flex-wrap items-center gap-2 px-3 py-2 bg-morandi-bg rounded-lg min-h-[38px]">
            {selectedTags.map((tag) => (
              <span
                key={tag}
                className="inline-flex items-center gap-1 px-2 py-0.5 bg-morandi-accent/20 text-morandi-text text-xs rounded-full"
              >
                {tag}
                <button
                  type="button"
                  onClick={() => removeTag(tag)}
                  className="hover:text-red-400"
                >
                  <X size={12} />
                </button>
              </span>
            ))}
            <input
              ref={inputRef}
              type="text"
              value={tagInput}
              onChange={(e) => {
                setTagInput(e.target.value);
                setShowSuggestions(true);
              }}
              onKeyDown={handleTagInputKeyDown}
              onFocus={() => setShowSuggestions(true)}
              placeholder={selectedTags.length === 0 ? '输入标签，回车或逗号添加' : ''}
              className="flex-1 min-w-[80px] bg-transparent text-sm text-morandi-text border-none focus:outline-none placeholder-morandi-textLight"
            />
          </div>
          {showSuggestions && (suggestions.length > 0 || tagInput.trim()) && (
            <div className="absolute z-10 left-0 right-0 mt-1 bg-white rounded-lg shadow-lg border border-morandi-accent/20 max-h-40 overflow-y-auto">
              {suggestions.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => addTag(s)}
                  className="w-full text-left px-3 py-2 text-sm text-morandi-text hover:bg-morandi-bg transition-colors flex items-center gap-2"
                >
                  <Plus size={12} className="text-morandi-accent" />
                  {s}
                </button>
              ))}
              {tagInput.trim() && !tagLibrary.includes(tagInput.trim()) && (
                <button
                  type="button"
                  onClick={() => addTag(tagInput)}
                  className="w-full text-left px-3 py-2 text-sm text-morandi-accent hover:bg-morandi-bg transition-colors flex items-center gap-2"
                >
                  <Plus size={12} />
                  新建标签 "{tagInput.trim()}"
                </button>
              )}
            </div>
          )}
        </div>

        <div>
          <label className="block text-sm text-morandi-text mb-1">
            灵感与总结
          </label>
          <input
            type="text"
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            placeholder="一句话总结（可选）"
            className="w-full px-3 py-2 bg-morandi-bg rounded-lg text-sm text-morandi-text border-none focus:outline-none focus:ring-2 focus:ring-morandi-accent/30"
          />
        </div>

        <div>
          <label className="block text-sm text-morandi-text mb-1">
            具体内容与阐释
          </label>
          <textarea
            value={details}
            onChange={(e) => setDetails(e.target.value)}
            placeholder="详细的笔记、感悟、阐释（可选）"
            rows={4}
            className="w-full px-3 py-2 bg-morandi-bg rounded-lg text-sm text-morandi-text border-none focus:outline-none focus:ring-2 focus:ring-morandi-accent/30 resize-none"
          />
        </div>

        <div>
          <label className="block text-sm text-morandi-text mb-1">
            来源与资料
          </label>
          <input
            type="text"
            value={source}
            onChange={(e) => setSource(e.target.value)}
            placeholder="记录内容的来源，比如某本书、某个资料（可选）"
            className="w-full px-3 py-2 bg-morandi-bg rounded-lg text-sm text-morandi-text border-none focus:outline-none focus:ring-2 focus:ring-morandi-accent/30"
          />
        </div>

        <div>
          <label className="block text-sm text-morandi-text mb-1">
            阅读日期
          </label>
          <input
            type="date"
            value={readDate}
            onChange={(e) => setReadDate(e.target.value)}
            className="w-full px-3 py-2 bg-morandi-bg rounded-lg text-sm text-morandi-text border-none focus:outline-none focus:ring-2 focus:ring-morandi-accent/30"
          />
        </div>

        <div className="flex gap-3 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 px-4 py-2 bg-morandi-bg text-morandi-textLight rounded-lg text-sm hover:bg-morandi-accent/20 transition-colors"
          >
            取消
          </button>
          <button
            type="submit"
            className="flex-1 px-4 py-2 bg-morandi-accent text-white rounded-lg text-sm hover:bg-morandi-accentDark transition-colors"
          >
            {isEdit ? '保存' : '添加'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
