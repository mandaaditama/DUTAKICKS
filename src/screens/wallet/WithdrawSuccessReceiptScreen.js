import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { Badge, Card, HeaderBar, OutlineButton, PriceText, PrimaryButton } from '../../components/UI';
import { useApp } from '../../context/AppContext';
import { COLORS, FONTS, RADIUS } from '../../theme/tokens';

export default function WithdrawSuccessReceiptScreen({ route, navigation }) {
  const { wallet } = useApp();
  const amount = route?.params?.amount || 4850000;
  const refCode = route?.params?.refCode || 'BCA-DK-7729104882';

  return (
    <View style={styles.container}>
      <HeaderBar
        title="Status Pencairan Saldo"
        subtitle="Official Settlement Receipt â€¢ BCA SNAP"
        onBack={() => navigation.goBack()}
      />

      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
        <Card style={{ alignItems: 'center', padding: 20 }}>
          <View style={styles.iconCircle}>
            <MaterialIcons name="check-circle" size={38} color={COLORS.emerald} />
          </View>
          <Badge label="TRANSFER BERHASIL REAL-TIME" variant="emerald" />
          <Text style={styles.title}>Pencairan Dana Berhasil!</Text>
          <Text style={styles.desc}>
            Dana payout penjualan sneakers telah ditransfer langsung ke rekening BCA tujuan.
          </Text>
          <Text style={styles.metaLabel}>Nominal Bersih Diterima</Text>
          <PriceText value={amount} style={{ fontSize: 28, color: COLORS.emeraldDark, marginVertical: 4 }} />
          <Badge label="BCA Fast Instant Settlement â€¢ 42 detik" variant="neutral" icon="bolt" />
        </Card>

        <Card style={{ marginTop: 14 }}>
          <View style={styles.rowBetween}>
            <Text style={styles.metaLabel}>Rekening Tujuan</Text>
            <Text style={styles.boldVal}>{wallet.bankHolder} (BCA â€¢ {wallet.bankAccount})</Text>
          </View>
          <View style={styles.rowBetween}>
            <Text style={styles.metaLabel}>No. Referensi BCA</Text>
            <Text style={styles.boldVal}>{refCode}</Text>
          </View>
          <View style={styles.rowBetween}>
            <Text style={styles.metaLabel}>Metode Kliring</Text>
            <Text style={styles.boldVal}>BI-FAST Real-Time 24/7</Text>
          </View>
          <View style={styles.rowBetween}>
            <Text style={styles.metaLabel}>Biaya Layanan BCA</Text>
            <Text style={[styles.boldVal, { color: COLORS.emerald }]}>Rp 0 (Subsidi Pro)</Text>
          </View>
        </Card>

        <View style={{ gap: 10, marginTop: 18 }}>
          <PrimaryButton
            title="Unduh Rekening Koran Resmi (PDF)"
            icon="file-download"
            onPress={() => navigation.navigate('EksporRekeningKoran')}
          />
          <OutlineButton
            title="Kembali ke Inventaris & Dompet"
            onPress={() => navigation.navigate('InventarisDompetPenjual')}
          />
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.canvas },
  iconCircle: {
    width: 64,
    height: 64,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.emeraldSoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  title: { fontFamily: FONTS.displayExtraBold, fontSize: 19, color: COLORS.textDark, marginTop: 10 },
  desc: { fontFamily: FONTS.bodyRegular, fontSize: 12, color: COLORS.textSubtle, textAlign: 'center', marginVertical: 6 },
  metaLabel: { fontFamily: FONTS.bodyRegular, fontSize: 11, color: COLORS.textSubtle },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
  },
  boldVal: { fontFamily: FONTS.displayBold, fontSize: 12, color: COLORS.textDark },
});
