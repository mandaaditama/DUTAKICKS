import React, { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { MaterialIcons } from '@expo/vector-icons';
import { Badge, Card, HeaderBar, OutlineButton, PrimaryButton } from '../../components/UI';
import { useApp } from '../../context/AppContext';
import { supabase } from '../../lib/supabase';
import { COLORS, FONTS, RADIUS } from '../../theme/tokens';

const EMPTY_ADDRESS = {
  label: 'Rumah', recipient_name: '', phone: '', address_line: '', city: '',
  province: '', postal_code: '', is_default: false,
};

function AddressField({ label, value, onChangeText, keyboardType = 'default', multiline = false }) {
  return (
    <View style={styles.fieldWrap}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        keyboardType={keyboardType}
        multiline={multiline}
        style={[styles.input, multiline && styles.multilineInput]}
        placeholder={`Masukkan ${label.toLowerCase()}`}
        placeholderTextColor={COLORS.textSubtle}
      />
    </View>
  );
}

export function ProfileAddressesScreen({ navigation }) {
  const { user } = useApp();
  const [addresses, setAddresses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [draft, setDraft] = useState(EMPTY_ADDRESS);

  const loadAddresses = useCallback(async () => {
    if (!supabase || user?.isDemo) {
      setAddresses([]);
      setLoadError(user?.isDemo ? 'Alamat tersimpan tersedia untuk akun pembeli yang masuk dengan akun aktif.' : 'Koneksi Supabase belum tersedia.');
      setLoading(false);
      return;
    }
    setLoading(true);
    const { data: profileId, error: profileError } = await supabase.rpc('current_dk_profile_id');
    if (profileError || !profileId) {
      setLoadError(profileError?.message || 'Profil pembeli tidak ditemukan.');
      setLoading(false);
      return;
    }
    const { data, error } = await supabase
      .from('buyer_addresses')
      .select('id,label,recipient_name,phone,address_line,city,province,postal_code,is_default,created_at')
      .eq('profile_id', profileId)
      .order('is_default', { ascending: false })
      .order('created_at', { ascending: false });
    setLoading(false);
    if (error) {
      setLoadError(error.message);
      return;
    }
    setLoadError('');
    setAddresses(data || []);
  }, [user?.isDemo]);

  useFocusEffect(useCallback(() => { loadAddresses(); }, [loadAddresses]));

  function openForm(address = null) {
    setDraft(address ? { ...address } : { ...EMPTY_ADDRESS, is_default: addresses.length === 0 });
    setFormOpen(true);
  }

  async function saveAddress() {
    setSaving(true);
    const { error } = await supabase.rpc('save_buyer_address', {
      p_id: draft.id || null,
      p_label: draft.label,
      p_recipient_name: draft.recipient_name,
      p_phone: draft.phone,
      p_address_line: draft.address_line,
      p_city: draft.city,
      p_province: draft.province,
      p_postal_code: draft.postal_code,
      p_is_default: Boolean(draft.is_default),
    });
    setSaving(false);
    if (error) {
      Alert.alert('Alamat belum tersimpan', error.message);
      return;
    }
    setFormOpen(false);
    loadAddresses();
  }

  function deleteAddress(address) {
    Alert.alert('Hapus alamat?', `Alamat ${address.label} akan dihapus.`, [
      { text: 'Batal', style: 'cancel' },
      {
        text: 'Hapus',
        style: 'destructive',
        onPress: async () => {
          const { error } = await supabase.rpc('delete_buyer_address', { p_id: address.id });
          if (error) Alert.alert('Alamat belum dihapus', error.message);
          else loadAddresses();
        },
      },
    ]);
  }

  return (
    <View style={styles.container}>
      <HeaderBar title="Alamat pengiriman" subtitle="Alamat utama dikaitkan ke pesanan baru." onBack={() => navigation.goBack()} />
      <ScrollView contentContainerStyle={styles.content}>
        {loading ? <ActivityIndicator color={COLORS.crimson} style={styles.loader} /> : null}
        {loadError ? <Card style={styles.messageCard}><Text style={styles.body}>{loadError}</Text></Card> : null}
        {!loading && !loadError && addresses.length === 0 ? (
          <Card style={styles.emptyCard}>
            <MaterialIcons name="location-on" size={32} color={COLORS.crimson} />
            <Text style={styles.cardTitle}>Belum ada alamat tersimpan</Text>
            <Text style={styles.body}>Alamat utama yang tersimpan akan dicatat pada pesanan baru.</Text>
          </Card>
        ) : null}
        {addresses.map((address) => (
          <Card key={address.id} style={styles.addressCard}>
            <View style={styles.addressTop}>
              <View style={styles.addressTitleWrap}>
                <Text style={styles.cardTitle}>{address.label}</Text>
                {address.is_default ? <Badge label="UTAMA" variant="emerald" /> : null}
              </View>
              <TouchableOpacity onPress={() => deleteAddress(address)} accessibilityRole="button" accessibilityLabel={`Hapus alamat ${address.label}`}>
                <MaterialIcons name="delete-outline" size={21} color={COLORS.crimson} />
              </TouchableOpacity>
            </View>
            <Text style={styles.addressText}>{address.recipient_name} • {address.phone}</Text>
            <Text style={styles.body}>{address.address_line}, {address.city}, {address.province} {address.postal_code}</Text>
            <OutlineButton title="Ubah alamat" icon="edit" onPress={() => openForm(address)} style={styles.smallButton} />
          </Card>
        ))}
        {!user?.isDemo ? <PrimaryButton title="Tambah alamat" icon="add" onPress={() => openForm()} style={styles.addButton} /> : null}
      </ScrollView>

      <Modal visible={formOpen} transparent animationType="slide" onRequestClose={() => setFormOpen(false)}>
        <View style={styles.modalBackdrop}>
          <View style={styles.formSheet}>
            <View style={styles.sheetHandle} />
            <View style={styles.formHeader}>
              <Text style={styles.formTitle}>{draft.id ? 'Ubah alamat' : 'Tambah alamat'}</Text>
              <TouchableOpacity onPress={() => setFormOpen(false)} accessibilityRole="button" accessibilityLabel="Tutup formulir">
                <MaterialIcons name="close" size={23} color={COLORS.textDark} />
              </TouchableOpacity>
            </View>
            <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingBottom: 18 }}>
              <AddressField label="Label alamat" value={draft.label} onChangeText={(value) => setDraft((prev) => ({ ...prev, label: value }))} />
              <AddressField label="Nama penerima" value={draft.recipient_name} onChangeText={(value) => setDraft((prev) => ({ ...prev, recipient_name: value }))} />
              <AddressField label="Nomor telepon" value={draft.phone} keyboardType="phone-pad" onChangeText={(value) => setDraft((prev) => ({ ...prev, phone: value }))} />
              <AddressField label="Alamat lengkap" value={draft.address_line} multiline onChangeText={(value) => setDraft((prev) => ({ ...prev, address_line: value }))} />
              <AddressField label="Kota / Kabupaten" value={draft.city} onChangeText={(value) => setDraft((prev) => ({ ...prev, city: value }))} />
              <AddressField label="Provinsi" value={draft.province} onChangeText={(value) => setDraft((prev) => ({ ...prev, province: value }))} />
              <AddressField label="Kode pos" value={draft.postal_code} keyboardType="number-pad" onChangeText={(value) => setDraft((prev) => ({ ...prev, postal_code: value }))} />
              <TouchableOpacity onPress={() => setDraft((prev) => ({ ...prev, is_default: !prev.is_default }))} style={styles.defaultToggle} accessibilityRole="checkbox" accessibilityState={{ checked: Boolean(draft.is_default) }}>
                <MaterialIcons name={draft.is_default ? 'check-box' : 'check-box-outline-blank'} size={20} color={draft.is_default ? COLORS.emerald : COLORS.textSubtle} />
                <Text style={styles.body}>Jadikan alamat utama</Text>
              </TouchableOpacity>
              <PrimaryButton title={saving ? 'Menyimpan...' : 'Simpan alamat'} disabled={saving} onPress={saveAddress} style={{ marginTop: 12 }} />
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}

export function ProfileWishlistScreen({ navigation }) {
  const { user } = useApp();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const loadWishlist = useCallback(async () => {
    if (!supabase || user?.isDemo) {
      setItems([]);
      setLoadError(user?.isDemo ? 'Wishlist tersimpan tersedia untuk akun pembeli aktif.' : 'Koneksi Supabase belum tersedia.');
      setLoading(false);
      return;
    }
    setLoading(true);
    const { data, error } = await supabase
      .from('buyer_wishlist')
      .select('sneaker_id,created_at,sneakers(id,sku,brand,name,edition,condition,release_year,image_url,lowest_ask,highest_bid,last_sale,sneaker_sizes(eu_size,us_size,uk_size,cm_size,ask_price,stock_count))')
      .order('created_at', { ascending: false });
    setLoading(false);
    if (error) {
      setLoadError(error.message);
      return;
    }
    setLoadError('');
    setItems((data || []).map((row) => {
      const sneaker = row.sneakers;
      return {
        ...sneaker,
        imageUrl: sneaker.image_url,
        releaseYear: sneaker.release_year,
        lowestAsk: Number(sneaker.lowest_ask || 0),
        highestBid: Number(sneaker.highest_bid || 0),
        lastSale: Number(sneaker.last_sale || 0),
        sizes: (sneaker.sneaker_sizes || []).map((size) => ({
          eu: size.eu_size, us: size.us_size, uk: size.uk_size, cm: size.cm_size,
          askPrice: size.ask_price == null ? null : Number(size.ask_price), stock: size.stock_count,
        })),
      };
    }).filter((sneaker) => sneaker.id));
  }, [user?.isDemo]);

  useFocusEffect(useCallback(() => { loadWishlist(); }, [loadWishlist]));

  async function removeItem(sneakerId) {
    const { data: profileId, error: profileError } = await supabase.rpc('current_dk_profile_id');
    if (profileError || !profileId) {
      Alert.alert('Wishlist belum diperbarui', profileError?.message || 'Profil pembeli tidak ditemukan.');
      return;
    }
    const { error } = await supabase.from('buyer_wishlist').delete().eq('profile_id', profileId).eq('sneaker_id', sneakerId);
    if (error) Alert.alert('Wishlist belum diperbarui', error.message);
    else setItems((previous) => previous.filter((item) => item.id !== sneakerId));
  }

  function openProduct(sneaker) {
    navigation.getParent()?.navigate('KatalogTab', { screen: 'DetailProduk', params: { sneaker } });
  }

  return (
    <View style={styles.container}>
      <HeaderBar title="Wishlist" subtitle="Produk yang Anda simpan." onBack={() => navigation.goBack()} />
      <ScrollView contentContainerStyle={styles.content}>
        {loading ? <ActivityIndicator color={COLORS.crimson} style={styles.loader} /> : null}
        {loadError ? <Card style={styles.messageCard}><Text style={styles.body}>{loadError}</Text></Card> : null}
        {!loading && !loadError && items.length === 0 ? (
          <Card style={styles.emptyCard}>
            <MaterialIcons name="favorite-border" size={32} color={COLORS.crimson} />
            <Text style={styles.cardTitle}>Wishlist masih kosong</Text>
            <Text style={styles.body}>Tekan ikon hati pada detail produk untuk menyimpan sepatu di sini.</Text>
          </Card>
        ) : null}
        {items.map((sneaker) => (
          <Card key={sneaker.id} style={styles.wishlistCard}>
            <TouchableOpacity style={styles.wishlistItem} onPress={() => openProduct(sneaker)} accessibilityRole="button">
              <Image source={{ uri: sneaker.imageUrl }} style={styles.productImage} resizeMode="contain" />
              <View style={{ flex: 1 }}>
                <Text style={styles.productBrand}>{sneaker.brand}</Text>
                <Text style={styles.cardTitle} numberOfLines={2}>{sneaker.name}</Text>
                <Text style={styles.body}>{sneaker.lowestAsk ? `Mulai Rp ${sneaker.lowestAsk.toLocaleString('id-ID')}` : 'Lihat listing aktif'}</Text>
              </View>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => removeItem(sneaker.id)} style={styles.removeWishlist} accessibilityRole="button">
              <MaterialIcons name="favorite" size={18} color={COLORS.crimson} />
              <Text style={styles.removeText}>Hapus dari wishlist</Text>
            </TouchableOpacity>
          </Card>
        ))}
      </ScrollView>
    </View>
  );
}

