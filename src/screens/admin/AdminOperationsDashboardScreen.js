import React, { useCallback, useMemo, useState } from 'react';
import {
  ActivityIndicator,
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
import { Badge, Card, HeaderBar } from '../../components/UI';
import { supabase } from '../../lib/supabase';
import { COLORS, FONTS, RADIUS, formatRp } from '../../theme/tokens';

const FILTERS = [
  { id: 'needs_review', label: 'Perlu tindakan' },
  { id: 'all', label: 'Semua' },
  { id: 'in_progress', label: 'Diproses' },
  { id: 'finished', label: 'Selesai' },
];

const STATUS = {
  bid_accepted: { label: 'Menunggu penjual mengirim', variant: 'amber' },
  shipping_to_hub: { label: 'Paket menuju hub', variant: 'amber' },
  verifying_27_points: { label: 'Menunggu pemeriksaan admin', variant: 'crimson' },
  verified_ready_to_ship: { label: 'Lolos, siap dikirim', variant: 'emerald' },
  verified_in_transit: { label: 'Lolos, menuju pembeli', variant: 'emerald' },
  completed: { label: 'Selesai', variant: 'emerald' },
  cancelled: { label: 'Ditolak dan dana dikembalikan', variant: 'neutral' },
};

function groupForStatus(status) {
  if (status === 'shipping_to_hub' || status === 'verifying_27_points' || status === 'verified_ready_to_ship') return 'needs_review';
  if (status === 'bid_accepted' || status === 'verified_in_transit') return 'in_progress';
  if (status === 'completed' || status === 'cancelled') return 'finished';
  return 'in_progress';
}

export default function AdminOperationsDashboardScreen({ navigation }) {
  const [orders, setOrders] = useState([]);
  const [filter, setFilter] = useState('needs_review');
  const [loading, setLoading] = useState(true);
  const [busyOrderId, setBusyOrderId] = useState(null);
  const [loadError, setLoadError] = useState('');
  const [confirmOrder, setConfirmOrder] = useState(null);
  const [actionNotice, setActionNotice] = useState(null);
  const [successNotice, setSuccessNotice] = useState('');
  const [shippingInputs, setShippingInputs] = useState({});

  const loadOrders = useCallback(async () => {
    if (!supabase) {
      setOrders([]);
      setLoadError('Koneksi Supabase belum tersedia. Dashboard admin membutuhkan koneksi database.');
      setLoading(false);
      return;
    }

    setLoadError('');
    const { data: rows, error } = await supabase
      .from('orders')
      .select('id,order_code,sneaker_id,buyer_id,seller_id,eu_size,us_size,price,status,escrow_status,verification_progress,courier_name,tracking_number,created_at')
      .order('created_at', { ascending: false });

    if (error) {
      setLoadError(error.message);
      setOrders([]);
      setLoading(false);
      return;
    }

    const profileIds = [...new Set((rows || []).flatMap((row) => [row.buyer_id, row.seller_id]).filter(Boolean))];
    const sneakerIds = [...new Set((rows || []).map((row) => row.sneaker_id).filter(Boolean))];
    const [profilesResult, sneakersResult] = await Promise.all([
      profileIds.length
        ? supabase.from('profiles').select('id,full_name,username').in('id', profileIds)
        : Promise.resolve({ data: [], error: null }),
      sneakerIds.length
        ? supabase.from('sneakers').select('id,brand,name,edition').in('id', sneakerIds)
        : Promise.resolve({ data: [], error: null }),
    ]);

    if (profilesResult.error || sneakersResult.error) {
      setLoadError(profilesResult.error?.message || sneakersResult.error?.message || 'Detail pesanan gagal dimuat.');
      setOrders([]);
      setLoading(false);
      return;
    }

    const profilesById = new Map((profilesResult.data || []).map((profile) => [profile.id, profile]));
    const sneakersById = new Map((sneakersResult.data || []).map((sneaker) => [sneaker.id, sneaker]));
    setOrders((rows || []).map((row) => ({
      ...row,
      buyer: profilesById.get(row.buyer_id),
      seller: profilesById.get(row.seller_id),
      sneaker: sneakersById.get(row.sneaker_id),
    })));
    setLoading(false);
  }, []);

  useFocusEffect(useCallback(() => {
    loadOrders();
  }, [loadOrders]));

  const counts = useMemo(() => ({
    total: orders.length,
    review: orders.filter((order) => groupForStatus(order.status) === 'needs_review').length,
    transit: orders.filter((order) => order.status === 'verified_in_transit').length,
    completed: orders.filter((order) => order.status === 'completed').length,
  }), [orders]);

  const visibleOrders = useMemo(() => {
    if (filter === 'all') return orders;
    if (filter === 'finished') return orders.filter((order) => groupForStatus(order.status) === 'finished');
    return orders.filter((order) => groupForStatus(order.status) === filter);
  }, [filter, orders]);

  async function transitionOrder(order) {
    setBusyOrderId(order.id);
    setActionNotice(null);
    const { error } = await supabase.rpc('lanjut', { p_order: order.id });
    if (error) {
      setActionNotice({ type: 'error', text: `Pemeriksaan belum dimulai: ${error.message}` });
      setBusyOrderId(null);
      return;
    }
    await loadOrders();
    setBusyOrderId(null);
    setSuccessNotice(`Pesanan ${order.order_code} masuk tahap pemeriksaan admin. Checklist 27 titik sekarang tersedia.`);
  }

  function updateShippingInput(orderId, field, value) {
    setShippingInputs((current) => ({
      ...current,
      [orderId]: { ...current[orderId], [field]: value },
    }));
  }

  async function markOrderShipped(order) {
    const input = shippingInputs[order.id] || {};
    const courierName = String(input.courierName || '').trim();
    const trackingNumber = String(input.trackingNumber || '').trim();
    if (!courierName || !trackingNumber) {
      setActionNotice({ type: 'error', text: 'Isi nama kurir dan nomor resi sebelum menandai paket dikirim.' });
      return;
    }

    setBusyOrderId(order.id);
    setActionNotice(null);
    try {
      const { error } = await supabase.rpc('mark_order_shipped_to_buyer', {
        p_order: order.id,
        p_courier_name: courierName,
        p_tracking_number: trackingNumber,
      });
      if (error) {
        setActionNotice({ type: 'error', text: `Pengiriman belum tercatat: ${error.message}` });
        return;
      }
      setShippingInputs((current) => {
        const next = { ...current };
        delete next[order.id];
        return next;
      });
      await loadOrders();
      setSuccessNotice(`Kurir dan resi pesanan ${order.order_code} sudah dicatat. Pembeli dapat melihat informasi pengiriman.`);
    } catch (error) {
      setActionNotice({ type: 'error', text: `Pengiriman belum tercatat: ${error.message || 'Silakan coba lagi.'}` });
    } finally {
      setBusyOrderId(null);
    }
  }

  function renderOrder(order) {
    const badge = STATUS[order.status] || { label: order.status, variant: 'neutral' };
    const sneakerName = [order.sneaker?.brand, order.sneaker?.name, order.sneaker?.edition]
      .filter(Boolean)
      .join(' ');
    const buyerName = order.buyer?.full_name || order.buyer?.username || 'Pembeli';
    const sellerName = order.seller?.full_name || order.seller?.username || 'Penjual';
    const isBusy = busyOrderId === order.id;

    return (
      <Card key={order.id} style={styles.orderCard}>
        <View style={styles.orderTop}>
          <View style={{ flex: 1 }}>
            <Text style={styles.orderCode}>{order.order_code}</Text>
            <Text style={styles.orderDate}>
              {order.created_at ? new Date(order.created_at).toLocaleDateString('id-ID') : 'Tanggal tidak tersedia'}
            </Text>
          </View>
          <Badge label={badge.label} variant={badge.variant} />
        </View>

        <Text style={styles.sneakerName}>{sneakerName || 'Detail sepatu tidak tersedia'}</Text>
        <View style={styles.orderMetaRow}>
          <MaterialIcons name="straighten" size={15} color={COLORS.textSubtle} />
          <Text style={styles.orderMetaText}>{order.eu_size} / {order.us_size}</Text>
          <View style={styles.metaDivider} />
          <MaterialIcons name="payments" size={15} color={COLORS.textSubtle} />
          <Text style={styles.orderMetaText}>{formatRp(order.price)}</Text>
        </View>
        <View style={styles.peopleBox}>
          <Text style={styles.personText}><Text style={styles.personLabel}>Pembeli </Text>{buyerName}</Text>
          <Text style={styles.personText}><Text style={styles.personLabel}>Penjual </Text>{sellerName}</Text>
          <Text style={styles.personText}><Text style={styles.personLabel}>Escrow </Text>{order.escrow_status || '—'}</Text>
        </View>

        {order.status === 'verified_in_transit' ? (
          <View style={styles.peopleBox}>
            <Text style={styles.personText}><Text style={styles.personLabel}>Kurir </Text>{order.courier_name || 'Belum dicatat'}</Text>
            <Text style={styles.personText}><Text style={styles.personLabel}>Nomor resi </Text>{order.tracking_number || 'Belum dicatat'}</Text>
          </View>
        ) : null}

        {order.status === 'shipping_to_hub' ? (
          <TouchableOpacity
            disabled={isBusy}
            style={[styles.actionButton, styles.primaryAction, isBusy && styles.disabledAction]}
            onPress={() => setConfirmOrder(order)}
            accessibilityRole="button"
          >
            {isBusy ? <ActivityIndicator color={COLORS.white} /> : <MaterialIcons name="fact-check" size={18} color={COLORS.white} />}
            <Text style={styles.primaryActionText}>{isBusy ? 'Memproses...' : 'Mulai pemeriksaan barang'}</Text>
          </TouchableOpacity>
        ) : null}

        {order.status === 'verifying_27_points' ? (
          <TouchableOpacity
            style={[styles.actionButton, styles.primaryAction]}
            onPress={() => navigation.navigate('AdminChecklist27Titik', { orderId: order.id })}
            accessibilityRole="button"
          >
            <MaterialIcons name="fact-check" size={18} color={COLORS.white} />
            <Text style={styles.primaryActionText}>Buka checklist 27 titik</Text>
          </TouchableOpacity>
        ) : null}
        {order.status === 'verified_ready_to_ship' ? (
          <View style={styles.shippingForm}>
            <Text style={styles.shippingFormTitle}>Pemeriksaan lolos. Catat penyerahan paket ke kurir.</Text>
            <TextInput
              value={shippingInputs[order.id]?.courierName || ''}
              onChangeText={(value) => updateShippingInput(order.id, 'courierName', value)}
              placeholder="Nama kurir, misalnya JNE"
              placeholderTextColor={COLORS.textSubtle}
              style={styles.shippingInput}
              maxLength={80}
              editable={!isBusy}
              accessibilityLabel={`Nama kurir pesanan ${order.order_code}`}
            />
            <TextInput
              value={shippingInputs[order.id]?.trackingNumber || ''}
              onChangeText={(value) => updateShippingInput(order.id, 'trackingNumber', value)}
              placeholder="Nomor resi"
              placeholderTextColor={COLORS.textSubtle}
              style={styles.shippingInput}
              maxLength={120}
              autoCapitalize="characters"
              editable={!isBusy}
              accessibilityLabel={`Nomor resi pesanan ${order.order_code}`}
            />
            <TouchableOpacity
              disabled={isBusy}
              style={[styles.actionButton, styles.primaryAction, isBusy && styles.disabledAction]}
              onPress={() => markOrderShipped(order)}
              accessibilityRole="button"
            >
              {isBusy ? <ActivityIndicator color={COLORS.white} /> : <MaterialIcons name="local-shipping" size={18} color={COLORS.white} />}
              <Text style={styles.primaryActionText}>{isBusy ? 'Menyimpan pengiriman...' : 'Paket diserahkan ke kurir'}</Text>
            </TouchableOpacity>
          </View>
        ) : null}
      </Card>
    );
  }

  return (
    <View style={styles.container}>
      <HeaderBar
        title="DutaKicks"
        subtitle="Panel Admin · DutaHub"
        showBrandMark={false}
        rightIcon="refresh"
        onRightPress={() => {
          setLoading(true);
          loadOrders();
        }}
      />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.welcomeRow}>
          <View style={styles.welcomeIcon}><MaterialIcons name="admin-panel-settings" size={22} color={COLORS.white} /></View>
          <View style={{ flex: 1 }}>
            <Text style={styles.welcomeTitle}>Panel operasional</Text>
            <Text style={styles.welcomeText}>Pantau barang masuk dan keputusan pemeriksaan.</Text>
          </View>
          <Badge label="ADMIN" variant="obsidian" />
        </View>

        <View style={styles.kpiGrid}>
          <Kpi label="TOTAL PESANAN" value={counts.total} icon="receipt-long" />
          <Kpi label="PERLU TINDAKAN" value={counts.review} icon="pending-actions" color={COLORS.crimson} />
          <Kpi label="DIKIRIM KE BUYER" value={counts.transit} icon="local-shipping" color={COLORS.emerald} />
          <Kpi label="SELESAI" value={counts.completed} icon="task-alt" />
        </View>

        <View style={styles.sectionHeading}>
          <View>
            <Text style={styles.sectionTitle}>Antrean pesanan</Text>
            <Text style={styles.sectionSubtitle}>Data langsung dari database DutaKicks</Text>
          </View>
          <Badge label={`${visibleOrders.length} pesanan`} variant="neutral" />
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterRow}>
          {FILTERS.map((item) => {
            const active = filter === item.id;
            return (
              <TouchableOpacity
                key={item.id}
                onPress={() => setFilter(item.id)}
                style={[styles.filterChip, active && styles.filterChipActive]}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
              >
                <Text style={[styles.filterText, active && styles.filterTextActive]}>{item.label}</Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {actionNotice?.type === 'error' ? (
          <View style={[styles.actionNotice, actionNotice.type === 'error' && styles.actionNoticeError]}>
            <MaterialIcons
              name={actionNotice.type === 'error' ? 'error-outline' : 'check-circle'}
              size={17}
              color={actionNotice.type === 'error' ? COLORS.crimsonDark : COLORS.emeraldDark}
            />
            <Text style={[styles.actionNoticeText, actionNotice.type === 'error' && styles.actionNoticeErrorText]}>{actionNotice.text}</Text>
          </View>
        ) : null}

        {loading ? (
          <View style={styles.stateBox}><ActivityIndicator size="large" color={COLORS.crimson} /><Text style={styles.stateText}>Memuat pesanan...</Text></View>
        ) : loadError ? (
          <Card style={styles.emptyCard}>
            <MaterialIcons name="cloud-off" size={30} color={COLORS.crimson} />
            <Text style={styles.emptyTitle}>Pesanan belum dapat dimuat</Text>
            <Text style={styles.emptyText}>{loadError}</Text>
            <TouchableOpacity style={styles.retryButton} onPress={() => { setLoading(true); loadOrders(); }}>
              <Text style={styles.retryText}>Coba lagi</Text>
            </TouchableOpacity>
          </Card>
        ) : visibleOrders.length ? (
          visibleOrders.map(renderOrder)
        ) : (
          <Card style={styles.emptyCard}>
            <MaterialIcons name="inventory-2" size={30} color={COLORS.textSubtle} />
            <Text style={styles.emptyTitle}>Belum ada pesanan di bagian ini</Text>
            <Text style={styles.emptyText}>Pesanan yang masuk akan muncul di sini setelah statusnya tercatat di Supabase.</Text>
          </Card>
        )}

        <Text style={styles.footerNote}>Keputusan admin tercatat melalui fungsi database dengan validasi role admin.</Text>
      </ScrollView>

      <Modal
        visible={Boolean(confirmOrder)}
        transparent
        animationType="fade"
        onRequestClose={() => setConfirmOrder(null)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.confirmCard}>
            <View style={styles.confirmIcon}>
              <MaterialIcons name="inventory-2" size={23} color={COLORS.obsidian} />
            </View>
            <Text style={styles.confirmTitle}>Paket sudah tiba di hub?</Text>
            <Text style={styles.confirmCopy}>
              Konfirmasi hanya jika paket {confirmOrder?.order_code} sudah diterima secara fisik. Setelah dikonfirmasi, status pemeriksaan admin dimulai.
            </Text>
            <View style={styles.confirmActions}>
              <TouchableOpacity style={styles.cancelButton} onPress={() => setConfirmOrder(null)} accessibilityRole="button">
                <Text style={styles.cancelButtonText}>Belum</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.confirmButton}
                disabled={!confirmOrder || busyOrderId === confirmOrder?.id}
                onPress={() => {
                  const order = confirmOrder;
                  setConfirmOrder(null);
                  if (order) transitionOrder(order);
                }}
                accessibilityRole="button"
              >
                {busyOrderId === confirmOrder?.id ? <ActivityIndicator color={COLORS.white} /> : null}
                <Text style={styles.confirmButtonText}>Ya, paket diterima</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
      <Modal
        visible={Boolean(successNotice)}
        transparent
        animationType="fade"
        onRequestClose={() => setSuccessNotice('')}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.successCard}>
            <View style={styles.successIcon}>
              <MaterialIcons name="check-circle" size={28} color={COLORS.emeraldDark} />
            </View>
            <Text style={styles.successTitle}>Berhasil</Text>
            <Text style={styles.successCopy}>{successNotice}</Text>
            <TouchableOpacity
              style={styles.successCloseButton}
              onPress={() => setSuccessNotice('')}
              accessibilityRole="button"
            >
              <Text style={styles.successCloseText}>Tutup</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

function Kpi({ label, value, icon, color = COLORS.textDark }) {
  return (
    <Card style={styles.kpiCard}>
      <View style={styles.kpiTop}>
        <MaterialIcons name={icon} size={18} color={color} />
        <Text style={[styles.kpiValue, { color }]}>{value}</Text>
      </View>
      <Text style={styles.kpiLabel}>{label}</Text>
    </Card>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.canvas },
  content: { padding: 16, paddingBottom: 34 },
  welcomeRow: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 14, borderRadius: RADIUS.lg, backgroundColor: COLORS.white, borderWidth: 1, borderColor: COLORS.borderDefault },
  welcomeIcon: { width: 42, height: 42, borderRadius: 13, backgroundColor: COLORS.obsidian, alignItems: 'center', justifyContent: 'center' },
  welcomeTitle: { color: COLORS.textDark, fontFamily: FONTS.displayBold, fontSize: 15 },
  welcomeText: { color: COLORS.textSubtle, fontFamily: FONTS.bodyRegular, fontSize: 11, marginTop: 3 },
  kpiGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 12 },
  kpiCard: { width: '48%', minHeight: 82, padding: 12, justifyContent: 'space-between' },
  kpiTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  kpiValue: { fontFamily: FONTS.displayExtraBold, fontSize: 21 },
  kpiLabel: { color: COLORS.textSubtle, fontFamily: FONTS.bodySemiBold, fontSize: 9, letterSpacing: 0.4, marginTop: 8 },
  sectionHeading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 22, marginBottom: 8 },
  sectionTitle: { color: COLORS.textDark, fontFamily: FONTS.displayBold, fontSize: 17 },
  sectionSubtitle: { color: COLORS.textSubtle, fontFamily: FONTS.bodyRegular, fontSize: 11, marginTop: 3 },
  filterRow: { gap: 8, paddingVertical: 8 },
  filterChip: { paddingHorizontal: 13, paddingVertical: 9, backgroundColor: COLORS.white, borderColor: COLORS.borderDefault, borderWidth: 1, borderRadius: RADIUS.full },
  filterChipActive: { backgroundColor: COLORS.obsidian, borderColor: COLORS.obsidian },
  filterText: { color: COLORS.textDark, fontFamily: FONTS.bodySemiBold, fontSize: 11 },
  filterTextActive: { color: COLORS.white },
  actionNotice: { flexDirection: 'row', gap: 8, alignItems: 'center', padding: 11, borderRadius: RADIUS.md, backgroundColor: COLORS.emeraldSoft, marginBottom: 4 },
  actionNoticeError: { backgroundColor: COLORS.crimsonSoft },
  actionNoticeText: { flex: 1, color: COLORS.emeraldDark, fontFamily: FONTS.bodySemiBold, fontSize: 11, lineHeight: 16 },
  actionNoticeErrorText: { color: COLORS.crimsonDark },
  orderCard: { marginTop: 10 },
  orderTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 },
  orderCode: { color: COLORS.textDark, fontFamily: FONTS.displayExtraBold, fontSize: 13 },
  orderDate: { color: COLORS.textSubtle, fontFamily: FONTS.bodyRegular, fontSize: 10, marginTop: 3 },
  sneakerName: { color: COLORS.textDark, fontFamily: FONTS.displayBold, fontSize: 14, marginTop: 13 },
  orderMetaRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 9 },
  orderMetaText: { color: COLORS.textSubtle, fontFamily: FONTS.bodySemiBold, fontSize: 11 },
  metaDivider: { width: 1, height: 14, backgroundColor: COLORS.borderDefault, marginHorizontal: 3 },
  peopleBox: { padding: 10, borderRadius: RADIUS.md, backgroundColor: COLORS.canvas, marginTop: 12, gap: 4 },
  personText: { color: COLORS.textDark, fontFamily: FONTS.bodyRegular, fontSize: 11 },
  personLabel: { color: COLORS.textSubtle, fontFamily: FONTS.bodySemiBold },
  actionButton: { minHeight: 43, paddingHorizontal: 12, borderRadius: RADIUS.md, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7 },
  shippingForm: { gap: 8, marginTop: 12 },
  shippingFormTitle: { color: COLORS.textDark, fontFamily: FONTS.bodySemiBold, fontSize: 11, lineHeight: 16 },
  shippingInput: { minHeight: 42, borderWidth: 1, borderColor: COLORS.borderDefault, borderRadius: RADIUS.md, backgroundColor: COLORS.white, color: COLORS.textDark, fontFamily: FONTS.bodyRegular, fontSize: 12, paddingHorizontal: 11 },
  primaryAction: { backgroundColor: COLORS.obsidian, marginTop: 12 },
  primaryActionText: { color: COLORS.white, fontFamily: FONTS.displayBold, fontSize: 12 },
  disabledAction: { opacity: 0.5 },
  modalBackdrop: { flex: 1, backgroundColor: 'rgba(17,17,17,0.5)', alignItems: 'center', justifyContent: 'center', padding: 22 },
  confirmCard: { width: '100%', maxWidth: 420, backgroundColor: COLORS.white, borderRadius: RADIUS.xl, padding: 20 },
  successCard: { width: '100%', maxWidth: 420, alignItems: 'center', backgroundColor: COLORS.white, borderRadius: RADIUS.xl, padding: 22 },
  successIcon: { width: 54, height: 54, alignItems: 'center', justifyContent: 'center', borderRadius: RADIUS.full, backgroundColor: COLORS.emeraldSoft },
  successTitle: { color: COLORS.textDark, fontFamily: FONTS.displayBold, fontSize: 17, textAlign: 'center', marginTop: 12 },
  successCopy: { color: COLORS.textSubtle, fontFamily: FONTS.bodyRegular, fontSize: 12, lineHeight: 18, textAlign: 'center', marginTop: 7 },
  successCloseButton: { minHeight: 44, alignSelf: 'stretch', alignItems: 'center', justifyContent: 'center', marginTop: 17, borderRadius: RADIUS.md, backgroundColor: COLORS.obsidian },
  successCloseText: { color: COLORS.white, fontFamily: FONTS.displayBold, fontSize: 12 },
  confirmIcon: { width: 48, height: 48, borderRadius: RADIUS.full, alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.amberSoft, alignSelf: 'center' },
  confirmTitle: { color: COLORS.textDark, fontFamily: FONTS.displayBold, fontSize: 17, textAlign: 'center', marginTop: 14 },
  confirmCopy: { color: COLORS.textSubtle, fontFamily: FONTS.bodyRegular, fontSize: 12, lineHeight: 18, textAlign: 'center', marginTop: 8 },
  confirmActions: { flexDirection: 'row', gap: 9, marginTop: 18 },
  cancelButton: { flex: 1, minHeight: 44, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: COLORS.borderDefault, borderRadius: RADIUS.md },
  cancelButtonText: { color: COLORS.textDark, fontFamily: FONTS.displaySemiBold, fontSize: 12 },
  confirmButton: { flex: 1.35, minHeight: 44, alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.obsidian, borderRadius: RADIUS.md, flexDirection: 'row', gap: 6, paddingHorizontal: 8 },
  confirmButtonText: { color: COLORS.white, fontFamily: FONTS.displayBold, fontSize: 11 },
  stateBox: { alignItems: 'center', paddingVertical: 34 },
  stateText: { color: COLORS.textSubtle, fontFamily: FONTS.bodyMedium, fontSize: 12, marginTop: 10 },
  emptyCard: { alignItems: 'center', marginTop: 12, paddingVertical: 24 },
  emptyTitle: { color: COLORS.textDark, fontFamily: FONTS.displayBold, fontSize: 14, marginTop: 10, textAlign: 'center' },
  emptyText: { color: COLORS.textSubtle, fontFamily: FONTS.bodyRegular, fontSize: 11, lineHeight: 17, marginTop: 5, textAlign: 'center' },
  retryButton: { paddingHorizontal: 16, paddingVertical: 9, borderRadius: RADIUS.md, backgroundColor: COLORS.obsidian, marginTop: 14 },
  retryText: { color: COLORS.white, fontFamily: FONTS.displayBold, fontSize: 12 },
  footerNote: { color: COLORS.textSubtle, fontFamily: FONTS.bodyRegular, fontSize: 10, lineHeight: 15, textAlign: 'center', marginTop: 18 },
});
