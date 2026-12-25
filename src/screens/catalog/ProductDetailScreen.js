import React, { useRef, useState } from 'react';
import {
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { Badge, Card, HeaderBar } from '../../components/UI';
import ListingList from '../../components/ListingList';
import { useApp } from '../../context/AppContext';
import { COLORS, FONTS, RADIUS, formatRp } from '../../theme/tokens';

export default function ProductDetailScreen({ route, navigation }) {
  const { sneakers, selectedSize } = useApp();
  const sneaker = route?.params?.sneaker || sneakers[0];
  const [chosenSize, setChosenSize] = useState(
    sneaker.sizes.find((s) => s.eu === selectedSize) || sneaker.sizes[0]
  );
  const scrollRef = useRef(null);
  const [bodyOffset, setBodyOffset] = useState(0);
  const [listingOffset, setListingOffset] = useState(0);

  const buyPrice = chosenSize?.askPrice || sneaker.lowestAsk;

  function viewListings() {
    scrollRef.current?.scrollTo({ y: bodyOffset + listingOffset, animated: true });
  }

  function offerOnListing(listing) {
    const listingSize = sneaker.sizes.find((size) => size.eu === listing.eu_size) || {
      eu: listing.eu_size,
      us: listing.us_size,
      askPrice: Number(listing.price),
    };
    navigation.navigate('FormPenawaran', {
      sneaker,
      selectedSizeObj: listingSize,
      listingId: listing.id,
      listingPrice: Number(listing.price),
      itemCondition: listing.item_condition,
      boxCondition: listing.box_condition,
      boxImageUrl: listing.box_image_url,
      mode: 'bid',
    });
  }

  return (
    <View style={styles.container}>
      <HeaderBar
        title="Detail Produk"
        subtitle={`SKU: ${sneaker.sku} â€¢ ${sneaker.condition}`}
        onBack={() => navigation.goBack()}
      />

      <ScrollView
        ref={scrollRef}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 115 }}
      >
        {/* Simulasi Interaktif Strip (matching sneakers1.zip) */}
        <View style={styles.simStrip}>
          <Text style={styles.simLabel}>â— Simulasi Interaktif:</Text>
          <TouchableOpacity
            onPress={viewListings}
            style={styles.simBtnDark}
          >
            <MaterialIcons name="storefront" size={13} color={COLORS.white} />
            <Text style={styles.simBtnDarkText}>Lihat Listing</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => navigation.navigate('PesananTab')}
            style={styles.simBtnLight}
          >
            <MaterialIcons name="verified" size={13} color={COLORS.emerald} />
            <Text style={styles.simBtnLightText}>Status Order</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.body} onLayout={(event) => setBodyOffset(event.nativeEvent.layout.y)}>
          <View style={styles.skuRow}>
            <Badge label={`SKU: ${sneaker.sku}`} variant="neutral" />
            <Badge label={`Kondisi: ${sneaker.condition}`} variant="neutral" />
          </View>
          <Text style={styles.brandMeta}>
            {sneaker.brand.toUpperCase()} â€¢ Terkonfirmasi Rilis Resmi {sneaker.releaseYear}
          </Text>
          <Text style={styles.title}>{sneaker.name}</Text>
          <Text style={styles.subEdition}>({sneaker.edition || 'Vintage Box Edition'})</Text>

          {/* Product Image Stage */}
          <Card style={styles.imageStage}>
            <View style={styles.imageBadges}>
              <Badge label="Inspeksi 360Â°" variant="neutral" icon="360" />
              <Badge label="1 / 5" variant="obsidian" />
            </View>
            <Image source={{ uri: sneaker.imageUrl }} style={styles.heroImg} resizeMode="contain" />
          </Card>
          <View onLayout={(event) => setListingOffset(event.nativeEvent.layout.y)}>
            <ListingList
              sneakerId={sneaker.id}
              onBought={() => navigation.navigate('PesananTab')}
              onOffer={offerOnListing}
            />
          </View>

          {/* 100% Authenticated Card */}
          <Card style={styles.authCard}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <View style={styles.shieldCircle}>
                <MaterialIcons name="verified-user" size={20} color={COLORS.white} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.authTitle}>100% Terautentikasi Spesialis DutaKicks</Text>
                <Text style={styles.authDesc}>
                  Diperiksa fisik 27 titik keaslian di Authenticator Hub Jakarta sebelum dikirim. Jaminan 200% uang kembali.
                </Text>
              </View>
            </View>
            <View style={styles.tagRow}>
              <Badge label="RFID & UV Match" variant="emerald" icon="qr-code-scanner" />
              <Badge label="Anti-Tamper Tag" variant="neutral" icon="lock" />
            </View>
          </Card>

          {/* Size Grid */}
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Pilih Ukuran</Text>
            <Text style={styles.guideText}>Panduan Ukuran</Text>
          </View>
          <View style={styles.sizeGrid}>
            {sneaker.sizes.map((sz) => {
              const active = chosenSize?.eu === sz.eu;
              return (
                <TouchableOpacity
                  key={sz.eu}
                  onPress={() => setChosenSize(sz)}
                  style={[styles.sizeBox, active && styles.sizeBoxActive]}
                >
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Text style={styles.sizeLabel}>
                      {sz.eu} / {sz.us}
                    </Text>
                    {active ? (
                      <MaterialIcons name="check-circle" size={14} color={COLORS.obsidian} />
                    ) : null}
                  </View>
                  <Text
                    style={[
                      styles.sizePrice,
                      sz.bidOnly && { color: COLORS.crimson },
                    ]}
                  >
                    {sz.bidOnly ? 'Tawar Saja' : formatRp(sz.askPrice)}
                  </Text>
                  {sz.tag === 'Termurah' ? (
                    <View style={styles.crimsonMini}>
                      <Text style={styles.crimsonMiniText}>Termurah</Text>
                    </View>
                  ) : null}
                  {sz.readyShip ? (
                    <View style={styles.mintMini}>
                      <Text style={styles.mintMiniText}>âš¡ Siap Kirim</Text>
                    </View>
                  ) : (
                    <Text style={styles.sizeStock}>
                      {sz.bidOnly ? 'Bid Only' : sz.tag || `${sz.stock} pasang`}
                    </Text>
                  )}
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Transparansi Pasar & Data Riil */}
          <Card style={{ marginTop: 16 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
              <Text style={styles.sectionTitle}>Transparansi Pasar & Data Riil</Text>
              <Badge label="Live Exchange" variant="emerald" />
            </View>
            <View style={styles.marketRow}>
              <Text style={styles.statLabel}>Rentang Harga (30 Hari)</Text>
              <Text style={styles.statBold}>{formatRp(buyPrice)} â€“ Rp 3.100.000</Text>
            </View>
            <View style={styles.marketRow}>
              <Text style={styles.statLabel}>Tawaran Tertinggi Saat Ini (4 penawar)</Text>
              <Text style={[styles.statBold, { color: COLORS.crimson }]}>{formatRp(sneaker.highestBid)}</Text>
            </View>
            <View style={styles.marketRow}>
              <Text style={styles.statLabel}>Harga Ritel Awal (-15% Under Retail)</Text>
              <Text style={styles.statBold}>Rp 2.899.000</Text>
            </View>
          </Card>
        </View>
      </ScrollView>

      {/* Sticky Bottom CTA */}
      <View style={styles.stickyBottom}>
        <TouchableOpacity
          activeOpacity={0.85}
          onPress={viewListings}
          style={styles.buyCta}
        >
          <Text style={styles.buyCtaTitle}>Pilih listing penjual</Text>
          <Text style={styles.buyCtaSub}>Beli langsung atau tawar harga</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.canvas },
  simStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginHorizontal: 16,
    marginTop: 12,
    padding: 10,
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.borderDefault,
  },
  simLabel: { fontFamily: FONTS.bodySemiBold, fontSize: 11, color: COLORS.crimson, flex: 1 },
  simBtnDark: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.obsidian,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: RADIUS.md,
  },
  simBtnDarkText: { fontFamily: FONTS.displayBold, fontSize: 11, color: COLORS.white },
  simBtnLight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.emeraldSoft,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: RADIUS.md,
  },
  simBtnLightText: { fontFamily: FONTS.displayBold, fontSize: 11, color: COLORS.emeraldDark },
  body: { padding: 16 },
  skuRow: { flexDirection: 'row', gap: 8, marginBottom: 8 },
  brandMeta: { fontFamily: FONTS.bodySemiBold, fontSize: 11, color: COLORS.crimson },
  title: { fontFamily: FONTS.displayExtraBold, fontSize: 20, color: COLORS.textDark, marginTop: 2 },
  subEdition: { fontFamily: FONTS.bodyRegular, fontSize: 13, color: COLORS.textSubtle, marginBottom: 12 },
  imageStage: { padding: 14, marginBottom: 12 },
  imageBadges: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  heroImg: { width: '100%', height: 195 },
  authCard: { borderColor: '#A7F3D0', backgroundColor: '#ECFDF5', marginBottom: 16 },
  shieldCircle: {
    width: 36,
    height: 36,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.emerald,
    alignItems: 'center',
    justifyContent: 'center',
  },
  authTitle: { fontFamily: FONTS.displayBold, fontSize: 13, color: COLORS.emeraldDark },
  authDesc: { fontFamily: FONTS.bodyRegular, fontSize: 11, color: '#065F46', lineHeight: 16, marginTop: 2 },
  tagRow: { flexDirection: 'row', gap: 8, marginTop: 10 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  sectionTitle: { fontFamily: FONTS.displayBold, fontSize: 15, color: COLORS.textDark },
  guideText: { fontFamily: FONTS.bodySemiBold, fontSize: 12, color: COLORS.crimson },
  sizeGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  sizeBox: {
    width: '31.5%',
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.borderDefault,
    padding: 10,
  },
  sizeBoxActive: { borderWidth: 2, borderColor: COLORS.obsidian },
  sizeLabel: { fontFamily: FONTS.displayBold, fontSize: 12, color: COLORS.textDark },
  sizePrice: {
    fontFamily: FONTS.displayExtraBold,
    fontSize: 12,
    color: COLORS.textDark,
    marginTop: 4,
    fontVariant: ['tabular-nums'],
  },
  crimsonMini: {
    backgroundColor: COLORS.crimson,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    alignSelf: 'flex-start',
    marginTop: 4,
  },
  crimsonMiniText: { fontFamily: FONTS.displayBold, fontSize: 9, color: COLORS.white },
  mintMini: {
    backgroundColor: COLORS.emeraldSoft,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    alignSelf: 'flex-start',
    marginTop: 4,
  },
  mintMiniText: { fontFamily: FONTS.displayBold, fontSize: 9, color: COLORS.emeraldDark },
  sizeStock: { fontFamily: FONTS.bodyRegular, fontSize: 10, color: COLORS.textSubtle, marginTop: 4 },
  marketRow: {
    backgroundColor: COLORS.canvas,
    padding: 10,
    borderRadius: RADIUS.md,
    marginBottom: 8,
  },
  statLabel: { fontFamily: FONTS.bodyRegular, fontSize: 11, color: COLORS.textSubtle },
  statBold: { fontFamily: FONTS.displayBold, fontSize: 13, color: COLORS.textDark, marginTop: 2 },
  stickyBottom: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    gap: 10,
    padding: 14,
    paddingBottom: 22,
    backgroundColor: COLORS.white,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderDefault,
  },
  buyCta: {
    flex: 1,
    backgroundColor: COLORS.obsidian,
    borderRadius: RADIUS.lg,
    paddingVertical: 10,
    paddingHorizontal: 12,
    alignItems: 'center',
  },
  buyCtaTitle: { fontFamily: FONTS.displayExtraBold, fontSize: 12, color: COLORS.white },
  buyCtaSub: { fontFamily: FONTS.bodySemiBold, fontSize: 10, color: COLORS.emeraldBright },
});
