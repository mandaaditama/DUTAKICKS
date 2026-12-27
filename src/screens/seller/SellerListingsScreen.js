import React, { useCallback, useState } from 'react';
import {
  Alert,
  Image,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { MaterialIcons } from '@expo/vector-icons';
import { Badge, Card, HeaderBar, OutlineButton, PriceText, PrimaryButton } from '../../components/UI';
import { useApp } from '../../context/AppContext';
import { supabase } from '../../lib/supabase';
import { COLORS, FONTS, RADIUS } from '../../theme/tokens';

export default function SellerListingsScreen({ navigation }) {
  const { user } = useApp();
  const userId = user?.id;
  const [items, setItems] = useState([]);
  const [offers, setOffers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);
  const [listingToDelete, setListingToDelete] = useState(null);
  const [deleteError, setDeleteError] = useState('');
  const [filter, setFilter] = useState('Semua');
  const [activeSection, setActiveSection] = useState('listings');
  const [menuVisible, setMenuVisible] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const load = useCallback(async () => {
    if (!supabase || !user?.id) {
      setLoading(false);
      Alert.alert('Tidak dapat memuat', 'Akun penjual harus terhubung ke Supabase.');
      return;
    }
    setLoading(true);
    const { data: profileId, error: profileError } = await supabase.rpc('current_dk_profile_id');
    if (profileError) {
      setLoading(false);
      Alert.alert('Gagal memuat profil penjual', profileError.message);
      return;
    }
    if (!profileId) {
      setLoading(false);
      Alert.alert('Gagal memuat profil penjual', 'Profil penjual tidak ditemukan. Silakan masuk kembali.');
      return;
    }

    const { data: listingRows, error: listingError } = await supabase
      .from('dk_listings')
      .select('id,sneaker_id,eu_size,us_size,price,status,created_at,item_condition,box_condition,box_image_url,sneakers(name,image_url,sku)')
      .eq('seller_id', profileId)
      .neq('status', 'draft')
      .neq('status', 'withdrawn')
      .order('created_at', { ascending: false });
    if (listingError) {
      setLoading(false);
      Alert.alert('Gagal memuat barang', listingError.message);
      return;
    }
    const listingIds = (listingRows || []).map((listing) => listing.id);
    let offerRows = [];
    if (listingIds.length) {
      const { data, error } = await supabase
        .from('bids')
        .select('id,bid_code,listing_id,amount,eu_size,created_at')
        .in('listing_id', listingIds)
        .eq('status', 'active')
        .order('created_at', { ascending: false });
      if (error) {
        setLoading(false);
        Alert.alert('Gagal memuat tawaran', error.message);
        return;
      }
      offerRows = data || [];
    }

    setItems(listingRows || []);
    setOffers(offerRows.map((offer) => ({
      ...offer,
      listing: (listingRows || []).find((listing) => listing.id === offer.listing_id),
    })));
    setLoading(false);
  }, [user]);

  useFocusEffect(useCallback(() => {
    setFilter('all');
    load();
    if (!supabase || !userId) return undefined;

    const channel = supabase
      .channel(`seller-marketplace-${userId}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'bids' }, () => load())
      .on('postgres_changes', { event: '*', schema: 'public', table: 'dk_listings' }, () => load())
      .subscribe((status) => {
        if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
          Alert.alert(
            'Pembaruan langsung terputus',
            'Tawaran dan listing akan dimuat ulang saat halaman dibuka kembali.'
          );
        }
      });

    return () => {
      supabase.removeChannel(channel);
    };
  }, [load, userId]));

  async function respondToOffer(action, offerId) {
    setBusyId(offerId);
    try {
      if (!supabase) throw new Error('Supabase belum dikonfigurasi.');
      const { error } = await supabase.rpc(action, { p_bid: offerId });
      if (error) throw error;
      await load();
      Alert.alert(
        action === 'accept_listing_offer' ? 'Penawaran diterima' : 'Penawaran ditolak',
        action === 'accept_listing_offer'
          ? 'Pesanan baru sudah dibuat dan pembeli akan melihat status diterima.'
          : 'Pembeli akan melihat status penawaran ditolak.'
      );
    } catch (error) {
      Alert.alert('Tindakan gagal', error?.message || 'Silakan coba lagi.');
    } finally {
      setBusyId(null);
    }
  }

  function confirmDelete(listing) {
    setDeleteError('');
    setListingToDelete(listing);
  }

  async function deleteListing() {
    if (!listingToDelete) return;
    setBusyId(listingToDelete.id);
    setDeleteError('');
    try {
      const { error } = await supabase.rpc('withdraw_listing', { p_listing: listingToDelete.id });
      if (error) throw error;
      setItems((current) => current.filter((listing) => listing.id !== listingToDelete.id));
      setOffers((current) => current.filter((offer) => offer.listing_id !== listingToDelete.id));
      setListingToDelete(null);
    } catch (error) {
      setDeleteError(error.message || 'Listing gagal dihapus. Silakan coba lagi.');
    } finally {
      setBusyId(null);
    }
  }

  function renderListingCard(listing) {
    const status = listing.status === 'available'
      ? { label: 'Autentik', variant: 'emerald', icon: 'verified' }
      : listing.status === 'reserved'
        ? { label: 'Menunggu Autentikasi', variant: 'amber', icon: 'schedule' }
        : { label: 'Terjual', variant: 'emerald', icon: 'check-circle' };
    return (
      <Card key={listing.id} style={styles.listingCard}>
        {listing.sneakers?.image_url ? (
          <Image source={{ uri: listing.sneakers.image_url }} style={styles.sneakerPhoto} resizeMode="cover" />
        ) : (
          <View style={styles.sneakerPhotoFallback}>
            <MaterialIcons name="checkroom" size={28} color={COLORS.textSubtle} />
          </View>
        )}
        <View style={styles.listingInfo}>
          <View style={styles.listingTitleRow}>
            <Text style={styles.itemName} numberOfLines={2}>
              {listing.sneakers?.name || listing.sneaker_id}
            </Text>
            {listing.status === 'available' ? (
              <TouchableOpacity
                onPress={() => confirmDelete(listing)}
                disabled={busyId !== null || listingToDelete !== null}
                style={styles.menuAction}
                accessibilityRole="button"
                accessibilityLabel={`Opsi listing ${listing.sneakers?.name || ''}`}
              >
                <MaterialIcons name="more-vert" size={22} color={COLORS.textSubtle} />
              </TouchableOpacity>
            ) : null}
          </View>
          <Text style={styles.meta}>
            Ukuran {listing.eu_size?.replace(/^EU\s*/, '') || '-'} · {listing.item_condition === 'pre_owned' ? 'Bekas' : 'Baru'}
          </Text>
          <PriceText value={listing.price} style={styles.price} />
          <Badge label={status.label} variant={status.variant} icon={status.icon} />
        </View>
      </Card>
    );
  }

  function renderOfferCard(offer) {
    return (
      <Card key={offer.id} style={styles.offerCard}>
        <View style={styles.offerDetails}>
          <Text style={styles.itemName}>{offer.listing?.sneakers?.name || 'Listing'}</Text>
          <Text style={styles.meta}>Ukuran {offer.eu_size} · {offer.bid_code}</Text>
        </View>
        <PriceText value={offer.amount} style={styles.price} />
        <View style={styles.buttons}>
          <PrimaryButton
            title={busyId === offer.id ? 'Memproses...' : 'Terima'}
            disabled={busyId !== null}
            onPress={() => respondToOffer('accept_listing_offer', offer.id)}
            style={styles.button}
          />
          <OutlineButton
            title={busyId === offer.id ? 'Memproses...' : 'Tolak'}
            disabled={busyId !== null}
            onPress={() => respondToOffer('reject_listing_offer', offer.id)}
            style={styles.button}
          />
        </View>
      </Card>
    );
  }

  const filters = [
    { label: 'Semua', value: 'all' },
    { label: 'Menunggu', value: 'reserved' },
    { label: 'Aktif', value: 'available' },
    { label: 'Terjual', value: 'sold' },
  ];
  const normalizedSearch = searchQuery.trim().toLocaleLowerCase('id-ID');
  const visibleItems = items.filter((item) => {
    const matchesFilter = filter === 'all' || item.status === filter;
    const searchableText = [item.sneakers?.name, item.sneakers?.sku, item.eu_size, item.us_size, item.status]
      .filter(Boolean)
      .join(' ')
      .toLocaleLowerCase('id-ID');
    return matchesFilter && (!normalizedSearch || searchableText.includes(normalizedSearch));
  });
  const waitingCount = items.filter((item) => item.status === 'reserved').length;
  const activeCount = items.filter((item) => item.status === 'available').length;

  return (
    <View style={styles.container}>
      <HeaderBar
        title="DutaKicks"
        showBrandMark={false}
        rightIcon="menu"
        onRightPress={() => setMenuVisible(true)}
      />
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.pageTitle}>{activeSection === 'listings' ? 'Barang Saya' : 'Tawaran Masuk'}</Text>
        <Text style={styles.pageSubtitle}>
          {activeSection === 'listings' ? 'Kelola dan cari listing sepatu Anda.' : 'Tinjau dan kelola tawaran untuk listing Anda.'}
        </Text>
        <PrimaryButton
          title="Pasang Jual"
          icon="add"
          onPress={() => navigation.navigate('SellerProTab', { screen: 'SellerFormPasangJual' })}
          style={styles.addButton}
        />

        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <MaterialIcons name="inventory-2" size={30} color={COLORS.crimson} />
            <View style={styles.statText}>
              <Text style={styles.statCount}>{loading ? '—' : String(items.length)}</Text>
              <Text style={styles.statLabel}>Listing Saya</Text>
            </View>
            <MaterialIcons name="shopping-bag" size={36} color="#F6C8D4" />
          </View>
          <View style={styles.statCard}>
            <MaterialIcons name="handshake" size={32} color={COLORS.crimson} />
            <View style={styles.statText}>
              <Text style={styles.statCount}>{loading ? '—' : String(offers.length)}</Text>
              <Text style={styles.statLabel}>Tawaran Masuk</Text>
            </View>
            <MaterialIcons name="shopping-bag" size={36} color="#F6C8D4" />
          </View>
        </View>

        {activeSection === 'listings' ? (
          <>
            <View style={styles.sectionHeading}>
              <Text style={styles.sectionTitle}>Listing Saya</Text>
              <View style={styles.countRow}>
                <Text style={styles.countLabel}>{activeCount} aktif</Text>
                <Text style={styles.countDot}>·</Text>
                <Text style={styles.countLabel}>{waitingCount} menunggu</Text>
              </View>
            </View>
            <View style={styles.searchBox}>
              <MaterialIcons name="search" size={21} color={COLORS.textSubtle} />
              <TextInput
                value={searchQuery}
                onChangeText={setSearchQuery}
                placeholder="Cari nama sepatu, SKU, atau ukuran"
                placeholderTextColor={COLORS.textSubtle}
                style={styles.searchInput}
                returnKeyType="search"
                accessibilityLabel="Cari barang saya"
              />
              {searchQuery ? (
                <TouchableOpacity onPress={() => setSearchQuery('')} accessibilityRole="button" accessibilityLabel="Hapus pencarian">
                  <MaterialIcons name="close" size={20} color={COLORS.textSubtle} />
                </TouchableOpacity>
              ) : null}
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterRow}>
              {filters.map((option) => {
                const selected = filter === option.value;
                return (
                  <TouchableOpacity
                    key={option.value}
                    onPress={() => setFilter(option.value)}
                    style={[styles.filterPill, selected && styles.filterPillActive]}
                    accessibilityRole="button"
                    accessibilityState={{ selected }}
                  >
                    <Text style={[styles.filterText, selected && styles.filterTextActive]}>{option.label}</Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>

            {visibleItems.length === 0 ? (
              <Text style={styles.emptyText}>
                {loading ? 'Memuat barang...' : items.length === 0
                  ? 'Belum ada listing yang dipublikasikan.'
                  : normalizedSearch
                    ? 'Tidak ada listing yang cocok dengan pencarian.'
                  : 'Belum ada listing pada kategori ini.'}
              </Text>
            ) : visibleItems.map(renderListingCard)}
          </>
        ) : (
          <>
            <View style={[styles.sectionHeading, styles.offersHeading]}>
              <Text style={styles.sectionTitle}>Tawaran Masuk</Text>
              <Text style={styles.countLabel}>{offers.length} aktif</Text>
            </View>
            {offers.length === 0 ? (
              <Text style={styles.emptyText}>{loading ? 'Memuat tawaran...' : 'Belum ada tawaran aktif.'}</Text>
            ) : offers.map(renderOfferCard)}
          </>
        )}
      </ScrollView>
      <Modal visible={menuVisible} transparent animationType="fade" onRequestClose={() => setMenuVisible(false)}>
        <View style={styles.menuLayer}>
          <Pressable style={styles.menuBackdrop} onPress={() => setMenuVisible(false)} accessibilityLabel="Tutup menu" />
          <View style={styles.menuPanel}>
            <View style={styles.menuHeader}>
              <Text style={styles.menuTitle}>Menu Penjual</Text>
              <TouchableOpacity onPress={() => setMenuVisible(false)} accessibilityRole="button" accessibilityLabel="Tutup menu">
                <MaterialIcons name="close" size={22} color={COLORS.textDark} />
              </TouchableOpacity>
            </View>
            <TouchableOpacity
              style={[styles.menuItem, activeSection === 'listings' && styles.menuItemActive]}
              onPress={() => { setActiveSection('listings'); setMenuVisible(false); }}
              accessibilityRole="button"
              accessibilityState={{ selected: activeSection === 'listings' }}
            >
              <MaterialIcons name="inventory-2" size={21} color={activeSection === 'listings' ? COLORS.crimson : COLORS.textSubtle} />
              <Text style={[styles.menuItemText, activeSection === 'listings' && styles.menuItemTextActive]}>Listing Saya</Text>
              <Text style={styles.menuCount}>{items.length}</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.menuItem, activeSection === 'offers' && styles.menuItemActive]}
              onPress={() => { setActiveSection('offers'); setMenuVisible(false); }}
              accessibilityRole="button"
              accessibilityState={{ selected: activeSection === 'offers' }}
            >
              <MaterialIcons name="handshake" size={21} color={activeSection === 'offers' ? COLORS.crimson : COLORS.textSubtle} />
              <Text style={[styles.menuItemText, activeSection === 'offers' && styles.menuItemTextActive]}>Tawaran Masuk</Text>
              <Text style={styles.menuCount}>{offers.length}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
      {listingToDelete ? (
        <View style={styles.deleteOverlay}>
          <TouchableOpacity
            style={styles.deleteBackdrop}
            onPress={() => busyId === null && setListingToDelete(null)}
            activeOpacity={1}
            accessibilityRole="button"
            accessibilityLabel="Tutup konfirmasi hapus"
          />
          <View style={styles.deleteDialog} accessibilityViewIsModal>
            <View style={styles.deleteDialogIcon}>
              <MaterialIcons name="delete-outline" size={25} color={COLORS.crimson} />
            </View>
            <Text style={styles.deleteDialogTitle}>Hapus listing?</Text>
            <Text style={styles.deleteDialogDescription}>
              {listingToDelete.sneakers?.name || 'Listing ini'} akan ditarik dari katalog.
            </Text>
            {deleteError ? <Text style={styles.deleteDialogError}>{deleteError}</Text> : null}
            <View style={styles.deleteDialogActions}>
              <TouchableOpacity
                onPress={() => setListingToDelete(null)}
                disabled={busyId !== null}
                style={styles.deleteDialogCancel}
                accessibilityRole="button"
              >
                <Text style={styles.deleteDialogCancelText}>Batal</Text>
              </TouchableOpacity>
              <PrimaryButton
                title={busyId === listingToDelete.id ? 'Menghapus...' : 'Hapus'}
                variant="crimson"
                disabled={busyId !== null}
                onPress={deleteListing}
                style={styles.deleteDialogConfirm}
              />
            </View>
          </View>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.canvas },
  content: { width: '100%', maxWidth: 820, alignSelf: 'center', padding: 16, paddingBottom: 34 },
  pageTitle: { fontFamily: FONTS.displayBold, fontSize: 28, color: COLORS.textDark },
  pageSubtitle: { fontFamily: FONTS.bodyRegular, fontSize: 14, color: COLORS.textSubtle, marginTop: 2, marginBottom: 18 },
  addButton: { minHeight: 50, marginBottom: 18 },
  statsRow: { flexDirection: 'row', gap: 12, marginBottom: 28 },
  statCard: {
    flex: 1,
    minHeight: 96,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    overflow: 'hidden',
    padding: 14,
    borderRadius: RADIUS.xl,
    backgroundColor: '#FFF0F4',
  },
  statText: { flex: 1 },
  statCount: { fontFamily: FONTS.displayBold, fontSize: 27, color: COLORS.textDark },
  statLabel: { fontFamily: FONTS.bodyRegular, fontSize: 11, color: COLORS.textSubtle },
  sectionHeading: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  sectionTitle: { fontFamily: FONTS.displayBold, fontSize: 19, color: COLORS.textDark },
  searchBox: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    paddingHorizontal: 13,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: COLORS.borderDefault,
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.white,
  },
  searchInput: { flex: 1, minWidth: 0, paddingVertical: 11, fontFamily: FONTS.bodyRegular, fontSize: 13, color: COLORS.textDark },
  countRow: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  countLabel: { fontFamily: FONTS.bodyMedium, fontSize: 11, color: COLORS.textSubtle },
  countDot: { color: COLORS.textSubtle },
  filterRow: { gap: 8, paddingBottom: 12 },
  filterPill: {
    minWidth: 82,
    alignItems: 'center',
    paddingHorizontal: 17,
    paddingVertical: 10,
    borderRadius: RADIUS.full,
    backgroundColor: '#F1F2F4',
  },
  filterPillActive: { backgroundColor: COLORS.obsidian },
  filterText: { fontFamily: FONTS.bodySemiBold, fontSize: 12, color: COLORS.textDark },
  filterTextActive: { color: COLORS.white },
  emptyText: { paddingVertical: 18, fontFamily: FONTS.bodyRegular, fontSize: 13, color: COLORS.textSubtle },
  listingCard: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 12, padding: 10 },
  sneakerPhoto: { width: 88, height: 88, borderRadius: RADIUS.lg, backgroundColor: COLORS.borderLight },
  sneakerPhotoFallback: {
    width: 88,
    height: 88,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.borderLight,
  },
  listingInfo: { flex: 1, minWidth: 0 },
  listingTitleRow: { flexDirection: 'row', alignItems: 'flex-start' },
  itemName: { flex: 1, fontFamily: FONTS.displayBold, fontSize: 14, color: COLORS.textDark },
  menuAction: { width: 28, height: 28, alignItems: 'center', justifyContent: 'center', marginTop: -4 },
  meta: { fontFamily: FONTS.bodyRegular, fontSize: 12, color: COLORS.textSubtle, marginTop: 3 },
  price: { fontSize: 15, marginTop: 3, marginBottom: 5 },
  offersHeading: { marginTop: 20 },
  menuLayer: { flex: 1, flexDirection: 'row' },
  menuBackdrop: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(17,17,17,0.38)' },
  menuPanel: {
    width: '82%',
    maxWidth: 340,
    height: '100%',
    paddingTop: 58,
    paddingHorizontal: 18,
    backgroundColor: COLORS.white,
    borderTopRightRadius: RADIUS.xl,
    borderBottomRightRadius: RADIUS.xl,
  },
  menuHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 },
  menuTitle: { fontFamily: FONTS.displayBold, fontSize: 20, color: COLORS.textDark },
  menuItem: {
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 12,
    borderRadius: RADIUS.lg,
  },
  menuItemActive: { backgroundColor: COLORS.crimsonSoft },
  menuItemText: { flex: 1, fontFamily: FONTS.bodySemiBold, fontSize: 14, color: COLORS.textDark },
  menuItemTextActive: { color: COLORS.crimsonDark },
  menuCount: { fontFamily: FONTS.bodyMedium, fontSize: 12, color: COLORS.textSubtle },
  offerCard: { marginBottom: 10 },
  offerDetails: { marginBottom: 2 },
  buttons: { flexDirection: 'row', gap: 8, marginTop: 10 },
  button: { flex: 1 },
  deleteOverlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
    zIndex: 20,
  },
  deleteBackdrop: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: 'rgba(0,0,0,0.42)',
  },
  deleteDialog: {
    width: '100%',
    maxWidth: 380,
    alignItems: 'center',
    padding: 22,
    borderRadius: RADIUS.xl,
    backgroundColor: COLORS.white,
  },
  deleteDialogIcon: {
    width: 52,
    height: 52,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.crimsonSoft,
    marginBottom: 14,
  },
  deleteDialogTitle: { fontFamily: FONTS.displayBold, fontSize: 17, color: COLORS.textDark },
  deleteDialogDescription: {
    marginTop: 8,
    fontFamily: FONTS.bodyRegular,
    fontSize: 13,
    lineHeight: 19,
    color: COLORS.textSubtle,
    textAlign: 'center',
  },
  deleteDialogError: {
    marginTop: 10,
    fontFamily: FONTS.bodyRegular,
    fontSize: 12,
    lineHeight: 18,
    color: COLORS.crimson,
    textAlign: 'center',
  },
  deleteDialogActions: { flexDirection: 'row', gap: 10, width: '100%', marginTop: 20 },
  deleteDialogCancel: {
    flex: 1,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: COLORS.borderDefault,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.white,
  },
  deleteDialogCancelText: { fontFamily: FONTS.displaySemiBold, fontSize: 13, color: COLORS.textDark },
  deleteDialogConfirm: { flex: 1, minHeight: 44, paddingVertical: 10, borderRadius: RADIUS.md },
});
