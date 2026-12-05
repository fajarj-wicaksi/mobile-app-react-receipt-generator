import React, { useMemo, useState } from 'react';
import {
  Alert,
  Image,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Controller, useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import * as ImagePicker from 'expo-image-picker';
import { ChevronDown, Eye, Plus, Sparkles, Trash2, X, ZoomIn, ZoomOut } from 'lucide-react-native';
import { Colors, Radius, Spacing, Typography } from '@/constants/theme';
import { useProductStore } from '@/stores/productStore';
import { Card, FormInput, PrimaryButton } from '@/components/ui';
import { ReceiptRenderer } from '@/components/receipt-templates/ReceiptRenderer';
import { useReceiptStore } from '@/stores/receiptStore';
import { useSettingsStore } from '@/stores/settingsStore';
import {
  PaymentMethod,
  Receipt,
  ReceiptItem,
  ReceiptSize,
  ReceiptStatus,
  ReceiptTemplateId,
  TransactionType,
} from '@/types/receipt';
import {
  calculateReceiptTotals,
  formatCurrency,
  generateTransactionId,
  generateUuid,
  getCurrentDateString,
  getCurrentTimeString,
} from '@/utils/receipt';

const receiptSchema = z.object({
  transactionId: z.string().min(3, 'Transaction ID is required'),
  transactionDate: z.string().min(4, 'Date is required'),
  transactionTime: z.string().min(4, 'Time is required'),
  status: z.enum(['SUCCESS', 'PENDING', 'FAILED']),
  paymentMethod: z.enum([
    'Bank Transfer',
    'QRIS',
    'E-Wallet',
    'Virtual Account',
    'Credit Card',
    'Cash',
  ]),
  transactionType: z.enum(['Payment', 'Purchase', 'Top Up', 'Transfer', 'Refund', 'Invoice']),
  merchantName: z.string().min(1, 'Merchant name is required'),
  merchantLogoUri: z.string().optional(),
  merchantAddress: z.string().optional(),
  merchantPhone: z.string().optional(),
  customerName: z.string().min(1, 'Customer name is required'),
  customerId: z.string().optional(),
  customerPhone: z.string().optional(),
  adminFee: z.string().optional(),
  discount: z.string().optional(),
  tax: z.string().optional(),
  referenceNumber: z.string().optional(),
  paymentNotes: z.string().optional(),
  footerMessage: z.string().optional(),
  qrCodeValue: z.string().optional(),
});

type FormValues = z.infer<typeof receiptSchema>;

const STATUS_LIST: ReceiptStatus[] = ['SUCCESS', 'PENDING', 'FAILED'];
const METHODS: PaymentMethod[] = [
  'QRIS',
  'Bank Transfer',
  'E-Wallet',
  'Virtual Account',
  'Credit Card',
  'Cash',
];
const TYPES: TransactionType[] = ['Payment', 'Purchase', 'Top Up', 'Transfer', 'Refund', 'Invoice'];
const TEMPLATES: Array<{ id: ReceiptTemplateId; label: string }> = [
  { id: 'modern-digital', label: 'Modern Digital' },
  { id: 'minimalist-payment', label: 'Minimalist' },
  { id: 'thermal-printer', label: 'Thermal POS' },
  { id: 'premium-banking', label: 'Banking' },
  { id: 'ecommerce', label: 'E-Commerce' },
];
const SIZES: ReceiptSize[] = ['compact', 'standard', 'wide'];
const ACCENTS = ['#2563EB', '#111827', '#0F766E', '#16A34A', '#DC2626'];

export const ReceiptBuilderScreen: React.FC = () => {
  const router = useRouter();
  const params = useLocalSearchParams<{ templateId?: string }>();
  const { activeReceipt, saveReceipt, setActiveReceipt } = useReceiptStore();
  const { settings } = useSettingsStore();
  const { products, addProduct, deleteProduct } = useProductStore();

  const initialTemplate =
    (params.templateId as ReceiptTemplateId) ||
    activeReceipt?.templateId ||
    settings.defaultTemplateId ||
    'modern-digital';

  const [templateId, setTemplateId] = useState<ReceiptTemplateId>(initialTemplate);
  const [receiptSize, setReceiptSize] = useState<ReceiptSize>(
    activeReceipt?.receiptSize || 'standard'
  );
  const [accentColor, setAccentColor] = useState<string>(
    activeReceipt?.accentColor || Colors.primary
  );
  const [showLivePreview, setShowLivePreview] = useState(false);
  const [zoom, setZoom] = useState(0.9);
  const [picklistItemId, setPicklistItemId] = useState<string | null>(null);
  const [newProductName, setNewProductName] = useState('');
  const [items, setItems] = useState<ReceiptItem[]>(() => {
    if (activeReceipt?.items && activeReceipt.items.length > 0) {
      return activeReceipt.items;
    }
    if (activeReceipt?.productName) {
      return [
        {
          id: generateUuid(),
          serviceCategory: '',
          productName: activeReceipt.productName,
          description: activeReceipt.description || '',
          quantity: activeReceipt.quantity || 1,
          unitPrice: activeReceipt.unitPrice || 0,
        },
      ];
    }
    return [
      {
        id: generateUuid(),
        serviceCategory: '',
        productName: '',
        description: '',
        quantity: 1,
        unitPrice: 0,
      },
    ];
  });

  const {
    control,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(receiptSchema),
    defaultValues: {
      transactionId: activeReceipt?.transactionId || generateTransactionId(),
      transactionDate: activeReceipt?.transactionDate || getCurrentDateString(),
      transactionTime: activeReceipt?.transactionTime || getCurrentTimeString(),
      status: activeReceipt?.status || 'SUCCESS',
      paymentMethod: activeReceipt?.paymentMethod || 'QRIS',
      transactionType: activeReceipt?.transactionType || 'Payment',
      merchantName: activeReceipt?.merchantName || settings.businessProfile.merchantName,
      merchantLogoUri:
        activeReceipt?.merchantLogoUri ?? settings.businessProfile.merchantLogoUri,
      merchantAddress:
        activeReceipt?.merchantAddress ?? settings.businessProfile.merchantAddress,
      merchantPhone: activeReceipt?.merchantPhone ?? settings.businessProfile.merchantPhone,
      customerName: activeReceipt?.customerName || '',
      customerId: activeReceipt?.customerId || '',
      customerPhone: activeReceipt?.customerPhone || '',
      adminFee: String(activeReceipt?.adminFee ?? 0),
      discount: String(activeReceipt?.discount ?? 0),
      tax: String(activeReceipt?.tax ?? 0),
      referenceNumber: activeReceipt?.referenceNumber || '',
      paymentNotes: activeReceipt?.paymentNotes || '',
      footerMessage:
        activeReceipt?.footerMessage ??
        'Thank you for your payment. Keep this receipt for your records.',
      qrCodeValue: activeReceipt?.qrCodeValue || '',
    },
  });

  const watched = watch();

  const totals = useMemo(
    () =>
      calculateReceiptTotals({
        items,
        adminFee: Number(watched.adminFee) || 0,
        discount: Number(watched.discount) || 0,
        tax: Number(watched.tax) || 0,
      }),
    [items, watched.adminFee, watched.discount, watched.tax]
  );

  const summaryProductName = useMemo(() => {
    const first = items[0]?.productName?.trim() || 'Item';
    return items.length > 1 ? `${first} (+${items.length - 1} more)` : first;
  }, [items]);

  const liveReceipt: Receipt = useMemo(
    () => ({
      id: activeReceipt?.id || generateUuid(),
      transactionId: watched.transactionId || 'HRG-PREVIEW',
      transactionDate: watched.transactionDate || getCurrentDateString(),
      transactionTime: watched.transactionTime || getCurrentTimeString(),
      status: watched.status,
      paymentMethod: watched.paymentMethod,
      transactionType: watched.transactionType,
      merchantName: watched.merchantName || 'Merchant',
      merchantLogoUri: watched.merchantLogoUri,
      merchantAddress: watched.merchantAddress,
      merchantPhone: watched.merchantPhone,
      customerName: watched.customerName || 'Customer',
      customerId: watched.customerId,
      customerPhone: watched.customerPhone,
      items,
      productName: summaryProductName,
      description: items[0]?.description || '',
      quantity: items[0]?.quantity || 1,
      unitPrice: items[0]?.unitPrice || 0,
      subtotal: totals.subtotal,
      adminFee: Number(watched.adminFee) || 0,
      discount: Number(watched.discount) || 0,
      tax: Number(watched.tax) || 0,
      totalPayment: totals.totalPayment,
      referenceNumber: watched.referenceNumber,
      paymentNotes: watched.paymentNotes,
      footerMessage: watched.footerMessage,
      qrCodeValue: watched.qrCodeValue,
      templateId,
      receiptSize,
      accentColor,
      currency: activeReceipt?.currency || settings.currency,
      createdAt: activeReceipt?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }),
    [watched, items, summaryProductName, totals, templateId, receiptSize, accentColor, activeReceipt, settings.currency]
  );

  const updateItem = (id: string, patch: Partial<ReceiptItem>) => {
    setItems((prev) => prev.map((it) => (it.id === id ? { ...it, ...patch } : it)));
  };

  const addItem = () => {
    setItems((prev) => [
      ...prev,
      {
        id: generateUuid(),
        serviceCategory: '',
        productName: '',
        description: '',
        quantity: 1,
        unitPrice: 0,
      },
    ]);
  };

  const removeItem = (id: string) => {
    if (items.length <= 1) return;
    setItems((prev) => prev.filter((it) => it.id !== id));
  };

  const pickLogo = async () => {
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });
    if (!res.canceled && res.assets[0]?.uri) {
      setValue('merchantLogoUri', res.assets[0].uri);
    }
  };

  const onSubmit = async () => {
    const hasEmptyProduct = items.some((it) => !it.productName.trim());
    if (hasEmptyProduct) {
      Alert.alert('Validation Error', 'Every product/service item must have a name.');
      return;
    }
    try {
      await saveReceipt(liveReceipt);
      setActiveReceipt(liveReceipt);
      router.replace('/preview');
    } catch (e) {
      Alert.alert('Error', e instanceof Error ? e.message : 'Failed to save receipt.');
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Card style={styles.section}>
          <Text style={Typography.h3}>1. Transaction Information</Text>
          <View style={{ height: 12 }} />
          <Controller
            control={control}
            name="transactionId"
            render={({ field: { value, onChange } }) => (
              <FormInput
                label="Transaction ID"
                value={value}
                onChangeText={onChange}
                error={errors.transactionId?.message}
              />
            )}
          />
          <View style={styles.row2}>
            <View style={{ flex: 1 }}>
              <Controller
                control={control}
                name="transactionDate"
                render={({ field: { value, onChange } }) => (
                  <FormInput
                    label="Date (YYYY-MM-DD)"
                    value={value}
                    onChangeText={onChange}
                    error={errors.transactionDate?.message}
                  />
                )}
              />
            </View>
            <View style={{ flex: 1 }}>
              <Controller
                control={control}
                name="transactionTime"
                render={({ field: { value, onChange } }) => (
                  <FormInput
                    label="Time (HH:mm)"
                    value={value}
                    onChangeText={onChange}
                    error={errors.transactionTime?.message}
                  />
                )}
              />
            </View>
          </View>

          <Text style={styles.label}>Status</Text>
          <View style={styles.chipRow}>
            {STATUS_LIST.map((st) => (
              <TouchableOpacity
                key={st}
                onPress={() => setValue('status', st)}
                style={[styles.chip, watched.status === st && styles.chipActive]}
              >
                <Text
                  style={[styles.chipText, watched.status === st && styles.chipTextActive]}
                >
                  {st}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.label}>Payment Method</Text>
          <View style={styles.chipRow}>
            {METHODS.map((m) => (
              <TouchableOpacity
                key={m}
                onPress={() => setValue('paymentMethod', m)}
                style={[styles.chip, watched.paymentMethod === m && styles.chipActive]}
              >
                <Text
                  style={[
                    styles.chipText,
                    watched.paymentMethod === m && styles.chipTextActive,
                  ]}
                >
                  {m}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.label}>Transaction Type</Text>
          <View style={styles.chipRow}>
            {TYPES.map((t) => (
              <TouchableOpacity
                key={t}
                onPress={() => setValue('transactionType', t)}
                style={[styles.chip, watched.transactionType === t && styles.chipActive]}
              >
                <Text
                  style={[
                    styles.chipText,
                    watched.transactionType === t && styles.chipTextActive,
                  ]}
                >
                  {t}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </Card>

        <Card style={styles.section}>
          <Text style={Typography.h3}>2. Merchant Information</Text>
          <View style={styles.logoRow}>
            {watched.merchantLogoUri ? (
              <Image source={{ uri: watched.merchantLogoUri }} style={styles.logoPreview} />
            ) : (
              <View style={styles.logoPlaceholder}>
                <Text style={Typography.caption}>Logo</Text>
              </View>
            )}
            <PrimaryButton
              title="Choose Logo"
              variant="outline"
              onPress={pickLogo}
              style={{ flex: 1 }}
            />
          </View>
          <Controller
            control={control}
            name="merchantName"
            render={({ field: { value, onChange } }) => (
              <FormInput
                label="Merchant Name"
                value={value}
                onChangeText={onChange}
                error={errors.merchantName?.message}
              />
            )}
          />
          <Controller
            control={control}
            name="merchantAddress"
            render={({ field: { value, onChange } }) => (
              <FormInput label="Merchant Address" value={value} onChangeText={onChange} />
            )}
          />
          <Controller
            control={control}
            name="merchantPhone"
            render={({ field: { value, onChange } }) => (
              <FormInput
                label="Merchant Phone"
                value={value}
                onChangeText={onChange}
                keyboardType="phone-pad"
              />
            )}
          />
        </Card>

        <Card style={styles.section}>
          <Text style={Typography.h3}>3. Customer Information</Text>
          <View style={{ height: 12 }} />
          <Controller
            control={control}
            name="customerName"
            render={({ field: { value, onChange } }) => (
              <FormInput
                label="Customer Name"
                value={value}
                onChangeText={onChange}
                placeholder="e.g. Budi Santoso"
                error={errors.customerName?.message}
              />
            )}
          />
          <View style={styles.row2}>
            <View style={{ flex: 1 }}>
              <Controller
                control={control}
                name="customerId"
                render={({ field: { value, onChange } }) => (
                  <FormInput label="Customer ID" value={value} onChangeText={onChange} />
                )}
              />
            </View>
            <View style={{ flex: 1 }}>
              <Controller
                control={control}
                name="customerPhone"
                render={({ field: { value, onChange } }) => (
                  <FormInput
                    label="Customer Phone"
                    value={value}
                    onChangeText={onChange}
                    keyboardType="phone-pad"
                  />
                )}
              />
            </View>
          </View>
        </Card>

        <Card style={styles.section}>
          <Text style={Typography.h3}>4. Payment Details</Text>
          <View style={{ height: 12 }} />

          {items.map((item, idx) => (
            <View key={item.id} style={styles.itemBox}>
              <View style={styles.rowBetween}>
                <Text style={Typography.label}>Item #{idx + 1}</Text>
                {items.length > 1 && (
                  <TouchableOpacity onPress={() => removeItem(item.id)}>
                    <Trash2 size={16} color={Colors.error} />
                  </TouchableOpacity>
                )}
              </View>

              <Text style={styles.label}>Product / Service Name</Text>
              <TouchableOpacity
                activeOpacity={0.8}
                onPress={() => {
                  setNewProductName('');
                  setPicklistItemId(item.id);
                }}
                style={styles.picklistTrigger}
              >
                <Text
                  style={
                    item.productName ? styles.picklistValue : styles.picklistPlaceholder
                  }
                  numberOfLines={1}
                >
                  {item.productName || 'Select or add product/service...'}
                </Text>
                <ChevronDown size={18} color={Colors.textSecondary} />
              </TouchableOpacity>

              <FormInput
                label="Description"
                value={item.description || ''}
                onChangeText={(val) => updateItem(item.id, { description: val })}
              />
              <View style={styles.row2}>
                <View style={{ flex: 1 }}>
                  <FormInput
                    label="Quantity"
                    value={String(item.quantity)}
                    onChangeText={(val) =>
                      updateItem(item.id, { quantity: Number(val) || 0 })
                    }
                    keyboardType="numeric"
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <FormInput
                    label="Unit Price"
                    value={String(item.unitPrice)}
                    onChangeText={(val) =>
                      updateItem(item.id, { unitPrice: Number(val) || 0 })
                    }
                    keyboardType="numeric"
                    placeholder="0"
                  />
                </View>
              </View>
            </View>
          ))}

          <PrimaryButton
            title="Add Another Product"
            variant="outline"
            onPress={addItem}
            icon={<Plus size={16} color={Colors.textPrimary} />}
            style={{ marginBottom: Spacing.md }}
          />

          <View style={styles.row2}>
            <View style={{ flex: 1 }}>
              <Controller
                control={control}
                name="adminFee"
                render={({ field: { value, onChange } }) => (
                  <FormInput
                    label="Admin Fee"
                    value={value}
                    onChangeText={onChange}
                    keyboardType="numeric"
                  />
                )}
              />
            </View>
            <View style={{ flex: 1 }}>
              <Controller
                control={control}
                name="discount"
                render={({ field: { value, onChange } }) => (
                  <FormInput
                    label="Discount"
                    value={value}
                    onChangeText={onChange}
                    keyboardType="numeric"
                  />
                )}
              />
            </View>
          </View>

          <Controller
            control={control}
            name="tax"
            render={({ field: { value, onChange } }) => (
              <FormInput
                label="Tax"
                value={value}
                onChangeText={onChange}
                keyboardType="numeric"
              />
            )}
          />

          <View style={styles.totalSummary}>
            <View style={styles.rowBetween}>
              <Text style={Typography.caption}>Subtotal</Text>
              <Text style={Typography.bodyMedium}>
                {formatCurrency(totals.subtotal, liveReceipt.currency)}
              </Text>
            </View>
            <View style={[styles.rowBetween, { marginTop: 6 }]}>
              <Text style={Typography.h3}>Total Payment</Text>
              <Text style={[Typography.h3, { color: Colors.primary }]}>
                {formatCurrency(totals.totalPayment, liveReceipt.currency)}
              </Text>
            </View>
          </View>
        </Card>

        <Card style={styles.section}>
          <Text style={Typography.h3}>5. Additional & Appearance</Text>
          <View style={{ height: 12 }} />
          <Controller
            control={control}
            name="referenceNumber"
            render={({ field: { value, onChange } }) => (
              <FormInput label="Reference Number" value={value} onChangeText={onChange} />
            )}
          />
          <Controller
            control={control}
            name="paymentNotes"
            render={({ field: { value, onChange } }) => (
              <FormInput label="Payment Notes" value={value} onChangeText={onChange} />
            )}
          />
          <Controller
            control={control}
            name="footerMessage"
            render={({ field: { value, onChange } }) => (
              <FormInput label="Footer Message" value={value} onChangeText={onChange} />
            )}
          />
          <Controller
            control={control}
            name="qrCodeValue"
            render={({ field: { value, onChange } }) => (
              <FormInput
                label="QR Code Value (Optional)"
                value={value}
                onChangeText={onChange}
                placeholder="URL or Transaction ID"
              />
            )}
          />

          <Text style={styles.label}>Template</Text>
          <View style={styles.chipRow}>
            {TEMPLATES.map((t) => (
              <TouchableOpacity
                key={t.id}
                onPress={() => setTemplateId(t.id)}
                style={[styles.chip, templateId === t.id && styles.chipActive]}
              >
                <Text
                  style={[styles.chipText, templateId === t.id && styles.chipTextActive]}
                >
                  {t.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.label}>Receipt Size</Text>
          <View style={styles.chipRow}>
            {SIZES.map((s) => (
              <TouchableOpacity
                key={s}
                onPress={() => setReceiptSize(s)}
                style={[styles.chip, receiptSize === s && styles.chipActive]}
              >
                <Text
                  style={[styles.chipText, receiptSize === s && styles.chipTextActive]}
                >
                  {s.toUpperCase()}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.label}>Accent Color</Text>
          <View style={styles.paletteRow}>
            {ACCENTS.map((c) => (
              <TouchableOpacity
                key={c}
                onPress={() => setAccentColor(c)}
                style={[
                  styles.swatch,
                  { backgroundColor: c },
                  accentColor === c && styles.swatchActive,
                ]}
              />
            ))}
          </View>
        </Card>
      </ScrollView>

      <View style={styles.bottomBar}>
        <PrimaryButton
          title="Live Preview"
          variant="outline"
          onPress={() => setShowLivePreview(true)}
          icon={<Eye size={16} color={Colors.textPrimary} />}
          style={{ flex: 1 }}
        />
        <PrimaryButton
          title="Generate Receipt"
          onPress={handleSubmit(onSubmit)}
          disabled={isSubmitting}
          icon={<Sparkles size={16} color="#FFFFFF" />}
          style={{ flex: 1.4 }}
        />
      </View>

      <Modal visible={!!picklistItemId} animationType="slide" transparent>
        <View style={styles.picklistOverlay}>
          <View style={styles.picklistSheet}>
            <View style={styles.rowBetween}>
              <Text style={Typography.h3}>Select Product / Service</Text>
              <TouchableOpacity onPress={() => setPicklistItemId(null)}>
                <X size={22} color={Colors.textPrimary} />
              </TouchableOpacity>
            </View>

            <View style={styles.addProductRow}>
              <View style={{ flex: 1 }}>
                <FormInput
                  label="Add New Product / Service"
                  value={newProductName}
                  onChangeText={setNewProductName}
                  placeholder="Type new product name..."
                />
              </View>
              <PrimaryButton
                title="Add"
                onPress={async () => {
                  const trimmed = newProductName.trim();
                  if (!trimmed || !picklistItemId) return;
                  await addProduct(trimmed);
                  updateItem(picklistItemId, { productName: trimmed });
                  setNewProductName('');
                  setPicklistItemId(null);
                }}
                style={{ marginTop: 10 }}
              />
            </View>

            <ScrollView style={{ maxHeight: 320 }}>
              {products.length === 0 ? (
                <Text style={[Typography.caption, { textAlign: 'center', paddingVertical: 20 }]}>
                  No saved products yet. Add one above.
                </Text>
              ) : (
                products.map((prod) => (
                  <View key={prod} style={styles.picklistRow}>
                    <TouchableOpacity
                      style={{ flex: 1, paddingVertical: 10 }}
                      onPress={() => {
                        if (picklistItemId) {
                          updateItem(picklistItemId, { productName: prod });
                        }
                        setPicklistItemId(null);
                      }}
                    >
                      <Text style={Typography.bodyMedium}>{prod}</Text>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => deleteProduct(prod)}>
                      <Trash2 size={16} color={Colors.error} />
                    </TouchableOpacity>
                  </View>
                ))
              )}
            </ScrollView>
          </View>
        </View>
      </Modal>

      <Modal visible={showLivePreview} animationType="slide">
        <View style={styles.previewModal}>
          <View style={styles.previewHeader}>
            <Text style={Typography.h3}>Live Receipt Preview</Text>
            <View style={styles.zoomRow}>
              <TouchableOpacity onPress={() => setZoom((z) => Math.max(0.65, z - 0.1))}>
                <ZoomOut size={20} color={Colors.textPrimary} />
              </TouchableOpacity>
              <Text style={Typography.captionMedium}>{Math.round(zoom * 100)}%</Text>
              <TouchableOpacity onPress={() => setZoom((z) => Math.min(1.2, z + 0.1))}>
                <ZoomIn size={20} color={Colors.textPrimary} />
              </TouchableOpacity>
              <TouchableOpacity onPress={() => setShowLivePreview(false)}>
                <X size={22} color={Colors.textPrimary} />
              </TouchableOpacity>
            </View>
          </View>
          <ScrollView contentContainerStyle={styles.previewScroll}>
            <View style={{ transform: [{ scale: zoom }] }}>
              <ReceiptRenderer receipt={liveReceipt} dateFormat={settings.dateFormat} />
            </View>
          </ScrollView>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  content: { padding: Spacing.lg, gap: Spacing.lg, paddingBottom: 110 },
  section: { padding: Spacing.lg },
  row2: { flexDirection: 'row', gap: Spacing.md },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  label: { ...Typography.label, marginTop: Spacing.sm, marginBottom: 8 },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 8 },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: Radius.full,
    backgroundColor: Colors.surfaceAlt,
  },
  chipActive: { backgroundColor: Colors.primary },
  chipText: { fontSize: 12, fontWeight: '600', color: Colors.textSecondary },
  chipTextActive: { color: '#FFFFFF' },
  logoRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginVertical: 12 },
  logoPreview: { width: 48, height: 48, borderRadius: Radius.md },
  logoPlaceholder: {
    width: 48,
    height: 48,
    borderRadius: Radius.md,
    backgroundColor: Colors.surfaceAlt,
    alignItems: 'center',
    justifyContent: 'center',
  },
  itemBox: {
    backgroundColor: Colors.background,
    borderRadius: Radius.md,
    padding: Spacing.md,
    marginBottom: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  picklistTrigger: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.md,
    paddingHorizontal: 12,
    paddingVertical: 11,
    marginBottom: Spacing.md,
  },
  picklistValue: { fontSize: 14, color: Colors.textPrimary, flex: 1, marginRight: 8 },
  picklistPlaceholder: { fontSize: 14, color: Colors.textMuted, flex: 1, marginRight: 8 },
  picklistOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.5)',
    justifyContent: 'flex-end',
  },
  picklistSheet: {
    backgroundColor: Colors.surface,
    borderTopLeftRadius: Radius.xl,
    borderTopRightRadius: Radius.xl,
    padding: Spacing.lg,
    gap: Spacing.md,
  },
  addProductRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  picklistRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
    paddingHorizontal: 4,
  },
  totalSummary: {
    backgroundColor: Colors.background,
    padding: Spacing.md,
    borderRadius: Radius.md,
    marginTop: Spacing.sm,
  },
  paletteRow: { flexDirection: 'row', gap: 12, marginTop: 4 },
  swatch: { width: 30, height: 30, borderRadius: 15 },
  swatchActive: { borderWidth: 3, borderColor: '#111827' },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    gap: Spacing.md,
    padding: Spacing.lg,
    backgroundColor: Colors.surface,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  previewModal: { flex: 1, backgroundColor: Colors.background },
  previewHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: Spacing.lg,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  zoomRow: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  previewScroll: { alignItems: 'center', paddingVertical: 32 },
});
