import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { Badge, Card, HeaderBar, OutlineButton, PriceText, PrimaryButton } from '../../components/UI';
import { useApp } from '../../context/AppContext';
import { COLORS, FONTS, RADIUS, formatRp } from '../../theme/tokens';

export default function BidSuccessNotificationScreen({ route, navigation }) {
  const { latestBid } = useApp();
  const bid = route?.params?.bid || latestBid;

  return (
    <View style={styles.container}>
      <HeaderBar
        title="Notification Center"
        subtitle="DutaKicks System â€¢ Baru Saja"
        onBack={() => navigation.goBack()}
      />

      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
        <Card style={styles.successBanner}>
          <View style={styles.iconCircle}>
            <MaterialIcons name="notifications-active" size={26} color={COLORS.emerald} />
          </View>
          <Badge label="STATUS: TERKIRIM KE PENJUAL" variant="emerald" icon="verified" />
          <Text style={styles.bannerTitle}>Tawaran {formatRp(bid.amount)} Terkirim!</Text>
          <Text style={styles.bannerDesc}>
            Tawaran Anda dikirim ke pemilik listing {bid.sneaker?.name} ({bid.euSize}) dan menunggu jawaban.
          </Text>
          <View style={styles.refBox}>
            <Text style={styles.refLabel}>Kode Referensi Tawaran</Text>
            <Text style={styles.refCode}>{bid.bidCode}</Text>
          </View>
        </Card>

        <Card style={{ marginTop: 14 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 }}>
            <Text style={styles.sectionTitle}>Ringkasan Produk & Tawaran</Text>
            <Badge label="Peringkat #1" variant="crimson" icon="local-fire-department" />
          </View>
          <Text style={styles.prodName}>{bid.sneaker?.name}</Text>
          <Text style={styles.metaText}>{bid.euSize} â€¢ Kondisi BNIB â€¢ 100% Otentik</Text>

          <View style={styles.detailGrid}>
            <View style={styles.detailRow}>
              <Text style={styles.metaText}>Nominal Ditawar</Text>
              <PriceText value={bid.amount} style={{ fontSize: 14 }} />
            </View>
            <View style={styles.detailRow}>
              <Text style={styles.metaText}>Masa Berlaku</Text>
              <Text style={styles.valText}>{bid.validityDays} Hari</Text>
            </View>
            <View style={styles.detailRow}>
              <Text style={styles.metaText}>Metode Penjaminan</Text>
              <Text style={styles.valText}>{bid.paymentMethod}</Text>
            </View>
            <View style={styles.detailRow}>
              <Text style={styles.metaText}>Biaya Penanganan</Text>
              <Text style={[styles.valText, { color: COLORS.emerald }]}>GRATIS</Text>
            </View>
          </View>
        </Card>

        <Card style={{ marginTop: 14, backgroundColor: '#ECFDF5', borderColor: '#A7F3D0' }}>
          <Text style={[styles.sectionTitle, { color: COLORS.emeraldDark, marginBottom: 4 }]}>
            Proteksi Dana DutaPay Escrow
          </Text>
          <Text style={[styles.metaText, { color: '#065F46', lineHeight: 18 }]}>
            Saldo Anda tidak akan ditarik sebelum penjual menyetujui tawaran dan produk lolos uji autentikasi 27 titik di laboratorium DutaKicks.
          </Text>
        </Card>

        <View style={{ gap: 10, marginTop: 18 }}>
          <PrimaryButton
            title="Lihat tawaran saya"
            icon="local-shipping"
            onPress={() => navigation.navigate('PesananTab')}
          />
          <OutlineButton
            title="Kembali ke Katalog"
            icon="storefront"
            onPress={() => navigation.navigate('KatalogBeranda')}
          />
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.canvas },
  successBanner: { alignItems: 'center', padding: 20 },
  iconCircle: {
    width: 54,
    height: 54,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.emeraldSoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  bannerTitle: {
    fontFamily: FONTS.displayExtraBold,
    fontSize: 20,
    color: COLORS.textDark,
    marginTop: 10,
    textAlign: 'center',
  },
  bannerDesc: {
    fontFamily: FONTS.bodyRegular,
    fontSize: 12,
    color: COLORS.textSubtle,
    textAlign: 'center',
    marginTop: 6,
    lineHeight: 18,
  },
  refBox: {
    marginTop: 14,
    backgroundColor: COLORS.canvas,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: RADIUS.md,
    alignItems: 'center',
  },
  refLabel: { fontFamily: FONTS.bodyRegular, fontSize: 10, color: COLORS.textSubtle },
  refCode: { fontFamily: FONTS.displayBold, fontSize: 14, color: COLORS.textDark },
  sectionTitle: { fontFamily: FONTS.displayBold, fontSize: 14, color: COLORS.textDark },
  prodName: { fontFamily: FONTS.displayBold, fontSize: 14, color: COLORS.textDark },
  metaText: { fontFamily: FONTS.bodyRegular, fontSize: 12, color: COLORS.textSubtle },
  detailGrid: { marginTop: 10, gap: 6 },
  detailRow: { flexDirection: 'row', justifyContent: 'space-between' },
  valText: { fontFamily: FONTS.bodySemiBold, fontSize: 12, color: COLORS.textDark },
});
