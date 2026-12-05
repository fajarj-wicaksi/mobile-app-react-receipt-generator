export function generateTransactionId(): string {
  const now = new Date();
  const y = now.getFullYear().toString().slice(-2);
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const rand = Math.floor(100000 + Math.random() * 900000);
  return `HRG-${y}${m}${d}-${rand}`;
}

export function generateUuid(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

export function getCurrentDateString(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getCurrentTimeString(): string {
  const now = new Date();
  const h = String(now.getHours()).padStart(2, '0');
  const min = String(now.getMinutes()).padStart(2, '0');
  return `${h}:${min}`;
}

export function calculateReceiptTotals(params: {
  items?: Array<{ quantity: number; unitPrice: number }>;
  quantity?: number;
  unitPrice?: number;
  adminFee: number;
  discount: number;
  tax: number;
}): { subtotal: number; totalPayment: number } {
  const subtotal = params.items && params.items.length > 0
    ? params.items.reduce((sum, item) => {
        const q = Math.max(0, Number(item.quantity) || 0);
        const p = Math.max(0, Number(item.unitPrice) || 0);
        return sum + q * p;
      }, 0)
    : Math.max(0, Number(params.quantity) || 0) * Math.max(0, Number(params.unitPrice) || 0);

  const adminFee = Math.max(0, Number(params.adminFee) || 0);
  const discount = Math.max(0, Number(params.discount) || 0);
  const tax = Math.max(0, Number(params.tax) || 0);

  const totalPayment = Math.max(0, subtotal + adminFee + tax - discount);
  return { subtotal, totalPayment };
}

export function formatCurrency(amount: number, currency = 'IDR'): string {
  const safeAmount = Number.isFinite(amount) ? amount : 0;
  if (currency === 'IDR') {
    return `Rp ${Math.round(safeAmount).toLocaleString('id-ID')}`;
  }
  if (currency === 'USD') {
    return `$${safeAmount.toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  }
  if (currency === 'SGD') {
    return `S$${safeAmount.toLocaleString('en-SG', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  }
  return `${currency} ${safeAmount.toLocaleString('en-US')}`;
}

export function formatDisplayDate(
  dateStr: string,
  format: 'DD/MM/YYYY' | 'YYYY-MM-DD' | 'DD MMM YYYY' = 'DD MMM YYYY'
): string {
  if (!dateStr) return '-';
  const parts = dateStr.split('-');
  if (parts.length !== 3) return dateStr;
  const [y, m, d] = parts;
  if (format === 'YYYY-MM-DD') return `${y}-${m}-${d}`;
  if (format === 'DD/MM/YYYY') return `${d}/${m}/${y}`;
  const months = [
    'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
    'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
  ];
  const monthIdx = Math.max(0, Math.min(11, parseInt(m, 10) - 1));
  return `${d} ${months[monthIdx]} ${y}`;
}
