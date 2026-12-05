import { create } from 'zustand';
import { getDatabase } from '@/database/db';
import { TemplateConfig } from '@/types/receipt';
import { generateUuid } from '@/utils/receipt';

interface TemplateRow {
  id: string;
  baseTemplateId: TemplateConfig['baseTemplateId'];
  name: string;
  description: string;
  accentColor: string;
  receiptSize: TemplateConfig['receiptSize'];
  isFavorite: number;
  isCustom: number;
  defaultFooter: string;
}

interface TemplateState {
  templates: TemplateConfig[];
  isLoading: boolean;
  loadTemplates: () => Promise<void>;
  toggleFavorite: (id: string) => Promise<void>;
  duplicateTemplate: (tpl: TemplateConfig) => Promise<void>;
  updateTemplate: (tpl: TemplateConfig) => Promise<void>;
  deleteTemplate: (id: string) => Promise<void>;
}

export const useTemplateStore = create<TemplateState>((set, get) => ({
  templates: [],
  isLoading: false,

  loadTemplates: async () => {
    set({ isLoading: true });
    try {
      const db = await getDatabase();
      const rows = await db.getAllAsync<TemplateRow>('SELECT * FROM templates');
      const mapped: TemplateConfig[] = rows.map((r) => ({
        ...r,
        isFavorite: r.isFavorite === 1,
        isCustom: r.isCustom === 1,
      }));
      set({ templates: mapped, isLoading: false });
    } catch {
      set({ isLoading: false });
    }
  },

  toggleFavorite: async (id) => {
    const target = get().templates.find((t) => t.id === id);
    if (!target) return;
    const nextFav = !target.isFavorite;
    const db = await getDatabase();
    await db.runAsync('UPDATE templates SET isFavorite = ? WHERE id = ?', [
      nextFav ? 1 : 0,
      id,
    ]);
    set((state) => ({
      templates: state.templates.map((t) =>
        t.id === id ? { ...t, isFavorite: nextFav } : t
      ),
    }));
  },

  duplicateTemplate: async (tpl) => {
    const db = await getDatabase();
    const copy: TemplateConfig = {
      ...tpl,
      id: `tpl-${generateUuid().slice(0, 8)}`,
      name: `${tpl.name} (Copy)`,
      isCustom: true,
      isFavorite: false,
    };
    await db.runAsync(
      `INSERT INTO templates (id, baseTemplateId, name, description, accentColor, receiptSize, isFavorite, isCustom, defaultFooter)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        copy.id,
        copy.baseTemplateId,
        copy.name,
        copy.description,
        copy.accentColor,
        copy.receiptSize,
        0,
        1,
        copy.defaultFooter,
      ]
    );
    await get().loadTemplates();
  },

  updateTemplate: async (tpl) => {
    const db = await getDatabase();
    await db.runAsync(
      `UPDATE templates SET name = ?, accentColor = ?, receiptSize = ?, defaultFooter = ? WHERE id = ?`,
      [tpl.name, tpl.accentColor, tpl.receiptSize, tpl.defaultFooter, tpl.id]
    );
    await get().loadTemplates();
  },

  deleteTemplate: async (id) => {
    const db = await getDatabase();
    await db.runAsync('DELETE FROM templates WHERE id = ? AND isCustom = 1', [id]);
    await get().loadTemplates();
  },
}));
