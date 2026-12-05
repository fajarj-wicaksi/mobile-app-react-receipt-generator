import * as SQLite from 'expo-sqlite';
import { AppSettings, Receipt, TemplateConfig } from '@/types/receipt';

let dbInstance: SQLite.SQLiteDatabase | null = null;

export const DEFAULT_TEMPLATES: TemplateConfig[] = [
  {
    id: 'tpl-modern-digital',
    baseTemplateId: 'modern-digital',
    name: 'Modern Digital Receipt',
    description: 'Clean fintech card layout with bold total highlight and status badge.',
    accentColor: '#2563EB',
    receiptSize: 'standard',
    isFavorite: true,
    isCustom: false,
    defaultFooter: 'Thank you for your payment. Keep this receipt for your records.',
  },
  {
    id: 'tpl-minimalist-payment',
    baseTemplateId: 'minimalist-payment',
    name: 'Minimalist Payment Receipt',
    description: 'Ultra-clean editorial spacing with subtle dividers and crisp typography.',
    accentColor: '#111827',
    receiptSize: 'standard',
    isFavorite: false,
    isCustom: false,
    defaultFooter: 'Verified digital payment receipt.',
  },
  {
    id: 'tpl-thermal-printer',
    baseTemplateId: 'thermal-printer',
    name: 'Thermal Printer Receipt',
    description: 'Classic POS paper roll aesthetic with monospace alignment and dashed lines.',
    accentColor: '#1E293B',
    receiptSize: 'compact',
    isFavorite: false,
    isCustom: false,
    defaultFooter: 'Thank you for shopping with us!',
  },
  {
    id: 'tpl-premium-banking',
    baseTemplateId: 'premium-banking',
    name: 'Premium Banking Receipt',
    description: 'Structured bank transfer confirmation with reference and account blocks.',
    accentColor: '#0F766E',
    receiptSize: 'standard',
    isFavorite: true,
    isCustom: false,
    defaultFooter: 'This is a computer-generated receipt. No signature required.',
  },
  {
    id: 'tpl-ecommerce',
    baseTemplateId: 'ecommerce',
    name: 'E-Commerce Receipt',
    description: 'Order summary style with item breakdown, discount, and customer block.',
    accentColor: '#2563EB',
    receiptSize: 'wide',
    isFavorite: false,
    isCustom: false,
    defaultFooter: 'Questions about your order? Contact merchant support.',
  },
];

export const DEFAULT_SETTINGS: AppSettings = {
  currency: 'IDR',
  dateFormat: 'DD MMM YYYY',
  defaultTemplateId: 'modern-digital',
  theme: 'light',
  businessProfile: {
    merchantName: 'Herang Store',
    merchantLogoUri: '',
    merchantAddress: 'Jl. Jenderal Sudirman No. 1, Jakarta',
    merchantPhone: '+62 812-3456-7890',
  },
};

export async function getDatabase(): Promise<SQLite.SQLiteDatabase> {
  if (dbInstance) return dbInstance;
  dbInstance = await SQLite.openDatabaseAsync('herang.db');
  await initDatabase(dbInstance);
  return dbInstance;
}

async function initDatabase(db: SQLite.SQLiteDatabase): Promise<void> {
  await db.execAsync(`
    PRAGMA journal_mode = WAL;

    CREATE TABLE IF NOT EXISTS receipts (
      id TEXT PRIMARY KEY NOT NULL,
      transactionId TEXT NOT NULL,
      transactionDate TEXT NOT NULL,
      transactionTime TEXT NOT NULL,
      status TEXT NOT NULL,
      paymentMethod TEXT NOT NULL,
      transactionType TEXT NOT NULL,
      merchantName TEXT NOT NULL,
      merchantLogoUri TEXT,
      merchantAddress TEXT,
      merchantPhone TEXT,
      customerName TEXT NOT NULL,
      customerId TEXT,
      customerPhone TEXT,
      itemsJson TEXT,
      productName TEXT NOT NULL,
      description TEXT,
      quantity REAL NOT NULL,
      unitPrice REAL NOT NULL,
      subtotal REAL NOT NULL,
      adminFee REAL NOT NULL,
      discount REAL NOT NULL,
      tax REAL NOT NULL,
      totalPayment REAL NOT NULL,
      referenceNumber TEXT,
      paymentNotes TEXT,
      footerMessage TEXT,
      qrCodeValue TEXT,
      templateId TEXT NOT NULL,
      receiptSize TEXT NOT NULL,
      accentColor TEXT NOT NULL,
      currency TEXT NOT NULL,
      createdAt TEXT NOT NULL,
      updatedAt TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS templates (
      id TEXT PRIMARY KEY NOT NULL,
      baseTemplateId TEXT NOT NULL,
      name TEXT NOT NULL,
      description TEXT NOT NULL,
      accentColor TEXT NOT NULL,
      receiptSize TEXT NOT NULL,
      isFavorite INTEGER NOT NULL DEFAULT 0,
      isCustom INTEGER NOT NULL DEFAULT 0,
      defaultFooter TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY NOT NULL,
      value TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS products (
      name TEXT PRIMARY KEY NOT NULL
    );
  `);

  try {
    await db.execAsync('ALTER TABLE receipts ADD COLUMN itemsJson TEXT;');
  } catch {
    // Column already exists
  }

  const existingTemplates = await db.getFirstAsync<{ count: number }>(
    'SELECT COUNT(*) as count FROM templates'
  );
  if (!existingTemplates || existingTemplates.count === 0) {
    for (const tpl of DEFAULT_TEMPLATES) {
      await db.runAsync(
        `INSERT INTO templates (id, baseTemplateId, name, description, accentColor, receiptSize, isFavorite, isCustom, defaultFooter)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          tpl.id,
          tpl.baseTemplateId,
          tpl.name,
          tpl.description,
          tpl.accentColor,
          tpl.receiptSize,
          tpl.isFavorite ? 1 : 0,
          tpl.isCustom ? 1 : 0,
          tpl.defaultFooter,
        ]
      );
    }
  }

  const existingSettings = await db.getFirstAsync<{ value: string }>(
    'SELECT value FROM settings WHERE key = ?',
    ['app_settings']
  );
  if (!existingSettings) {
    await db.runAsync('INSERT INTO settings (key, value) VALUES (?, ?)', [
      'app_settings',
      JSON.stringify(DEFAULT_SETTINGS),
    ]);
  }
}