export function ProfileNotificationsScreen({ navigation }) {
  const { user } = useApp();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [busy, setBusy] = useState(false);

  const loadNotifications = useCallback(async () => {
    if (!supabase || user?.isDemo) {
      setNotifications([]);
      setLoadError(user?.isDemo ? 'Notifikasi tersimpan tersedia untuk akun aktif.' : 'Koneksi Supabase belum tersedia.');
      setLoading(false);
      return;
    }
    setLoading(true);
    const { data, error } = await supabase
      .from('user_notifications')
      .select('id,category,title,body,order_id,bid_id,read_at,created_at')
      .order('created_at', { ascending: false })
      .limit(50);
    setLoading(false);
    if (error) {
      setLoadError(error.message);
      return;
    }
    setLoadError('');
    setNotifications(data || []);
  }, [user?.isDemo]);

  useFocusEffect(useCallback(() => { loadNotifications(); }, [loadNotifications]));
  const unreadCount = notifications.filter((item) => !item.read_at).length;

  async function markRead(id = null) {
    setBusy(true);
    const { error } = await supabase.rpc('mark_user_notifications_read', { p_notification: id });
    setBusy(false);
    if (error) {
      Alert.alert('Notifikasi belum diperbarui', error.message);
      return false;
    }
    const stamp = new Date().toISOString();
    setNotifications((previous) => previous.map((item) => (!id || item.id === id) && !item.read_at ? { ...item, read_at: stamp } : item));
    return true;
  }

  async function openNotification(item) {
    if (!item.read_at) await markRead(item.id);
    if (item.category === 'order' || item.category === 'offer') {
      navigation.getParent()?.navigate('PesananTab');
    }
  }

  return (
    <View style={styles.container}>
      <HeaderBar
        title="Notifikasi"
        subtitle={unreadCount ? `${unreadCount} belum dibaca` : 'Pembaruan akun dan pesanan'}
        onBack={() => navigation.goBack()}
        rightIcon={unreadCount && !busy ? 'done-all' : undefined}
        onRightPress={() => markRead()}
      />
      <ScrollView contentContainerStyle={styles.content}>
        {loading ? <ActivityIndicator color={COLORS.crimson} style={styles.loader} /> : null}
        {loadError ? <Card style={styles.messageCard}><Text style={styles.body}>{loadError}</Text></Card> : null}
        {!loading && !loadError && notifications.length === 0 ? (
          <Card style={styles.emptyCard}>
            <MaterialIcons name="notifications-none" size={32} color={COLORS.textSubtle} />
            <Text style={styles.cardTitle}>Belum ada notifikasi</Text>
            <Text style={styles.body}>Pembaruan tawaran dan status pesanan akan muncul di sini.</Text>
          </Card>
        ) : null}
        {notifications.map((item) => (
          <TouchableOpacity key={item.id} onPress={() => openNotification(item)} accessibilityRole="button">
            <Card style={[styles.notificationCard, !item.read_at && styles.unreadNotification]}>
              <View style={styles.notificationTop}>
                <View style={styles.notificationIcon}><MaterialIcons name={item.category === 'offer' ? 'gavel' : 'local-shipping'} size={18} color={COLORS.crimson} /></View>
                <View style={styles.notificationCopy}>
                  <Text style={styles.cardTitle}>{item.title}</Text>
                  <Text style={styles.body}>{item.body}</Text>
                  <Text style={styles.notificationDate}>{new Date(item.created_at).toLocaleString('id-ID')}</Text>
                </View>
                {!item.read_at ? <View style={styles.unreadDot} /> : null}
              </View>
            </Card>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.canvas },
  content: { padding: 16, paddingBottom: 32 },
  loader: { marginTop: 34 },
  messageCard: { marginBottom: 10 },
  emptyCard: { alignItems: 'center', padding: 24, gap: 8 },
  cardTitle: { fontFamily: FONTS.displayBold, fontSize: 14, color: COLORS.textDark },
  body: { fontFamily: FONTS.bodyRegular, fontSize: 12, color: COLORS.textSubtle, lineHeight: 18, marginTop: 4 },
  addressCard: { marginBottom: 10 },
  addressTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  addressTitleWrap: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  addressText: { fontFamily: FONTS.bodySemiBold, fontSize: 12, color: COLORS.textDark, marginTop: 9 },
  smallButton: { minHeight: 38, marginTop: 12 },
  addButton: { marginTop: 4 },
  modalBackdrop: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(17,17,17,0.48)' },
  formSheet: { maxHeight: '92%', backgroundColor: COLORS.white, borderTopLeftRadius: RADIUS.xl, borderTopRightRadius: RADIUS.xl, padding: 18, paddingBottom: 24 },
  sheetHandle: { width: 48, height: 5, borderRadius: RADIUS.full, backgroundColor: COLORS.borderDefault, alignSelf: 'center', marginBottom: 14 },
  formHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  formTitle: { fontFamily: FONTS.displayBold, fontSize: 18, color: COLORS.textDark },
  fieldWrap: { marginTop: 10 },
  fieldLabel: { fontFamily: FONTS.bodySemiBold, fontSize: 11, color: COLORS.textSubtle, marginBottom: 5 },
  input: { minHeight: 44, borderWidth: 1, borderColor: COLORS.borderDefault, borderRadius: RADIUS.md, paddingHorizontal: 11, color: COLORS.textDark, fontFamily: FONTS.bodyRegular, fontSize: 13 },
  multilineInput: { minHeight: 72, paddingVertical: 9, textAlignVertical: 'top' },
  defaultToggle: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 14 },
  wishlistCard: { marginBottom: 10 },
  wishlistItem: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  productImage: { width: 78, height: 68, borderRadius: RADIUS.md, backgroundColor: COLORS.canvas },
  productBrand: { fontFamily: FONTS.bodySemiBold, color: COLORS.crimson, fontSize: 10, marginBottom: 3 },
  removeWishlist: { flexDirection: 'row', alignItems: 'center', gap: 5, alignSelf: 'flex-end', marginTop: 12, paddingVertical: 5 },
  removeText: { fontFamily: FONTS.bodySemiBold, fontSize: 11, color: COLORS.crimson },
  notificationCard: { marginBottom: 9 },
  unreadNotification: { borderColor: COLORS.crimson, backgroundColor: '#FFF9FA' },
  notificationTop: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  notificationIcon: { width: 34, height: 34, borderRadius: RADIUS.full, backgroundColor: COLORS.crimsonSoft, alignItems: 'center', justifyContent: 'center' },
  notificationCopy: { flex: 1 },
  notificationDate: { fontFamily: FONTS.bodyRegular, fontSize: 10, color: COLORS.textSubtle, marginTop: 7 },
  unreadDot: { width: 8, height: 8, borderRadius: RADIUS.full, backgroundColor: COLORS.crimson, marginTop: 5 },
});
