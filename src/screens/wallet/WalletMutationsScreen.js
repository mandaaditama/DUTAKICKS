import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Badge, Card, HeaderBar, PriceText } from '../../components/UI';
import { useApp } from '../../context/AppContext';
import { COLORS, FONTS, RADIUS } from '../../theme/tokens';

const FILTERS = [
  { id: 'all', label: 'Semua' },
  { id: 'payout_bca', label: 'Pencairan' },
  { id: 'escrow_release', label: 'Dana masuk' },
  { id: 'escrow_hold', label: 'Escrow' },
];

export default function WalletMutationsScreen({ navigation }) {
  const { wallet } = useApp();
  const [filter, setFilter] = useState('all');

  const items = wallet.transactions.filter(
    (tx) => filter === 'all' || tx.type === filter
  );

  return (
    <View style={styles.container}>
      <HeaderBar
        title="DutaKicks"
        showBrandMark={false}
        onBack={() => navigation.goBack()}
      />

      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
        <Text style={styles.pageTitle}>Riwayat Mutasi</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterRow}>
          {FILTERS.map((f) => {
            const active = filter === f.id;
            return (
              <TouchableOpacity
                key={f.id}
                onPress={() => setFilter(f.id)}
                style={[styles.pill, active && styles.pillActive]}
              >
                <Text style={[styles.pillText, active && { color: COLORS.white }]}>{f.label}</Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {items.length ? items.map((tx) => (
          <Card key={tx.id} style={{ marginBottom: 10 }}>
            <View style={styles.rowBetween}>
              <Badge
                label={tx.status === 'settled' ? 'Selesai' : 'Tertahan'}
                variant={tx.status === 'settled' ? 'emerald' : 'amber'}
              />
              <Text style={styles.metaText}>{tx.dateLabel}</Text>
            </View>
            <Text style={styles.txTitle}>{tx.title}</Text>
            <Text style={styles.metaText}>{tx.subtitle}</Text>
            <View style={[styles.rowBetween, { marginTop: 8 }]}>
              <Text style={styles.refText}>Ref: {tx.refCode}</Text>
              <PriceText
                value={tx.amount}
                style={{
                  fontSize: 15,
                  color: tx.amount < 0 ? COLORS.crimson : COLORS.emeraldDark,
                }}
              />
            </View>
          </Card>
        )) : <Card><Text style={styles.emptyText}>Belum ada transaksi untuk filter ini.</Text></Card>}

      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.canvas },
  pageTitle: { fontFamily: FONTS.displayBold, fontSize: 22, color: COLORS.textDark },
  filterRow: { gap: 8, paddingVertical: 14 },
  pill: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.borderDefault,
  },
  pillActive: { backgroundColor: COLORS.obsidian, borderColor: COLORS.obsidian },
  pillText: { fontFamily: FONTS.bodySemiBold, fontSize: 11, color: COLORS.textDark },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  txTitle: { fontFamily: FONTS.displayBold, fontSize: 13, color: COLORS.textDark, marginTop: 6 },
  metaText: { fontFamily: FONTS.bodyRegular, fontSize: 11, color: COLORS.textSubtle, marginTop: 2 },
  refText: { fontFamily: FONTS.bodySemiBold, fontSize: 11, color: COLORS.textSubtle },
  emptyText: { fontFamily: FONTS.bodyRegular, fontSize: 12, color: COLORS.textSubtle },
});
