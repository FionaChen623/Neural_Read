import { useState } from 'react';
import { Modal } from './Modal';
import type { Book, Connection } from '@/types';

interface AddConnectionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (connection: Connection) => void;
  fromBook: Book;
  toBook: Book;
}

export function AddConnectionModal({ isOpen, onClose, onSubmit, fromBook, toBook }: AddConnectionModalProps) {
  const [annotation, setAnnotation] = useState('');
  const [weight, setWeight] = useState(0.5);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    onSubmit({
      id: `c${Date.now()}`,
      from: fromBook.id,
      to: toBook.id,
      annotation: annotation.trim() || undefined,
      weight,
    });

    setAnnotation('');
    setWeight(0.5);
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="创建关联">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="bg-morandi-bg rounded-lg p-3">
          <div className="flex items-center gap-3">
            <div className="flex-1 text-center">
              <p className="text-sm font-medium text-morandi-text">{fromBook.title}</p>
              {fromBook.author && (
                <p className="text-xs text-morandi-textLight">{fromBook.author}</p>
              )}
            </div>
            <span className="text-morandi-accent text-xl">→</span>
            <div className="flex-1 text-center">
              <p className="text-sm font-medium text-morandi-text">{toBook.title}</p>
              {toBook.author && (
                <p className="text-xs text-morandi-textLight">{toBook.author}</p>
              )}
            </div>
          </div>
        </div>

        <div>
          <label className="block text-sm text-morandi-text mb-1">关联批注</label>
          <textarea
            value={annotation}
            onChange={(e) => setAnnotation(e.target.value)}
            placeholder="说明这两本书之间的具体关联..."
            rows={3}
            className="w-full px-3 py-2 bg-morandi-bg rounded-lg text-sm text-morandi-text border-none focus:outline-none focus:ring-2 focus:ring-morandi-accent/30 resize-none"
          />
        </div>

        <div>
          <label className="block text-sm text-morandi-text mb-1">关联强度</label>
          <div className="flex items-center gap-3">
            <input
              type="range"
              min="0"
              max="1"
              step="0.1"
              value={weight}
              onChange={(e) => setWeight(parseFloat(e.target.value))}
              className="flex-1 accent-morandi-accent"
            />
            <span className="text-sm text-morandi-textLight w-12 text-right">{(weight * 100).toFixed(0)}%</span>
          </div>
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
            创建
          </button>
        </div>
      </form>
    </Modal>
  );
}
