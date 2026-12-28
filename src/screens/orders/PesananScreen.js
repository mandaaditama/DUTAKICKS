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
import { Badge, Card, HeaderBar, PriceText, PrimaryButton } from '../../components/UI';
import { useApp } from '../../context/AppContext';
import { supabase } from '../../lib/supabase';
import { COLORS, FONTS, RADIUS, formatRp } from '../../theme/tokens';

const ORDER_FILTERS = [
  { label: 'Semua', value: 'all' },
  { label: 'Diproses', value: 'processing' },
  { label: 'Dikirim', value: 'shipped' },
  { label: 'Selesai', value: 'completed' },
  { label: 'Dibatalkan', value: 'cancelled' },
];

const BUYER_ORDER_STAGES = [
  { label: 'Pesanan', icon: 'receipt-long' },
  { label: 'Autentikasi', icon: 'verified-user' },
  { label: 'Pengiriman', icon: 'local-shipping' },
  { label: 'Selesai', icon: 'check-circle' },
];

function getOrderStatus(status) {
  if (status === 'bid_accepted') {
    return { label: 'Diproses', icon: 'inventory', backgroundColor: '#FFE5EF', color: COLORS.crimsonDark };
  }
  if (status === 'shipping_to_hub') {
    return { label: 'Menuju Hub', icon: 'local-shipping', backgroundColor: '#FFF2CC', color: '#9A5B00' };
  }
  if (status === 'verifying_27_points') {
    return { label: 'Pemeriksaan', icon: 'verified-user', backgroundColor: '#EDE9FE', color: '#6D28D9' };
  }
  if (status === 'verified_ready_to_ship') {
    return { label: 'Siap dikirim', icon: 'inventory-2', backgroundColor: COLORS.emeraldSoft, color: COLORS.emeraldDark };
  }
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
    return ['bid_accepted', 'shipping_to_hub', 'verifying_27_points', 'verified_ready_to_ship'].includes(order.status);
  }
  if (filter === 'shipped') return order.status === 'verified_in_transit';
  if (filter === 'cancelled') return order.status === 'cancelled';
  return order.status === 'completed';
}

function getBuyerOrderStage(status) {
  if (status === 'bid_accepted') return 0;
  if (status === 'shipping_to_hub' || status === 'verifying_27_points') return 1;
  if (status === 'verified_ready_to_ship' || status === 'verified_in_transit') return 2;
  if (status === 'completed') return 3;
  return -1;
}

