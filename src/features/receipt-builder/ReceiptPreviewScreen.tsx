import React, { useRef, useState } from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Download, Share2, ZoomIn, ZoomOut } from 'lucide-react-native';
import { Colors, Spacing, Typography } from '@/constants/theme';
import { PrimaryButton } from '@/components/ui';
import { ReceiptRenderer } from '@/components/receipt-templates/ReceiptRenderer';
import { useReceiptStore } from '@/stores/receiptStore';
import { useSettingsStore } from '@/stores/settingsStore';
import {
  ExportFormat,
  saveReceiptToGallery,
  shareReceiptImage,
} from '@/services/exportService';

export const ReceiptPreviewScreen: React.FC = () => {
  const router = useRouter();
  const { activeReceipt } = useReceiptStore();
  const { settings } = useSettingsStore();
  const receiptRef = useRef<any>(null);

  const [zoom, setZoom] = useState(1);
  const [isExporting, setIsExporting] = useState(false);

  if (!activeReceipt) {
    return (
      <View style={styles.empty}>
        <Text style={Typography.bodyMedium}>No receipt selected.</Text>
        <PrimaryButton
          title="Back to Home"
          onPress={() => router.replace('/(tabs)')}
          style={{ marginTop: 16 }}
        />
      </View>
    );
  }

  const handleSave = async (format: ExportFormat) => {
    setIsExporting(true);
    try {
      await saveReceiptToGallery(receiptRef, format);
      Alert.alert('Saved', `Receipt exported as ${format.toUpperCase()} to your gallery.`);
    } catch (e) {
      Alert.alert(
        'Export Failed',
        e instanceof Error ? e.message : 'Unable to export receipt image.'
      );
    } finally {
      setIsExporting(false);
    }
  };

  const handleShare = async () => {
    setIsExporting(true);
    try {
      await shareReceiptImage(receiptRef, 'png');
    } catch (e) {
      Alert.alert(
        'Share Failed',
        e instanceof Error ? e.message : 'Unable to share receipt image.'
      );
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.toolbar}>
        <Text style={Typography.captionMedium}>Zoom: {Math.round(zoom * 100)}%</Text>
        <View style={styles.zoomControls}>
          <TouchableOpacity onPress={() => setZoom((z) => Math.max(0.7, z - 0.1))}>
            <ZoomOut size={20} color={Colors.textPrimary} />
          </TouchableOpacity>
          <TouchableOpacity onPress={() => setZoom((z) => Math.min(1.25, z + 0.1))}>
            <ZoomIn size={20} color={Colors.textPrimary} />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={{ transform: [{ scale: zoom }] }}>
          <View ref={receiptRef} collapsable={false} style={styles.captureWrapper}>
            <ReceiptRenderer receipt={activeReceipt} dateFormat={settings.dateFormat} />
          </View>
        </View>
      </ScrollView>

      <View style={styles.bottomActions}>
        <View style={styles.row2}>
          <PrimaryButton
            title="Save PNG"
            onPress={() => handleSave('png')}
            disabled={isExporting}
            icon={<Download size={16} color="#FFFFFF" />}
            style={{ flex: 1 }}
          />
          <PrimaryButton
            title="Save JPG"
            variant="outline"
            onPress={() => handleSave('jpg')}
            disabled={isExporting}
            icon={<Download size={16} color={Colors.textPrimary} />}
            style={{ flex: 1 }}
          />
        </View>
        <PrimaryButton
          title="Share Receipt Image"
          variant="outline"
          onPress={handleShare}
          disabled={isExporting}
          icon={<Share2 size={16} color={Colors.textPrimary} />}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: Spacing.lg },
  toolbar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  zoomControls: { flexDirection: 'row', gap: 16 },
  scrollContent: {
    alignItems: 'center',
    paddingVertical: Spacing.xl,
    paddingBottom: 150,
  },
  captureWrapper: {
    backgroundColor: 'transparent',
  },
  bottomActions: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: Spacing.lg,
    gap: Spacing.sm,
    backgroundColor: Colors.surface,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  row2: { flexDirection: 'row', gap: Spacing.md },
});
