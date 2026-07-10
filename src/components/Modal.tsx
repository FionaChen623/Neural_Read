import { X } from 'lucide-react';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}

export function Modal({ isOpen, onClose, title, children }: ModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div
        className="absolute inset-0 bg-black/20 backdrop-blur-sm"
        onClick={onClose}
      />
      <div className="relative bg-morandi-card rounded-2xl p-6 w-full max-w-md mx-4 shadow-2xl">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-medium text-morandi-text">{title}</h2>
          <button
            onClick={onClose}
            className="p-1 hover:bg-morandi-accent/20 rounded-lg transition-colors"
          >
            <X size={20} className="text-morandi-textLight" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
