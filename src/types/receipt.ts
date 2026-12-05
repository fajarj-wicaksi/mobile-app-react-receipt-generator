export type ReceiptStatus = 'SUCCESS' | 'PENDING' | 'FAILED';

export type PaymentMethod =
  | 'Bank Transfer'
  | 'QRIS'
  | 'E-Wallet'
  | 'Virtual Account'
  | 'Credit Card'
  | 'Cash';

export type TransactionType =
  | 'Payment'
  | 'Purchase'
  | 'Top Up'
  | 'Transfer'
  | 'Refund'
  | 'Invoice';

export type ReceiptTemplateId =
  | 'modern-digital'
  | 'minimalist-payment'
  | 'thermal-printer'
  | 'premium-banking'
  | 'ecommerce';

export type ReceiptSize = 'compact' | 'standard' | 'wide';

export interface ReceiptItem {
  id: string;
  serviceCategory: string;
  productName: string;
  description?: string;
  quantity: number;
  unitPrice: number;
}

export interface Receipt {
  id: string;
  transactionId: string;
  transactionDate: string;
  transactionTime: string;
  status: ReceiptStatus;
  paymentMethod: PaymentMethod;
  transactionType: TransactionType;

  merchantName: string;
  merchantLogoUri?: string;
  merchantAddress?: string;
  merchantPhone?: string;

  customerName: string;
  customerId?: string;
  customerPhone?: string;

  items: ReceiptItem[];
  productName: string;
  description?: string;
  quantity: number;
  unitPrice: number;
  subtotal: number;
  adminFee: number;
  discount: number;
  tax: number;
  totalPayment: number;

  referenceNumber?: string;
  paymentNotes?: string;
  footerMessage?: string;
  qrCodeValue?: string;

  templateId: ReceiptTemplateId;
  receiptSize: ReceiptSize;
  accentColor: string;
  currency: string;

  createdAt: string;
  updatedAt: string;
}

export interface TemplateConfig {
  id: string;
  baseTemplateId: ReceiptTemplateId;
  name: string;
  description: string;
  accentColor: string;
  receiptSize: ReceiptSize;
  isFavorite: boolean;
  isCustom: boolean;
  defaultFooter: string;
}

export interface BusinessProfile {
  merchantName: string;
  merchantLogoUri: string;
  merchantAddress: string;
  merchantPhone: string;
}

export interface AppSettings {
  currency: 'IDR' | 'USD' | 'SGD';
  dateFormat: 'DD/MM/YYYY' | 'YYYY-MM-DD' | 'DD MMM YYYY';
  defaultTemplateId: ReceiptTemplateId;
  theme: 'light' | 'system';
  businessProfile: BusinessProfile;
}
