import React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import QRCode from 'react-native-qrcode-svg';
import { Receipt, ReceiptSize } from '@/types/receipt';
import { formatCurrency, formatDisplayDate } from '@/utils/receipt';

interface ReceiptRendererProps {
  receipt: Receipt;
  dateFormat?: 'DD/MM/YYYY' | 'YYYY-MM-DD' | 'DD MMM YYYY';
}

const SIZE_WIDTH: Record<ReceiptSize, number> = {
  compact: 300,
  standard: 340,
  wide: 380,
};

function getStatusColors(status: Receipt['status']) {
  if (status === 'SUCCESS') return { bg: '#DCFCE7', text: '#16A34A', label: 'PAID / SUCCESS' };
  if (status === 'PENDING') return { bg: '#FEF3C7', text: '#D97706', label: 'PENDING' };
  return { bg: '#FEE2E2', text: '#DC2626', label: 'FAILED' };
}

export const ReceiptRenderer: React.FC<ReceiptRendererProps> = ({
  receipt,
  dateFormat = 'DD MMM YYYY',
}) => {
  const width = SIZE_WIDTH[receipt.receiptSize] || 340;
  const accent = receipt.accentColor || '#2563EB';
  const statusInfo = getStatusColors(receipt.status);
  const formattedDate = formatDisplayDate(receipt.transactionDate, dateFormat);
  const lineItems =
    receipt.items && receipt.items.length > 0
      ? receipt.items
      : [
          {
            id: '1',
            serviceCategory: 'General',
            productName: receipt.productName,
            description: receipt.description,
            quantity: receipt.quantity,
            unitPrice: receipt.unitPrice,
          },
        ];

  const renderLogo = (size = 44) => {
    if (receipt.merchantLogoUri) {
      return (
        <Image
          source={{ uri: receipt.merchantLogoUri }}
          style={{ width: size, height: size, borderRadius: size / 4 }}
          resizeMode="cover"
        />
      );
    }
    return (
      <View
        style={[
          styles.logoFallback,
          { width: size, height: size, borderRadius: size / 4, backgroundColor: accent },
        ]}
      >
        <Text style={styles.logoFallbackText}>
          {(receipt.merchantName || 'H').slice(0, 2).toUpperCase()}
        </Text>
      </View>
    );
  };

  const renderQr = () => {
    if (!receipt.qrCodeValue?.trim()) return null;
    return (
      <View style={styles.qrContainer}>
        <QRCode value={receipt.qrCodeValue.trim()} size={76} />
        <Text style={styles.qrCaption}>Scan to verify</Text>
      </View>
    );
  };

  if (receipt.templateId === 'thermal-printer') {
    return (
      <View style={[styles.thermalContainer, { width }]}>
        <View style={styles.center}>
          <Text style={styles.thermalTitle}>{receipt.merchantName.toUpperCase()}</Text>
          {!!receipt.merchantAddress && (
            <Text style={styles.thermalText}>{receipt.merchantAddress}</Text>
          )}
          {!!receipt.merchantPhone && (
            <Text style={styles.thermalText}>TEL: {receipt.merchantPhone}</Text>
          )}
        </View>
        <Text style={styles.thermalDash}>--------------------------------</Text>
        <RowMono label="TRX ID" value={receipt.transactionId} />
        <RowMono label="DATE" value={`${formattedDate} ${receipt.transactionTime}`} />
        <RowMono label="TYPE" value={receipt.transactionType} />
        <RowMono label="METHOD" value={receipt.paymentMethod} />
        <RowMono label="STATUS" value={receipt.status} />
        <Text style={styles.thermalDash}>--------------------------------</Text>
        {lineItems.map((item) => (
          <View key={item.id} style={{ marginBottom: 4 }}>
            <Text style={styles.thermalItemName}>{item.productName}</Text>
            {!!item.description && (
              <Text style={styles.thermalText}>{item.description}</Text>
            )}
            <RowMono
              label={`${item.quantity} x ${formatCurrency(item.unitPrice, receipt.currency)}`}
              value={formatCurrency(item.quantity * item.unitPrice, receipt.currency)}
            />
          </View>
        ))}
        <Text style={styles.thermalDash}>--------------------------------</Text>
        <RowMono label="SUBTOTAL" value={formatCurrency(receipt.subtotal, receipt.currency)} />
        {receipt.adminFee > 0 && (
          <RowMono label="ADMIN FEE" value={formatCurrency(receipt.adminFee, receipt.currency)} />
        )}
        {receipt.tax > 0 && (
          <RowMono label="TAX" value={formatCurrency(receipt.tax, receipt.currency)} />
        )}
        {receipt.discount > 0 && (
          <RowMono label="DISCOUNT" value={`-${formatCurrency(receipt.discount, receipt.currency)}`} />
        )}
        <Text style={styles.thermalDash}>================================</Text>
        <View style={styles.rowBetween}>
          <Text style={styles.thermalTotalLabel}>TOTAL</Text>
          <Text style={styles.thermalTotalValue}>
            {formatCurrency(receipt.totalPayment, receipt.currency)}
          </Text>
        </View>
        <Text style={styles.thermalDash}>--------------------------------</Text>
        <RowMono label="CUSTOMER" value={receipt.customerName} />
        {!!receipt.referenceNumber && <RowMono label="REF" value={receipt.referenceNumber} />}
        {renderQr()}
        {!!receipt.footerMessage && (
          <Text style={[styles.thermalText, styles.centerText, { marginTop: 10 }]}>
            {receipt.footerMessage}
          </Text>
        )}
      </View>
    );
  }

  if (receipt.templateId === 'minimalist-payment') {
    return (
      <View style={[styles.cardBase, { width, padding: 24 }]}>
        <View style={styles.rowBetween}>
          <View style={{ flex: 1 }}>
            <Text style={styles.minBrand}>{receipt.merchantName}</Text>
            {!!receipt.merchantAddress && (
              <Text style={styles.mutedSmall}>{receipt.merchantAddress}</Text>
            )}
          </View>
          {renderLogo(40)}
        </View>

        <View style={styles.minDivider} />

        <Text style={styles.mutedSmall}>TOTAL PAID</Text>
        <Text style={[styles.minTotal, { color: accent }]}>
          {formatCurrency(receipt.totalPayment, receipt.currency)}
        </Text>
        <Text style={[styles.minStatus, { color: statusInfo.text }]}>
          {statusInfo.label} • {formattedDate} {receipt.transactionTime}
        </Text>

        <View style={styles.minDivider} />

        <RowClean label="Transaction ID" value={receipt.transactionId} />
        <RowClean label="Payment Method" value={receipt.paymentMethod} />
        <RowClean label="Customer" value={receipt.customerName} />
        {lineItems.map((item) => (
          <View key={item.id} style={styles.rowClean}>
            <View style={{ flex: 1 }}>
              <Text style={styles.rowLabel}>{`${item.productName} (x${item.quantity})`}</Text>
              {!!item.description && (
                <Text style={styles.itemDesc}>{item.description}</Text>
              )}
            </View>
            <Text style={styles.rowValue}>
              {formatCurrency(item.quantity * item.unitPrice, receipt.currency)}
            </Text>
          </View>
        ))}
        <RowClean label="Subtotal" value={formatCurrency(receipt.subtotal, receipt.currency)} />
        {receipt.adminFee > 0 && (
          <RowClean label="Admin Fee" value={formatCurrency(receipt.adminFee, receipt.currency)} />
        )}
        {receipt.tax > 0 && (
          <RowClean label="Tax" value={formatCurrency(receipt.tax, receipt.currency)} />
        )}
        {receipt.discount > 0 && (
          <RowClean label="Discount" value={`-${formatCurrency(receipt.discount, receipt.currency)}`} />
        )}

        {renderQr()}
        {!!receipt.footerMessage && (
          <Text style={styles.footerText}>{receipt.footerMessage}</Text>
        )}
      </View>
    );
  }

  if (receipt.templateId === 'premium-banking') {
    return (
      <View style={[styles.cardBase, { width }]}>
        <View style={[styles.bankHeader, { backgroundColor: accent }]}>
          <View style={styles.rowBetween}>
            <Text style={styles.bankTitle}>TRANSACTION RECEIPT</Text>
            <View style={[styles.badge, { backgroundColor: '#FFFFFF' }]}>
              <Text style={[styles.badgeText, { color: accent }]}>{receipt.status}</Text>
            </View>
          </View>
          <Text style={styles.bankAmount}>
            {formatCurrency(receipt.totalPayment, receipt.currency)}
          </Text>
          <Text style={styles.bankSub}>
            {formattedDate} • {receipt.transactionTime}
          </Text>
        </View>

        <View style={{ padding: 20 }}>
          <View style={styles.bankBlock}>
            <Text style={styles.blockLabel}>MERCHANT / RECIPIENT</Text>
            <Text style={styles.blockTitle}>{receipt.merchantName}</Text>
            {!!receipt.merchantPhone && (
              <Text style={styles.mutedSmall}>{receipt.merchantPhone}</Text>
            )}
          </View>

          <View style={styles.bankBlock}>
            <Text style={styles.blockLabel}>CUSTOMER / SENDER</Text>
            <Text style={styles.blockTitle}>{receipt.customerName}</Text>
            {!!receipt.customerId && (
              <Text style={styles.mutedSmall}>ID: {receipt.customerId}</Text>
            )}
          </View>

          <RowClean label="Transaction ID" value={receipt.transactionId} />
          <RowClean label="Method" value={receipt.paymentMethod} />
          <RowClean label="Type" value={receipt.transactionType} />
          {!!receipt.referenceNumber && (
            <RowClean label="Reference No." value={receipt.referenceNumber} />
          )}
          {lineItems.map((item) => (
            <View key={item.id} style={styles.rowClean}>
              <View style={{ flex: 1 }}>
                <Text style={styles.rowLabel}>{`${item.productName} (x${item.quantity})`}</Text>
                {!!item.description && (
                  <Text style={styles.itemDesc}>{item.description}</Text>
                )}
              </View>
              <Text style={styles.rowValue}>
                {formatCurrency(item.quantity * item.unitPrice, receipt.currency)}
              </Text>
            </View>
          ))}
          <RowClean label="Subtotal" value={formatCurrency(receipt.subtotal, receipt.currency)} />
          {receipt.adminFee > 0 && (
            <RowClean label="Admin Fee" value={formatCurrency(receipt.adminFee, receipt.currency)} />
          )}
          {receipt.tax > 0 && (
            <RowClean label="Tax" value={formatCurrency(receipt.tax, receipt.currency)} />
          )}
          {receipt.discount > 0 && (
            <RowClean label="Discount" value={`-${formatCurrency(receipt.discount, receipt.currency)}`} />
          )}

          {renderQr()}
          {!!receipt.footerMessage && (
            <Text style={styles.footerText}>{receipt.footerMessage}</Text>
          )}
        </View>
      </View>
    );
  }

  if (receipt.templateId === 'ecommerce') {
    return (
      <View style={[styles.cardBase, { width, padding: 20 }]}>
        <View style={styles.rowBetween}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 }}>
            {renderLogo(40)}
            <View style={{ flex: 1 }}>
              <Text style={styles.merchantTitle}>{receipt.merchantName}</Text>
              <Text style={styles.mutedSmall}>Order #{receipt.transactionId}</Text>
            </View>
          </View>
          <View style={[styles.badge, { backgroundColor: statusInfo.bg }]}>
            <Text style={[styles.badgeText, { color: statusInfo.text }]}>{receipt.status}</Text>
          </View>
        </View>

        <View style={styles.ecomBox}>
          <Text style={styles.blockLabel}>BILL TO</Text>
          <Text style={styles.blockTitle}>{receipt.customerName}</Text>
          {!!receipt.customerPhone && (
            <Text style={styles.mutedSmall}>{receipt.customerPhone}</Text>
          )}
        </View>

        {lineItems.map((item) => (
          <View key={item.id} style={styles.ecomItemRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.blockTitle}>{item.productName}</Text>
              {!!item.description && (
                <Text style={styles.mutedSmall}>{item.description}</Text>
              )}
              <Text style={styles.mutedSmall}>
                {item.quantity} x {formatCurrency(item.unitPrice, receipt.currency)}
              </Text>
            </View>
            <Text style={styles.blockTitle}>
              {formatCurrency(item.quantity * item.unitPrice, receipt.currency)}
            </Text>
          </View>
        ))}

        <View style={styles.minDivider} />
        <RowClean label="Subtotal" value={formatCurrency(receipt.subtotal, receipt.currency)} />
        <RowClean label="Admin Fee" value={formatCurrency(receipt.adminFee, receipt.currency)} />
        <RowClean label="Tax" value={formatCurrency(receipt.tax, receipt.currency)} />
        {receipt.discount > 0 && (
          <RowClean label="Discount" value={`-${formatCurrency(receipt.discount, receipt.currency)}`} />
        )}
        <View style={[styles.rowBetween, { marginTop: 8 }]}>
          <Text style={styles.totalLabel}>Total Payment</Text>
          <Text style={[styles.totalValue, { color: accent }]}>
            {formatCurrency(receipt.totalPayment, receipt.currency)}
          </Text>
        </View>

        {renderQr()}
        {!!receipt.footerMessage && (
          <Text style={styles.footerText}>{receipt.footerMessage}</Text>
        )}
      </View>
    );
  }

  // Default: modern-digital
  return (
    <View style={[styles.cardBase, { width, padding: 20 }]}>
      <View style={styles.center}>
        {renderLogo(48)}
        <Text style={[styles.merchantTitle, { marginTop: 10 }]}>{receipt.merchantName}</Text>
        {!!receipt.merchantAddress && (
          <Text style={[styles.mutedSmall, styles.centerText]}>{receipt.merchantAddress}</Text>
        )}
        <View style={[styles.badge, { backgroundColor: statusInfo.bg, marginTop: 10 }]}>
          <Text style={[styles.badgeText, { color: statusInfo.text }]}>{statusInfo.label}</Text>
        </View>
      </View>

      <View style={[styles.amountBox, { backgroundColor: `${accent}12` }]}>
        <Text style={styles.mutedSmall}>Total Payment</Text>
        <Text style={[styles.heroAmount, { color: accent }]}>
          {formatCurrency(receipt.totalPayment, receipt.currency)}
        </Text>
        <Text style={styles.mutedSmall}>
          {formattedDate} • {receipt.transactionTime}
        </Text>
      </View>

      <RowClean label="Transaction ID" value={receipt.transactionId} />
      <RowClean label="Payment Method" value={receipt.paymentMethod} />
      <RowClean label="Transaction Type" value={receipt.transactionType} />
      <RowClean label="Customer" value={receipt.customerName} />
      {!!receipt.referenceNumber && (
        <RowClean label="Reference No." value={receipt.referenceNumber} />
      )}

      <View style={styles.minDivider} />

      {lineItems.map((item) => (
        <View key={item.id} style={styles.rowClean}>
          <View style={{ flex: 1 }}>
            <Text style={styles.rowLabel}>{`${item.productName} (x${item.quantity})`}</Text>
            {!!item.description && (
              <Text style={styles.itemDesc}>{item.description}</Text>
            )}
          </View>
          <Text style={styles.rowValue}>
            {formatCurrency(item.quantity * item.unitPrice, receipt.currency)}
          </Text>
        </View>
      ))}
      <RowClean label="Subtotal" value={formatCurrency(receipt.subtotal, receipt.currency)} />
      {receipt.adminFee > 0 && (
        <RowClean label="Admin Fee" value={formatCurrency(receipt.adminFee, receipt.currency)} />
      )}
      {receipt.tax > 0 && (
        <RowClean label="Tax" value={formatCurrency(receipt.tax, receipt.currency)} />
      )}
      {receipt.discount > 0 && (
        <RowClean label="Discount" value={`-${formatCurrency(receipt.discount, receipt.currency)}`} />
      )}

      {!!receipt.paymentNotes && (
        <View style={styles.notesBox}>
          <Text style={styles.blockLabel}>NOTES</Text>
          <Text style={styles.mutedSmall}>{receipt.paymentNotes}</Text>
        </View>
      )}

      {renderQr()}
      {!!receipt.footerMessage && (
        <Text style={styles.footerText}>{receipt.footerMessage}</Text>
      )}
    </View>
  );
};

