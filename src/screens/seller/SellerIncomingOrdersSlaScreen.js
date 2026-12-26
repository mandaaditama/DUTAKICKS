import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Badge, Card, HeaderBar, OutlineButton, PriceText, PrimaryButton } from '../../components/UI';
import { useApp } from '../../context/AppContext';
import { COLORS, FONTS } from '../../theme/tokens';

export default function SellerIncomingOrdersSlaScreen({ navigation }) {
  const { activeOrder } = useApp();

  return (
    <View style={styles.container}>
      <HeaderBar
        title="Pesanan Masuk & SLA"
        subtitle="SLA Fulfillment: 99.4% (Gold Pro)"
        onBack={() => navigation.goBack()}
      />

      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
        <View style={styles.tabRow}>
          <Badge label="Perlu Dikirim (2)" variant="crimson" />
          <Badge label="Dalam Autentikasi (1)" variant="amber" />
          <Badge label="Selesai (142)" variant="emerald" />
        </View>

        <Card style={{ marginTop: 14, borderColor: COLORS.crimson }}>
          <View style={styles.rowBetween}>
            <Badge label="KRITIS SLA • 14 JAM 18 MENIT" variant="crimson" icon="timer" />
            <Text style={styles.boldText}>{activeOrder.orderCode}</Text>
          </View>
          <Text style={styles.prodTitle}>{activeOrder.sneakerName}</Text>
          <Text style={styles.metaText}>{activeOrder.euSize} / {activeOrder.usSize} • Terjual via Bidding</Text>
          <PriceText value={activeOrder.price} style={{ fontSize: 17, marginVertical: 6 }} />
          <Text style={styles.metaText}>
            🔒 Dana pembeli Rp 2.225.000 aman di Escrow DutaKicks. Kirim sebelum besok 12:00 WIB.
          </Text>

          <View style={{ gap: 8, marginTop: 12 }}>
            <PrimaryButton
              title="Konfirmasi Siap Kirim & Cetak Resi DutaHub"
              icon="print"
              onPress={() => navigation.navigate('SellerDetailResiHub')}
            />
            <OutlineButton
              title="Lacak Paket Menuju Hub"
              icon="local-shipping"
              onPress={() => navigation.navigate('SellerStatusKeHub')}
            />
          </View>
        </Card>

        <Card style={{ marginTop: 14 }}>
          <View style={styles.rowBetween}>
            <Badge label="TAHAP INSPEKSI 27 TITIK" variant="amber" icon="fact-check" />
            <Text style={styles.boldText}>#ORD-98190</Text>
          </View>
          <Text style={styles.prodTitle}>Nike Dunk Low Retro &apos;White Black Panda&apos;</Text>
          <Text style={styles.metaText}>EU 42 • Tiba di DutaHub Cilandak • Est. Selesai: 4 Jam lagi</Text>
          <PriceText value={1650000} style={{ fontSize: 15, marginTop: 6 }} />
        </Card>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.canvas },
  tabRow: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  prodTitle: { fontFamily: FONTS.displayBold, fontSize: 15, color: COLORS.textDark, marginTop: 8 },
  metaText: { fontFamily: FONTS.bodyRegular, fontSize: 11, color: COLORS.textSubtle, marginTop: 2 },
  boldText: { fontFamily: FONTS.displayBold, fontSize: 12, color: COLORS.textDark },
});
