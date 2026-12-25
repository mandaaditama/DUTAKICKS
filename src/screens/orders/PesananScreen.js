import React, { useCallback, useState } from 'react';
import {
  Alert,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { MaterialIcons } from '@expo/vector-icons';
import { Badge, Card, HeaderBar, OutlineButton, PriceText, PrimaryButton } from '../../components/UI';
import { useApp } from '../../context/AppContext';
import { supabase } from '../../lib/supabase';
import { COLORS, FONTS, RADIUS } from '../../theme/tokens';

const ORDER_FILTERS = [
  { label: 'Semua', value: 'all' },
  { label: 'Diproses', value: 'processing' },
  { label: 'Dikirim', value: 'shipped' },
  { label: 'Selesai', value: 'completed' },
];

function getOrderStatus(status) {
  if (status === 'verified_in_transit') {
    return { label: 'Dalam Pengiriman', icon: 'local-shipping', backgroundColor: '#E4F0FF', color: '#1460B8' };
  }
  if (status === 'completed') {
    return { label: 'Selesai', icon: 'check-circle', backgroundColor: COLORS.emeraldSoft, color: COLORS.emeraldDark };
  }
  if (status === 'cancelled') {
    return { label: 'Dibatalkan', icon: 'cancel', backgroundColor: COLORS.borderLight, color: COLORS.textSubtle };
  }
  return { label: 'Sedang Diproses', icon: 'schedule', backgroundColor: '#FFE5EF', color: COLORS.crimsonDark };
}

function matchesFilter(order, filter) {
  if (filter === 'all') return true;
  if (filter === 'processing') {
    return ['bid_accepted', 'shipping_to_hub', 'verifying_27_points'].includes(order.status);
  }
  if (filter === 'shipped') return order.status === 'verified_in_transit';
  return order.status === 'completed';
}

export default function PesananScreen({ navigation }) {
  const { user } = useApp();
  const [orders, setOrders] = useState([]);
  const [bids, setBids] = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    if (!supabase || !user?.id) {
      setLoading(false);
      Alert.alert('Gagal memuat', 'Akun harus terhubung ke Supabase.');
      return;
    }

    setLoading(true);
    let query = supabase
      .from('orders')
      .select('*, sneakers(name,image_url), dk_listings(item_condition)')
      .order('created_at', { ascending: false });
    let profileId;
    if (user.role === 'buyer' || user.role === 'seller') {
      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('id')
        .eq('auth_user_id', user.id)
        .single();
      if (profileError) {
        setLoading(false);
        Alert.alert('Gagal memuat profil', profileError.message);
        return;
      }
      profileId = profile.id;
      query = query.eq(user.role === 'seller' ? 'seller_id' : 'buyer_id', profile.id);
    }

    const { data, error } = await query;
    if (error) {
      setLoading(false);
      Alert.alert('Gagal memuat', error.message);
      return;
    }

    let bidRows = [];
    if (user.role === 'buyer') {
      const { data: buyerBids, error: bidError } = await supabase
        .from('bids')
        .select('id,bid_code,amount,eu_size,status,created_at,sneakers(name)')
        .eq('buyer_id', profileId)
        .order('created_at', { ascending: false });
      if (bidError) {
        setLoading(false);
        Alert.alert('Gagal memuat tawaran', bidError.message);
        return;
      }
      bidRows = buyerBids || [];
    }
    setBids(bidRows);
    setOrders(data || []);
    setLoading(false);
  }, [user]);
  useFocusEffect(useCallback(() => { load(); }, [load]));

  async function run(fn, id) {
    if (!supabase) return Alert.alert('Gagal', 'Supabase belum dikonfigurasi.');
    const { error } = await supabase.rpc(fn, { p_order: id });
    if (error) return Alert.alert('Gagal', error.message);
    await load();
  }

  function actionLabel(status) {
    if (user.role === 'seller' && status === 'bid_accepted') return 'Kirim ke admin';
    if (user.role === 'admin' && status === 'shipping_to_hub') return 'Barang diterima, mulai cek';
    if (user.role === 'admin' && status === 'verifying_27_points') return 'Lolos, kirim ke pembeli';
    if (user.role === 'buyer' && status === 'verified_in_transit') return 'Pesanan diterima';
    return null;
  }

  function openOrder(order) {
    if (user.role === 'seller') {
      const routes = {
        bid_accepted: 'SellerPesananMasukSla',
        shipping_to_hub: 'SellerStatusKeHub',
        verifying_27_points: 'SellerUjiFisikMejaLab',
        verified_in_transit: 'SellerVerifikasiLolosCair',
      };
      const screen = routes[order.status];
      if (screen) navigation.navigate('SellerProTab', { screen });
      return;
    }

    if (user.role === 'buyer') {
      const routes = {
        bid_accepted: 'PelacakanPenawaranDiterima',
        shipping_to_hub: 'PelacakanVerifikasi27Titik',
        verifying_27_points: 'PelacakanVerifikasi27Titik',
        verified_in_transit: 'PelacakanVerifikasiLolos',
        completed: 'TransaksiSelesaiRating',
      };
      if (routes[order.status]) navigation.navigate(routes[order.status]);
    }
  }

  function renderOrderCard(order) {
    const status = getOrderStatus(order.status);
    const action = actionLabel(order.status);
    const condition = order.dk_listings?.item_condition;
    const conditionLabel = condition === 'pre_owned' ? 'Bekas' : condition === 'brand_new' ? 'Baru' : null;
    const size = order.eu_size?.replace(/^EU\s*/, '') || '-';
    const updatedDate = new Date(order.updated_at || order.created_at).toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
    const detailText = order.status === 'completed'
      ? `Selesai pada ${updatedDate}`
      : order.status === 'verified_in_transit'
        ? `Nomor Resi: ${order.tracking_number || 'Belum tersedia'}`
        : order.status === 'cancelled'
          ? 'Pesanan dibatalkan.'
          : order.status === 'verifying_27_points'
            ? 'Sepatu sedang diperiksa oleh tim autentikasi.'
            : order.status === 'shipping_to_hub'
              ? 'Pesanan sedang dikirim ke pusat autentikasi.'
              : 'Pesanan akan diproses setelah pembayaran terverifikasi.';

    return (
      <Card key={order.id} style={styles.orderCard}>
        <View style={styles.orderHeader}>
          <Text style={styles.orderCode}>{order.order_code}</Text>
          <View style={[styles.statusPill, { backgroundColor: status.backgroundColor }]}>
            <MaterialIcons name={status.icon} size={15} color={status.color} />
            <Text style={[styles.statusText, { color: status.color }]}>{status.label}</Text>
          </View>
        </View>
        <TouchableOpacity
          style={styles.productRow}
          activeOpacity={0.82}
          onPress={() => openOrder(order)}
          accessibilityRole="button"
          accessibilityLabel={`Lihat pesanan ${order.sneakers?.name || ''}`}
        >
          {order.sneakers?.image_url ? (
            <Image source={{ uri: order.sneakers.image_url }} style={styles.productImage} resizeMode="contain" />
          ) : (
            <View style={styles.productImageFallback}>
              <MaterialIcons name="checkroom" size={28} color={COLORS.textSubtle} />
            </View>
          )}
          <View style={styles.productInfo}>
            <Text style={styles.productName} numberOfLines={2}>{order.sneakers?.name || 'Sneakers'}</Text>
            <Text style={styles.productMeta}>
              Ukuran {size}{conditionLabel ? ` · ${conditionLabel}` : ''}
            </Text>
            <PriceText value={order.price} style={styles.orderPrice} />
          </View>
          <MaterialIcons name="chevron-right" size={25} color={COLORS.textSubtle} />
        </TouchableOpacity>
        <View style={styles.separator} />
        <View style={styles.orderFooter}>
          <View style={styles.footerMessage}>
            <MaterialIcons
              name={order.status === 'completed' ? 'event' : 'local-shipping'}
              size={17}
              color={COLORS.textSubtle}
            />
            <Text style={styles.footerText}>{detailText}</Text>
          </View>
          {user.role === 'buyer' && order.status === 'verified_in_transit' ? (
            <TouchableOpacity style={styles.outlineAction} onPress={() => openOrder(order)}>
              <Text style={styles.outlineActionText}>Lacak Pesanan</Text>
              <MaterialIcons name="chevron-right" size={18} color={COLORS.textDark} />
            </TouchableOpacity>
          ) : null}
          {user.role === 'buyer' && order.status === 'completed' ? (
            <TouchableOpacity
              style={styles.outlineAction}
              onPress={() => navigation.navigate('TransaksiSelesaiRating')}
            >
              <Text style={styles.outlineActionText}>Beri Penilaian</Text>
              <MaterialIcons name="chevron-right" size={18} color={COLORS.textDark} />
            </TouchableOpacity>
          ) : null}
        </View>
        {action ? (
          <View style={styles.adminAction}>
            <PrimaryButton title={action} onPress={() => run('lanjut', order.id)} />
            {user.role === 'admin' && order.status === 'verifying_27_points' ? (
              <OutlineButton title="Tidak lolos" onPress={() => run('tolak', order.id)} />
            ) : null}
          </View>
        ) : null}
      </Card>
    );
  }

  const filteredOrders = orders.filter((order) => matchesFilter(order, filter));

  return (
    <View style={styles.container}>
      <HeaderBar title="DutaKicks" showBrandMark={false} />
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.pageTitle}>Pesanan</Text>
        <Text style={styles.pageSubtitle}>Pantau status pesananmu di sini.</Text>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filters}>
          {ORDER_FILTERS.map((option) => {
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

        {filteredOrders.length === 0 ? (
          <Text style={styles.emptyText}>
            {loading ? 'Memuat pesanan...' : 'Belum ada pesanan pada kategori ini.'}
          </Text>
        ) : filteredOrders.map(renderOrderCard)}

        {user.role === 'buyer' && bids.length > 0 ? (
          <>
            <Text style={styles.sectionTitle}>Tawaran Saya</Text>
            {bids.map((bid) => (
              <Card key={bid.id} style={styles.bidCard}>
                <View style={styles.orderHeader}>
                  <Text style={styles.orderCode}>Tawaran {bid.bid_code}</Text>
                  <Badge
                    label={bid.status === 'active' ? 'Menunggu Jawaban' : bid.status.replace(/_/g, ' ')}
                    variant={bid.status === 'active' ? 'amber' : 'neutral'}
                  />
                </View>
                <Text style={styles.productName}>{bid.sneakers?.name} · Ukuran EU {bid.eu_size}</Text>
                <PriceText value={bid.amount} style={styles.orderPrice} />
              </Card>
            ))}
          </>
        ) : null}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.canvas },
  content: { width: '100%', maxWidth: 820, alignSelf: 'center', padding: 16, paddingBottom: 34 },
  pageTitle: { fontFamily: FONTS.displayBold, fontSize: 28, color: COLORS.textDark },
  pageSubtitle: { fontFamily: FONTS.bodyRegular, fontSize: 14, color: COLORS.textSubtle, marginTop: 2, marginBottom: 24 },
  filters: { gap: 8, paddingBottom: 14 },
  filterPill: {
    minWidth: 90,
    alignItems: 'center',
    paddingHorizontal: 17,
    paddingVertical: 10,
    borderRadius: RADIUS.full,
    backgroundColor: '#F1F2F4',
  },
  filterPillActive: { backgroundColor: COLORS.obsidian },
  filterText: { fontFamily: FONTS.bodySemiBold, fontSize: 12, color: COLORS.textSubtle },
  filterTextActive: { color: COLORS.white },
  emptyText: { paddingVertical: 20, fontFamily: FONTS.bodyRegular, fontSize: 13, color: COLORS.textSubtle },
  orderCard: { marginBottom: 12, padding: 14 },
  orderHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  orderCode: { fontFamily: FONTS.bodyMedium, fontSize: 13, color: COLORS.textSubtle },
  statusPill: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 10, paddingVertical: 7, borderRadius: RADIUS.full },
  statusText: { fontFamily: FONTS.bodySemiBold, fontSize: 11 },
  productRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12 },
  productImage: { width: 76, height: 76, borderRadius: RADIUS.lg, backgroundColor: COLORS.borderLight },
  productImageFallback: {
    width: 76,
    height: 76,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.borderLight,
  },
  productInfo: { flex: 1, minWidth: 0 },
  productName: { fontFamily: FONTS.displayBold, fontSize: 15, color: COLORS.textDark },
  productMeta: { fontFamily: FONTS.bodyRegular, fontSize: 12, color: COLORS.textSubtle, marginTop: 3 },
  orderPrice: { fontSize: 15, marginTop: 3 },
  separator: { height: 1, backgroundColor: COLORS.borderLight, marginVertical: 2 },
  orderFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8, paddingTop: 8 },
  footerMessage: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 8 },
  footerText: { flex: 1, fontFamily: FONTS.bodyRegular, fontSize: 11, color: COLORS.textSubtle },
  outlineAction: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    borderWidth: 1,
    borderColor: COLORS.outline,
    borderRadius: RADIUS.full,
    paddingHorizontal: 11,
    paddingVertical: 7,
  },
  outlineActionText: { fontFamily: FONTS.bodyMedium, fontSize: 11, color: COLORS.textDark },
  adminAction: { gap: 8, marginTop: 10 },
  sectionTitle: { fontFamily: FONTS.displayBold, fontSize: 18, color: COLORS.textDark, marginTop: 20, marginBottom: 10 },
  bidCard: { marginBottom: 10 },
});