const RowClean: React.FC<{ label: string; value: string }> = ({ label, value }) => (
  <View style={styles.rowClean}>
    <Text style={styles.rowLabel}>{label}</Text>
    <Text style={styles.rowValue}>{value}</Text>
  </View>
);

const RowMono: React.FC<{ label: string; value: string }> = ({ label, value }) => (
  <View style={styles.rowClean}>
    <Text style={styles.thermalText}>{label}</Text>
    <Text style={styles.thermalText}>{value}</Text>
  </View>
);

const styles = StyleSheet.create({
  cardBase: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    overflow: 'hidden',
  },
  center: { alignItems: 'center' },
  centerText: { textAlign: 'center' },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  logoFallback: { alignItems: 'center', justifyContent: 'center' },
  logoFallbackText: { color: '#FFFFFF', fontWeight: '700', fontSize: 16 },
  merchantTitle: { fontSize: 16, fontWeight: '700', color: '#111827' },
  mutedSmall: { fontSize: 12, color: '#64748B', marginTop: 2 },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999 },
  badgeText: { fontSize: 11, fontWeight: '700' },
  amountBox: {
    marginVertical: 16,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  heroAmount: { fontSize: 24, fontWeight: '800', marginVertical: 4 },
  rowClean: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingVertical: 5,
    gap: 12,
  },
  rowLabel: { fontSize: 12, color: '#64748B', flex: 1 },
  itemDesc: { fontSize: 11, color: '#94A3B8', marginTop: 2 },
  rowValue: { fontSize: 12, fontWeight: '600', color: '#111827', textAlign: 'right', flex: 1 },
  minDivider: { height: 1, backgroundColor: '#E2E8F0', marginVertical: 12 },
  minBrand: { fontSize: 18, fontWeight: '700', color: '#111827' },
  minTotal: { fontSize: 28, fontWeight: '800', marginTop: 4 },
  minStatus: { fontSize: 12, fontWeight: '600', marginTop: 4 },
  bankHeader: { padding: 20 },
  bankTitle: { fontSize: 12, fontWeight: '700', color: '#FFFFFF', letterSpacing: 1 },
  bankAmount: { fontSize: 26, fontWeight: '800', color: '#FFFFFF', marginTop: 12 },
  bankSub: { fontSize: 12, color: '#E2E8F0', marginTop: 4 },
  bankBlock: {
    backgroundColor: '#F8FAFC',
    padding: 12,
    borderRadius: 10,
    marginBottom: 10,
  },
  blockLabel: { fontSize: 10, fontWeight: '700', color: '#64748B', letterSpacing: 0.6 },
  blockTitle: { fontSize: 13, fontWeight: '600', color: '#111827', marginTop: 2 },
  ecomBox: {
    backgroundColor: '#F8FAFC',
    padding: 12,
    borderRadius: 10,
    marginTop: 14,
    marginBottom: 12,
  },
  ecomItemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingVertical: 8,
  },
  totalLabel: { fontSize: 14, fontWeight: '700', color: '#111827' },
  totalValue: { fontSize: 18, fontWeight: '800' },
  notesBox: {
    backgroundColor: '#F8FAFC',
    padding: 10,
    borderRadius: 8,
    marginTop: 10,
  },
  qrContainer: { alignItems: 'center', marginTop: 16 },
  qrCaption: { fontSize: 10, color: '#64748B', marginTop: 4 },
  footerText: {
    fontSize: 11,
    color: '#64748B',
    textAlign: 'center',
    marginTop: 16,
    lineHeight: 16,
  },
  thermalContainer: {
    backgroundColor: '#FFFDF7',
    padding: 18,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  thermalTitle: { fontFamily: 'monospace', fontSize: 15, fontWeight: '700', color: '#111827' },
  thermalText: { fontFamily: 'monospace', fontSize: 11, color: '#1E293B' },
  thermalDash: {
    fontFamily: 'monospace',
    fontSize: 11,
    color: '#64748B',
    marginVertical: 6,
    textAlign: 'center',
  },
  thermalItemName: { fontFamily: 'monospace', fontSize: 12, fontWeight: '700', color: '#111827' },
  thermalTotalLabel: { fontFamily: 'monospace', fontSize: 14, fontWeight: '700', color: '#111827' },
  thermalTotalValue: { fontFamily: 'monospace', fontSize: 15, fontWeight: '700', color: '#111827' },
});
