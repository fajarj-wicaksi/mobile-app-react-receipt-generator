import React, { useMemo, useState } from 'react';
import {
  Alert,
  FlatList,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import {
  Copy,
  Edit3,
  Eye,
  Search,
  Trash2,
} from 'lucide-react-native';
import { Colors, Radius, Spacing, Typography } from '@/constants/theme';
import { Card, StatusBadge } from '@/components/ui';
import { useReceiptStore } from '@/stores/receiptStore';
import { useSettingsStore } from '@/stores/settingsStore';
import { Receipt, ReceiptStatus } from '@/types/receipt';
import { formatCurrency, formatDisplayDate } from '@/utils/receipt';

const STATUS_FILTERS: Array<'ALL' | ReceiptStatus> = ['ALL', 'SUCCESS', 'PENDING', 'FAILED'];

export const ReceiptHistoryScreen: React.FC = () => {
  const router = useRouter();
  const { receipts, setActiveReceipt, deleteReceipt, duplicateReceipt } = useReceiptStore();
  const { settings } = useSettingsStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | ReceiptStatus>('ALL');
  const [dateFilter, setDateFilter] = useState('');

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const d = dateFilter.trim();
    return receipts.filter((r) => {
      const matchesStatus = statusFilter === 'ALL' || r.status === statusFilter;
      const matchesDate = !d || r.transactionDate.includes(d);
      const matchesQuery =
        !q ||
        r.transactionId.toLowerCase().includes(q) ||
        r.customerName.toLowerCase().includes(q) ||
        r.productName.toLowerCase().includes(q);
      return matchesStatus && matchesDate && matchesQuery;
    });
  }, [receipts, searchQuery, statusFilter, dateFilter]);

  const handleDelete = (item: Receipt) => {
    Alert.alert(
      'Delete Receipt',
      `Delete receipt ${item.transactionId}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => deleteReceipt(item.id),
        },
      ]
    );
  };

  const handleDuplicate = async (item: Receipt) => {
    await duplicateReceipt(item);
    Alert.alert('Duplicated', 'Receipt duplicated to history.');
  };

  return (
    <View style={styles.container}>
      <View style={styles.filterSection}>
        <View style={styles.searchBox}>
          <Search size={16} color={Colors.textMuted} />
          <TextInput
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="Search Transaction ID, customer, item..."
            placeholderTextColor={Colors.textMuted}
            style={styles.searchInput}
          />
        </View>

        <TextInput
          value={dateFilter}
          onChangeText={setDateFilter}
          placeholder="Filter date (YYYY-MM-DD)"
          placeholderTextColor={Colors.textMuted}
          style={styles.dateInput}
        />

        <View style={styles.chipRow}>
          {STATUS_FILTERS.map((st) => {
            const active = statusFilter === st;
            return (
              <TouchableOpacity
                key={st}
                onPress={() => setStatusFilter(st)}
                style={[styles.chip, active && styles.chipActive]}
              >
                <Text style={[styles.chipText, active && styles.chipTextActive]}>
                  {st}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <Card style={styles.emptyCard}>
            <Text style={Typography.bodyMedium}>No matching receipts</Text>
            <Text style={[Typography.caption, { marginTop: 4 }]}>
              Try adjusting your search or filters.
            </Text>
          </Card>
        }
        renderItem={({ item }) => (
          <Card style={styles.itemCard}>
            <View style={styles.itemTop}>
              <View style={{ flex: 1 }}>
                <Text style={Typography.bodyMedium}>{item.productName}</Text>
                <Text style={Typography.caption}>
                  {item.transactionId} • {item.customerName}
                </Text>
                <Text style={Typography.caption}>
                  {formatDisplayDate(item.transactionDate, settings.dateFormat)} {item.transactionTime}
                </Text>
              </View>
              <View style={{ alignItems: 'flex-end', gap: 6 }}>
                <Text style={styles.amountText}>
                  {formatCurrency(item.totalPayment, item.currency)}
                </Text>
                <StatusBadge status={item.status} />
              </View>
            </View>

            <View style={styles.actionRow}>
              <TouchableOpacity
                style={styles.actionBtn}
                onPress={() => {
                  setActiveReceipt(item);
                  router.push('/preview');
                }}
              >
                <Eye size={15} color={Colors.primary} />
                <Text style={styles.actionText}>Preview</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.actionBtn}
                onPress={() => {
                  setActiveReceipt(item);
                  router.push('/builder');
                }}
              >
                <Edit3 size={15} color={Colors.textPrimary} />
                <Text style={styles.actionText}>Edit</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.actionBtn}
                onPress={() => handleDuplicate(item)}
              >
                <Copy size={15} color={Colors.textPrimary} />
                <Text style={styles.actionText}>Duplicate</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.actionBtn}
                onPress={() => handleDelete(item)}
              >
                <Trash2 size={15} color={Colors.error} />
                <Text style={[styles.actionText, { color: Colors.error }]}>Delete</Text>
              </TouchableOpacity>
            </View>
          </Card>
        )}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  filterSection: {
    padding: Spacing.lg,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    gap: Spacing.sm,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.background,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: 12,
    gap: 8,
  },
  searchInput: { flex: 1, paddingVertical: 10, fontSize: 14, color: Colors.textPrimary },
  dateInput: {
    backgroundColor: Colors.background,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 13,
    color: Colors.textPrimary,
  },
  chipRow: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: Radius.full,
    backgroundColor: Colors.surfaceAlt,
  },
  chipActive: { backgroundColor: Colors.primary },
  chipText: { fontSize: 12, fontWeight: '600', color: Colors.textSecondary },
  chipTextActive: { color: '#FFFFFF' },
  listContent: { padding: Spacing.lg, gap: Spacing.md, paddingBottom: 100 },
  emptyCard: { alignItems: 'center', padding: Spacing.xl },
  itemCard: { padding: Spacing.md },
  itemTop: { flexDirection: 'row', justifyContent: 'space-between', gap: 12 },
  amountText: { fontSize: 15, fontWeight: '700', color: Colors.textPrimary },
  actionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: Spacing.md,
    paddingTop: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: Colors.borderLight,
  },
  actionBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingVertical: 4 },
  actionText: { fontSize: 12, fontWeight: '600', color: Colors.textPrimary },
});
