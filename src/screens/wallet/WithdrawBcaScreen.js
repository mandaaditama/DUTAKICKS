import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { Badge, Card, HeaderBar, PriceText, PrimaryButton } from '../../components/UI';
import { useApp } from '../../context/AppContext';
import { COLORS, FONTS, RADIUS, formatRp } from '../../theme/tokens';

const PRESETS = [1000000, 2500000, 4000000];

export default function WithdrawBcaScreen({ navigation }) {
  const { wallet, withdrawToBca } = useApp();
  const [amountText, setAmountText] = useState(String(wallet.availableBalance || 4850000));
  const [loading, setLoading] = useState(false);

  const numericAmount = Number(amountText.replace(/\D/g, '')) || 0;

  async function handleWithdraw() {
    if (numericAmount < 50000) return;
    setLoading(true);
    const refCode = await withdrawToBca(numericAmount);
    setLoading(false);
    navigation.replace('ModalSuksesTransferBca', {
      amount: numericAmount,
      refCode,
    });
  }

  return (
    <View style={styles.container}>
      <HeaderBar
        title="Tarik Saldo Instan"
        subtitle="DutaPay Escrow â€¢ BCA SNAP v2.0"
        onBack={() => navigation.goBack()}
      />

      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 110 }}>
        <Card style={{ backgroundColor: COLORS.obsidian, borderColor: COLORS.obsidian }}>
          <Badge label="LIVE ESCROW â€¢ BCA REAL-TIME < 2 MENIT" variant="emerald" icon="bolt" />
          <Text style={styles.labelLight}>Saldo Tersedia untuk Ditarik</Text>
          <PriceText value={wallet.availableBalance} style={{ fontSize: 26, color: COLORS.white }} />
        </Card>

        <Card style={{ marginTop: 14 }}>
          <Text style={styles.sectionTitle}>Rekening Bank Tujuan</Text>
          <View style={styles.bankBox}>
            <View>
              <Text style={styles.bankTitle}>
                {wallet.bankName} a.n. {wallet.bankHolder}
              </Text>
              <Text style={styles.metaText}>{wallet.bankAccount} â€¢ Terverifikasi KTP</Text>
            </View>
            <Badge label="Prioritas Tier 1" variant="emerald" icon="check-circle" />
          </View>
        </Card>

        <Card style={{ marginTop: 14 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 }}>
            <Text style={styles.sectionTitle}>Nominal Penarikan</Text>
            <TouchableOpacity onPress={() => setAmountText(String(wallet.availableBalance))}>
              <Text style={styles.maxLink}>Tarik Semua</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.inputWrap}>
            <Text style={styles.rpPrefix}>Rp</Text>
            <TextInput
              value={amountText}
              onChangeText={(t) => setAmountText(t.replace(/\D/g, ''))}
              keyboardType="numeric"
              style={styles.input}
            />
          </View>
          <View style={{ flexDirection: 'row', gap: 8, marginTop: 10 }}>
            {PRESETS.map((val) => (
              <TouchableOpacity
                key={val}
                onPress={() => setAmountText(String(val))}
                style={styles.presetChip}
              >
                <Text style={styles.presetText}>{formatRp(val)}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </Card>

        <Card style={{ marginTop: 14 }}>
          <Text style={styles.sectionTitle}>Rincian Transparansi Kas</Text>
          <View style={styles.rowBetween}>
            <Text style={styles.metaText}>Nominal Penarikan</Text>
            <PriceText value={numericAmount} style={{ fontSize: 13 }} />
          </View>
          <View style={styles.rowBetween}>
            <Text style={styles.metaText}>Biaya Admin BCA</Text>
            <Text style={[styles.boldText, { color: COLORS.emerald }]}>BEBAS BIAYA (Rp 0)</Text>
          </View>
          <View style={styles.rowBetween}>
            <Text style={styles.metaText}>Estimasi Masuk Rekening</Text>
            <Text style={styles.boldText}>Instan (~90 Detik)</Text>
          </View>
          <View style={[styles.rowBetween, styles.totalBorder]}>
            <Text style={styles.sectionTitle}>Total Diterima Bersih</Text>
            <PriceText value={numericAmount} style={{ fontSize: 17, color: COLORS.emeraldDark }} />
          </View>
        </Card>
      </ScrollView>

      <View style={styles.bottomBar}>
        <PrimaryButton
          title={loading ? 'Memproses BI-FAST...' : `Konfirmasi Tarik ${formatRp(numericAmount)}`}
          icon="bolt"
          variant="emerald"
          disabled={loading || numericAmount < 50000}
          onPress={handleWithdraw}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.canvas },
  labelLight: { fontFamily: FONTS.bodyRegular, fontSize: 11, color: '#9CA3AF', marginTop: 10 },
  sectionTitle: { fontFamily: FONTS.displayBold, fontSize: 14, color: COLORS.textDark },
  bankBox: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: COLORS.canvas,
    padding: 12,
    borderRadius: RADIUS.md,
    marginTop: 8,
  },
  bankTitle: { fontFamily: FONTS.displayBold, fontSize: 13, color: COLORS.textDark },
  metaText: { fontFamily: FONTS.bodyRegular, fontSize: 11, color: COLORS.textSubtle },
  maxLink: { fontFamily: FONTS.displayBold, fontSize: 12, color: COLORS.crimson },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: COLORS.obsidian,
    borderRadius: RADIUS.lg,
    paddingHorizontal: 14,
    height: 50,
  },
  rpPrefix: { fontFamily: FONTS.displayBold, fontSize: 17, color: COLORS.textSubtle, marginRight: 8 },
  input: {
    flex: 1,
    fontFamily: FONTS.displayExtraBold,
    fontSize: 19,
    color: COLORS.textDark,
    fontVariant: ['tabular-nums'],
  },
  presetChip: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.canvas,
    borderWidth: 1,
    borderColor: COLORS.borderDefault,
    alignItems: 'center',
  },
  presetText: { fontFamily: FONTS.bodySemiBold, fontSize: 10, color: COLORS.textDark },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 5 },
  boldText: { fontFamily: FONTS.displayBold, fontSize: 12, color: COLORS.textDark },
  totalBorder: {
    borderTopWidth: 1,
    borderTopColor: COLORS.borderDefault,
    marginTop: 8,
    paddingTop: 10,
  },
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
