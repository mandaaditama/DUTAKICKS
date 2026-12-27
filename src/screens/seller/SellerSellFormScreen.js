import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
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
import { useFocusEffect } from '@react-navigation/native';
import { MaterialIcons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { Card, HeaderBar, PriceText, PrimaryButton } from '../../components/UI';
import { useApp } from '../../context/AppContext';
import { supabase } from '../../lib/supabase';
import { COLORS, FONTS, RADIUS } from '../../theme/tokens';

const BOX_PHOTO_BUCKET = 'seller-listing-box-photos';
const MAX_LISTINGS = 10;
const EU_SIZES = Array.from({ length: 10 }, (_, index) => `EU ${index + 36}`);
const ITEM_CONDITIONS = [
  { value: 'brand_new', label: 'Baru (Brand New)' },
  { value: 'pre_owned', label: 'Bekas (Pre-owned)' },
];
const BOX_CONDITIONS = [
  { value: 'perfect_box', label: 'Kardus Sempurna' },
  { value: 'defect_box', label: 'Kardus Cacat' },
  { value: 'missing_box', label: 'Tanpa Kardus' },
];

function createListingDraft(initialDraft) {
  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
    euSize: initialDraft?.eu_size || '',
    itemCondition: initialDraft?.item_condition || '',
    boxCondition: initialDraft?.box_condition || '',
    boxPhoto: initialDraft?.box_image_url
      ? {
        uri: initialDraft.box_image_url,
        existingUrl: initialDraft.box_image_url,
        mimeType: 'image/jpeg',
      }
      : null,
    priceText: initialDraft ? String(initialDraft.price) : '',
  };
}

function getStoragePath(publicUrl) {
  const marker = `/storage/v1/object/public/${BOX_PHOTO_BUCKET}/`;
  const markerIndex = publicUrl?.indexOf(marker) ?? -1;
  if (markerIndex < 0) return null;
  return decodeURIComponent(publicUrl.slice(markerIndex + marker.length));
}

export default function SellerSellFormScreen(props) {
  const initialDraft = props.route?.params?.draft || null;
  return (
    <SellerSellFormContent
      key={initialDraft?.id || 'new-listing'}
      {...props}
      initialDraft={initialDraft}
    />
  );
}

