import { useState } from 'react';
import { GripVertical, Plus, Pencil, Check, Trash2 } from 'lucide-react';
import { Modal } from './Modal';
import type { CategoryInfo } from '@/types';

interface CategoryManagerProps {
  isOpen: boolean;
  onClose: () => void;
  categories: CategoryInfo[];
  onUpdateCategories: (categories: CategoryInfo[]) => void;
  onDeleteCategory: (key: string) => void;
  booksCountByCategory: Record<string, number>;
}

const PRESET_COLORS = [
  '#C4A77D', '#A7B8C4', '#B8A7C4', '#C4B8A7', '#A7C4B8',
  '#B8C4A7', '#B8A89A', '#C4A7B8', '#A7C4A7', '#B8A7A7',
  '#A7A7C4', '#C4C4A7', '#A7C4C4', '#C4A7A7', '#B8B8C4',
];

export function CategoryManager({
  isOpen,
  onClose,
  categories,
  onUpdateCategories,
  onDeleteCategory,
  booksCountByCategory,
}: CategoryManagerProps) {
  const [editingKey, setEditingKey] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [newName, setNewName] = useState('');
  const [draggingIndex, setDraggingIndex] = useState<number | null>(null);

  const handleAdd = () => {
    const trimmed = newName.trim();
    if (!trimmed) return;
    const key = `cat_${Date.now()}`;
    const color = PRESET_COLORS[categories.length % PRESET_COLORS.length];
    onUpdateCategories([...categories, { name: trimmed, color, key }]);
    setNewName('');
  };

  const handleDelete = (key: string) => {
    const count = booksCountByCategory[key] || 0;
    if (count > 0) {
      const confirmed = window.confirm(
        `该分类下有 ${count} 本书，删除后这些书将移至"其他"分类。确定要删除吗？`
      );
      if (!confirmed) return;
    }
    onDeleteCategory(key);
  };

  const startEdit = (cat: CategoryInfo) => {
    setEditingKey(cat.key);
    setEditName(cat.name);
  };

  const saveEdit = (key: string) => {
    const trimmed = editName.trim();
    if (!trimmed) return;
    onUpdateCategories(
      categories.map((c) => (c.key === key ? { ...c, name: trimmed } : c))
    );
    setEditingKey(null);
  };

  const handleDragStart = (index: number) => {
    setDraggingIndex(index);
  };

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    if (draggingIndex === null || draggingIndex === index) return;
    const newCats = [...categories];
    const [removed] = newCats.splice(draggingIndex, 1);
    newCats.splice(index, 0, removed);
    setDraggingIndex(index);
    onUpdateCategories(newCats);
  };

  const handleDragEnd = () => {
    setDraggingIndex(null);
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="管理分类">
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
            placeholder="新分类名称"
            className="flex-1 px-3 py-2 bg-morandi-bg rounded-lg text-sm text-morandi-text border-none focus:outline-none focus:ring-2 focus:ring-morandi-accent/30"
          />
          <button
            onClick={handleAdd}
            className="p-2 bg-morandi-accent text-white rounded-lg hover:bg-morandi-accentDark transition-colors"
          >
            <Plus size={16} />
          </button>
        </div>

        <div className="space-y-2 max-h-80 overflow-y-auto">
          {categories.map((cat, index) => (
            <div
              key={cat.key}
              draggable
              onDragStart={() => handleDragStart(index)}
              onDragOver={(e) => handleDragOver(e, index)}
              onDragEnd={handleDragEnd}
              className={`flex items-center gap-2 p-2 rounded-lg bg-morandi-bg/50 cursor-move ${
                draggingIndex === index ? 'opacity-50' : ''
              }`}
            >
              <GripVertical
                size={16}
                className="text-morandi-textLight flex-shrink-0"
              />
              <div
                className="w-3 h-3 rounded-full flex-shrink-0"
                style={{ backgroundColor: cat.color }}
              />
              {editingKey === cat.key ? (
                <>
                  <input
                    type="text"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && saveEdit(cat.key)}
                    className="flex-1 px-2 py-1 bg-white rounded text-sm text-morandi-text border-none focus:outline-none focus:ring-2 focus:ring-morandi-accent/30"
                    autoFocus
                  />
                  <button
                    onClick={() => saveEdit(cat.key)}
                    className="p-1 hover:bg-morandi-accent/20 rounded"
                  >
                    <Check size={14} className="text-morandi-accent" />
                  </button>
                </>
              ) : (
                <>
                  <span className="flex-1 text-sm text-morandi-text">
                    {cat.name}
                  </span>
                  <span className="text-xs text-morandi-textLight">
                    ({booksCountByCategory[cat.key] || 0})
                  </span>
                  <button
                    onClick={() => startEdit(cat)}
                    className="p-1 hover:bg-morandi-accent/20 rounded"
                  >
                    <Pencil size={14} className="text-morandi-textLight" />
                  </button>
                  <button
                    onClick={() => handleDelete(cat.key)}
                    className="p-1 hover:bg-red-100 rounded"
                  >
                    <Trash2 size={14} className="text-red-400" />
                  </button>
                </>
              )}
            </div>
          ))}
        </div>
      </div>
    </Modal>
  );
}
