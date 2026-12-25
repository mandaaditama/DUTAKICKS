import React from 'react';
import { Image, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Badge, Card, HeaderBar, OutlineButton, PriceText, PrimaryButton } from '../../components/UI';
import { useApp } from '../../context/AppContext';
import { COLORS, FONTS, RADIUS } from '../../theme/tokens';

export default function SellerListingSuccessScreen({ route, navigation }) {
  const { sellerPro } = useApp();
  const listings = route?.params?.listings?.length
    ? route.params.listings
    : [route?.params?.listing || sellerPro.latestListing];

  return (
    <View style={styles.container}>
      <HeaderBar
        title="Listing Publik Aktif"
        subtitle={listings.length === 1 ? `ID: ${listings[0].id}` : `${listings.length} listing berhasil dibuat`}
        onBack={() => navigation.goBack()}
      />

      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
        <Card style={{ backgroundColor: COLORS.obsidian, borderColor: COLORS.obsidian }}>
          <Badge label="LISTING AKTIF & MASUK BURSA PASAR" variant="emerald" icon="sensors" />
          <Text style={styles.heroTitle}>{listings.length} Listing Siap Diburu!</Text>
          <Text style={styles.heroDesc}>
            Listing sepatu Anda kini dapat dilihat kolektor di halaman Detail Produk dan Katalog publik.
          </Text>
        </Card>

        {listings.map((listing, index) => (
          <Card key={listing.id || index} style={{ marginTop: 14 }}>
            <Badge
              label={`${listing.itemCondition === 'pre_owned' ? 'PRE-OWNED' : 'BRAND NEW'} · ${listing.sneaker?.sku || ''}`}
              variant="neutral"
            />
            <Text style={styles.prodTitle}>{listing.sneaker?.name}</Text>
            <Text style={styles.metaText}>{listing.euSize} / {listing.usSize}</Text>
            <Text style={styles.metaText}>
              Kardus: {listing.boxCondition === 'defect_box'
                ? 'Kardus Cacat'
                : listing.boxCondition === 'missing_box'
                  ? 'Tanpa Kardus'
                  : 'Kardus Sempurna'}
            </Text>
            {listing.boxImageUrl ? (
              <Image source={{ uri: listing.boxImageUrl }} style={styles.boxPhoto} resizeMode="cover" />
            ) : null}

            <View style={styles.summaryBox}>
              <View style={styles.rowBetween}>
                <Text style={styles.metaText}>Harga Listing Publik</Text>
                <PriceText value={listing.price} style={{ fontSize: 13 }} />
              </View>
              <View style={styles.rowBetween}>
                <Text style={styles.metaText}>Potongan Fee Mitra Pro (3%)</Text>
                <PriceText value={-listing.fee} style={{ fontSize: 13, color: COLORS.crimson }} />
              </View>
              <View style={styles.rowBetween}>
                <Text style={styles.boldText}>Estimasi Bersih Diterima</Text>
                <PriceText value={listing.netEstimate} style={{ fontSize: 15, color: COLORS.emeraldDark }} />
              </View>
            </View>
          </Card>
        ))}

        <Card style={{ marginTop: 14, backgroundColor: '#ECFDF5', borderColor: '#A7F3D0' }}>
          <Text style={styles.boldText}>Tawaran untuk listing ini akan muncul di Barang Saya.</Text>
          <PrimaryButton
            title="Lihat Barang Saya"
            icon="inventory-2"
            variant="emerald"
            onPress={() => navigation.getParent()?.navigate('BarangSayaTab')}
          />
        </Card>

        <View style={{ gap: 10, marginTop: 16 }}>
          <OutlineButton
            title="Kembali ke Beranda"
            icon="dashboard"
            onPress={() => navigation.navigate('SellerProDashboard')}
          />
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.canvas },
  heroTitle: { fontFamily: FONTS.displayExtraBold, fontSize: 20, color: COLORS.white, marginTop: 10 },
  heroDesc: { fontFamily: FONTS.bodyRegular, fontSize: 12, color: '#D1D5DB', marginTop: 4, lineHeight: 18 },
  prodTitle: { fontFamily: FONTS.displayBold, fontSize: 15, color: COLORS.textDark, marginTop: 8 },
  metaText: { fontFamily: FONTS.bodyRegular, fontSize: 11, color: COLORS.textSubtle },
  boldText: { fontFamily: FONTS.displayBold, fontSize: 13, color: COLORS.textDark },
  summaryBox: { backgroundColor: COLORS.canvas, padding: 12, borderRadius: RADIUS.md, marginTop: 10, gap: 6 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between' },
  boxPhoto: { width: '100%', height: 150, borderRadius: RADIUS.md, marginTop: 10 },
});
