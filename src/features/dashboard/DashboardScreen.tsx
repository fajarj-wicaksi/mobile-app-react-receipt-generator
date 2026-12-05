import React from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import {
  ArrowRight,
  FilePlus2,
  Receipt as ReceiptIcon,
  Star,
  TrendingUp,
} from 'lucide-react-native';
import { Colors, Radius, Spacing, Typography } from '@/constants/theme';
import { Card, PrimaryButton, StatusBadge } from '@/components/ui';
import { useReceiptStore } from '@/stores/receiptStore';
import { useTemplateStore } from '@/stores/templateStore';
import { useSettingsStore } from '@/stores/settingsStore';
import { formatCurrency, formatDisplayDate } from '@/utils/receipt';

export const DashboardScreen: React.FC = () => {
  const router = useRouter();
  const { receipts, setActiveReceipt } = useReceiptStore();
  const { templates } = useTemplateStore();
  const { settings } = useSettingsStore();

  const totalReceipts = receipts.length;
  const totalValue = receipts.reduce((sum, r) => sum + (r.totalPayment || 0), 0);
  const recentReceipts = receipts.slice(0, 5);
  const favoriteTemplates = templates.filter((t) => t.isFavorite);

  const handleCreateNew = (templateId?: string) => {
    setActiveReceipt(null);
    router.push({
      pathname: '/builder',
      params: templateId ? { templateId } : undefined,
    });
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <View>
          <Text style={Typography.h1}>Herang</Text>
          <Text style={Typography.caption}>Transaction Receipt Generator</Text>
        </View>
      </View>

      <View style={styles.statsRow}>
        <Card style={styles.statCard}>
          <View style={[styles.iconBox, { backgroundColor: Colors.primaryLight }]}>
            <ReceiptIcon size={18} color={Colors.primary} />
          </View>
          <Text style={styles.statValue}>{totalReceipts}</Text>
          <Text style={Typography.caption}>Total Receipts</Text>
        </Card>

        <Card style={styles.statCard}>
          <View style={[styles.iconBox, { backgroundColor: Colors.successLight }]}>
            <TrendingUp size={18} color={Colors.success} />
          </View>
          <Text style={styles.statValue} numberOfLines={1} adjustsFontSizeToFit>
            {formatCurrency(totalValue, settings.currency)}
          </Text>
          <Text style={Typography.caption}>Total Value</Text>
        </Card>
      </View>

      <PrimaryButton
        title="Create New Receipt"
        onPress={() => handleCreateNew()}
        icon={<FilePlus2 size={18} color="#FFFFFF" />}
        style={{ marginTop: Spacing.lg }}
      />

      <View style={styles.sectionHeader}>
        <Text style={Typography.h3}>Favorite Templates</Text>
        <TouchableOpacity onPress={() => router.push('/(tabs)/templates')}>
          <Text style={styles.linkText}>See All</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.templateScroll}
      >
        {favoriteTemplates.length === 0 ? (
          <Card style={styles.emptyTemplateCard}>
            <Text style={Typography.caption}>No favorite templates yet.</Text>
          </Card>
        ) : (
          favoriteTemplates.map((tpl) => (
            <TouchableOpacity
              key={tpl.id}
              activeOpacity={0.8}
              onPress={() => handleCreateNew(tpl.baseTemplateId)}
            >
              <Card style={styles.templateCard}>
                <View style={styles.templateTop}>
                  <View
                    style={[styles.colorDot, { backgroundColor: tpl.accentColor }]}
                  />
                  <Star size={14} color={Colors.warning} fill={Colors.warning} />
                </View>
                <Text style={styles.templateName} numberOfLines={1}>
                  {tpl.name}
                </Text>
                <Text style={Typography.caption} numberOfLines={2}>
                  {tpl.description}
                </Text>
              </Card>
            </TouchableOpacity>
          ))
        )}
      </ScrollView>

      <View style={styles.sectionHeader}>
        <Text style={Typography.h3}>Recent Receipts</Text>
        <TouchableOpacity onPress={() => router.push('/(tabs)/receipts')}>
          <Text style={styles.linkText}>View History</Text>
        </TouchableOpacity>
      </View>

      {recentReceipts.length === 0 ? (
        <Card style={styles.emptyCard}>
          <Text style={Typography.bodyMedium}>No receipts generated yet</Text>
          <Text style={[Typography.caption, { marginTop: 4, textAlign: 'center' }]}>
            Tap Create New Receipt to generate your first transaction receipt.
          </Text>
        </Card>
      ) : (
        <View style={styles.recentList}>
          {recentReceipts.map((item) => (
            <TouchableOpacity
              key={item.id}
              activeOpacity={0.8}
              onPress={() => {
                setActiveReceipt(item);
                router.push('/preview');
              }}
            >
              <Card style={styles.recentCard}>
                <View style={styles.recentLeft}>
                  <Text style={Typography.bodyMedium} numberOfLines={1}>
                    {item.productName}
                  </Text>
                  <Text style={Typography.caption}>
                    {item.transactionId} • {formatDisplayDate(item.transactionDate, settings.dateFormat)}
                  </Text>
                  <View style={{ marginTop: 6 }}>
                    <StatusBadge status={item.status} />
                  </View>
                </View>
                <View style={styles.recentRight}>
                  <Text style={styles.recentAmount}>
                    {formatCurrency(item.totalPayment, item.currency)}
                  </Text>
                  <ArrowRight size={16} color={Colors.textMuted} />
                </View>
              </Card>
            </TouchableOpacity>
          ))}
        </View>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  content: { padding: Spacing.lg, paddingBottom: 100 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.lg,
  },
  statsRow: { flexDirection: 'row', gap: Spacing.md },
  statCard: { flex: 1, padding: Spacing.md },
  iconBox: {
    width: 34,
    height: 34,
    borderRadius: Radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.sm,
  },
  statValue: { fontSize: 18, fontWeight: '700', color: Colors.textPrimary, marginBottom: 2 },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: Spacing.xl,
    marginBottom: Spacing.md,
  },
  linkText: { fontSize: 13, fontWeight: '600', color: Colors.primary },
  templateScroll: { gap: Spacing.md },
  templateCard: { width: 200, padding: Spacing.md },
  emptyTemplateCard: { width: 220, padding: Spacing.md },
  templateTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  colorDot: { width: 12, height: 12, borderRadius: 6 },
  templateName: { fontSize: 14, fontWeight: '600', color: Colors.textPrimary, marginBottom: 4 },
  recentList: { gap: Spacing.sm },
  recentCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: Spacing.md,
  },
  recentLeft: { flex: 1, marginRight: Spacing.md },
  recentRight: { alignItems: 'flex-end', gap: 6 },
  recentAmount: { fontSize: 14, fontWeight: '700', color: Colors.textPrimary },
  emptyCard: { alignItems: 'center', padding: Spacing.xl },
});