function SellerSellFormContent({ navigation, initialDraft }) {
  const { sneakers, user, saveListingDrafts, updateListingDraft } = useApp();
  const userId = user?.id;
  const [sneakerId, setSneakerId] = useState(initialDraft?.sneaker_id || null);
  const [searchText, setSearchText] = useState('');
  const [selectedBrand, setSelectedBrand] = useState(null);
  const [showBrands, setShowBrands] = useState(false);
  const [isChoosingSneaker, setIsChoosingSneaker] = useState(!initialDraft);
  const [listingDrafts, setListingDrafts] = useState(() => [createListingDraft(initialDraft)]);
  const [openSelector, setOpenSelector] = useState(null);
  const [activeSheet, setActiveSheet] = useState(null);
  const [archiveListings, setArchiveListings] = useState([]);
  const [archiveLoading, setArchiveLoading] = useState(false);
  const [archiveError, setArchiveError] = useState('');
  const [archiveMessage, setArchiveMessage] = useState('');
  const [archiveBusyId, setArchiveBusyId] = useState(null);
  const [listingToDelete, setListingToDelete] = useState(null);
  const [saving, setSaving] = useState(false);
  const [saveToast, setSaveToast] = useState('');
  const searchInputRef = useRef(null);
  const saveToastTimerRef = useRef(null);

  const sneaker = sneakers.find((item) => item.id === sneakerId) || null;
  const brands = useMemo(
    () => [...new Set(sneakers.map((item) => item.brand).filter(Boolean))],
    [sneakers]
  );
  const filteredSneakers = useMemo(() => {
    const query = searchText.trim().toLowerCase();
    return sneakers.filter((item) =>
      (!selectedBrand || item.brand === selectedBrand) &&
      (!query || [item.name, item.brand, item.sku, item.category]
        .filter(Boolean)
        .some((value) => value.toLowerCase().includes(query)))
    );
  }, [searchText, selectedBrand, sneakers]);

  function updateDraft(id, changes) {
    setListingDrafts((current) =>
      current.map((draft) => (draft.id === id ? { ...draft, ...changes } : draft))
    );
  }

  function chooseSneaker(item) {
    setSneakerId(item.id);
    setSearchText('');
    setSelectedBrand(null);
    setShowBrands(false);
    setIsChoosingSneaker(false);
  }

  function addListingDraft() {
    if (listingDrafts.length >= MAX_LISTINGS) return;
    setListingDrafts((current) => [...current, createListingDraft()]);
  }

  function resetForm() {
    Alert.alert('Reset listing?', 'Data listing yang belum disimpan akan dikembalikan ke awal.', [
      { text: 'Batal', style: 'cancel' },
      {
        text: 'Reset',
        style: 'destructive',
        onPress: () => {
          setListingDrafts([createListingDraft(initialDraft)]);
          setOpenSelector(null);
          setSearchText('');
          setSelectedBrand(null);
          setShowBrands(false);
        },
      },
    ]);
  }

  const loadArchiveListings = useCallback(async () => {
    if (!supabase || !userId) {
      setArchiveError('Akun penjual harus terhubung ke Supabase untuk membuka arsip.');
      return;
    }

    setArchiveLoading(true);
    setArchiveError('');
    try {
      const { data: profileId, error: profileError } = await supabase.rpc('current_dk_profile_id');
      if (profileError) throw profileError;
      if (!profileId) throw new Error('Profil penjual tidak ditemukan. Silakan masuk kembali.');

      const { data, error } = await supabase
        .from('dk_listings')
        .select('id,sneaker_id,eu_size,us_size,price,status,created_at,item_condition,box_condition,box_image_url,sneakers(name,image_url,sku)')
        .eq('seller_id', profileId)
        .eq('status', 'draft')
        .order('created_at', { ascending: false });
      if (error) throw error;
      setArchiveListings(data || []);
    } catch (error) {
      setArchiveError(error.message || 'Arsip gagal dimuat. Silakan coba lagi.');
    } finally {
      setArchiveLoading(false);
    }
  }, [userId]);

  useFocusEffect(useCallback(() => {
    loadArchiveListings();
  }, [loadArchiveListings]));

  useEffect(() => () => {
    if (saveToastTimerRef.current) clearTimeout(saveToastTimerRef.current);
  }, []);

  function showSaveToast(message) {
    if (saveToastTimerRef.current) clearTimeout(saveToastTimerRef.current);
    setSaveToast(message);
    saveToastTimerRef.current = setTimeout(() => {
      setSaveToast('');
      saveToastTimerRef.current = null;
    }, 2800);
  }

  function openArchive() {
    setArchiveMessage('');
    setListingToDelete(null);
    setActiveSheet('archive');
    loadArchiveListings();
  }

  function editArchivedListing(listing) {
    setActiveSheet(null);
    navigation.replace('SellerFormPasangJual', { draft: listing });
  }

  function confirmDeleteArchivedListing(listing) {
    setArchiveError('');
    setListingToDelete(listing);
  }

  async function deleteArchivedListing(listing) {
    if (!listing) return;
    setArchiveBusyId(listing.id);
    setArchiveError('');
    let data;
    try {
      const result = await supabase.rpc('delete_listing_draft', { p_listing: listing.id });
      if (result.error) throw result.error;
      data = result.data;
    } catch (error) {
      setArchiveBusyId(null);
      setArchiveError(error.message || 'Draft gagal dihapus. Silakan coba lagi.');
      return;
    }

    setArchiveBusyId(null);
    setArchiveListings((current) => current.filter((item) => item.id !== listing.id));
    setListingToDelete(null);
    const imageUrl = Array.isArray(data) ? data[0] : data;
    const imagePath = getStoragePath(imageUrl);
    let cleanupWarning = '';
    if (imagePath) {
      try {
        const { error } = await supabase.storage
          .from(BOX_PHOTO_BUCKET)
          .remove([imagePath]);
        if (error) cleanupWarning = `Draft dihapus, tetapi foto belum dapat dihapus: ${error.message}`;
      } catch (error) {
        cleanupWarning = `Draft dihapus, tetapi foto belum dapat dihapus: ${error.message || 'terjadi kesalahan.'}`;
      }
    }
    if (cleanupWarning) setArchiveError(cleanupWarning);
    else setArchiveMessage('Draft berhasil dihapus dari arsip.');

    if (initialDraft?.id === listing.id) {
      setActiveSheet(null);
      navigation.replace('SellerFormPasangJual');
    }
  }

  async function publishArchivedListing(listing) {
    setArchiveBusyId(listing.id);
    let error;
    try {
      const result = await supabase.rpc('publish_listing_draft', { p_listing: listing.id });
      error = result.error;
    } catch (requestError) {
      setArchiveBusyId(null);
      return Alert.alert('Gagal memublikasikan', requestError.message || 'Silakan coba lagi.');
    }
    setArchiveBusyId(null);
    if (error) return Alert.alert('Gagal memublikasikan', error.message);

    setArchiveListings((current) => current.filter((item) => item.id !== listing.id));
    setArchiveMessage('Listing berhasil dipublikasikan dan dipindahkan ke Barang Saya.');
    if (initialDraft?.id === listing.id) {
      Alert.alert('Listing dipublikasikan', 'Listing sekarang terlihat di katalog publik.');
      setActiveSheet(null);
      navigation.replace('SellerFormPasangJual');
    }
  }

  function renderSelector(draft, field, label, currentValue, placeholder, options, onSelect, compact = false) {
    const isOpen = openSelector?.draftId === draft.id && openSelector.field === field;
    const selectedOption = options.find((option) => option.value === currentValue);

    return (
      <View style={[styles.selectorField, compact && styles.selectorHalf]}>
        <Text style={styles.fieldLabel}>
          {label}<Text style={styles.required}>*</Text>
        </Text>
        <TouchableOpacity
          onPress={() => setOpenSelector(isOpen ? null : { draftId: draft.id, field })}
          style={[styles.selectorButton, isOpen && styles.selectorButtonActive]}
          accessibilityRole="button"
          accessibilityState={{ expanded: isOpen, selected: Boolean(selectedOption) }}
          accessibilityLabel={`${label}: ${selectedOption?.label || placeholder}`}
        >
          <Text
            numberOfLines={1}
            style={[styles.selectorButtonText, !selectedOption && styles.selectorPlaceholder]}
          >
            {selectedOption?.label || placeholder}
          </Text>
          <MaterialIcons
            name={isOpen ? 'expand-less' : 'expand-more'}
            size={20}
            color={COLORS.textSubtle}
          />
        </TouchableOpacity>
        {isOpen ? (
          <View style={styles.selectorOptions}>
            {options.map((option) => {
              const selected = option.value === currentValue;
              return (
                <TouchableOpacity
                  key={option.value}
                  onPress={() => {
                    onSelect(option.value);
                    setOpenSelector(null);
                  }}
                  style={[styles.selectorOption, selected && styles.selectorOptionActive]}
                  accessibilityRole="button"
                  accessibilityState={{ selected }}
                >
                  <Text style={[styles.selectorOptionText, selected && styles.selectorOptionTextActive]}>
                    {option.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        ) : null}
      </View>
    );
  }

  async function pickBoxPhoto(draftId) {
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        return Alert.alert(
          'Izin foto diperlukan',
          'Izinkan akses foto agar gambar kondisi kardus dapat dipilih.'
        );
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: false,
        quality: 0.8,
      });
      if (result.canceled) return;

      const asset = result.assets?.[0];
      if (!asset?.uri) {
        return Alert.alert('Foto tidak tersedia', 'Silakan pilih foto lain dari galeri.');
      }
      updateDraft(draftId, {
        boxPhoto: {
          uri: asset.uri,
          mimeType: asset.mimeType || 'image/jpeg',
          fileName: asset.fileName || '',
        },
      });
    } catch (error) {
      Alert.alert('Gagal membuka galeri', error.message || 'Silakan coba lagi.');
    }
  }

  async function handleSaveDraft() {
    if (!sneaker) {
      return Alert.alert('Pilih sneakers', 'Pilih sneakers yang akan dipasang terlebih dahulu.');
    }

    const invalidIndex = listingDrafts.findIndex((draft) => (
      !draft.euSize ||
      !draft.itemCondition ||
      !draft.boxCondition ||
      (Number(draft.priceText.replace(/\D/g, '')) || 0) < 500000
    ));
    if (invalidIndex !== -1) {
      const draft = listingDrafts[invalidIndex];
      const missing = !draft.euSize
        ? 'Pilih ukuran sepatu.'
        : !draft.itemCondition
          ? 'Pilih kondisi sepatu.'
          : !draft.boxCondition
            ? 'Pilih kondisi kardus.'
            : 'Harga minimum listing adalah Rp 500.000.';
      return Alert.alert(`Listing ${invalidIndex + 1} belum lengkap`, missing);
    }
    if (!supabase || !user?.id) {
      return Alert.alert('Tidak dapat menyimpan', 'Akun penjual harus terhubung ke Supabase.');
    }

    setSaving(true);
    const uploadedPaths = [];
    let savedListings = null;
    let listingPayload = [];
    try {
      for (let index = 0; index < listingDrafts.length; index += 1) {
        const draft = listingDrafts[index];
        let boxImageUrl = draft.boxPhoto?.existingUrl || null;
        if (draft.boxPhoto && !draft.boxPhoto.existingUrl) {
          const response = await fetch(draft.boxPhoto.uri);
          if (!response.ok) throw new Error('Foto kardus tidak dapat dibaca dari perangkat.');
          const fileData = await response.arrayBuffer();
          const mimeType = draft.boxPhoto.mimeType || 'image/jpeg';
          const fileExtension = mimeType.split('/')[1]?.replace(/[^a-z0-9]/gi, '') || 'jpg';
          const path = `${user.id}/${Date.now()}-${index}-${Math.random().toString(36).slice(2)}.${fileExtension}`;
          const { data, error } = await supabase.storage
            .from(BOX_PHOTO_BUCKET)
            .upload(path, fileData, { contentType: mimeType, upsert: false });
          if (error) throw new Error(`Gagal mengunggah foto kardus: ${error.message}`);
          uploadedPaths.push(data.path);
          boxImageUrl = supabase.storage.from(BOX_PHOTO_BUCKET).getPublicUrl(data.path).data.publicUrl;
        }

        listingPayload.push({
          eu_size: draft.euSize,
          item_condition: draft.itemCondition,
          box_condition: draft.boxCondition,
          box_image_url: boxImageUrl,
          price: Number(draft.priceText.replace(/\D/g, '')),
        });
      }

      if (initialDraft) {
        const { listing, error } = await updateListingDraft({
          listingId: initialDraft.id,
          sneaker,
          listing: listingPayload[0],
        });
        if (error) throw new Error(error);
        savedListings = [listing];
      } else {
        const { listings, error } = await saveListingDrafts({ sneaker, listings: listingPayload });
        if (error) throw new Error(error);
        savedListings = listings;
      }
    } catch (error) {
      let message = error.message || 'Silakan coba lagi.';
      if (uploadedPaths.length) {
        try {
          const { error: cleanupError } = await supabase.storage
            .from(BOX_PHOTO_BUCKET)
            .remove(uploadedPaths);
          if (cleanupError) {
            message += ` Foto yang sudah terunggah belum dapat dibersihkan: ${cleanupError.message}`;
          }
        } catch (cleanupError) {
          message += ` Foto yang sudah terunggah belum dapat dibersihkan: ${cleanupError.message || 'terjadi kesalahan.'}`;
        }
      }
      Alert.alert('Gagal menyimpan draft', message);
    } finally {
      setSaving(false);
    }

    if (!savedListings) return;

    let message = initialDraft
      ? 'Listing tersimpan.'
      : `${savedListings.length} listing tersimpan.`;
    const previousImageUrl = initialDraft?.box_image_url;
    const nextImageUrl = savedListings[0]?.boxImageUrl;
    if (previousImageUrl && previousImageUrl !== nextImageUrl) {
      const oldImagePath = getStoragePath(previousImageUrl);
      if (oldImagePath) {
        try {
          const { error } = await supabase.storage
            .from(BOX_PHOTO_BUCKET)
            .remove([oldImagePath]);
          if (error) message += ` Foto lama belum dapat dihapus: ${error.message}`;
        } catch (error) {
          message += ` Foto lama belum dapat dihapus: ${error.message || 'terjadi kesalahan.'}`;
        }
      }
    }

    if (initialDraft) {
      navigation.setParams({
        draft: {
          ...initialDraft,
          sneaker_id: sneaker.id,
          ...listingPayload[0],
        },
      });
    } else {
      setListingDrafts([createListingDraft()]);
      setSneakerId(null);
      setIsChoosingSneaker(true);
      setSearchText('');
      setSelectedBrand(null);
      setShowBrands(false);
      setOpenSelector(null);
    }
    setArchiveMessage('');
    showSaveToast(message);
    loadArchiveListings();
  }

  const canSave = listingDrafts.every((draft) => (
    draft.euSize &&
    draft.itemCondition &&
    draft.boxCondition &&
    (Number(draft.priceText.replace(/\D/g, '')) || 0) >= 500000
  ));

  return (
    <View style={styles.container}>
      <HeaderBar
        title={initialDraft ? 'Edit Listing' : 'Tambah Listing'}
        onBack={() => navigation.goBack()}
      />

      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Text style={styles.sectionTitle}>Pilih Item<Text style={styles.required}>*</Text></Text>
        <View style={styles.searchWrap}>
          <TouchableOpacity
            onPress={() => {
              setShowBrands(true);
              searchInputRef.current?.focus();
            }}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel="Tampilkan filter brand"
          >
            <MaterialIcons name="search" size={21} color={COLORS.textSubtle} />
          </TouchableOpacity>
          <TextInput
            ref={searchInputRef}
            value={searchText}
            onChangeText={(value) => {
              setSearchText(value);
              setShowBrands(true);
            }}
            onFocus={() => setShowBrands(true)}
            placeholder="Cari nama, brand, atau SKU"
            placeholderTextColor={COLORS.textSubtle}
            style={styles.searchInput}
            returnKeyType="search"
            accessibilityLabel="Cari sneakers berdasarkan nama, brand, atau SKU"
          />
          {searchText ? (
            <TouchableOpacity onPress={() => setSearchText('')} hitSlop={8}>
              <MaterialIcons name="close" size={19} color={COLORS.textSubtle} />
            </TouchableOpacity>
          ) : null}
        </View>

        {isChoosingSneaker && showBrands ? (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.brandFilters}>
            <TouchableOpacity
              onPress={() => setSelectedBrand(null)}
              style={[styles.brandChip, !selectedBrand && styles.brandChipActive]}
              accessibilityRole="button"
              accessibilityState={{ selected: !selectedBrand }}
            >
              <Text style={[styles.brandChipText, !selectedBrand && styles.brandChipTextActive]}>Semua</Text>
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
                  <Text style={[styles.brandChipText, active && styles.brandChipTextActive]}>{brand}</Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        ) : null}

        {isChoosingSneaker && !showBrands ? (
          <View style={[styles.emptySearch, styles.emptySelection]}>
            <MaterialIcons name="receipt-long" size={112} color={COLORS.textDark} />
            <Text style={styles.emptyTitle}>Belum Ada Item Dipilih</Text>
            <Text style={styles.emptyText}>
              Pilih item untuk mulai menambahkan listing. Kamu dapat menambahkan hingga 10 listing.
            </Text>
          </View>
        ) : isChoosingSneaker ? (
          filteredSneakers.length ? (
            <Card style={styles.sneakerList}>
              {filteredSneakers.map((item, index) => (
                <TouchableOpacity
                  key={item.id}
                  activeOpacity={0.75}
                  onPress={() => chooseSneaker(item)}
                  style={[
                    styles.sneakerRow,
                    index < filteredSneakers.length - 1 && styles.sneakerRowDivider,
                  ]}
                  accessibilityRole="button"
                  accessibilityLabel={`Pilih ${item.name}, SKU ${item.sku}`}
                >
                  {item.imageUrl ? (
                    <Image source={{ uri: item.imageUrl }} style={styles.sneakerImage} resizeMode="contain" />
                  ) : (
                    <View style={styles.imagePlaceholder}>
                      <MaterialIcons name="checkroom" size={26} color={COLORS.textSubtle} />
                    </View>
                  )}
                  <View style={styles.sneakerInfo}>
                    <Text style={styles.sneakerName}>{item.name}</Text>
                    <Text style={styles.sneakerMeta}>SKU: {item.sku}  ·  {item.category || 'Sneakers'}</Text>
                  </View>
                  <MaterialIcons name="chevron-right" size={22} color={COLORS.textSubtle} />
                </TouchableOpacity>
              ))}
            </Card>
          ) : sneakers.length === 0 ? (
            <View style={styles.emptySearch}>
              <MaterialIcons name="inventory-2" size={32} color={COLORS.textSubtle} />
              <Text style={styles.emptyTitle}>Belum ada sneakers</Text>
              <Text style={styles.emptyText}>Sneakers yang tersedia akan muncul di sini.</Text>
            </View>
          ) : (
            <View style={styles.emptySearch}>
              <MaterialIcons name="search-off" size={28} color={COLORS.textSubtle} />
              <Text style={styles.emptyTitle}>Sneakers tidak ditemukan</Text>
              <Text style={styles.emptyText}>Coba cari dengan nama, brand, atau SKU lain.</Text>
            </View>
          )
        ) : sneaker ? (
          <>
            <Card style={styles.selectedCard}>
              {sneaker.imageUrl ? (
                <Image source={{ uri: sneaker.imageUrl }} style={styles.selectedImage} resizeMode="contain" />
              ) : null}
              <View style={styles.selectedInfo}>
                <Text style={styles.sneakerName}>{sneaker.name}</Text>
                <Text style={styles.sneakerMeta}>SKU: {sneaker.sku}  ·  {sneaker.category || 'Sneakers'}</Text>
              </View>
              <TouchableOpacity
                onPress={() => setIsChoosingSneaker(true)}
                style={styles.changeButton}
                accessibilityRole="button"
                accessibilityLabel="Ganti sneakers"
              >
                <Text style={styles.changeText}>Ubah</Text>
              </TouchableOpacity>
            </Card>

            {listingDrafts.map((draft, index) => {
              const price = Number(draft.priceText.replace(/\D/g, '')) || 0;
              const fee = Math.round(price * 0.03);
              const net = Math.max(0, price - fee);
              return (
                <Card key={draft.id} style={styles.listingCard}>
                  <View style={styles.listingHeading}>
                    <Text style={styles.listingTitle}>
                      Listing {index + 1}<Text style={styles.required}>*</Text>
                    </Text>
                    {listingDrafts.length > 1 ? (
                      <TouchableOpacity
                        onPress={() => setListingDrafts((current) => current.filter((item) => item.id !== draft.id))}
                        hitSlop={8}
                        accessibilityRole="button"
                        accessibilityLabel={`Hapus listing ${index + 1}`}
                      >
                        <MaterialIcons name="delete-outline" size={22} color={COLORS.crimson} />
                      </TouchableOpacity>
                    ) : null}
                  </View>

                  <View style={styles.selectorRow}>
                    {renderSelector(
                      draft,
                      'size',
                      'Ukuran (EU)',
                      draft.euSize,
                      'Pilih ukuran',
                      EU_SIZES.map((size) => ({ value: size, label: size })),
                      (value) => updateDraft(draft.id, { euSize: value }),
                      true
                    )}
                    {renderSelector(
                      draft,
                      'itemCondition',
                      'Kondisi Sepatu',
                      draft.itemCondition,
                      'Pilih kondisi',
                      ITEM_CONDITIONS,
                      (value) => updateDraft(draft.id, { itemCondition: value }),
                      true
                    )}
                  </View>

                  {renderSelector(
                    draft,
                    'boxCondition',
                    'Kondisi Kardus',
                    draft.boxCondition,
                    'Pilih kondisi kardus',
                    BOX_CONDITIONS,
                    (value) => updateDraft(draft.id, {
                      boxCondition: value,
                      ...(value === 'perfect_box' ? { boxPhoto: null } : {}),
                    })
                  )}

                  {draft.boxCondition && draft.boxCondition !== 'perfect_box' ? (
                    <View style={styles.photoSection}>
                      <View style={styles.photoHeading}>
                        <Text style={styles.fieldLabel}>Foto Kondisi Kardus (Opsional)</Text>
                        <TouchableOpacity
                          onPress={() => setActiveSheet('guide')}
                          accessibilityRole="button"
                        >
                          <Text style={styles.photoGuide}>Lihat panduan</Text>
                        </TouchableOpacity>
                      </View>
                      <Text style={styles.helperText}>Tambahkan foto agar kondisi kardus terlihat jelas oleh pembeli.</Text>
                      {draft.boxPhoto ? (
                        <View style={styles.photoPreviewWrap}>
                          <Image source={{ uri: draft.boxPhoto.uri }} style={styles.boxPhoto} resizeMode="cover" />
                          <View style={styles.photoActions}>
                            <TouchableOpacity onPress={() => pickBoxPhoto(draft.id)} style={styles.photoAction}>
                              <MaterialIcons name="photo-library" size={16} color={COLORS.textDark} />
                              <Text style={styles.photoActionText}>Ganti foto</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                              onPress={() => updateDraft(draft.id, { boxPhoto: null })}
                              style={styles.photoAction}
                            >
                              <MaterialIcons name="delete-outline" size={16} color={COLORS.crimson} />
                              <Text style={[styles.photoActionText, { color: COLORS.crimson }]}>Hapus</Text>
                            </TouchableOpacity>
                          </View>
                        </View>
                      ) : (
                        <TouchableOpacity
                          onPress={() => pickBoxPhoto(draft.id)}
                          style={styles.photoPicker}
                          accessibilityRole="button"
                          accessibilityLabel={`Unggah foto kondisi kardus listing ${index + 1}`}
                        >
                          <MaterialIcons name="add" size={30} color={COLORS.textDark} />
                          <Text style={styles.photoPickerText}>Unggah</Text>
                        </TouchableOpacity>
                      )}
                    </View>
                  ) : null}

                  <Text style={styles.fieldLabel}>Harga Jual<Text style={styles.required}>*</Text></Text>
                  <View style={styles.priceInputWrap}>
                    <Text style={styles.rp}>Rp</Text>
                    <TextInput
                      value={draft.priceText}
                      onChangeText={(value) => updateDraft(draft.id, { priceText: value.replace(/\D/g, '') })}
                      keyboardType="numeric"
                      style={styles.priceInput}
                      placeholder="Masukkan harga jual"
                      placeholderTextColor={COLORS.textSubtle}
                      accessibilityLabel={`Harga jual listing ${index + 1}`}
                    />
                  </View>
                  <Text style={styles.helperText}>Harga jual minimum Rp 500.000.</Text>

                  {price > 0 ? (
                    <View style={styles.feeCard}>
                      <Text style={styles.feeTitle}>Estimasi Dana Diterima</Text>
                      <View style={styles.feeRow}>
                        <Text style={styles.feeLabel}>Harga jual</Text>
                        <PriceText value={price} style={styles.feeValue} />
                      </View>
                      <View style={styles.feeRow}>
                        <Text style={styles.feeLabel}>Komisi layanan (3%)</Text>
                        <PriceText value={-fee} style={[styles.feeValue, styles.feeDeduction]} />
                      </View>
                      <View style={styles.netRow}>
                        <Text style={styles.netLabel}>Estimasi bersih diterima</Text>
                        <PriceText value={net} style={styles.netValue} />
                      </View>
                    </View>
                  ) : null}
                </Card>
              );
            })}

            {!initialDraft ? (
              <TouchableOpacity
                onPress={addListingDraft}
                disabled={listingDrafts.length >= MAX_LISTINGS || saving}
                style={[styles.addListingButton, listingDrafts.length >= MAX_LISTINGS && styles.addListingDisabled]}
                accessibilityRole="button"
              >
                <MaterialIcons name="add" size={20} color={COLORS.textDark} />
                <Text style={styles.addListingText}>
                  {listingDrafts.length >= MAX_LISTINGS ? 'Maksimal 10 listing' : 'Tambah Listing Lain'}
                </Text>
              </TouchableOpacity>
            ) : null}
          </>
        ) : null}
      </ScrollView>

      <TouchableOpacity
        onPress={openArchive}
        style={styles.archiveFloatingButton}
        accessibilityRole="button"
        accessibilityLabel="Buka Arsip"
      >
        <MaterialIcons name="inventory-2" size={26} color={COLORS.textSubtle} />
        {archiveListings.length > 0 ? (
          <View style={styles.archiveCountBadge}>
            <Text style={styles.archiveCountText}>{archiveListings.length}</Text>
          </View>
        ) : null}
      </TouchableOpacity>

      {saveToast ? (
        <View pointerEvents="none" style={styles.saveToastWrap}>
          <View style={styles.saveToast}>
            <MaterialIcons name="check-circle" size={20} color={COLORS.emeraldBright} />
            <Text style={styles.saveToastText}>{saveToast}</Text>
          </View>
        </View>
      ) : null}

      <View style={styles.bottomBar}>
        <View style={styles.footerButtons}>
          <TouchableOpacity
            disabled={saving}
            onPress={resetForm}
            style={[styles.resetButton, saving && styles.footerButtonDisabled]}
            accessibilityRole="button"
          >
            <MaterialIcons name="refresh" size={18} color={COLORS.textDark} />
            <Text style={styles.resetButtonText}>Reset</Text>
          </TouchableOpacity>
          <PrimaryButton
            title={saving ? 'Menyimpan...' : 'Simpan'}
            icon="save"
            disabled={saving || !sneaker || !canSave}
            onPress={handleSaveDraft}
            style={styles.saveButton}
          />
        </View>
      </View>

      {activeSheet ? (
        <View style={styles.sheetOverlay}>
          <TouchableOpacity
            style={styles.sheetBackdrop}
            onPress={() => setActiveSheet(null)}
            activeOpacity={1}
            accessibilityRole="button"
            accessibilityLabel="Tutup popup"
          />
          <View style={[styles.bottomSheet, activeSheet === 'archive' && styles.archiveBottomSheet]}>
            <View style={styles.sheetHandle} />
            <View style={styles.sheetHeading}>
              <View style={styles.sheetIcon}>
                <MaterialIcons
                  name={activeSheet === 'guide' ? 'photo-camera' : 'inventory-2'}
                  size={22}
                  color={COLORS.textDark}
                />
              </View>
              <Text style={styles.sheetTitle}>
                {activeSheet === 'guide' ? 'Panduan Foto Kardus' : 'Arsip'}
              </Text>
              <TouchableOpacity
                onPress={() => setActiveSheet(null)}
                hitSlop={8}
                accessibilityRole="button"
                accessibilityLabel="Tutup"
              >
                <MaterialIcons name="close" size={22} color={COLORS.textSubtle} />
              </TouchableOpacity>
            </View>

            {activeSheet === 'guide' ? (
              <View style={styles.sheetBody}>
                <Text style={styles.sheetDescription}>
                  Foto akan membantu pembeli memahami kondisi kardus sebelum listing dipublikasikan.
                </Text>
                {[
                  'Gunakan pencahayaan yang cukup dan pastikan foto fokus.',
                  'Untuk kardus cacat, tampilkan bagian yang rusak dari dekat dan seluruh kardus.',
                  'Jika tanpa kardus, foto sepatu dan kemasan atau pelengkap yang tersedia.',
                ].map((step, index) => (
                  <View key={step} style={styles.guideStep}>
                    <Text style={styles.guideStepNumber}>{index + 1}</Text>
                    <Text style={styles.guideStepText}>{step}</Text>
                  </View>
                ))}
              </View>
            ) : (
              <>
                {archiveMessage ? <Text style={styles.archiveMessage}>{archiveMessage}</Text> : null}
                {archiveError ? (
                  <View style={styles.archiveErrorWrap}>
                    <Text style={styles.archiveError}>{archiveError}</Text>
                    <TouchableOpacity
                      onPress={loadArchiveListings}
                      disabled={archiveLoading}
                      accessibilityRole="button"
                    >
                      <Text style={styles.archiveRetry}>Coba lagi</Text>
                    </TouchableOpacity>
                  </View>
                ) : null}
                {archiveLoading ? (
                  <Text style={styles.archiveEmpty}>Memuat arsip...</Text>
                ) : archiveListings.length === 0 && !archiveError ? (
                  <Text style={styles.archiveEmpty}>Belum ada listing di arsip.</Text>
                ) : null}
                <ScrollView
                  style={styles.archiveList}
                  contentContainerStyle={styles.archiveListContent}
                  showsVerticalScrollIndicator={false}
                >
                  {archiveListings.map((listing) => (
                    <View key={listing.id} style={styles.archiveItem}>
                      <View style={styles.archiveItemHeader}>
                        {listing.sneakers?.image_url ? (
                          <Image
                            source={{ uri: listing.sneakers.image_url }}
                            style={styles.archiveSneakerImage}
                            resizeMode="contain"
                          />
                        ) : (
                          <View style={styles.archiveSneakerPlaceholder}>
                            <MaterialIcons name="checkroom" size={26} color={COLORS.textSubtle} />
                          </View>
                        )}
                        <View style={styles.archiveItemInfo}>
                          <Text style={styles.archiveItemName} numberOfLines={2}>
                            {listing.sneakers?.name || 'Sneakers'}
                          </Text>
                          <Text style={styles.archiveItemMeta}>
                            EU {listing.eu_size} · {listing.sneakers?.sku || '-'}
                          </Text>
                        </View>
                        <View style={styles.archiveItemActions}>
                          <TouchableOpacity
                            onPress={() => editArchivedListing(listing)}
                            disabled={archiveBusyId !== null || listingToDelete !== null}
                            style={styles.archiveIconButton}
                            accessibilityRole="button"
                            accessibilityLabel={`Edit ${listing.sneakers?.name || 'listing'}`}
                          >
                            <MaterialIcons name="edit" size={19} color={COLORS.textDark} />
                          </TouchableOpacity>
                          <TouchableOpacity
                            onPress={() => confirmDeleteArchivedListing(listing)}
                            disabled={archiveBusyId !== null || listingToDelete !== null}
                            style={[styles.archiveIconButton, styles.archiveDeleteButton]}
                            accessibilityRole="button"
                            accessibilityLabel={`Hapus ${listing.sneakers?.name || 'listing'}`}
                          >
                            <MaterialIcons name="delete-outline" size={20} color={COLORS.crimson} />
                          </TouchableOpacity>
                        </View>
                      </View>
                      <Text style={styles.archiveItemMeta}>
                        {listing.item_condition === 'pre_owned' ? 'Pre-owned' : 'Brand New'}
                        {' · '}
                        {listing.box_condition === 'defect_box'
                          ? 'Kardus cacat'
                          : listing.box_condition === 'missing_box'
                            ? 'Tanpa kardus'
                            : 'Kardus sempurna'}
                      </Text>
                      {listing.box_image_url ? (
                        <Image
                          source={{ uri: listing.box_image_url }}
                          style={styles.archiveBoxPhoto}
                          resizeMode="cover"
                        />
                      ) : null}
                      <View style={styles.archiveItemFooter}>
                        <PriceText value={listing.price} style={styles.archivePrice} />
                      </View>
                      <PrimaryButton
                        title={archiveBusyId === listing.id ? 'Memproses...' : 'Publikasikan'}
                        disabled={archiveBusyId !== null || listingToDelete !== null}
                        onPress={() => publishArchivedListing(listing)}
                        style={styles.archivePublishButton}
                      />
                    </View>
                  ))}
                </ScrollView>
              </>
            )}

            {activeSheet === 'guide' ? (
              <PrimaryButton
                title="Mengerti"
                icon="check"
                onPress={() => setActiveSheet(null)}
                style={styles.sheetSubmitButton}
              />
            ) : null}
          </View>
          {listingToDelete ? (
            <View style={styles.deletePopupOverlay}>
              <TouchableOpacity
                style={styles.deletePopupBackdrop}
                onPress={() => archiveBusyId === null && setListingToDelete(null)}
                activeOpacity={1}
                accessibilityRole="button"
                accessibilityLabel="Tutup konfirmasi hapus"
              />
              <View
                style={styles.deletePopup}
                accessibilityViewIsModal
              >
                <View style={styles.deletePopupIcon}>
                  <MaterialIcons name="delete-outline" size={25} color={COLORS.crimson} />
                </View>
                <Text style={styles.deletePopupTitle}>Hapus draft ini?</Text>
                <Text style={styles.deletePopupDescription}>
                  {listingToDelete.sneakers?.name || 'Listing ini'} akan dihapus permanen dari Arsip.
                </Text>
                <View style={styles.deletePopupActions}>
                  <TouchableOpacity
                    onPress={() => setListingToDelete(null)}
                    disabled={archiveBusyId !== null}
                    style={styles.deletePopupCancel}
                    accessibilityRole="button"
                  >
                    <Text style={styles.deletePopupCancelText}>Batal</Text>
                  </TouchableOpacity>
                  <PrimaryButton
                    title={archiveBusyId === listingToDelete.id ? 'Menghapus...' : 'Hapus'}
                    variant="crimson"
                    disabled={archiveBusyId !== null}
                    onPress={() => deleteArchivedListing(listingToDelete)}
                    style={styles.deletePopupConfirm}
                  />
                </View>
              </View>
            </View>
          ) : null}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.white },
  content: { padding: 16, paddingBottom: 168 },
  sectionTitle: { fontFamily: FONTS.displayBold, fontSize: 16, color: COLORS.textDark },
  required: { color: COLORS.crimson, fontFamily: FONTS.displayBold },
  searchWrap: {
    height: 50,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 14,
    marginTop: 12,
    marginBottom: 14,
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.canvas,
  },
  searchInput: { flex: 1, padding: 0, fontFamily: FONTS.bodyRegular, fontSize: 13, color: COLORS.textDark },
  brandFilters: { gap: 8, paddingBottom: 14 },
  brandChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    borderColor: COLORS.borderDefault,
    backgroundColor: COLORS.white,
  },
  brandChipActive: { backgroundColor: COLORS.obsidian, borderColor: COLORS.obsidian },
  brandChipText: { fontFamily: FONTS.bodyMedium, fontSize: 12, color: COLORS.textSubtle },
  brandChipTextActive: { color: COLORS.white },
  sneakerList: { paddingVertical: 0, paddingHorizontal: 12 },
  sneakerRow: { minHeight: 82, flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 10 },
  sneakerRowDivider: { borderBottomWidth: 1, borderBottomColor: COLORS.borderLight },
  sneakerImage: { width: 58, height: 58 },
  imagePlaceholder: {
    width: 58,
    height: 58,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.canvas,
  },
  sneakerInfo: { flex: 1 },
  sneakerName: { fontFamily: FONTS.displaySemiBold, fontSize: 13, lineHeight: 19, color: COLORS.textDark },
  sneakerMeta: { fontFamily: FONTS.bodyRegular, fontSize: 11, color: COLORS.textSubtle, marginTop: 4 },
  emptySearch: { alignItems: 'center', paddingHorizontal: 24, paddingVertical: 44 },
  emptySelection: { minHeight: 480, justifyContent: 'center', paddingVertical: 72 },
  emptyTitle: { fontFamily: FONTS.displayBold, fontSize: 18, color: COLORS.textDark, marginTop: 24 },
  emptyText: { fontFamily: FONTS.bodyRegular, fontSize: 13, lineHeight: 19, color: COLORS.textSubtle, textAlign: 'center', marginTop: 8 },
  selectedCard: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12, marginBottom: 14 },
  selectedImage: { width: 64, height: 64 },
  selectedInfo: { flex: 1 },
  changeButton: { paddingHorizontal: 8, paddingVertical: 8 },
  changeText: { fontFamily: FONTS.displayBold, fontSize: 12, color: COLORS.textSubtle },
  listingCard: {
    padding: 20,
    marginBottom: 16,
    borderRadius: RADIUS.xxl,
    borderColor: '#D9D9D9',
    shadowOpacity: 0,
    shadowRadius: 0,
    shadowOffset: { width: 0, height: 0 },
    elevation: 0,
  },
  listingHeading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 22 },
  listingTitle: { fontFamily: FONTS.displayBold, fontSize: 20, color: COLORS.textDark },
  fieldLabel: { fontFamily: FONTS.displaySemiBold, fontSize: 14, color: COLORS.textDark, marginBottom: 10 },
  selectorRow: { flexDirection: 'row', gap: 10, marginBottom: 18 },
  selectorField: { marginBottom: 18 },
  selectorHalf: { flex: 1, minWidth: 0, marginBottom: 0 },
  selectorButton: {
    minHeight: 54,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 6,
    paddingHorizontal: 11,
    borderWidth: 1,
    borderColor: COLORS.borderDefault,
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.white,
  },
  selectorButtonActive: { borderColor: COLORS.textSubtle },
  selectorButtonText: { flex: 1, fontFamily: FONTS.bodyMedium, fontSize: 12, color: COLORS.textDark },
  selectorPlaceholder: { color: COLORS.textSubtle },
  selectorOptions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    padding: 8,
    marginTop: 6,
    borderWidth: 1,
    borderColor: COLORS.borderDefault,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.canvas,
  },
  selectorOption: {
    minWidth: 48,
    alignItems: 'center',
    paddingHorizontal: 9,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: COLORS.borderDefault,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.white,
  },
  selectorOptionActive: { backgroundColor: COLORS.obsidian, borderColor: COLORS.obsidian },
  selectorOptionText: { fontFamily: FONTS.bodyMedium, fontSize: 11, color: COLORS.textDark },
  selectorOptionTextActive: { color: COLORS.white },
  photoSection: { marginTop: 0, marginBottom: 22 },
  photoHeading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  photoGuide: { fontFamily: FONTS.bodySemiBold, fontSize: 12, color: COLORS.emeraldDark },
  photoPicker: {
    width: 112,
    height: 112,
    marginTop: 10,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: COLORS.borderDefault,
    borderRadius: RADIUS.xl,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  photoPickerText: { fontFamily: FONTS.bodySemiBold, fontSize: 12, color: COLORS.textSubtle },
  photoPreviewWrap: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 10 },
  boxPhoto: { width: 96, height: 80, borderRadius: RADIUS.md, backgroundColor: COLORS.canvas },
  photoActions: { gap: 10 },
  photoAction: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  photoActionText: { fontFamily: FONTS.bodySemiBold, fontSize: 12, color: COLORS.textDark },
  priceInputWrap: {
    height: 58,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.borderDefault,
    borderRadius: RADIUS.md,
    paddingHorizontal: 12,
  },
  rp: { fontFamily: FONTS.displaySemiBold, fontSize: 14, color: COLORS.textSubtle, marginRight: 8 },
  priceInput: { flex: 1, padding: 0, fontFamily: FONTS.displayBold, fontSize: 16, color: COLORS.textDark },
  helperText: { fontFamily: FONTS.bodyRegular, fontSize: 11, color: COLORS.textSubtle, marginTop: 7 },
  feeCard: { backgroundColor: '#F0FDF4', borderColor: '#BBF7D0', borderWidth: 1, borderRadius: RADIUS.md, padding: 12, marginTop: 14 },
  feeTitle: { fontFamily: FONTS.displayBold, fontSize: 13, color: COLORS.emeraldDark, marginBottom: 8 },
  feeRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 4 },
  feeLabel: { fontFamily: FONTS.bodyRegular, fontSize: 11, color: COLORS.textSubtle },
  feeValue: { fontSize: 12, color: COLORS.textDark },
  feeDeduction: { color: COLORS.crimson },
  netRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 10,
    marginTop: 6,
    borderTopWidth: 1,
    borderTopColor: '#BBF7D0',
  },
  netLabel: { flex: 1, fontFamily: FONTS.displayBold, fontSize: 12, color: COLORS.textDark },
  netValue: { fontSize: 15, color: COLORS.emeraldDark, marginLeft: 8 },
  addListingButton: {
    minHeight: 60,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    borderWidth: 1,
    borderColor: COLORS.borderDefault,
    borderRadius: RADIUS.xl,
    backgroundColor: COLORS.white,
    marginBottom: 16,
  },
  addListingDisabled: { opacity: 0.5 },
  addListingText: { fontFamily: FONTS.displayBold, fontSize: 13, color: COLORS.textDark },
  archiveFloatingButton: {
    position: 'absolute',
    right: 20,
    bottom: 106,
    width: 60,
    height: 60,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.canvas,
    shadowColor: COLORS.textDark,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 4,
  },
  archiveCountBadge: {
    position: 'absolute',
    top: -2,
    right: -2,
    minWidth: 21,
    height: 21,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 5,
    borderWidth: 2,
    borderColor: COLORS.white,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.crimson,
  },
  archiveCountText: { fontFamily: FONTS.bodyBold, fontSize: 10, color: COLORS.white },
  saveToastWrap: {
    position: 'absolute',
    right: 16,
    bottom: 178,
    left: 16,
    alignItems: 'center',
    zIndex: 30,
  },
  saveToast: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    maxWidth: '100%',
    paddingHorizontal: 18,
    paddingVertical: 13,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.obsidian,
    elevation: 6,
  },
  saveToastText: { fontFamily: FONTS.bodySemiBold, fontSize: 13, color: COLORS.white },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 24,
    backgroundColor: COLORS.white,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderDefault,
  },
  footerButtons: { flexDirection: 'row', alignItems: 'stretch', gap: 12 },
  resetButton: {
    flex: 1,
    minHeight: 56,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    borderWidth: 1,
    borderColor: COLORS.borderDefault,
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.white,
  },
  resetButtonText: { fontFamily: FONTS.displayBold, fontSize: 14, color: COLORS.textDark },
  saveButton: { flex: 1, minHeight: 56 },
  footerButtonDisabled: { opacity: 0.5 },
  sheetOverlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    justifyContent: 'flex-end',
    zIndex: 10,
  },
  sheetBackdrop: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: 'rgba(0,0,0,0.38)',
  },
  bottomSheet: {
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 28,
    borderTopLeftRadius: RADIUS.xxl,
    borderTopRightRadius: RADIUS.xxl,
    backgroundColor: COLORS.white,
  },
  archiveBottomSheet: { maxHeight: '86%' },
  sheetHandle: {
    alignSelf: 'center',
    width: 42,
    height: 4,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.borderDefault,
    marginBottom: 16,
  },
  sheetHeading: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  sheetIcon: {
    width: 38,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.canvas,
  },
  sheetTitle: { flex: 1, fontFamily: FONTS.displayBold, fontSize: 17, color: COLORS.textDark },
  sheetBody: { marginTop: 14, marginBottom: 18 },
  sheetDescription: { fontFamily: FONTS.bodyRegular, fontSize: 13, lineHeight: 20, color: COLORS.textSubtle },
  guideStep: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, marginTop: 12 },
  guideStepNumber: {
    width: 22,
    height: 22,
    textAlign: 'center',
    textAlignVertical: 'center',
    overflow: 'hidden',
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.canvas,
    fontFamily: FONTS.bodySemiBold,
    fontSize: 12,
    color: COLORS.textDark,
  },
  guideStepText: { flex: 1, fontFamily: FONTS.bodyRegular, fontSize: 12, lineHeight: 18, color: COLORS.textDark },
  archiveMessage: {
    fontFamily: FONTS.bodyMedium,
    fontSize: 12,
    lineHeight: 18,
    color: COLORS.emeraldDark,
    marginTop: 12,
  },
  archiveErrorWrap: { marginTop: 12 },
  archiveError: { fontFamily: FONTS.bodyRegular, fontSize: 12, lineHeight: 18, color: COLORS.crimson },
  archiveRetry: { fontFamily: FONTS.bodySemiBold, fontSize: 12, color: COLORS.textDark, marginTop: 6 },
  archiveEmpty: {
    fontFamily: FONTS.bodyRegular,
    fontSize: 13,
    color: COLORS.textSubtle,
    textAlign: 'center',
    paddingVertical: 28,
  },
  archiveList: { flexGrow: 0, flexShrink: 1, maxHeight: 420, marginTop: 12 },
  archiveListContent: { paddingBottom: 8 },
  archiveItem: {
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: COLORS.borderDefault,
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.white,
  },
  archiveItemHeader: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  archiveSneakerImage: { width: 64, height: 58, borderRadius: RADIUS.md, backgroundColor: COLORS.canvas },
  archiveSneakerPlaceholder: {
    width: 64,
    height: 58,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.canvas,
  },
  archiveItemInfo: { flex: 1 },
  archiveItemName: { fontFamily: FONTS.displaySemiBold, fontSize: 13, color: COLORS.textDark },
  archiveItemMeta: { fontFamily: FONTS.bodyRegular, fontSize: 11, lineHeight: 16, color: COLORS.textSubtle, marginTop: 5 },
  archiveItemActions: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  archiveIconButton: {
    width: 34,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.canvas,
  },
  archiveDeleteButton: { backgroundColor: COLORS.crimsonSoft },
  archiveBoxPhoto: { width: 92, height: 72, borderRadius: RADIUS.md, marginTop: 10 },
  archiveItemFooter: { alignItems: 'flex-end', marginTop: 12 },
  archivePrice: { fontSize: 14, flexShrink: 1 },
  archivePublishButton: {
    width: '100%',
    minHeight: 42,
    paddingVertical: 10,
    marginTop: 10,
    borderRadius: RADIUS.md,
  },
  deletePopupOverlay: {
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
  deletePopupBackdrop: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: 'rgba(0,0,0,0.28)',
  },
  deletePopup: {
    width: '100%',
    maxWidth: 380,
    alignItems: 'center',
    padding: 22,
    borderRadius: RADIUS.xl,
    backgroundColor: COLORS.white,
  },
  deletePopupIcon: {
    width: 52,
    height: 52,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.crimsonSoft,
    marginBottom: 14,
  },
  deletePopupTitle: { fontFamily: FONTS.displayBold, fontSize: 17, color: COLORS.textDark },
  deletePopupDescription: {
    marginTop: 8,
    fontFamily: FONTS.bodyRegular,
    fontSize: 13,
    lineHeight: 19,
    color: COLORS.textSubtle,
    textAlign: 'center',
  },
  deletePopupActions: { flexDirection: 'row', gap: 10, width: '100%', marginTop: 20 },
  deletePopupCancel: {
    flex: 1,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: COLORS.borderDefault,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.white,
  },
  deletePopupCancelText: { fontFamily: FONTS.displaySemiBold, fontSize: 13, color: COLORS.textDark },
  deletePopupConfirm: { flex: 1, minHeight: 44, paddingVertical: 10, borderRadius: RADIUS.md },
  sheetSubmitButton: { minHeight: 54 },
});
