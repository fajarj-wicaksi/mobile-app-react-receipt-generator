import React, { useEffect, useState } from 'react';
import {
  Alert,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Colors, Radius, Spacing, Typography } from '@/constants/theme';
import { Card, FormInput, PrimaryButton } from '@/components/ui';
import { useSettingsStore } from '@/stores/settingsStore';
import { useReceiptStore } from '@/stores/receiptStore';
import { AppSettings, ReceiptTemplateId } from '@/types/receipt';

const CURRENCIES: Array<AppSettings['currency']> = ['IDR', 'USD', 'SGD'];
const DATE_FORMATS: Array<AppSettings['dateFormat']> = [
  'DD MMM YYYY',
  'DD/MM/YYYY',
  'YYYY-MM-DD',
];
const TEMPLATES: Array<{ id: ReceiptTemplateId; label: string }> = [
  { id: 'modern-digital', label: 'Modern Digital' },
  { id: 'minimalist-payment', label: 'Minimalist' },
  { id: 'thermal-printer', label: 'Thermal POS' },
  { id: 'premium-banking', label: 'Banking' },
  { id: 'ecommerce', label: 'E-Commerce' },
];

export const SettingsScreen: React.FC = () => {
  const { settings, updateSettings, updateBusinessProfile } = useSettingsStore();
  const { clearAllReceipts } = useReceiptStore();

  const [merchantName, setMerchantName] = useState(settings.businessProfile.merchantName);
  const [merchantAddress, setMerchantAddress] = useState(
    settings.businessProfile.merchantAddress
  );
  const [merchantPhone, setMerchantPhone] = useState(settings.businessProfile.merchantPhone);
  const [merchantLogoUri, setMerchantLogoUri] = useState(
    settings.businessProfile.merchantLogoUri
  );

  useEffect(() => {
    setMerchantName(settings.businessProfile.merchantName);
    setMerchantAddress(settings.businessProfile.merchantAddress);
    setMerchantPhone(settings.businessProfile.merchantPhone);
    setMerchantLogoUri(settings.businessProfile.merchantLogoUri);
  }, [settings]);

  const pickLogo = async () => {
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });
    if (!res.canceled && res.assets[0]?.uri) {
      setMerchantLogoUri(res.assets[0].uri);
    }
  };

  const handleSaveProfile = async () => {
    await updateBusinessProfile({
      merchantName: merchantName.trim() || 'Herang Store',
      merchantAddress: merchantAddress.trim(),
      merchantPhone: merchantPhone.trim(),
      merchantLogoUri,
    });
    Alert.alert('Saved', 'Business profile updated.');
  };

  const handleClearData = () => {
    Alert.alert(
      'Clear Receipt History',
      'This will permanently delete all saved receipts from local storage.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear All',
          style: 'destructive',
          onPress: async () => {
            await clearAllReceipts();
            Alert.alert('Cleared', 'All receipts have been deleted.');
          },
        },
      ]
    );
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <Card style={styles.section}>
        <Text style={Typography.h3}>Business Profile</Text>
        <View style={styles.logoRow}>
          {merchantLogoUri ? (
            <Image source={{ uri: merchantLogoUri }} style={styles.logoPreview} />
          ) : (
            <View style={styles.logoPlaceholder}>
              <Text style={Typography.caption}>No Logo</Text>
            </View>
          )}
          <PrimaryButton
            title="Pick Logo"
            variant="outline"
            onPress={pickLogo}
            style={{ flex: 1 }}
          />
        </View>
        <FormInput
          label="Merchant Name"
          value={merchantName}
          onChangeText={setMerchantName}
        />
        <FormInput
          label="Merchant Address"
          value={merchantAddress}
          onChangeText={setMerchantAddress}
        />
        <FormInput
          label="Merchant Phone"
          value={merchantPhone}
          onChangeText={setMerchantPhone}
          keyboardType="phone-pad"
        />
        <PrimaryButton title="Save Business Profile" onPress={handleSaveProfile} />
      </Card>

      <Card style={styles.section}>
        <Text style={Typography.h3}>Preferences</Text>

        <Text style={styles.label}>Default Currency</Text>
        <View style={styles.chipRow}>
          {CURRENCIES.map((c) => (
            <TouchableOpacity
              key={c}
              onPress={() => updateSettings({ currency: c })}
              style={[styles.chip, settings.currency === c && styles.chipActive]}
            >
              <Text
                style={[styles.chipText, settings.currency === c && styles.chipTextActive]}
              >
                {c}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.label}>Default Date Format</Text>
        <View style={styles.chipRow}>
          {DATE_FORMATS.map((f) => (
            <TouchableOpacity
              key={f}
              onPress={() => updateSettings({ dateFormat: f })}
              style={[styles.chip, settings.dateFormat === f && styles.chipActive]}
            >
              <Text
                style={[styles.chipText, settings.dateFormat === f && styles.chipTextActive]}
              >
                {f}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.label}>Default Receipt Template</Text>
        <View style={styles.chipRow}>
          {TEMPLATES.map((t) => (
            <TouchableOpacity
              key={t.id}
              onPress={() => updateSettings({ defaultTemplateId: t.id })}
              style={[
                styles.chip,
                settings.defaultTemplateId === t.id && styles.chipActive,
              ]}
            >
              <Text
                style={[
                  styles.chipText,
                  settings.defaultTemplateId === t.id && styles.chipTextActive,
                ]}
              >
                {t.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </Card>

      <Card style={styles.section}>
        <Text style={Typography.h3}>Data Management</Text>
        <Text style={[Typography.caption, { marginVertical: 8 }]}>
          All receipts are stored offline in SQLite on this device.
        </Text>
        <PrimaryButton
          title="Clear All Receipt History"
          variant="danger"
          onPress={handleClearData}
        />
      </Card>

      <Card style={styles.section}>
        <Text style={Typography.h3}>About Herang</Text>
        <Text style={[Typography.body, { color: Colors.textSecondary, marginTop: 6 }]}>
          Herang v1.0.0 — Mobile Transaction Receipt Generator built with React Native, Expo,
          and SQLite.
        </Text>
      </Card>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  content: { padding: Spacing.lg, gap: Spacing.lg, paddingBottom: 100 },
  section: { padding: Spacing.lg },
  logoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    marginVertical: Spacing.md,
  },
  logoPreview: { width: 56, height: 56, borderRadius: Radius.md },
  logoPlaceholder: {
    width: 56,
    height: 56,
    borderRadius: Radius.md,
    backgroundColor: Colors.surfaceAlt,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: { ...Typography.label, marginTop: Spacing.md, marginBottom: 8 },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: Radius.full,
    backgroundColor: Colors.surfaceAlt,
  },
  chipActive: { backgroundColor: Colors.primary },
  chipText: { fontSize: 12, fontWeight: '600', color: Colors.textSecondary },
  chipTextActive: { color: '#FFFFFF' },
});
