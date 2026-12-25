import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Badge, Card, HeaderBar, OutlineButton, PriceText, PrimaryButton } from '../../components/UI';
import { useApp } from '../../context/AppContext';
import { COLORS, FONTS, RADIUS } from '../../theme/tokens';

export default function SellerVerificationReleaseScreen({ navigation }) {
  const { activeOrder, sellerPro } = useApp();

  return (
    <View style={styles.container}>
      <HeaderBar
        title="Verifikasi 100% Lolos"
        subtitle="Station B-04 • DutaVault Instant Settlement"
        onBack={() => navigation.goBack()}
      />

      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
        <Card style={{ backgroundColor: '#064E3B', borderColor: '#065F46' }}>
          <Badge label="SUDAH CAIR • 27/27 TITIK LOLOS" variant="emerald" icon="check-circle" />
          <Text style={styles.heroTitle}>Verifikasi 100% Lolos & Dana Dicairkan!</Text>
          <Text style={styles.metaLight}>Nominal Bersih Masuk Saldo Seller Pro:</Text>
          <PriceText value={2200000} style={{ fontSize: 28, color: COLORS.emeraldBright, marginTop: 4 }} />
        </Card>

        <Card style={{ marginTop: 14 }}>
          <Text style={styles.sectionTitle}>Rincian Settlement ({activeOrder.orderCode})</Text>
          <View style={styles.rowBetween}>
            <Text style={styles.metaText}>Nilai Transaksi Unit</Text>
            <PriceText value={2200000} style={{ fontSize: 13 }} />
          </View>
          <View style={styles.rowBetween}>
            <Text style={styles.metaText}>Komisi Reseller Pro VIP</Text>
            <Text style={[styles.boldText, { color: COLORS.emerald }]}>Bebas Biaya / Rp 0</Text>
          </View>
          <View style={styles.rowBetween}>
            <Text style={styles.metaText}>Biaya Lab & Tamper-Proof Tag</Text>
            <Text style={[styles.boldText, { color: COLORS.emerald }]}>Rp 0 (Oleh Pembeli)</Text>
          </View>
          <View style={[styles.rowBetween, styles.totalRow]}>
            <Text style={styles.boldText}>Saldo Aktif DutaPay Sekarang</Text>
            <PriceText value={sellerPro.availableBalance + 2200000} style={{ fontSize: 15 }} />
          </View>
        </Card>

        <View style={{ gap: 10, marginTop: 18 }}>
          <PrimaryButton
            title="Tarik Saldo Rp 2.200.000 ke BCA (Instan)"
            icon="bolt"
            variant="emerald"
            onPress={() => navigation.navigate('SellerTarikSaldoBca')}
          />
          <OutlineButton
            title="Kembali ke Dashboard Seller Pro"
            onPress={() => navigation.navigate('SellerProDashboard')}
          />
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.canvas },
  heroTitle: { fontFamily: FONTS.displayExtraBold, fontSize: 18, color: COLORS.white, marginTop: 10 },
  metaLight: { fontFamily: FONTS.bodyRegular, fontSize: 11, color: '#D1FAE5', marginTop: 8 },
  sectionTitle: { fontFamily: FONTS.displayBold, fontSize: 14, color: COLORS.textDark, marginBottom: 8 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 5 },
  metaText: { fontFamily: FONTS.bodyRegular, fontSize: 12, color: COLORS.textSubtle },
  boldText: { fontFamily: FONTS.displayBold, fontSize: 12, color: COLORS.textDark },
  totalRow: { borderTopWidth: 1, borderTopColor: COLORS.borderDefault, marginTop: 6, paddingTop: 8 },
});
