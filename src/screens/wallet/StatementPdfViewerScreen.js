import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Badge, Card, HeaderBar, PriceText } from '../../components/UI';
import { useApp } from '../../context/AppContext';
import { COLORS, FONTS, RADIUS } from '../../theme/tokens';

export default function StatementPdfViewerScreen({ navigation }) {
  const { wallet } = useApp();

  return (
    <View style={styles.container}>
      <HeaderBar
        dark
        title="Dutavault_Rekening_Koran_Okt2024.pdf"
        subtitle="Hal 1/1 â€¢ Terverifikasi BI â€¢ SN: #STMT-DK-202410-8829"
        onBack={() => navigation.goBack()}
      />

      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
        <Card style={styles.paper}>
          <Text style={styles.watermark}>DUTAVAULT STATEMENT â€¢ VALID & SECURED</Text>
          <Badge label="REKENING KORAN & MUTASI RESMI" variant="obsidian" icon="verified-user" />
          <Text style={styles.company}>PT Duta Kicks Digital Indonesia</Text>
          <Text style={styles.meta}>Kustodian Escrow: PT Bank Central Asia Tbk (BCA 882-019-8000)</Text>

          <View style={styles.summaryBox}>
            <View style={styles.row}>
              <Text style={styles.meta}>Saldo Awal (01 Okt)</Text>
              <PriceText value={1250000} style={{ fontSize: 12 }} />
            </View>
            <View style={styles.row}>
              <Text style={styles.meta}>Total Dana Masuk</Text>
              <PriceText value={4000000} style={{ fontSize: 12, color: COLORS.emeraldDark }} />
            </View>
            <View style={styles.row}>
              <Text style={styles.meta}>Total Settlement BCA</Text>
              <PriceText value={-4850000} style={{ fontSize: 12, color: COLORS.crimson }} />
            </View>
            <View style={styles.row}>
              <Text style={styles.meta}>Escrow In-Inspection</Text>
              <PriceText value={wallet.escrowHoldBalance} style={{ fontSize: 12 }} />
            </View>
          </View>

          <Text style={styles.sectionTitle}>Rincian Buku Kas Mutasi</Text>
          {wallet.transactions.map((tx) => (
            <View key={tx.id} style={styles.txRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.txTitle}>{tx.title}</Text>
                <Text style={styles.meta}>{tx.dateLabel} â€¢ Ref: {tx.refCode}</Text>
              </View>
              <PriceText
                value={tx.amount}
                style={{ fontSize: 12, color: tx.amount < 0 ? COLORS.crimson : COLORS.emeraldDark }}
              />
            </View>
          ))}
        </Card>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#1F2937' },
  paper: { padding: 18, backgroundColor: COLORS.white },
  watermark: {
    fontFamily: FONTS.bodyBold,
    fontSize: 9,
    color: '#9CA3AF',
    textAlign: 'center',
    marginBottom: 10,
    letterSpacing: 1,
  },
  company: { fontFamily: FONTS.displayExtraBold, fontSize: 16, color: COLORS.textDark, marginTop: 10 },
  meta: { fontFamily: FONTS.bodyRegular, fontSize: 11, color: COLORS.textSubtle },
  summaryBox: { backgroundColor: COLORS.canvas, padding: 12, borderRadius: RADIUS.md, marginVertical: 12 },
  row: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 4 },
  sectionTitle: { fontFamily: FONTS.displayBold, fontSize: 13, color: COLORS.textDark, marginBottom: 8 },
  txRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
  },
  txTitle: { fontFamily: FONTS.displayBold, fontSize: 12, color: COLORS.textDark },
});
