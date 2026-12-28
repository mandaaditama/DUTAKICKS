import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Card, HeaderBar, OutlineButton, PriceText, PrimaryButton } from '../../components/UI';
import { useApp } from '../../context/AppContext';
import { COLORS, FONTS, RADIUS } from '../../theme/tokens';

export default function SellerWalletHomeScreen({ navigation }) {
  const { wallet } = useApp();

  return (
    <View style={styles.container}>
      <HeaderBar
        title="DutaKicks"
        showBrandMark={false}
      />

      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.pageTitle}>Dompet Penjual</Text>
        {/* Wallet Balance Card */}
        <Card style={{ backgroundColor: COLORS.obsidian, borderColor: COLORS.obsidian }}>
          <Text style={styles.balanceLabel}>Saldo tersedia</Text>
          <PriceText value={wallet.availableBalance} style={styles.balanceAmount} />
          {wallet.bankName && wallet.bankMasked ? (
            <Text style={styles.bankSub}>{wallet.bankName} • {wallet.bankMasked} · a.n. {wallet.bankHolder}</Text>
          ) : <Text style={styles.bankSub}>Rekening pencairan belum ditambahkan.</Text>}

          <View style={styles.holdBox}>
            <Text style={styles.holdLabel}>Dana dalam escrow</Text>
            <PriceText value={wallet.escrowHoldBalance} style={{ fontSize: 14, color: COLORS.amberSoft }} />
            <Text style={styles.holdDesc}>Dana dapat dicairkan setelah transaksi selesai.</Text>
          </View>

          <View style={{ flexDirection: 'row', gap: 10, marginTop: 14 }}>
            <PrimaryButton
              title="Tarik saldo BCA"
              icon="account-balance"
              variant="emerald"
              onPress={() => navigation.navigate('TarikSaldoInstanBca')}
              style={{ flex: 1, paddingVertical: 11 }}
            />
            <OutlineButton
              title="Riwayat transaksi"
              icon="history"
              onPress={() => navigation.navigate('RiwayatMutasiDompet')}
              style={{ flex: 1, paddingVertical: 11 }}
            />
          </View>
        </Card>

      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.canvas },
  content: { padding: 16, paddingBottom: 40 },
  pageTitle: { fontFamily: FONTS.displayBold, fontSize: 22, color: COLORS.textDark, marginBottom: 14 },
  balanceLabel: { fontFamily: FONTS.bodyRegular, fontSize: 11, color: '#9CA3AF', marginTop: 12 },
  balanceAmount: { fontSize: 26, color: COLORS.white, marginTop: 4 },
  bankSub: { fontFamily: FONTS.bodySemiBold, fontSize: 11, color: COLORS.emeraldBright, marginTop: 4 },
  holdBox: { backgroundColor: '#262626', padding: 10, borderRadius: RADIUS.md, marginTop: 12 },
  holdLabel: { fontFamily: FONTS.bodyRegular, fontSize: 10, color: '#9CA3AF' },
  holdDesc: { fontFamily: FONTS.bodyRegular, fontSize: 10, color: '#D1D5DB', marginTop: 3 },
});
