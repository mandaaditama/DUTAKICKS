import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { Badge, Card, HeaderBar, PriceText, PrimaryButton } from '../../components/UI';
import { useApp } from '../../context/AppContext';
import { COLORS, FONTS, RADIUS, formatRp } from '../../theme/tokens';

const QUICK_AMOUNTS = [
  { label: 'Order Terakhir (2.2Jt)', val: 2200000 },
  { label: 'Rp 5.000.000', val: 5000000 },
  { label: 'Rp 10.000.000', val: 10000000 },
];

export default function SellerWithdrawBcaScreen({ navigation }) {
  const { sellerPro, sellerWithdrawBca } = useApp();
  const [amountText, setAmountText] = useState('2200000');
  const [loading, setLoading] = useState(false);

  const numAmount = Number(amountText.replace(/\D/g, '')) || 0;

  async function handleConfirm() {
    if (numAmount < 50000) return;
    setLoading(true);
    const refCode = await sellerWithdrawBca(numAmount);
    setLoading(false);
    navigation.replace('SellerModalSuksesTransfer', { amount: numAmount, refCode });
  }

  return (
    <View style={styles.container}>
      <HeaderBar
        title="Tarik Saldo Instan"
        subtitle="DutaVault Escrow Encrypted • Bebas Admin VIP"
        onBack={() => navigation.goBack()}
      />

      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 110 }}>
        <Card style={{ backgroundColor: COLORS.obsidian, borderColor: COLORS.obsidian }}>
          <Badge label="SALDO DOMPET AKTIF TERVERIFIKASI" variant="emerald" icon="verified-user" />
          <PriceText value={sellerPro.availableBalance} style={{ fontSize: 26, color: COLORS.white, marginTop: 8 }} />
          <Text style={styles.metaLight}>
            Dana Hasil Penjualan Siap Ditarik • Jordan 1 Chicago L&F (#ORD-98214)
          </Text>
        </Card>

        <Card style={{ marginTop: 14 }}>
          <Text style={styles.sectionTitle}>Nominal Penarikan (Min. Rp 50.000)</Text>
          <View style={styles.inputWrap}>
            <Text style={styles.rp}>Rp</Text>
            <TextInput
              value={amountText}
              onChangeText={(t) => setAmountText(t.replace(/\D/g, ''))}
              keyboardType="numeric"
              style={styles.input}
            />
          </View>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 10 }}>
            {QUICK_AMOUNTS.map((q) => (
              <TouchableOpacity
                key={q.val}
                onPress={() => setAmountText(String(q.val))}
                style={styles.chip}
              >
                <Text style={styles.chipText}>{q.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </Card>

        <Card style={{ marginTop: 14 }}>
          <Text style={styles.sectionTitle}>Rekening Tujuan (Auto-Verified KYC)</Text>
          <Text style={styles.boldText}>Bank BCA • {sellerPro.bankMasked}</Text>
          <Text style={styles.metaText}>A.N. {sellerPro.name.toUpperCase()} (SELLER PRO)</Text>
          <View style={[styles.rowBetween, { marginTop: 10 }]}>
            <Text style={styles.metaText}>Biaya BI-FAST Instant</Text>
            <Text style={[styles.boldText, { color: COLORS.emerald }]}>Rp 0 (Disubsidi)</Text>
          </View>
          <View style={styles.rowBetween}>
            <Text style={styles.boldText}>Total Bersih Diterima</Text>
            <PriceText value={numAmount} style={{ fontSize: 16, color: COLORS.emeraldDark }} />
          </View>
        </Card>
      </ScrollView>

      <View style={styles.bottomBar}>
        <PrimaryButton
          title={loading ? 'Memproses BI-FAST...' : `Konfirmasi Tarik ${formatRp(numAmount)}`}
          icon="bolt"
          variant="emerald"
          disabled={loading || numAmount < 50000}
          onPress={handleConfirm}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.canvas },
  metaLight: { fontFamily: FONTS.bodyRegular, fontSize: 11, color: '#D1D5DB', marginTop: 6 },
  sectionTitle: { fontFamily: FONTS.displayBold, fontSize: 13, color: COLORS.textDark, marginBottom: 8 },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: COLORS.obsidian,
    borderRadius: RADIUS.lg,
    paddingHorizontal: 14,
    height: 50,
  },
  rp: { fontFamily: FONTS.displayBold, fontSize: 17, color: COLORS.textSubtle, marginRight: 8 },
  input: { flex: 1, fontFamily: FONTS.displayExtraBold, fontSize: 19, color: COLORS.textDark },
  chip: {
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.canvas,
    borderWidth: 1,
    borderColor: COLORS.borderDefault,
  },
  chipText: { fontFamily: FONTS.bodySemiBold, fontSize: 11, color: COLORS.textDark },
  boldText: { fontFamily: FONTS.displayBold, fontSize: 13, color: COLORS.textDark },
  metaText: { fontFamily: FONTS.bodyRegular, fontSize: 11, color: COLORS.textSubtle },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 4 },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 16,
    paddingBottom: 24,
    backgroundColor: COLORS.white,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderDefault,
  },
});
