import { create } from 'zustand';
import { getDatabase } from '@/database/db';

interface ProductState {
  products: string[];
  loadProducts: () => Promise<void>;
  addProduct: (name: string) => Promise<void>;
  deleteProduct: (name: string) => Promise<void>;
}

export const useProductStore = create<ProductState>((set, get) => ({
  products: [],

  loadProducts: async () => {
    try {
      const db = await getDatabase();
      const rows = await db.getAllAsync<{ name: string }>(
        'SELECT name FROM products ORDER BY name ASC'
      );
      set({ products: rows.map((r) => r.name) });
    } catch {
      // Ignore load errors
    }
  },

  addProduct: async (name) => {
    const trimmed = name.trim();
    if (!trimmed) return;
    const db = await getDatabase();
    await db.runAsync('INSERT OR IGNORE INTO products (name) VALUES (?)', [trimmed]);
    await get().loadProducts();
  },

  deleteProduct: async (name) => {
    const db = await getDatabase();
    await db.runAsync('DELETE FROM products WHERE name = ?', [name]);
    set((state) => ({
      products: state.products.filter((p) => p !== name),
    }));
  },
}));
