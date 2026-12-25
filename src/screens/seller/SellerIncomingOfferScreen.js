import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Badge, Card, HeaderBar, OutlineButton, PriceText, PrimaryButton } from '../../components/UI';
import { useApp } from '../../context/AppContext';
import { COLORS, FONTS, RADIUS, formatRp } from '../../theme/tokens';

export default function SellerIncomingOfferScreen({ navigation }) {
  const { activeOrder } = useApp();
  const [counterPrice, setCounterPrice] = useState('2300000');
  const [statusMsg, setStatusMsg] = useState('');

  const offerAmount = 2200000;
  const fee = 66000;
  const net = offerAmount - fee;

  return (
    <View style={styles.container}>
      <HeaderBar
        title="Penawaran Masuk Pembeli"
        subtitle="Batas Waktu Respon: 11 : 42 : 18"
        onBack={() => navigation.goBack()}
      />

      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
        <Card>
          <View style={styles.rowBetween}>
            <Badge label="DANA 100% SIAP (ESCROW)" variant="emerald" icon="lock" />
            <Text style={styles.metaText}>@Kolektor_Kicks_JKT ★ 5.0</Text>
          </View>
          <Text style={styles.prodTitle}>{activeOrder.sneakerName}</Text>
          <Text style={styles.metaText}>{activeOrder.euSize} / {activeOrder.usSize} • SKU: {activeOrder.sku}</Text>

          <View style={styles.calcBox}>
            <View style={styles.rowBetween}>
              <Text style={styles.metaText}>Harga Pasang Jual Anda</Text>
              <PriceText value={2450000} style={{ fontSize: 13 }} />
            </View>
            <View style={styles.rowBetween}>
              <Text style={styles.metaText}>Tawaran Masuk Pembeli</Text>
              <PriceText value={offerAmount} style={{ fontSize: 15, color: COLORS.emeraldDark }} />
            </View>
            <View style={styles.rowBetween}>
              <Text style={styles.metaText}>Komisi Layanan DutaHub (3%)</Text>
              <PriceText value={-fee} style={{ fontSize: 13, color: COLORS.crimson }} />
            </View>
            <View style={[styles.rowBetween, { borderTopWidth: 1, borderTopColor: COLORS.borderDefault, paddingTop: 6 }]}>
              <Text style={styles.boldText}>Estimasi Pencairan Bersih</Text>
              <PriceText value={net} style={{ fontSize: 16 }} />
            </View>
          </View>
        </Card>

        {statusMsg ? (
          <Card style={{ marginTop: 14, backgroundColor: '#ECFDF5', borderColor: COLORS.emerald }}>
            <Text style={[styles.boldText, { color: COLORS.emeraldDark }]}>{statusMsg}</Text>
          </Card>
        ) : null}

        <View style={{ gap: 10, marginTop: 14 }}>
          <PrimaryButton
            title={`Terima Tawaran ${formatRp(offerAmount)} →`}
            icon="bolt"
            variant="emerald"
            onPress={() => navigation.navigate('SellerPesananMasukSla')}
          />

          <Card>
            <Text style={styles.boldText}>Ajukan Counter-Offer (Tawar Balik)</Text>
            <TextInput
              value={counterPrice}
              onChangeText={(t) => setCounterPrice(t.replace(/\D/g, ''))}
              keyboardType="numeric"
              style={styles.input}
            />
            <OutlineButton
              title={`Kirim Counter-Offer ${formatRp(Number(counterPrice) || 0)}`}
              icon="swap-horiz"
              onPress={() => setStatusMsg(`Counter-offer ${formatRp(Number(counterPrice) || 0)} berhasil dikirim ke pembeli.`)}
            />
          </Card>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.canvas },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  prodTitle: { fontFamily: FONTS.displayBold, fontSize: 15, color: COLORS.textDark, marginTop: 8 },
  metaText: { fontFamily: FONTS.bodyRegular, fontSize: 11, color: COLORS.textSubtle, marginTop: 2 },
  boldText: { fontFamily: FONTS.displayBold, fontSize: 13, color: COLORS.textDark },
  calcBox: { backgroundColor: COLORS.canvas, padding: 12, borderRadius: RADIUS.md, marginTop: 10, gap: 6 },
  input: {
    borderWidth: 1,
    borderColor: COLORS.borderDefault,
    borderRadius: RADIUS.md,
    padding: 10,
    fontFamily: FONTS.displayBold,
    fontSize: 16,
    marginVertical: 10,
  },
});
