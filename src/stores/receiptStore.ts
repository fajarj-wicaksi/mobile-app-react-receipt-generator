import { create } from 'zustand';
import { getDatabase } from '@/database/db';
import { Receipt } from '@/types/receipt';
import { generateTransactionId, generateUuid } from '@/utils/receipt';

interface ReceiptState {
  receipts: Receipt[];
  activeReceipt: Receipt | null;
  isLoading: boolean;
  loadReceipts: () => Promise<void>;
  setActiveReceipt: (receipt: Receipt | null) => void;
  saveReceipt: (receipt: Receipt) => Promise<void>;
  deleteReceipt: (id: string) => Promise<void>;
  duplicateReceipt: (receipt: Receipt) => Promise<Receipt>;
  clearAllReceipts: () => Promise<void>;
}

export const useReceiptStore = create<ReceiptState>((set, get) => ({
  receipts: [],
  activeReceipt: null,
  isLoading: false,

  loadReceipts: async () => {
    set({ isLoading: true });
    try {
      const db = await getDatabase();
      const rows = await db.getAllAsync<Receipt & { itemsJson?: string }>(
        'SELECT * FROM receipts ORDER BY createdAt DESC'
      );
      const mapped: Receipt[] = rows.map((row) => {
        let parsedItems = [];
        if (row.itemsJson) {
          try {
            parsedItems = JSON.parse(row.itemsJson);
          } catch {
            parsedItems = [];
          }
        }
        if (!Array.isArray(parsedItems) || parsedItems.length === 0) {
          parsedItems = [
            {
              id: 'item-1',
              serviceCategory: 'Custom / Other',
              productName: row.productName,
              description: row.description,
              quantity: row.quantity,
              unitPrice: row.unitPrice,
            },
          ];
        }
        return { ...row, items: parsedItems };
      });
      set({ receipts: mapped, isLoading: false });
    } catch {
      set({ isLoading: false });
    }
  },

  setActiveReceipt: (receipt) => set({ activeReceipt: receipt }),

  saveReceipt: async (receipt) => {
    const db = await getDatabase();
    const now = new Date().toISOString();
    const record: Receipt = {
      ...receipt,
      updatedAt: now,
      createdAt: receipt.createdAt || now,
    };

    await db.runAsync(
      `INSERT OR REPLACE INTO receipts (
        id, transactionId, transactionDate, transactionTime, status, paymentMethod, transactionType,
        merchantName, merchantLogoUri, merchantAddress, merchantPhone,
        customerName, customerId, customerPhone,
        itemsJson, productName, description, quantity, unitPrice, subtotal, adminFee, discount, tax, totalPayment,
        referenceNumber, paymentNotes, footerMessage, qrCodeValue,
        templateId, receiptSize, accentColor, currency, createdAt, updatedAt
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        record.id,
        record.transactionId,
        record.transactionDate,
        record.transactionTime,
        record.status,
        record.paymentMethod,
        record.transactionType,
        record.merchantName,
        record.merchantLogoUri ?? '',
        record.merchantAddress ?? '',
        record.merchantPhone ?? '',
        record.customerName,
        record.customerId ?? '',
        record.customerPhone ?? '',
        JSON.stringify(record.items ?? []),
        record.productName,
        record.description ?? '',
        record.quantity,
        record.unitPrice,
        record.subtotal,
        record.adminFee,
        record.discount,
        record.tax,
        record.totalPayment,
        record.referenceNumber ?? '',
        record.paymentNotes ?? '',
        record.footerMessage ?? '',
        record.qrCodeValue ?? '',
        record.templateId,
        record.receiptSize,
        record.accentColor,
        record.currency,
        record.createdAt,
        record.updatedAt,
      ]
    );

    await get().loadReceipts();
  },

  deleteReceipt: async (id) => {
    const db = await getDatabase();
    await db.runAsync('DELETE FROM receipts WHERE id = ?', [id]);
    set((state) => ({
      receipts: state.receipts.filter((r) => r.id !== id),
    }));
  },

  duplicateReceipt: async (receipt) => {
    const now = new Date().toISOString();
    const copy: Receipt = {
      ...receipt,
      id: generateUuid(),
      transactionId: generateTransactionId(),
      createdAt: now,
      updatedAt: now,
    };
    await get().saveReceipt(copy);
    return copy;
  },

  clearAllReceipts: async () => {
    const db = await getDatabase();
    await db.runAsync('DELETE FROM receipts');
    set({ receipts: [] });
  },
}));
