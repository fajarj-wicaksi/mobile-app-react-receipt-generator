import React, { useState } from 'react';
import {
  Alert,
  FlatList,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Copy, Eye, Sliders, Star, Trash2, X } from 'lucide-react-native';
import { Colors, Radius, Spacing, Typography } from '@/constants/theme';
import { Card, FormInput, PrimaryButton } from '@/components/ui';
import { useTemplateStore } from '@/stores/templateStore';
import { useReceiptStore } from '@/stores/receiptStore';
import { useSettingsStore } from '@/stores/settingsStore';
import { Receipt, ReceiptSize, TemplateConfig } from '@/types/receipt';
import { ReceiptRenderer } from '@/components/receipt-templates/ReceiptRenderer';

const ACCENT_PALETTE = ['#2563EB', '#111827', '#0F766E', '#16A34A', '#DC2626', '#D97706'];
const SIZES: ReceiptSize[] = ['compact', 'standard', 'wide'];

export const TemplatesScreen: React.FC = () => {
  const router = useRouter();
  const { templates, toggleFavorite, duplicateTemplate, updateTemplate, deleteTemplate } =
    useTemplateStore();
  const { setActiveReceipt } = useReceiptStore();
  const { settings } = useSettingsStore();

  const [previewTpl, setPreviewTpl] = useState<TemplateConfig | null>(null);
  const [editingTpl, setEditingTpl] = useState<TemplateConfig | null>(null);
  const [editName, setEditName] = useState('');
  const [editFooter, setEditFooter] = useState('');
  const [editAccent, setEditAccent] = useState('#2563EB');
  const [editSize, setEditSize] = useState<ReceiptSize>('standard');

  const openEdit = (tpl: TemplateConfig) => {
    setEditingTpl(tpl);
    setEditName(tpl.name);
    setEditFooter(tpl.defaultFooter);
    setEditAccent(tpl.accentColor);
    setEditSize(tpl.receiptSize);
  };

  const handleSaveEdit = async () => {
    if (!editingTpl || !editName.trim()) return;
    await updateTemplate({
      ...editingTpl,
      name: editName.trim(),
      defaultFooter: editFooter.trim(),
      accentColor: editAccent,
      receiptSize: editSize,
    });
    setEditingTpl(null);
  };

  const buildSampleReceipt = (tpl: TemplateConfig): Receipt => ({
    id: 'sample',
    transactionId: 'HRG-261205-102938',
    transactionDate: '2026-12-05',
    transactionTime: '12:45',
    status: 'SUCCESS',
    paymentMethod: 'QRIS',
    transactionType: 'Payment',
    merchantName: settings.businessProfile.merchantName || 'Herang Store',
    merchantLogoUri: settings.businessProfile.merchantLogoUri,
    merchantAddress: settings.businessProfile.merchantAddress,
    merchantPhone: settings.businessProfile.merchantPhone,
    customerName: 'Budi Santoso',
    customerId: 'CUST-001',
    customerPhone: '+62 812-0000-1111',
    items: [
      {
        id: 'sample-1',
        serviceCategory: 'Consulting',
        productName: 'Premium Consultation',
        description: 'Monthly service package',
        quantity: 1,
        unitPrice: 250000,
      },
    ],
    productName: 'Premium Consultation',
    description: 'Monthly service package',
    quantity: 1,
    unitPrice: 250000,
    subtotal: 250000,
    adminFee: 2500,
    discount: 0,
    tax: 25000,
    totalPayment: 277500,
    referenceNumber: 'REF-889900',
    paymentNotes: 'Paid via QRIS',
    footerMessage: tpl.defaultFooter,
    qrCodeValue: 'HRG-261205-102938',
    templateId: tpl.baseTemplateId,
    receiptSize: tpl.receiptSize,
    accentColor: tpl.accentColor,
    currency: settings.currency,
    createdAt: '',
    updatedAt: '',
  });

  return (
    <View style={styles.container}>
      <FlatList
        data={templates}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => (
          <Card style={styles.card}>
            <View style={styles.cardHeader}>
              <View style={styles.titleRow}>
                <View style={[styles.dot, { backgroundColor: item.accentColor }]} />
                <View style={{ flex: 1 }}>
                  <Text style={Typography.h3}>{item.name}</Text>
                  <Text style={Typography.caption}>
                    Size: {item.receiptSize.toUpperCase()} {item.isCustom ? '• Custom' : ''}
                  </Text>
                </View>
              </View>
              <TouchableOpacity onPress={() => toggleFavorite(item.id)}>
                <Star
                  size={20}
                  color={item.isFavorite ? Colors.warning : Colors.textMuted}
                  fill={item.isFavorite ? Colors.warning : 'transparent'}
                />
              </TouchableOpacity>
            </View>

            <Text style={[Typography.body, { color: Colors.textSecondary, marginTop: 6 }]}>
              {item.description}
            </Text>

            <View style={styles.actions}>
              <TouchableOpacity style={styles.actionBtn} onPress={() => setPreviewTpl(item)}>
                <Eye size={15} color={Colors.primary} />
                <Text style={styles.actionText}>Preview</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.actionBtn} onPress={() => openEdit(item)}>
                <Sliders size={15} color={Colors.textPrimary} />
                <Text style={styles.actionText}>Customize</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.actionBtn}
                onPress={() => duplicateTemplate(item)}
              >
                <Copy size={15} color={Colors.textPrimary} />
                <Text style={styles.actionText}>Duplicate</Text>
              </TouchableOpacity>

              {item.isCustom && (
                <TouchableOpacity
                  style={styles.actionBtn}
                  onPress={() =>
                    Alert.alert('Delete Template', `Delete ${item.name}?`, [
                      { text: 'Cancel', style: 'cancel' },
                      {
                        text: 'Delete',
                        style: 'destructive',
                        onPress: () => deleteTemplate(item.id),
                      },
                    ])
                  }
                >
                  <Trash2 size={15} color={Colors.error} />
                </TouchableOpacity>
              )}
            </View>

            <PrimaryButton
              title="Use This Template"
              onPress={() => {
                setActiveReceipt(null);
                router.push({
                  pathname: '/builder',
                  params: { templateId: item.baseTemplateId },
                });
              }}
              style={{ marginTop: Spacing.md }}
            />
          </Card>
        )}
      />

      <Modal visible={!!previewTpl} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalBody}>
            <View style={styles.modalHeader}>
              <Text style={Typography.h3}>{previewTpl?.name}</Text>
              <TouchableOpacity onPress={() => setPreviewTpl(null)}>
                <X size={22} color={Colors.textPrimary} />
              </TouchableOpacity>
            </View>
            <ScrollView contentContainerStyle={styles.previewScroll}>
              {previewTpl && (
                <ReceiptRenderer
                  receipt={buildSampleReceipt(previewTpl)}
                  dateFormat={settings.dateFormat}
                />
              )}
            </ScrollView>
          </View>
        </View>
      </Modal>

      <Modal visible={!!editingTpl} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalBody}>
            <View style={styles.modalHeader}>
              <Text style={Typography.h3}>Customize Template</Text>
              <TouchableOpacity onPress={() => setEditingTpl(null)}>
                <X size={22} color={Colors.textPrimary} />
              </TouchableOpacity>
            </View>
            <ScrollView>
              <FormInput label="Template Name" value={editName} onChangeText={setEditName} />
              <FormInput
                label="Default Footer"
                value={editFooter}
                onChangeText={setEditFooter}
                multiline
              />

              <Text style={styles.label}>Accent Color</Text>
              <View style={styles.paletteRow}>
                {ACCENT_PALETTE.map((c) => (
                  <TouchableOpacity
                    key={c}
                    onPress={() => setEditAccent(c)}
                    style={[
                      styles.swatch,
                      { backgroundColor: c },
                      editAccent === c && styles.swatchActive,
                    ]}
                  />
                ))}
              </View>

              <Text style={styles.label}>Receipt Size</Text>
              <View style={styles.chipRow}>
                {SIZES.map((s) => (
                  <TouchableOpacity
                    key={s}
                    onPress={() => setEditSize(s)}
                    style={[styles.chip, editSize === s && styles.chipActive]}
                  >
                    <Text style={[styles.chipText, editSize === s && styles.chipTextActive]}>
                      {s.toUpperCase()}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <PrimaryButton
                title="Save Template Settings"
                onPress={handleSaveEdit}
                style={{ marginTop: Spacing.xl }}
              />
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  listContent: { padding: Spacing.lg, gap: Spacing.md, paddingBottom: 100 },
  card: { padding: Spacing.lg },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 },
  dot: { width: 14, height: 14, borderRadius: 7 },
  actions: {
    flexDirection: 'row',
    gap: 16,
    marginTop: Spacing.md,
    paddingTop: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: Colors.borderLight,
  },
  actionBtn: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  actionText: { fontSize: 12, fontWeight: '600', color: Colors.textPrimary },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.5)',
    justifyContent: 'flex-end',
  },
  modalBody: {
    backgroundColor: Colors.surface,
    borderTopLeftRadius: Radius.xl,
    borderTopRightRadius: Radius.xl,
    padding: Spacing.lg,
    maxHeight: '88%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  previewScroll: { alignItems: 'center', paddingVertical: Spacing.md },
  label: { ...Typography.label, marginBottom: 8, marginTop: 8 },
  paletteRow: { flexDirection: 'row', gap: 12, marginBottom: 12 },
  swatch: { width: 32, height: 32, borderRadius: 16 },
  swatchActive: { borderWidth: 3, borderColor: '#111827' },
  chipRow: { flexDirection: 'row', gap: 8 },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: Radius.full,
    backgroundColor: Colors.surfaceAlt,
  },
  chipActive: { backgroundColor: Colors.primary },
  chipText: { fontSize: 12, fontWeight: '600', color: Colors.textSecondary },
  chipTextActive: { color: '#FFFFFF' },
});
