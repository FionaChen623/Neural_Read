export type Category = 'art' | 'ai' | 'investment' | 'literature' | 'science' | 'history' | 'other';

export interface Book {
  id: string;
  title: string;
  author?: string;
  category: Category;
  tags?: string[];
  inspiration?: string;
  readDate?: string;
}

export interface Connection {
  id: string;
  from: string;
  to: string;
  annotation?: string;
  weight?: number;
}

export interface CategoryInfo {
  name: string;
  color: string;
  key: Category;
}
