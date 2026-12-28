import React, { useCallback, useRef, useState } from 'react';
import {
  Alert,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { Card, HeaderBar } from '../../components/UI';
import ListingList from '../../components/ListingList';
import { useApp } from '../../context/AppContext';
import { supabase } from '../../lib/supabase';
import { COLORS, FONTS, RADIUS, formatRp } from '../../theme/tokens';

function sizeValue(value, unit) {
  return String(value ?? '').replace(new RegExp(`^${unit}\\s*`, 'i'), '').trim();
}

function formatSize(value, unit) {
  return `${unit} ${sizeValue(value, unit) || '-'}`;
}

export default function ProductDetailScreen({ route, navigation }) {
  const { sneakers, selectedSize, user } = useApp();
  const sneaker = route?.params?.sneaker || sneakers[0];
  const [chosenSize, setChosenSize] = useState(
    sneaker.sizes.find((size) => size.eu === selectedSize) || sneaker.sizes[0]
  );
  const [sizeDropdownOpen, setSizeDropdownOpen] = useState(false);
  const [listingMode, setListingMode] = useState(null);
  const [wishlistSaved, setWishlistSaved] = useState(false);
  const [wishlistBusy, setWishlistBusy] = useState(false);
  const scrollRef = useRef(null);
  const scrollToListings = useRef(false);
  const isActiveBuyer = Boolean(user && !user.isDemo && user.role === 'buyer');

  useFocusEffect(useCallback(() => {
    let active = true;
    async function loadWishlistState() {
      if (!supabase || !isActiveBuyer) {
        setWishlistSaved(false);
        return;
      }
      const { data: profileId } = await supabase.rpc('current_dk_profile_id');
      if (!profileId) return;
      const { data } = await supabase
        .from('buyer_wishlist')
        .select('sneaker_id')
        .eq('profile_id', profileId)
        .eq('sneaker_id', sneaker.id)
        .maybeSingle();
      if (active) setWishlistSaved(Boolean(data));
    }
    loadWishlistState();
    return () => { active = false; };
  }, [sneaker.id, isActiveBuyer]));

  async function toggleWishlist() {
    if (!supabase || !user || user.isDemo || user.role !== 'buyer') {
      Alert.alert('Wishlist perlu akun pembeli', 'Masuk dengan akun pembeli aktif untuk menyimpan produk ke wishlist.');
      return;
    }
    if (wishlistBusy) return;
    setWishlistBusy(true);
    const { data: profileId, error: profileError } = await supabase.rpc('current_dk_profile_id');
    if (profileError || !profileId) {
      setWishlistBusy(false);
      Alert.alert('Wishlist belum diperbarui', profileError?.message || 'Profil pembeli tidak ditemukan.');
      return;
    }
    const result = wishlistSaved
      ? await supabase.from('buyer_wishlist').delete().eq('profile_id', profileId).eq('sneaker_id', sneaker.id)
      : await supabase.from('buyer_wishlist').insert({ profile_id: profileId, sneaker_id: sneaker.id });
    setWishlistBusy(false);
    if (result.error) {
      Alert.alert('Wishlist belum diperbarui', result.error.message);
      return;
    }
    setWishlistSaved((previous) => !previous);
  }

  function showListings(mode) {
    setSizeDropdownOpen(false);
    if (listingMode) {
      setListingMode(mode);
      scrollRef.current?.scrollToEnd({ animated: true });
      return;
    }
    scrollToListings.current = true;
    setListingMode(mode);
  }

  function handleListingLayout(event) {
    if (!scrollToListings.current) return;
    scrollToListings.current = false;
    scrollRef.current?.scrollTo({
      y: event.nativeEvent.layout.y,
      animated: true,
    });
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
        subtitle="Pilih varian dan ukuran"
        onBack={() => navigation.goBack()}
        rightIcon={user?.role === 'buyer' ? wishlistSaved ? 'favorite' : 'favorite-border' : undefined}
        onRightPress={toggleWishlist}
      />

      <ScrollView
        ref={scrollRef}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.body}>
          <Card style={styles.imageStage}>
            <Image
              source={{ uri: sneaker.imageUrl }}
              style={styles.heroImage}
              resizeMode="contain"
              accessibilityLabel={`Foto ${sneaker.name}`}
            />
          </Card>

          <Text style={styles.brand}>{sneaker.brand}</Text>
          <Text style={styles.productName}>{sneaker.name}</Text>
          <Text style={styles.variant}>
            Varian: {sneaker.edition || 'Standar'}
          </Text>

          <View style={styles.sizeSection}>
            <Text style={styles.sectionTitle}>Ukuran sepatu</Text>
            <TouchableOpacity
              onPress={() => setSizeDropdownOpen((isOpen) => !isOpen)}
              style={styles.sizeDropdownButton}
              accessibilityRole="button"
              accessibilityState={{ expanded: sizeDropdownOpen }}
              accessibilityLabel={
                chosenSize
                  ? `Ukuran terpilih ${formatSize(chosenSize.eu, 'EU')}, ${formatSize(chosenSize.us, 'US')}`
                  : 'Pilih ukuran sepatu'
              }
            >
              <Text style={styles.selectedSize}>
                {chosenSize
                  ? `${formatSize(chosenSize.eu, 'EU')} / ${formatSize(chosenSize.us, 'US')}`
                  : 'Pilih ukuran'}
              </Text>
              <MaterialIcons
                name={sizeDropdownOpen ? 'keyboard-arrow-up' : 'keyboard-arrow-down'}
                size={22}
                color={COLORS.textDark}
              />
            </TouchableOpacity>

            {sizeDropdownOpen ? (
              <View style={styles.sizeTable}>
                <View style={[styles.sizeTableRow, styles.sizeTableHeader]}>
                  <Text style={[styles.sizeCell, styles.sizeHeaderText]}>EU</Text>
                  <Text style={[styles.sizeCell, styles.sizeHeaderText]}>US</Text>
                  <Text style={[styles.sizeCell, styles.sizeHeaderText]}>UK</Text>
                  <Text style={[styles.sizeCell, styles.sizeHeaderText]}>CM</Text>
                  <Text style={[styles.priceCell, styles.sizeHeaderText]}>Harga</Text>
                </View>
                {sneaker.sizes.map((size) => {
                  const isSelected = chosenSize?.eu === size.eu;
                  const price = size.bidOnly || size.askPrice == null
                    ? 'Tawar'
                    : formatRp(size.askPrice);
                  return (
                    <TouchableOpacity
                      key={size.eu}
                      onPress={() => {
                        setChosenSize(size);
                        setSizeDropdownOpen(false);
                        setListingMode(null);
                      }}
                      style={[
                        styles.sizeTableRow,
                        isSelected && styles.sizeTableRowSelected,
                      ]}
                      accessibilityRole="button"
                      accessibilityState={{ selected: isSelected }}
                      accessibilityLabel={`${formatSize(size.eu, 'EU')}, ${formatSize(size.us, 'US')}, harga ${price}`}
                    >
                      <Text style={[styles.sizeCell, styles.sizeValue]}>
                        {sizeValue(size.eu, 'EU') || '-'}
                      </Text>
                      <Text style={[styles.sizeCell, styles.sizeValue]}>
                        {sizeValue(size.us, 'US') || '-'}
                      </Text>
                      <Text style={[styles.sizeCell, styles.sizeValue]}>{size.uk || '-'}</Text>
                      <Text style={[styles.sizeCell, styles.sizeValue]}>{size.cm || '-'}</Text>
                      <Text style={[styles.priceCell, styles.sizeValue]}>{price}</Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            ) : null}
          </View>
        </View>

        {listingMode ? (
          <View
            onLayout={handleListingLayout}
            style={styles.listings}
          >
            <ListingList
              sneakerId={sneaker.id}
              selectedSize={chosenSize?.eu}
              actionMode={listingMode}
              onBought={() => navigation.navigate('PesananTab')}
              onOffer={offerOnListing}
            />
          </View>
        ) : null}
      </ScrollView>

      <View style={styles.stickyBottom}>
        <TouchableOpacity
          activeOpacity={0.85}
          onPress={() => showListings('buy')}
          disabled={!chosenSize}
          style={[styles.actionButton, styles.buyButton, !chosenSize && styles.disabledButton]}
          accessibilityRole="button"
        >
          <Text style={styles.buyButtonText}>Beli</Text>
        </TouchableOpacity>
        <TouchableOpacity
          activeOpacity={0.85}
          onPress={() => showListings('bid')}
          disabled={!chosenSize}
          style={[styles.actionButton, styles.offerButton, !chosenSize && styles.disabledButton]}
          accessibilityRole="button"
        >
          <Text style={styles.offerButtonText}>Tawar</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.canvas },
  scrollContent: { paddingBottom: 110 },
  body: { padding: 16 },
  imageStage: { padding: 12, marginBottom: 14 },
  heroImage: { width: '100%', height: 250 },
  brand: {
    fontFamily: FONTS.bodySemiBold,
    fontSize: 12,
    color: COLORS.crimson,
    textTransform: 'uppercase',
  },
  productName: {
    marginTop: 3,
    fontFamily: FONTS.displayExtraBold,
    fontSize: 21,
    color: COLORS.textDark,
  },
  variant: {
    marginTop: 4,
    fontFamily: FONTS.bodyRegular,
    fontSize: 13,
    color: COLORS.textSubtle,
  },
  sizeSection: { marginTop: 22 },
  sectionTitle: {
    marginBottom: 8,
    fontFamily: FONTS.displayBold,
    fontSize: 15,
    color: COLORS.textDark,
  },
  sizeDropdownButton: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: COLORS.borderDefault,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.white,
  },
  selectedSize: {
    fontFamily: FONTS.bodySemiBold,
    fontSize: 13,
    color: COLORS.textDark,
  },
  sizeTable: {
    marginTop: 8,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: COLORS.borderDefault,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.white,
  },
  sizeTableRow: {
    minHeight: 42,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderDefault,
  },
  sizeTableHeader: { backgroundColor: COLORS.canvas },
  sizeTableRowSelected: { backgroundColor: COLORS.crimsonSoft },
  sizeCell: { flex: 1, textAlign: 'center' },
  priceCell: { flex: 1.8, textAlign: 'right' },
  sizeHeaderText: {
    fontFamily: FONTS.bodySemiBold,
    fontSize: 10,
    color: COLORS.textSubtle,
  },
  sizeValue: {
    fontFamily: FONTS.bodyMedium,
    fontSize: 11,
    color: COLORS.textDark,
  },
  listings: { paddingHorizontal: 16 },
  stickyBottom: {
    position: 'absolute',
    right: 0,
    bottom: 0,
    left: 0,
    flexDirection: 'row',
    gap: 10,
    padding: 14,
    paddingBottom: 22,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderDefault,
    backgroundColor: COLORS.white,
  },
  actionButton: {
    minHeight: 46,
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: RADIUS.lg,
  },
  buyButton: { backgroundColor: COLORS.obsidian },
  offerButton: {
    borderWidth: 1,
    borderColor: COLORS.obsidian,
    backgroundColor: COLORS.white,
  },
  buyButtonText: {
    fontFamily: FONTS.displayBold,
    fontSize: 14,
    color: COLORS.white,
  },
  offerButtonText: {
    fontFamily: FONTS.displayBold,
    fontSize: 14,
    color: COLORS.obsidian,
  },
  disabledButton: { opacity: 0.5 },
});
