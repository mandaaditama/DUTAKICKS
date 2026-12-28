import React, { useCallback, useMemo, useState } from 'react';
import {
  Alert,
  ActivityIndicator,
  FlatList,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { MaterialIcons } from '@expo/vector-icons';
import { Card, HeaderBar } from '../../components/UI';
import { useApp } from '../../context/AppContext';
import { supabase } from '../../lib/supabase';
import { COLORS, FONTS, RADIUS, formatRp } from '../../theme/tokens';

export default function CatalogHomeScreen({ navigation }) {
  const { user } = useApp();
  const [items, setItems] = useState([]);
  const [wishlistIds, setWishlistIds] = useState([]);
  const [pesan, setPesan] = useState('Memuat...');
  const [loading, setLoading] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [selectedBrand, setSelectedBrand] = useState(null);
  const [sortOrder, setSortOrder] = useState('asc');
  const isBuyer = user?.role === 'buyer';

  const brands = useMemo(
    () => [...new Set(items.map((item) => item.brand).filter(Boolean))]
      .sort((first, second) => first.localeCompare(second)),
    [items]
  );
  const visibleItems = useMemo(() => {
    const query = searchText.trim().toLowerCase();
    return items
      .filter((item) => !selectedBrand || item.brand === selectedBrand)
      .filter((item) => (
        !query
        || `${item.name} ${item.brand} ${item.sku}`.toLowerCase().includes(query)
      ))
      .sort((first, second) => (
        sortOrder === 'asc'
          ? first.lowestAsk - second.lowestAsk
          : second.lowestAsk - first.lowestAsk
      ));
  }, [items, searchText, selectedBrand, sortOrder]);

  const load = useCallback(async () => {
    if (!supabase) {
      setLoading(false);
      setItems([]);
      setSelectedBrand(null);
      setPesan('Supabase belum dikonfigurasi.');
      return;
    }

    setLoading(true);
    const { data: listings, error: listingError } = await supabase
      .from('dk_listings')
      .select('sneaker_id,eu_size,us_size,price')
      .eq('status', 'available')
      .order('price');
    if (listingError) {
      setLoading(false);
      setItems([]);
      setSelectedBrand(null);
      setPesan(listingError.message);
      return;
    }

    const lowestPriceBySneaker = new Map();
    const listedSizesBySneaker = new Map();
    (listings || []).forEach(({ sneaker_id, eu_size, us_size, price }) => {
      const currentPrice = lowestPriceBySneaker.get(sneaker_id);
      const listingPrice = Number(price);
      if (currentPrice === undefined || listingPrice < currentPrice) {
        lowestPriceBySneaker.set(sneaker_id, listingPrice);
      }

      const sizes = listedSizesBySneaker.get(sneaker_id) || new Map();
      const currentSize = sizes.get(eu_size);
      if (!currentSize) {
        sizes.set(eu_size, {
          eu: eu_size,
          us: us_size,
          askPrice: listingPrice,
          stock: 1,
        });
      } else {
        currentSize.stock += 1;
        if (listingPrice < currentSize.askPrice) {
          currentSize.askPrice = listingPrice;
        }
      }
      listedSizesBySneaker.set(sneaker_id, sizes);
    });

    const sneakerIds = [...lowestPriceBySneaker.keys()];
    if (sneakerIds.length === 0) {
      setLoading(false);
      setItems([]);
      setSelectedBrand(null);
      setPesan('Belum ada sepatu yang dijual.');
      return;
    }

    const [sneakerResult, sizeResult] = await Promise.all([
      supabase
        .from('sneakers')
        .select('id,sku,brand,name,edition,condition,release_year,image_url,highest_bid,last_sale')
        .in('id', sneakerIds),
      supabase
        .from('sneaker_sizes')
        .select('sneaker_id,eu_size,uk_size,cm_size')
        .in('sneaker_id', sneakerIds),
    ]);
    setLoading(false);
    if (sneakerResult.error || sizeResult.error) {
      setItems([]);
      setSelectedBrand(null);
      setPesan(sneakerResult.error?.message || sizeResult.error.message);
      return;
    }

    const sizeDetailsBySneaker = new Map();
    (sizeResult.data || []).forEach((size) => {
      const sizes = sizeDetailsBySneaker.get(size.sneaker_id) || new Map();
      sizes.set(size.eu_size, size);
      sizeDetailsBySneaker.set(size.sneaker_id, sizes);
    });

    const sizesBySneaker = new Map();
    listedSizesBySneaker.forEach((listedSizes, sneakerId) => {
      const sizeDetails = sizeDetailsBySneaker.get(sneakerId) || new Map();
      const sizes = [...listedSizes.values()]
        .map((size) => {
          const details = sizeDetails.get(size.eu);
          return {
            ...size,
            uk: details?.uk_size || null,
            cm: details?.cm_size || null,
            bidOnly: false,
          };
        })
        .sort((first, second) => (
          Number(String(first.eu).replace(/^EU\s*/i, ''))
          - Number(String(second.eu).replace(/^EU\s*/i, ''))
        ));
      sizesBySneaker.set(sneakerId, sizes);
    });

    const products = (sneakerResult.data || [])
      .map((sneaker) => ({
        id: sneaker.id,
        sku: sneaker.sku,
        brand: sneaker.brand,
        name: sneaker.name,
        edition: sneaker.edition,
        condition: sneaker.condition,
        releaseYear: sneaker.release_year,
        imageUrl: sneaker.image_url,
        lowestAsk: lowestPriceBySneaker.get(sneaker.id),
        highestBid: Number(sneaker.highest_bid),
        lastSale: Number(sneaker.last_sale),
        sizes: sizesBySneaker.get(sneaker.id) || [],
      }))
      .sort((a, b) => a.lowestAsk - b.lowestAsk);
    setItems(products);
    setPesan(products.length ? '' : 'Belum ada sepatu yang dijual.');
  }, []);

  const loadWishlist = useCallback(async () => {
    if (!supabase || !isBuyer || user?.isDemo) {
      setWishlistIds([]);
      return;
    }
    const { data, error } = await supabase.from('buyer_wishlist').select('sneaker_id');
    if (!error) setWishlistIds((data || []).map((row) => row.sneaker_id));
  }, [isBuyer, user?.isDemo]);

  useFocusEffect(useCallback(() => {
    load();
    loadWishlist();
  }, [load, loadWishlist]));

  async function toggleWishlist(sneaker) {
    if (!supabase || !user || user.isDemo) {
      Alert.alert('Wishlist perlu akun aktif', 'Masuk dengan akun pembeli aktif agar wishlist tersimpan.');
      return;
    }
    const isSaved = wishlistIds.includes(sneaker.id);
    const { data: profileId, error: profileError } = await supabase.rpc('current_dk_profile_id');
    if (profileError || !profileId) {
      Alert.alert('Wishlist belum diperbarui', profileError?.message || 'Profil pembeli tidak ditemukan.');
      return;
    }
    const result = isSaved
      ? await supabase.from('buyer_wishlist').delete().eq('profile_id', profileId).eq('sneaker_id', sneaker.id)
      : await supabase.from('buyer_wishlist').insert({ profile_id: profileId, sneaker_id: sneaker.id });
    if (result.error) {
      Alert.alert('Wishlist belum diperbarui', result.error.message);
      return;
    }
    setWishlistIds((previous) => isSaved ? previous.filter((id) => id !== sneaker.id) : [...previous, sneaker.id]);
  }

  return (
    <View style={styles.container}>
      <HeaderBar title="DutaKicks" showBrandMark={false} />
      <View style={styles.controls}>
        <Text style={styles.pageTitle}>Katalog Sepatu</Text>
        <Text style={styles.subtitle}>Temukan sepatu dari listing penjual.</Text>

        <View style={styles.searchWrap}>
          <MaterialIcons name="search" size={21} color={COLORS.textSubtle} />
          <TextInput
            value={searchText}
            onChangeText={setSearchText}
            placeholder="Cari nama, brand, atau SKU"
            placeholderTextColor={COLORS.textSubtle}
            style={styles.searchInput}
            returnKeyType="search"
            accessibilityLabel="Cari produk berdasarkan nama, brand, atau SKU"
          />
          {searchText ? (
            <TouchableOpacity
              onPress={() => setSearchText('')}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel="Hapus pencarian"
            >
              <MaterialIcons name="close" size={19} color={COLORS.textSubtle} />
            </TouchableOpacity>
          ) : null}
        </View>

        <View style={styles.filterHeading}>
          <Text style={styles.filterLabel}>Brand</Text>
          <Text style={styles.resultCount}>{visibleItems.length} produk</Text>
        </View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.brandFilters}
        >
          <TouchableOpacity
            onPress={() => setSelectedBrand(null)}
            style={[styles.brandChip, !selectedBrand && styles.brandChipActive]}
            accessibilityRole="button"
            accessibilityState={{ selected: !selectedBrand }}
          >
            <Text style={[styles.brandChipText, !selectedBrand && styles.brandChipTextActive]}>
              Semua
            </Text>
          </TouchableOpacity>
          {brands.map((brand) => {
            const active = selectedBrand === brand;
            return (
              <TouchableOpacity
                key={brand}
                onPress={() => setSelectedBrand(active ? null : brand)}
                style={[styles.brandChip, active && styles.brandChipActive]}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
              >
                <Text style={[styles.brandChipText, active && styles.brandChipTextActive]}>
                  {brand}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        <View style={styles.sortRow}>
          <Text style={styles.filterLabel}>Urutkan harga</Text>
          {[
            { label: 'Termurah', value: 'asc' },
            { label: 'Termahal', value: 'desc' },
          ].map((option) => {
            const active = sortOrder === option.value;
            return (
              <TouchableOpacity
                key={option.value}
                onPress={() => setSortOrder(option.value)}
                style={[styles.sortChip, active && styles.sortChipActive]}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
              >
                <Text style={[styles.sortChipText, active && styles.sortChipTextActive]}>
                  {option.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      <FlatList
        data={visibleItems}
        keyExtractor={(s) => s.id}
        refreshing={loading}
        onRefresh={load}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={(
          <View style={styles.emptyState}>
            {loading ? <ActivityIndicator color={COLORS.crimson} /> : null}
            <Text style={styles.emptyText}>
              {loading
                ? 'Memuat katalog...'
                : items.length === 0
                  ? pesan
                  : 'Tidak ada produk yang cocok dengan pencarian atau filter.'}
            </Text>
            {!loading && items.length > 0 ? (
              <TouchableOpacity
                onPress={() => {
                  setSearchText('');
                  setSelectedBrand(null);
                }}
                accessibilityRole="button"
              >
                <Text style={styles.clearFilters}>Hapus pencarian dan filter</Text>
              </TouchableOpacity>
            ) : null}
          </View>
        )}
        renderItem={({ item }) => {
          const isSaved = wishlistIds.includes(item.id);
          return (
            <Card style={styles.productCard}>
              <TouchableOpacity
                onPress={() => navigation.navigate('DetailProduk', { sneaker: item })}
                activeOpacity={0.85}
                accessibilityRole="button"
                accessibilityLabel={`Lihat ${item.name}, mulai ${formatRp(item.lowestAsk)}`}
              >
              <Image source={{ uri: item.imageUrl }} style={styles.productImage} resizeMode="contain" />
              <Text style={styles.brandName}>{item.brand}</Text>
              <Text style={styles.productName} numberOfLines={2}>{item.name}</Text>
              <Text style={styles.startingPrice}>Mulai {formatRp(item.lowestAsk)}</Text>
              </TouchableOpacity>
              {isBuyer ? (
                <TouchableOpacity
                  onPress={() => toggleWishlist(item)}
                  style={styles.favoriteButton}
                  accessibilityRole="button"
                  accessibilityLabel={isSaved ? `Hapus ${item.name} dari wishlist` : `Simpan ${item.name} ke wishlist`}
                >
                  <MaterialIcons name={isSaved ? 'favorite' : 'favorite-border'} size={21} color={isSaved ? COLORS.crimson : COLORS.textDark} />
                </TouchableOpacity>
              ) : null}
            </Card>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.canvas },
  controls: { paddingHorizontal: 16, paddingTop: 12 },
  pageTitle: { fontFamily: FONTS.displayBold, fontSize: 22, color: COLORS.textDark },
  subtitle: { marginTop: 3, fontFamily: FONTS.bodyRegular, fontSize: 12, color: COLORS.textSubtle },
  searchWrap: {
    minHeight: 46,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 12,
    marginTop: 14,
    borderWidth: 1,
    borderColor: COLORS.borderDefault,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.white,
  },
  searchInput: { flex: 1, padding: 0, fontFamily: FONTS.bodyRegular, fontSize: 13, color: COLORS.textDark },
  filterHeading: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 14 },
  filterLabel: { fontFamily: FONTS.bodySemiBold, fontSize: 12, color: COLORS.textDark },
  resultCount: { fontFamily: FONTS.bodyRegular, fontSize: 11, color: COLORS.textSubtle },
  brandFilters: { gap: 8, paddingVertical: 9 },
  brandChip: {
    paddingHorizontal: 13,
    paddingVertical: 7,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    borderColor: COLORS.borderDefault,
    backgroundColor: COLORS.white,
  },
  brandChipActive: { backgroundColor: COLORS.obsidian, borderColor: COLORS.obsidian },
  brandChipText: { fontFamily: FONTS.bodyMedium, fontSize: 11, color: COLORS.textSubtle },
  brandChipTextActive: { color: COLORS.white },
  sortRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 },
  sortChip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: COLORS.borderDefault,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.white,
  },
  sortChipActive: { borderColor: COLORS.crimson, backgroundColor: COLORS.crimsonSoft },
  sortChipText: { fontFamily: FONTS.bodyMedium, fontSize: 10, color: COLORS.textSubtle },
  sortChipTextActive: { fontFamily: FONTS.bodySemiBold, color: COLORS.crimsonDark },
  listContent: { paddingHorizontal: 16, paddingBottom: 16, flexGrow: 1 },
  emptyState: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 24 },
  emptyText: { marginTop: 10, fontFamily: FONTS.bodyRegular, fontSize: 13, color: COLORS.textSubtle, textAlign: 'center' },
  clearFilters: { marginTop: 12, fontFamily: FONTS.bodySemiBold, fontSize: 12, color: COLORS.crimson },
  productCard: { position: 'relative', marginBottom: 12, padding: 12 },
  favoriteButton: { position: 'absolute', top: 12, right: 12, width: 38, height: 38, borderRadius: RADIUS.full, backgroundColor: COLORS.white, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: COLORS.borderLight },
  productImage: { width: '100%', height: 150 },
  brandName: { marginTop: 6, fontFamily: FONTS.bodySemiBold, fontSize: 10, color: COLORS.crimson },
  productName: { marginTop: 3, fontFamily: FONTS.displayBold, fontSize: 14, lineHeight: 20, color: COLORS.textDark },
  startingPrice: { marginTop: 7, fontFamily: FONTS.bodySemiBold, fontSize: 12, color: COLORS.textSubtle },
});
