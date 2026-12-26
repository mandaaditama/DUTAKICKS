import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { Badge, Card, HeaderBar, OutlineButton, PriceText, PrimaryButton } from '../../components/UI';
import { useApp } from '../../context/AppContext';
import { COLORS, FONTS, RADIUS } from '../../theme/tokens';

export default function SellerWalletHomeScreen({ navigation }) {
  const { wallet, incomingOfferAccepted, setIncomingOfferAccepted } = useApp();

  return (
    <View style={styles.container}>
      <HeaderBar
        title="Dompet & Inventaris Penjual"
        subtitle="Duta Sneaker Pro â€¢ @dutasneaker_jkt â€¢ â˜… 4.9"
        rightIcon="receipt-long"
        onRightPress={() => navigation.navigate('EksporRekeningKoran')}
      />

      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
        {/* Wallet Balance Card */}
        <Card style={{ backgroundColor: COLORS.obsidian, borderColor: COLORS.obsidian }}>
          <View style={styles.rowBetween}>
            <Badge label="ESCROW 100% AMAN" variant="emerald" icon="lock" />
            <Badge label={wallet.tier} variant="neutral" />
          </View>
          <Text style={styles.balanceLabel}>Saldo Siap Tarik (KTP Valid & Rek BCA Siap)</Text>
          <PriceText value={wallet.availableBalance} style={styles.balanceAmount} />
          <Text style={styles.bankSub}>
            âš¡ Instan 2 Menit â€¢ {wallet.bankName} â€¢ {wallet.bankMasked} (a.n. {wallet.bankHolder})
          </Text>

          <View style={styles.holdBox}>
            <Text style={styles.holdLabel}>Dana Tertahan (Escrow Terkunci)</Text>
            <PriceText value={wallet.escrowHoldBalance} style={{ fontSize: 14, color: COLORS.amberSoft }} />
            <Text style={styles.holdDesc}>
              Transaksi #ORD-98214: Dilepas otomatis setelah lolos kurasi fisik 27 titik.
            </Text>
          </View>

          <View style={{ flexDirection: 'row', gap: 10, marginTop: 14 }}>
            <PrimaryButton
              title="Tarik Saldo BCA"
              icon="account-balance"
              variant="emerald"
              onPress={() => navigation.navigate('TarikSaldoInstanBca')}
              style={{ flex: 1, paddingVertical: 11 }}
            />
            <OutlineButton
              title="Riwayat Escrow"
              icon="history"
              onPress={() => navigation.navigate('RiwayatMutasiDompet')}
              style={{ flex: 1, paddingVertical: 11 }}
            />
          </View>
        </Card>

        {/* Tawaran Masuk */}
        <Card style={{ marginTop: 14 }}>
          <View style={styles.rowBetween}>
            <Text style={styles.sectionTitle}>Tawaran Masuk</Text>
            <Badge label="1 Penawaran Panas â€¢ 18 Jam" variant="crimson" icon="timer" />
          </View>
          <Text style={[styles.prodTitle, { marginTop: 8 }]}>
            AJ1 Retro High OG &apos;Chicago&apos; (EU 42 / US 8.5)
          </Text>
          <Text style={styles.metaText}>
            ID #TD-4409 â€¢ Dana Pre-Funded â€¢ Pembeli: @sneakerhead_jkt (â˜… 5.0)
          </Text>

          <View style={styles.offerRow}>
            <View>
              <Text style={styles.metaText}>Tawaran Masuk</Text>
              <PriceText value={2200000} style={{ fontSize: 16, color: COLORS.emerald }} />
            </View>
            <View>
              <Text style={styles.metaText}>Harga Pasang</Text>
              <PriceText value={2450000} style={{ fontSize: 15 }} />
            </View>
          </View>

          {incomingOfferAccepted ? (
            <Badge label="Tawaran #TD-4409 Diterima âœ“" variant="emerald" icon="check-circle" />
          ) : (
            <View style={{ flexDirection: 'row', gap: 8, marginTop: 10 }}>
              <PrimaryButton
                title="Terima Rp 2.2M"
                icon="check-circle"
                variant="emerald"
                onPress={() => setIncomingOfferAccepted(true)}
                style={{ flex: 1, paddingVertical: 10 }}
              />
              <OutlineButton
                title="Tawar Balik"
                onPress={() => navigation.navigate('SellerProTab')}
                style={{ flex: 1, paddingVertical: 10 }}
              />
            </View>
          )}
        </Card>

        {/* Quick Actions for Statements */}
        <Card style={{ marginTop: 14 }}>
          <Text style={styles.sectionTitle}>Laporan Keuangan & Pajak (DutaVault)</Text>
          <TouchableOpacity
            style={styles.menuRow}
            onPress={() => navigation.navigate('RiwayatMutasiDompet')}
          >
            <MaterialIcons name="receipt-long" size={20} color={COLORS.obsidian} />
            <Text style={styles.menuText}>Riwayat Transaksi & Mutasi Dompet</Text>
            <MaterialIcons name="chevron-right" size={20} color={COLORS.textSubtle} />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.menuRow}
            onPress={() => navigation.navigate('EksporRekeningKoran')}
          >
            <MaterialIcons name="picture-as-pdf" size={20} color={COLORS.crimson} />
            <Text style={styles.menuText}>Ekspor Rekening Koran PDF & Bukti Pajak</Text>
            <MaterialIcons name="chevron-right" size={20} color={COLORS.textSubtle} />
          </TouchableOpacity>
        </Card>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.canvas },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  balanceLabel: { fontFamily: FONTS.bodyRegular, fontSize: 11, color: '#9CA3AF', marginTop: 12 },
  balanceAmount: { fontSize: 26, color: COLORS.white, marginTop: 4 },
  bankSub: { fontFamily: FONTS.bodySemiBold, fontSize: 11, color: COLORS.emeraldBright, marginTop: 4 },
  holdBox: { backgroundColor: '#262626', padding: 10, borderRadius: RADIUS.md, marginTop: 12 },
  holdLabel: { fontFamily: FONTS.bodyRegular, fontSize: 10, color: '#9CA3AF' },
  holdDesc: { fontFamily: FONTS.bodyRegular, fontSize: 10, color: '#D1D5DB', marginTop: 2 },
  sectionTitle: { fontFamily: FONTS.displayBold, fontSize: 14, color: COLORS.textDark },
  prodTitle: { fontFamily: FONTS.displayBold, fontSize: 14, color: COLORS.textDark },
  metaText: { fontFamily: FONTS.bodyRegular, fontSize: 11, color: COLORS.textSubtle, marginTop: 2 },
  offerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: COLORS.canvas,
    padding: 10,
    borderRadius: RADIUS.md,
    marginTop: 10,
  },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
  },
  menuText: { flex: 1, fontFamily: FONTS.bodySemiBold, fontSize: 13, color: COLORS.textDark },
});
