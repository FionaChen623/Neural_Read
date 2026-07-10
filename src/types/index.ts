export type Category = string;

export interface Book {
  id: string;
  title: string;
  author?: string;
  category: Category;
  tags?: string[];
  inspiration?: string;
  readDate?: string;
  source?: string;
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