export default function PesananScreen({ navigation, route }) {
  const { user } = useApp();
  const userId = user?.id;
  const [orders, setOrders] = useState([]);
  const [bids, setBids] = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [purchasesExpanded, setPurchasesExpanded] = useState(true);
  const [menuVisible, setMenuVisible] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const bidNotice = route?.params?.bidNotice;
  const activeBuyerSection =
    route?.params?.section === 'offers' || bidNotice ? 'offers' : 'purchases';
  const showPurchases = user.role === 'buyer'
    ? activeBuyerSection === 'purchases'
    : purchasesExpanded;
  const showBids = user.role === 'buyer' && activeBuyerSection === 'offers';

  const load = useCallback(async () => {
    if (!supabase || !user?.id) {
      setLoading(false);
      Alert.alert('Gagal memuat', 'Akun harus terhubung ke Supabase.');
      return;
    }

    setLoading(true);
    try {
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
          Alert.alert('Gagal memuat profil', profileError.message);
          return;
        }
        profileId = profile.id;
        query = query.eq(user.role === 'seller' ? 'seller_id' : 'buyer_id', profile.id);
      }

      const { data, error } = await query;
      if (error) {
        Alert.alert('Gagal memuat', error.message);
        return;
      }

      let bidRows = [];
      if (user.role === 'buyer') {
        const { data: buyerBids, error: bidError } = await supabase
          .from('bids')
          .select('id,bid_code,amount,eu_size,status,created_at,sneakers(name,image_url)')
          .eq('buyer_id', profileId)
          .order('created_at', { ascending: false });
        if (bidError) {
          Alert.alert('Gagal memuat tawaran', bidError.message);
          return;
        }
        bidRows = buyerBids || [];
      }
      setBids(bidRows);
      setOrders(data || []);
    } catch (loadError) {
      Alert.alert('Gagal memuat', loadError?.message || 'Koneksi terputus saat memuat pesanan.');
    } finally {
      setLoading(false);
    }
  }, [user]);
  useFocusEffect(useCallback(() => {
    if (bidNotice?.bidCode) {
      setSearchQuery('');
      setFilter('all');
    }
    load();
    if (!supabase || !userId) return undefined;

    const channel = supabase
      .channel(`activity-${userId}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'orders' }, () => load())
      .on('postgres_changes', { event: '*', schema: 'public', table: 'bids' }, () => load())
      .subscribe((status) => {
        if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
          Alert.alert(
            'Pembaruan langsung terputus',
            'Daftar akan dimuat ulang saat halaman dibuka kembali.'
          );
        }
      });

    return () => {
      supabase.removeChannel(channel);
    };
  }, [bidNotice?.bidCode, load, userId]));

  async function run(fn, id) {
    if (!supabase) return Alert.alert('Gagal', 'Supabase belum dikonfigurasi.');
    try {
      const { error } = await supabase.rpc(fn, { p_order: id });
      if (error) return Alert.alert('Gagal', error.message);
      await load();
    } catch (actionError) {
      Alert.alert('Gagal', actionError?.message || 'Konfirmasi pesanan gagal. Silakan coba lagi.');
    }
  }

  function actionLabel(status) {
    if (user.role === 'seller' && status === 'bid_accepted') return 'Kirim ke admin';
    if (user.role === 'admin' && status === 'shipping_to_hub') return 'Barang diterima, mulai cek';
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
        verified_ready_to_ship: 'PelacakanVerifikasiLolos',
        verified_in_transit: 'PelacakanVerifikasiLolos',
        completed: 'PelacakanVerifikasiLolos',
        cancelled: 'PelacakanPenawaranDiterima',
      };
      if (routes[order.status]) navigation.navigate(routes[order.status], { orderId: order.id });
    }
  }

  function renderBuyerOrderProgress(order) {
    if (order.status === 'cancelled') {
      return (
        <View style={styles.cancelledNotice}>
          <MaterialIcons name="cancel" size={17} color={COLORS.crimsonDark} />
          <View style={styles.cancelledCopy}>
            <Text style={styles.cancelledTitle}>Pesanan dibatalkan</Text>
            <Text style={styles.cancelledText}>
              {order.escrow_status === 'refunded'
                ? 'Pengembalian dana tercatat pada status transaksi.'
                : 'Hubungi bantuan jika Anda memerlukan informasi lebih lanjut.'}
            </Text>
          </View>
        </View>
      );
    }

    const activeStage = getBuyerOrderStage(order.status);
    if (activeStage < 0) return null;

    return (
      <View style={styles.buyerProgress} accessibilityLabel={`Tahap pesanan ${activeStage + 1} dari ${BUYER_ORDER_STAGES.length}`}>
        {BUYER_ORDER_STAGES.map((stage, index) => (
          <React.Fragment key={stage.label}>
            <View style={styles.buyerProgressStage}>
              <View
                style={[
                  styles.buyerProgressNode,
                  index < activeStage && styles.buyerProgressNodeDone,
                  index === activeStage && styles.buyerProgressNodeActive,
                ]}
              >
                <MaterialIcons
                  name={index < activeStage ? 'check' : stage.icon}
                  size={13}
                  color={index < activeStage || index === activeStage ? COLORS.white : COLORS.textSubtle}
                />
              </View>
              <Text
                numberOfLines={1}
                style={[
                  styles.buyerProgressLabel,
                  index < activeStage && styles.buyerProgressLabelDone,
                  index === activeStage && styles.buyerProgressLabelActive,
                ]}
              >
                {stage.label}
              </Text>
            </View>
            {index < BUYER_ORDER_STAGES.length - 1 ? (
              <View style={[styles.buyerProgressConnector, index < activeStage && styles.buyerProgressConnectorDone]} />
            ) : null}
          </React.Fragment>
        ))}
      </View>
    );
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
        ? `Lolos pemeriksaan 27 titik. Nomor resi: ${order.tracking_number || 'Belum tersedia'}`
        : order.status === 'verified_ready_to_ship'
          ? 'Lolos pemeriksaan 27 titik. Menunggu kurir dan nomor resi dicatat.'
        : order.status === 'cancelled'
          ? 'Pesanan tidak dapat dilanjutkan.'
          : order.status === 'verifying_27_points'
            ? 'Admin sedang memeriksa keaslian dan kondisi barang melalui checklist 27 titik.'
            : order.status === 'shipping_to_hub'
              ? 'Paket sedang dikirim menuju pusat autentikasi.'
              : 'Pesanan dikonfirmasi. Penjual sedang menyiapkan paket untuk dikirim ke pusat autentikasi.';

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
        {user.role === 'buyer' ? renderBuyerOrderProgress(order) : null}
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
                onPress={() => navigation.navigate('TransaksiSelesaiRating', { orderId: order.id })}
            >
              <Text style={styles.outlineActionText}>Beri Penilaian</Text>
              <MaterialIcons name="chevron-right" size={18} color={COLORS.textDark} />
            </TouchableOpacity>
          ) : null}
        </View>
        {action ? (
          <View style={styles.adminAction}>
            <PrimaryButton
              title={action}
              onPress={() => run('lanjut', order.id)}
            />
          </View>
        ) : null}
      </Card>
    );
  }

  const normalizedSearch = searchQuery.trim().toLocaleLowerCase('id-ID');
  const filteredOrders = orders.filter((order) => {
    const matchesSearch = [order.order_code, order.sneakers?.name, order.tracking_number, order.eu_size, order.status]
      .filter(Boolean)
      .join(' ')
      .toLocaleLowerCase('id-ID')
      .includes(normalizedSearch);
    return matchesFilter(order, filter) && matchesSearch;
  });
  const submittedBid = route?.params?.submittedBid;
  const submittedBidRow = submittedBid?.id ? {
    id: submittedBid.id,
    bid_code: submittedBid.bidCode,
    amount: submittedBid.amount,
    eu_size: submittedBid.euSize,
    status: 'active',
    sneakers: {
      name: submittedBid.sneaker?.name,
      image_url: submittedBid.sneaker?.imageUrl,
    },
  } : null;
  const visibleBids = [
    ...(submittedBidRow ? [submittedBidRow] : []),
    ...bids.filter((bid) => !submittedBidRow || bid.id !== submittedBidRow.id),
  ];
  const filteredBids = visibleBids.filter((bid) => {
    const matchesSearch = [bid.bid_code, bid.sneakers?.name, bid.eu_size, bid.status]
      .filter(Boolean)
      .join(' ')
      .toLocaleLowerCase('id-ID')
      .includes(normalizedSearch);
    return matchesSearch || bid.id === submittedBidRow?.id;
  });

  return (
    <View style={styles.container}>
      <HeaderBar
        title="DutaKicks"
        showBrandMark={false}
        rightIcon={user.role === 'buyer' ? 'menu' : undefined}
        onRightPress={user.role === 'buyer' ? () => setMenuVisible(true) : undefined}
      />
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.pageTitle}>Pesanan</Text>
        <Text style={styles.pageSubtitle}>
          {user.role === 'buyer'
            ? 'Pantau barang yang dibeli dan tawaran yang dikirim.'
            : user.role === 'seller'
              ? 'Pantau pembelian pelanggan dan status pengiriman.'
              : 'Pantau status pesanan di sini.'}
        </Text>
        {user.role !== 'buyer' || showPurchases ? (
          <TouchableOpacity
            onPress={() => user.role !== 'buyer' && setPurchasesExpanded((expanded) => !expanded)}
            style={styles.listSectionHeading}
            accessibilityRole="button"
            accessibilityState={{ expanded: purchasesExpanded }}
            accessibilityLabel={user.role === 'buyer' ? 'Pembelian Saya' : 'Pesanan'}
          >
            <Text style={styles.listSectionTitle}>
              {user.role === 'buyer'
                ? `Pembelian Saya (${filteredOrders.length})`
                : user.role === 'seller'
                  ? `Pesanan dari Pembeli (${filteredOrders.length})`
                  : `Daftar Pesanan (${filteredOrders.length})`}
            </Text>
            {user.role !== 'buyer' ? (
              <MaterialIcons
                name={purchasesExpanded ? 'expand-less' : 'expand-more'}
                size={23}
                color={COLORS.textSubtle}
              />
            ) : null}
          </TouchableOpacity>
        ) : null}

        {showPurchases ? (
          <>
            {user.role === 'buyer' ? (
              <View style={styles.searchBox}>
                <MaterialIcons name="search" size={21} color={COLORS.textSubtle} />
                <TextInput
                  value={searchQuery}
                  onChangeText={setSearchQuery}
                  placeholder="Cari pesanan atau produk"
                  placeholderTextColor={COLORS.textSubtle}
                  style={styles.searchInput}
                  returnKeyType="search"
                  accessibilityLabel="Cari pembelian saya"
                />
                {searchQuery ? (
                  <TouchableOpacity onPress={() => setSearchQuery('')} accessibilityRole="button" accessibilityLabel="Hapus pencarian">
                    <MaterialIcons name="close" size={20} color={COLORS.textSubtle} />
                  </TouchableOpacity>
                ) : null}
              </View>
            ) : null}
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
                {loading
                  ? 'Memuat pesanan...'
                  : user.role === 'buyer'
                    ? normalizedSearch ? 'Tidak ada pesanan yang cocok dengan pencarian.' : 'Belum ada barang yang dibeli.'
                    : 'Belum ada pesanan pada kategori ini.'}
              </Text>
            ) : filteredOrders.map(renderOrderCard)}
          </>
        ) : null}

        {showBids ? (
          <>
            <View
              style={[styles.listSectionHeading, styles.bidsSectionHeading]}
            >
              <Text style={styles.listSectionTitle}>Tawaran Saya ({filteredBids.length})</Text>
            </View>
            <>
              <View style={styles.searchBox}>
                <MaterialIcons name="search" size={21} color={COLORS.textSubtle} />
                <TextInput
                  value={searchQuery}
                  onChangeText={setSearchQuery}
                  placeholder="Cari tawaran atau produk"
                  placeholderTextColor={COLORS.textSubtle}
                  style={styles.searchInput}
                  returnKeyType="search"
                  accessibilityLabel="Cari tawaran saya"
                />
                {searchQuery ? (
                  <TouchableOpacity onPress={() => setSearchQuery('')} accessibilityRole="button" accessibilityLabel="Hapus pencarian">
                    <MaterialIcons name="close" size={20} color={COLORS.textSubtle} />
                  </TouchableOpacity>
                ) : null}
              </View>
              {filteredBids.length === 0 ? (
                <Text style={styles.emptyText}>
                  {loading ? 'Memuat tawaran...' : normalizedSearch ? 'Tidak ada tawaran yang cocok dengan pencarian.' : 'Belum ada tawaran yang dikirim.'}
                </Text>
              ) : filteredBids.map((bid) => {
                const bidStatusLabels = {
                  active: { label: 'Menunggu Penjual', variant: 'amber' },
                  accepted: { label: 'Diterima', variant: 'emerald' },
                  rejected: { label: 'Ditolak', variant: 'crimson' },
                  expired: { label: 'Kedaluwarsa', variant: 'neutral' },
                };
                const bidStatus = bidStatusLabels[bid.status] || {
                  label: bid.status.replace(/_/g, ' '),
                  variant: 'neutral',
                };
                return (
                  <Card key={bid.id} style={styles.bidCard}>
                    <View style={styles.orderHeader}>
                      <Text style={styles.orderCode}>Tawaran {bid.bid_code}</Text>
                      <Badge
                        label={bidStatus.label}
                        variant={bidStatus.variant}
                      />
                    </View>
                    <View style={styles.bidProductRow}>
                      {bid.sneakers?.image_url ? (
                        <Image
                          source={{ uri: bid.sneakers.image_url }}
                          style={styles.productImage}
                          resizeMode="contain"
                        />
                      ) : (
                        <View style={styles.productImageFallback}>
                          <MaterialIcons name="checkroom" size={28} color={COLORS.textSubtle} />
                        </View>
                      )}
                      <View style={styles.productInfo}>
                        <Text style={styles.productName} numberOfLines={2}>
                          {bid.sneakers?.name || 'Sneakers'}
                        </Text>
                        <Text style={styles.productMeta}>
                          Ukuran {bid.eu_size?.replace(/^EU\s*/, '') || '-'}
                        </Text>
                        <PriceText value={bid.amount} style={styles.orderPrice} />
                      </View>
                    </View>
                  </Card>
                );
              })}
            </>
          </>
        ) : null}
      </ScrollView>
      {user.role === 'buyer' ? (
        <Modal visible={menuVisible} transparent animationType="fade" onRequestClose={() => setMenuVisible(false)}>
          <View style={styles.menuLayer}>
            <Pressable style={styles.menuBackdrop} onPress={() => setMenuVisible(false)} accessibilityLabel="Tutup menu" />
            <View style={styles.menuPanel}>
              <View style={styles.menuHeader}>
                <Text style={styles.menuTitle}>Menu Pesanan</Text>
                <TouchableOpacity onPress={() => setMenuVisible(false)} accessibilityRole="button" accessibilityLabel="Tutup menu">
                  <MaterialIcons name="close" size={22} color={COLORS.textDark} />
                </TouchableOpacity>
              </View>
              <TouchableOpacity
                style={[styles.menuItem, activeBuyerSection === 'purchases' && styles.menuItemActive]}
                onPress={() => { navigation.setParams({ section: 'purchases' }); setSearchQuery(''); setMenuVisible(false); }}
                accessibilityRole="button"
              >
                <MaterialIcons name="local-shipping" size={21} color={activeBuyerSection === 'purchases' ? COLORS.crimson : COLORS.textSubtle} />
                <Text style={[styles.menuItemText, activeBuyerSection === 'purchases' && styles.menuItemTextActive]}>Pembelian Saya</Text>
                <Text style={styles.menuCount}>{orders.length}</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.menuItem, activeBuyerSection === 'offers' && styles.menuItemActive]}
                onPress={() => { navigation.setParams({ section: 'offers' }); setSearchQuery(''); setMenuVisible(false); }}
                accessibilityRole="button"
              >
                <MaterialIcons name="handshake" size={21} color={activeBuyerSection === 'offers' ? COLORS.crimson : COLORS.textSubtle} />
                <Text style={[styles.menuItemText, activeBuyerSection === 'offers' && styles.menuItemTextActive]}>Tawaran Saya</Text>
                <Text style={styles.menuCount}>{visibleBids.length}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
      ) : null}
      {user.role === 'buyer' && bidNotice ? (
        <Modal
          visible
          transparent
          animationType="fade"
          onRequestClose={() => navigation.setParams({ bidNotice: undefined })}
        >
          <View style={styles.noticeLayer}>
            <Pressable
              style={styles.noticeBackdrop}
              onPress={() => navigation.setParams({ bidNotice: undefined })}
              accessibilityLabel="Tutup notifikasi penawaran"
            />
            <View style={styles.noticeDialog} accessibilityViewIsModal>
              <View style={styles.noticeIcon}>
                <MaterialIcons name="check-circle" size={28} color={COLORS.emeraldDark} />
              </View>
              <Text style={styles.noticeTitle}>Penawaran berhasil dikirim</Text>
              <Text style={styles.noticeDescription}>
                {bidNotice.sneakerName} · {formatRp(bidNotice.amount)}
                {bidNotice.bidCode ? ` · ${bidNotice.bidCode}` : ''}
              </Text>
              <Text style={styles.noticeHint}>Penawaran Anda sudah ada di bagian Tawaran Saya.</Text>
              <TouchableOpacity
                style={styles.noticeButton}
                onPress={() => navigation.setParams({ bidNotice: undefined })}
                accessibilityRole="button"
              >
                <Text style={styles.noticeButtonText}>Lanjutkan</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.canvas },
  content: { width: '100%', maxWidth: 820, alignSelf: 'center', padding: 16, paddingBottom: 34 },
  pageTitle: { fontFamily: FONTS.displayBold, fontSize: 28, color: COLORS.textDark },
  pageSubtitle: { fontFamily: FONTS.bodyRegular, fontSize: 14, color: COLORS.textSubtle, marginTop: 2, marginBottom: 24 },
  filters: { gap: 8, paddingBottom: 14 },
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
  buyerProgress: { flexDirection: 'row', alignItems: 'flex-start', paddingTop: 8, paddingBottom: 10 },
  buyerProgressStage: { width: 58, alignItems: 'center', gap: 5 },
  buyerProgressNode: {
    width: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: COLORS.borderDefault,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.white,
  },
  buyerProgressNodeDone: { borderColor: COLORS.emerald, backgroundColor: COLORS.emerald },
  buyerProgressNodeActive: { borderColor: COLORS.crimson, backgroundColor: COLORS.crimson },
  buyerProgressLabel: { color: COLORS.textSubtle, fontFamily: FONTS.bodyMedium, fontSize: 9, textAlign: 'center' },
  buyerProgressLabelDone: { color: COLORS.emeraldDark },
  buyerProgressLabelActive: { color: COLORS.crimsonDark, fontFamily: FONTS.bodyBold },
  buyerProgressConnector: { height: 2, flex: 1, minWidth: 6, marginTop: 11, backgroundColor: COLORS.borderDefault },
  buyerProgressConnectorDone: { backgroundColor: COLORS.emerald },
  cancelledNotice: { flexDirection: 'row', alignItems: 'flex-start', gap: 8, padding: 10, marginTop: 4, marginBottom: 8, borderRadius: RADIUS.md, backgroundColor: COLORS.crimsonSoft },
  cancelledCopy: { flex: 1, gap: 2 },
  cancelledTitle: { color: COLORS.crimsonDark, fontFamily: FONTS.bodyBold, fontSize: 11 },
  cancelledText: { color: COLORS.textSubtle, fontFamily: FONTS.bodyRegular, fontSize: 10, lineHeight: 14 },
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
  listSectionHeading: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 8,
    marginBottom: 8,
  },
  bidsSectionHeading: { marginTop: 18 },
  listSectionTitle: { flex: 1, fontFamily: FONTS.displayBold, fontSize: 18, color: COLORS.textDark },
  bidCard: { marginBottom: 10 },
  bidProductRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingTop: 10 },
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
  menuItem: { minHeight: 52, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 12, borderRadius: RADIUS.lg },
  menuItemActive: { backgroundColor: COLORS.crimsonSoft },
  menuItemText: { flex: 1, fontFamily: FONTS.bodySemiBold, fontSize: 14, color: COLORS.textDark },
  menuItemTextActive: { color: COLORS.crimsonDark },
  menuCount: { fontFamily: FONTS.bodyMedium, fontSize: 12, color: COLORS.textSubtle },
  noticeLayer: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 24 },
  noticeBackdrop: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(17,17,17,0.48)' },
  noticeDialog: {
    width: '100%',
    maxWidth: 380,
    alignItems: 'center',
    padding: 22,
    borderRadius: RADIUS.xl,
    backgroundColor: COLORS.white,
  },
  noticeIcon: {
    width: 54,
    height: 54,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.emeraldSoft,
  },
  noticeTitle: { fontFamily: FONTS.displayBold, fontSize: 18, textAlign: 'center', color: COLORS.textDark },
  noticeDescription: { marginTop: 8, fontFamily: FONTS.bodySemiBold, fontSize: 13, textAlign: 'center', color: COLORS.textDark },
  noticeHint: { marginTop: 8, fontFamily: FONTS.bodyRegular, fontSize: 12, textAlign: 'center', color: COLORS.textSubtle },
  noticeButton: {
    minHeight: 46,
    alignSelf: 'stretch',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 18,
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.obsidian,
  },
  noticeButtonText: { fontFamily: FONTS.displayBold, fontSize: 14, color: COLORS.white },
});
