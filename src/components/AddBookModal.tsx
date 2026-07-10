import { useState } from 'react';
import { Modal } from './Modal';
import type { Book, Category } from '@/types';
import { categoryInfo } from '@/data/mockData';

interface AddBookModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (book: Book) => void;
}

export function AddBookModal({ isOpen, onClose, onSubmit }: AddBookModalProps) {
  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [category, setCategory] = useState<Category>('other');
  const [tags, setTags] = useState('');
  const [inspiration, setInspiration] = useState('');
  const [readDate, setReadDate] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    onSubmit({
      id: Date.now().toString(),
      title: title.trim(),
      author: author.trim() || undefined,
      category,
      tags: tags.trim() ? tags.split(/[,，]/).map(t => t.trim()).filter(Boolean) : undefined,
      inspiration: inspiration.trim() || undefined,
      readDate: readDate || undefined,
    });

    setTitle('');
    setAuthor('');
    setCategory('other');
    setTags('');
    setInspiration('');
    setReadDate('');
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="添加书籍">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm text-morandi-text mb-1">书名 *</label>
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
            {(Object.keys(categoryInfo) as Category[]).map(cat => {
              const info = categoryInfo[cat];
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`
                    px-3 py-1.5 rounded-full text-xs transition-all
                    ${category === cat
                      ? 'text-white'
                      : 'bg-morandi-bg text-morandi-textLight hover:opacity-80'
                    }
                  `}
                  style={{ backgroundColor: category === cat ? info.color : undefined }}
                >
                  {info.name}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label className="block text-sm text-morandi-text mb-1">标签</label>
          <input
            type="text"
            value={tags}
            onChange={(e) => setTags(e.target.value)}
            placeholder="多个标签用逗号分隔（可选）"
            className="w-full px-3 py-2 bg-morandi-bg rounded-lg text-sm text-morandi-text border-none focus:outline-none focus:ring-2 focus:ring-morandi-accent/30"
          />
        </div>

        <div>
          <label className="block text-sm text-morandi-text mb-1">灵感感悟</label>
          <textarea
            value={inspiration}
            onChange={(e) => setInspiration(e.target.value)}
            placeholder="记录这本书带给你的感悟（可选）"
            rows={3}
            className="w-full px-3 py-2 bg-morandi-bg rounded-lg text-sm text-morandi-text border-none focus:outline-none focus:ring-2 focus:ring-morandi-accent/30 resize-none"
          />
        </div>

        <div>
          <label className="block text-sm text-morandi-text mb-1">阅读日期</label>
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
            添加
          </button>
        </div>
      </form>
    </Modal>
  );
}
