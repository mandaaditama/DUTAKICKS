import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Badge, Card, HeaderBar, OutlineButton, PriceText } from '../../components/UI';
import { useApp } from '../../context/AppContext';
import { COLORS, FONTS, RADIUS } from '../../theme/tokens';

const FILTERS = [
  { id: 'all', label: 'Semua Mutasi' },
  { id: 'payout_bca', label: 'Pencairan (BCA)' },
  { id: 'escrow_release', label: 'Penjualan Sukses' },
  { id: 'escrow_hold', label: 'Tertahan (Hold)' },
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
        title="Riwayat Mutasi & Escrow"
        subtitle="Escrow Engine â€¢ DutaVault v4.2"
        onBack={() => navigation.goBack()}
        rightIcon="picture-as-pdf"
        onRightPress={() => navigation.navigate('EksporRekeningKoran')}
      />

      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
        <Card style={{ backgroundColor: COLORS.obsidian, borderColor: COLORS.obsidian }}>
          <Text style={styles.summaryTitle}>Ringkasan Mutasi Kas Penjual (Okt 2024)</Text>
          <View style={styles.summaryGrid}>
            <View>
              <Text style={styles.metaLight}>Payout BCA</Text>
              <PriceText value={4850000} style={{ fontSize: 14, color: COLORS.white }} />
            </View>
            <View>
              <Text style={styles.metaLight}>Dana Masuk</Text>
              <PriceText value={4000000} style={{ fontSize: 14, color: COLORS.emeraldBright }} />
            </View>
            <View>
              <Text style={styles.metaLight}>Hold Escrow</Text>
              <PriceText value={wallet.escrowHoldBalance} style={{ fontSize: 14, color: COLORS.amberSoft }} />
            </View>
          </View>
        </Card>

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

        {items.map((tx) => (
          <Card key={tx.id} style={{ marginBottom: 10 }}>
            <View style={styles.rowBetween}>
              <Badge
                label={tx.status === 'settled' ? 'SELESAI â€¢ BI-FAST' : 'TERTAHAN (HOLD)'}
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
        ))}

        <OutlineButton
          title="Ekspor Rekening Koran PDF"
          icon="picture-as-pdf"
          onPress={() => navigation.navigate('EksporRekeningKoran')}
          style={{ marginTop: 8 }}
        />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.canvas },
  summaryTitle: { fontFamily: FONTS.displayBold, fontSize: 13, color: COLORS.white, marginBottom: 10 },
  summaryGrid: { flexDirection: 'row', justifyContent: 'space-between' },
  metaLight: { fontFamily: FONTS.bodyRegular, fontSize: 10, color: '#9CA3AF' },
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
});
