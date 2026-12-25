import React, { useState } from 'react';
import {
  Alert,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { Badge, Card, HeaderBar, PriceText, PrimaryButton } from '../../components/UI';
import { useApp } from '../../context/AppContext';
import { COLORS, FONTS, RADIUS, formatRp } from '../../theme/tokens';

const VALIDITY_OPTIONS = [
  { days: 1, label: '24 Jam' },
  { days: 3, label: '3 Hari' },
  { days: 7, label: '7 Hari' },
  { days: 14, label: '14 Hari' },
  { days: 30, label: '30 Hari' },
];

export default function BidFormScreen({ route, navigation }) {
  const { sneakers, submitBid } = useApp();
  const sneaker = route?.params?.sneaker || sneakers[0];
  const sizeObj = route?.params?.selectedSizeObj || sneaker.sizes[2];
  const listingId = route?.params?.listingId;
  const listingPrice = Number(route?.params?.listingPrice) || 0;
  const itemCondition = route?.params?.itemCondition || 'brand_new';
  const boxCondition = route?.params?.boxCondition || 'perfect_box';
  const boxImageUrl = route?.params?.boxImageUrl;

  const [bidAmount, setBidAmount] = useState(
    listingPrice ? String(Math.max(1, listingPrice - 50000)) : '2200000'
  );
  const [validityDays, setValidityDays] = useState(3);
  const [submitting, setSubmitting] = useState(false);

  const numericBid = Number(bidAmount.replace(/\D/g, '')) || 0;
  const shippingFee = 25000;
  const totalPayment = numericBid + shippingFee;
  const acceptChance = numericBid >= 2200000 ? 'Tinggi (84%)' : numericBid >= 2000000 ? 'Sedang (58%)' : 'Rendah (25%)';

  async function handleSubmit() {
    if (!listingId || numericBid <= 0 || numericBid >= listingPrice) return;
    setSubmitting(true);
    const created = await submitBid({
      listingId,
      sneaker,
      euSize: sizeObj?.eu || 'EU 42',
      amount: numericBid,
      validityDays,
      paymentMethod: 'BCA Virtual Account',
    });
    setSubmitting(false);
    if (created.error) return Alert.alert('Gagal mengirim tawaran', created.error);
    navigation.replace('NotifikasiPenawaran', { bid: created });
  }

  return (
    <View style={styles.container}>
      <HeaderBar
        title="Ajukan Penawaran"
        subtitle="DutaPay Escrow Secured"
        onBack={() => navigation.goBack()}
        rightBadge={<Badge label="ESCROW" variant="emerald" icon="verified-user" />}
      />

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: 16, paddingBottom: 110 }}>
        {/* Product Summary */}
        <Card style={{ marginBottom: 14 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <Badge label={`${sizeObj?.eu || 'EU 42'} / US ${sizeObj?.us || '8.5'}`} variant="obsidian" />
            <Badge
              label={itemCondition === 'pre_owned' ? 'PRE-OWNED' : 'BRAND NEW'}
              variant={itemCondition === 'pre_owned' ? 'neutral' : 'emerald'}
              icon={itemCondition === 'pre_owned' ? undefined : 'check-circle'}
            />
          </View>
          <Text style={styles.prodTitle}>{sneaker.name}</Text>
          <Text style={styles.prodSku}>SKU: {sneaker.sku}</Text>
          <Text style={styles.prodSku}>
            Kondisi kardus: {boxCondition === 'defect_box'
              ? 'Kardus Cacat'
              : boxCondition === 'missing_box'
                ? 'Tanpa Kardus'
                : 'Kardus Sempurna'}
          </Text>
          {boxImageUrl ? (
            <Image source={{ uri: boxImageUrl }} style={styles.boxPhoto} resizeMode="cover" />
          ) : null}
          <View style={styles.marketRow}>
            <View>
              <Text style={styles.metaLabel}>Harga listing penjual</Text>
              <PriceText value={listingPrice || sizeObj?.askPrice || sneaker.lowestAsk} style={{ fontSize: 13 }} />
            </View>
            <View>
              <Text style={styles.metaLabel}>Tawaran Tertinggi</Text>
              <PriceText value={sneaker.highestBid} style={{ fontSize: 13 }} />
            </View>
            <View>
              <Text style={styles.metaLabel}>Terakhir Terjual</Text>
              <PriceText value={sneaker.lastSale} style={{ fontSize: 13 }} />
            </View>
          </View>
        </Card>

        {/* Bid Input */}
        <Card style={{ marginBottom: 14 }}>
          <Text style={styles.label}>Nominal tawaran (harus di bawah {formatRp(listingPrice)})</Text>
          <View style={styles.inputWrap}>
            <Text style={styles.rpPrefix}>Rp</Text>
            <TextInput
              value={bidAmount}
              onChangeText={(t) => setBidAmount(t.replace(/\D/g, ''))}
              keyboardType="numeric"
              style={styles.input}
            />
          </View>
          <View style={styles.quickRow}>
            <TouchableOpacity
              onPress={() => setBidAmount(String(numericBid + 50000))}
              style={styles.quickChip}
            >
              <Text style={styles.quickText}>+Rp 50rb</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => setBidAmount(String(numericBid + 100000))}
              style={styles.quickChip}
            >
              <Text style={styles.quickText}>+Rp 100rb</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => setBidAmount(String(Math.max(1, listingPrice - 50000)))}
              style={styles.quickChip}
            >
              <Text style={styles.quickText}>Mendekati harga</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.insightBox}>
            <MaterialIcons name="insights" size={18} color={COLORS.emeraldDark} />
            <View style={{ flex: 1 }}>
              <Text style={styles.insightTitle}>Peluang Disetujui Penjual: {acceptChance}</Text>
              <Text style={styles.insightDesc}>
                Tawaran {formatRp(numericBid)} dibandingkan harga listing {formatRp(listingPrice)}.
              </Text>
            </View>
          </View>
        </Card>

        {/* Masa Berlaku */}
        <Card style={{ marginBottom: 14 }}>
          <Text style={styles.label}>Masa berlaku tawaran</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
            {VALIDITY_OPTIONS.map((opt) => {
              const active = validityDays === opt.days;
              return (
                <TouchableOpacity
                  key={opt.days}
                  onPress={() => setValidityDays(opt.days)}
                  style={[styles.valPill, active && styles.valPillActive]}
                >
                  <Text style={[styles.valText, active && { color: COLORS.white }]}>
                    {opt.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </Card>

        {/* Zero Hidden Fees */}
        <Card>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 }}>
            <Text style={styles.label}>Rincian Transparansi Biaya</Text>
            <Badge label="ZERO HIDDEN FEES" variant="obsidian" />
          </View>
          <View style={styles.feeRow}>
            <Text style={styles.feeLabel}>Nominal Tawaran</Text>
            <PriceText value={numericBid} style={styles.feeVal} />
          </View>
          <View style={styles.feeRow}>
            <Text style={styles.feeLabel}>Autentikasi Fisik 27 Titik</Text>
            <Text style={[styles.feeVal, { color: COLORS.emerald }]}>Gratis Promo</Text>
          </View>
          <View style={styles.feeRow}>
            <Text style={styles.feeLabel}>Proteksi Escrow DutaPay</Text>
            <Text style={[styles.feeVal, { color: COLORS.emerald }]}>Bebas Biaya (Rp 0)</Text>
          </View>
          <View style={styles.feeRow}>
            <Text style={styles.feeLabel}>Ongkir & Asuransi Kehilangan</Text>
            <PriceText value={shippingFee} style={styles.feeVal} />
          </View>
          <View style={styles.totalRow}>
            <View>
              <Text style={styles.totalLabel}>Total Estimasi Pembayaran</Text>
              <Text style={styles.metaLabel}>Dipotong hanya jika tawaran deal</Text>
            </View>
            <PriceText value={totalPayment} style={{ fontSize: 18 }} />
          </View>
        </Card>
      </ScrollView>

      <View style={styles.bottomBar}>
        <PrimaryButton
          title={submitting ? 'Mengirim Tawaran...' : `Kirim Tawaran ${formatRp(numericBid)}`}
          icon="gavel"
          disabled={submitting || !listingId || numericBid <= 0 || numericBid >= listingPrice}
          onPress={handleSubmit}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.canvas },
  prodTitle: { fontFamily: FONTS.displayBold, fontSize: 15, color: COLORS.textDark, marginTop: 8 },
  prodSku: { fontFamily: FONTS.bodyRegular, fontSize: 11, color: COLORS.textSubtle, marginBottom: 10 },
  boxPhoto: { width: '100%', height: 140, borderRadius: RADIUS.md, marginBottom: 10 },
  marketRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: COLORS.canvas,
    padding: 10,
    borderRadius: RADIUS.md,
  },
  metaLabel: { fontFamily: FONTS.bodyRegular, fontSize: 10, color: COLORS.textSubtle },
  label: { fontFamily: FONTS.displayBold, fontSize: 13, color: COLORS.textDark, marginBottom: 8 },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: COLORS.obsidian,
    borderRadius: RADIUS.lg,
    paddingHorizontal: 14,
    height: 52,
    backgroundColor: COLORS.white,
  },
  rpPrefix: { fontFamily: FONTS.displayBold, fontSize: 18, color: COLORS.textSubtle, marginRight: 8 },
  input: {
    flex: 1,
    fontFamily: FONTS.displayExtraBold,
    fontSize: 20,
    color: COLORS.textDark,
    fontVariant: ['tabular-nums'],
  },
  quickRow: { flexDirection: 'row', gap: 8, marginTop: 10 },
  quickChip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.canvas,
    borderWidth: 1,
    borderColor: COLORS.borderDefault,
  },
  quickText: { fontFamily: FONTS.bodySemiBold, fontSize: 12, color: COLORS.textDark },
  insightBox: {
    flexDirection: 'row',
    gap: 10,
    backgroundColor: COLORS.emeraldSoft,
    padding: 10,
    borderRadius: RADIUS.md,
    marginTop: 12,
  },
  insightTitle: { fontFamily: FONTS.displayBold, fontSize: 12, color: COLORS.emeraldDark },
  insightDesc: { fontFamily: FONTS.bodyRegular, fontSize: 11, color: '#065F46' },
  valPill: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    borderColor: COLORS.borderDefault,
    backgroundColor: COLORS.white,
  },
  valPillActive: { backgroundColor: COLORS.obsidian, borderColor: COLORS.obsidian },
  valText: { fontFamily: FONTS.bodySemiBold, fontSize: 12, color: COLORS.textDark },
  feeRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 5 },
  feeLabel: { fontFamily: FONTS.bodyRegular, fontSize: 12, color: COLORS.textSubtle },
  feeVal: { fontFamily: FONTS.bodySemiBold, fontSize: 12, color: COLORS.textDark },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: COLORS.borderDefault,
    marginTop: 8,
    paddingTop: 10,
  },
  totalLabel: { fontFamily: FONTS.displayBold, fontSize: 13, color: COLORS.textDark },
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
