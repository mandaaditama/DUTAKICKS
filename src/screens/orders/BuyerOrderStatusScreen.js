import React from 'react';
import { ActivityIndicator, Image, ScrollView, StyleSheet, Text, View } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { Badge, Card, HeaderBar, OutlineButton, PriceText, PrimaryButton } from '../../components/UI';
import { COLORS, FONTS, RADIUS } from '../../theme/tokens';
import useBuyerOrder from './useBuyerOrder';

const STAGES = [
  { label: 'Pesanan', icon: 'receipt-long' },
  { label: 'Autentikasi', icon: 'verified-user' },
  { label: 'Pengiriman', icon: 'local-shipping' },
  { label: 'Selesai', icon: 'check-circle' },
];

function getStage(status) {
  if (status === 'bid_accepted') return 0;
  if (status === 'shipping_to_hub' || status === 'verifying_27_points') return 1;
  if (status === 'verified_ready_to_ship' || status === 'verified_in_transit') return 2;
  if (status === 'completed') return 3;
  return -1;
}

function getStatus(status) {
  const statuses = {
    bid_accepted: { label: 'Pesanan dikonfirmasi', variant: 'amber' },
    shipping_to_hub: { label: 'Menuju pusat autentikasi', variant: 'amber' },
    verifying_27_points: { label: 'Sedang diperiksa admin', variant: 'crimson' },
    verified_ready_to_ship: { label: 'Lolos, siap dikirim', variant: 'emerald' },
    verified_in_transit: { label: 'Lolos dan dikirim', variant: 'emerald' },
    completed: { label: 'Pesanan selesai', variant: 'emerald' },
    cancelled: { label: 'Pesanan dibatalkan', variant: 'neutral' },
  };
  return statuses[status] || { label: 'Status pesanan diperbarui', variant: 'neutral' };
}

function getDescription(order) {
  if (order.status === 'bid_accepted') {
    return 'Pesanan sudah dikonfirmasi. Penjual sedang menyiapkan paket untuk dikirim ke pusat autentikasi.';
  }
  if (order.status === 'shipping_to_hub') {
    return 'Paket sedang menuju pusat autentikasi. Hasil pemeriksaan akan muncul setelah admin memproses barang.';
  }
  if (order.status === 'verifying_27_points') {
    return 'Admin sedang memeriksa keaslian dan kondisi barang dengan checklist 27 titik.';
  }
  if (order.status === 'verified_ready_to_ship') {
    return 'Pemeriksaan admin selesai. Paket menunggu kurir dan nomor resi dicatat sebelum dikirim kepada Anda.';
  }
  if (order.status === 'verified_in_transit') {
    return `Paket sudah diserahkan ke ${order.courier_name || 'kurir'}. Nomor resi: ${order.tracking_number || 'belum tersedia'}.`;
  }
  if (order.status === 'completed') {
    return 'Anda telah mengonfirmasi barang diterima dan pesanan sudah selesai.';
  }
  return 'Pesanan ini dibatalkan dan tidak dilanjutkan ke tahap berikutnya.';
}

function OrderProgress({ activeStage }) {
  return (
    <View style={styles.progressRow} accessibilityLabel={`Tahap pesanan ${activeStage + 1} dari ${STAGES.length}`}>
      {STAGES.map((stage, index) => (
        <React.Fragment key={stage.label}>
          <View style={styles.progressStage}>
            <View
              style={[
                styles.progressNode,
                index < activeStage && styles.progressNodeDone,
                index === activeStage && styles.progressNodeActive,
              ]}
            >
              <MaterialIcons
                name={index < activeStage ? 'check' : stage.icon}
                size={14}
                color={index <= activeStage ? COLORS.white : COLORS.textSubtle}
              />
            </View>
            <Text
              numberOfLines={1}
              style={[
                styles.progressLabel,
                index < activeStage && styles.progressLabelDone,
                index === activeStage && styles.progressLabelActive,
              ]}
            >
              {stage.label}
            </Text>
          </View>
          {index < STAGES.length - 1 ? (
            <View style={[styles.progressConnector, index < activeStage && styles.progressConnectorDone]} />
          ) : null}
        </React.Fragment>
      ))}
    </View>
  );
}

export default function BuyerOrderStatusScreen({ navigation, route }) {
  const { order, loading, error, reload } = useBuyerOrder(route?.params?.orderId);
  const status = order ? getStatus(order.status) : null;
  const activeStage = order ? getStage(order.status) : -1;
  const size = order?.eu_size?.replace(/^EU\s*/, '') || '-';
  const itemCondition = order?.dk_listings?.item_condition;

  return (
    <View style={styles.container}>
      <HeaderBar
        title={order ? `Status Pesanan ${order.order_code}` : 'Status Pesanan'}
        subtitle="PEMBELIAN SAYA"
        onBack={() => navigation.goBack()}
      />
      {loading && !order ? (
        <View style={styles.centerState}>
          <ActivityIndicator size="large" color={COLORS.crimson} />
          <Text style={styles.stateText}>Memuat status pesanan...</Text>
        </View>
      ) : error && !order ? (
        <View style={styles.centerState}>
          <MaterialIcons name="error-outline" size={30} color={COLORS.crimson} />
          <Text style={styles.errorText}>{error}</Text>
          <OutlineButton title="Coba lagi" onPress={reload} style={styles.retryButton} />
        </View>
      ) : order ? (
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <Card style={styles.statusCard}>
            <Badge label={status.label} variant={status.variant} icon={order.status === 'cancelled' ? 'cancel' : 'schedule'} />
            <Text style={styles.statusDescription}>{getDescription(order)}</Text>
            {activeStage >= 0 ? <OrderProgress activeStage={activeStage} /> : null}
            {(order.status === 'verified_ready_to_ship' || order.status === 'verified_in_transit' || order.status === 'completed') && order.verification_progress === 27 ? (
              <View style={styles.verifiedNote}>
                <MaterialIcons name="verified" size={17} color={COLORS.emeraldDark} />
                <Text style={styles.verifiedText}>Pemeriksaan admin selesai: 27 dari 27 titik.</Text>
              </View>
            ) : null}
            {order.status === 'cancelled' ? (
              <View style={styles.noteBox}>
                <MaterialIcons name="info-outline" size={18} color={COLORS.textSubtle} />
                <Text style={styles.noteText}>
                  Status escrow: {order.escrow_status || 'tidak tersedia'}. Hubungi bantuan jika perlu memeriksa proses pengembalian dana.
                </Text>
              </View>
            ) : null}
          </Card>

          <Card style={styles.productCard}>
            {order.sneakers?.image_url ? (
              <Image source={{ uri: order.sneakers.image_url }} style={styles.productImage} resizeMode="contain" />
            ) : (
              <View style={[styles.productImage, styles.imageFallback]}>
                <MaterialIcons name="checkroom" size={28} color={COLORS.textSubtle} />
              </View>
            )}
            <View style={styles.productInfo}>
              <Text style={styles.productName}>{order.sneakers?.name || 'Sneakers'}</Text>
              <Text style={styles.productMeta}>
                Ukuran EU {size}{itemCondition ? ` · ${itemCondition === 'pre_owned' ? 'Bekas' : 'Baru'}` : ''}
              </Text>
              <PriceText value={order.price} style={styles.price} />
            </View>
          </Card>

          {order.shipping_address_line ? (
            <Card style={styles.shippingCard}>
              <Text style={styles.sectionTitle}>Alamat pengiriman</Text>
              <Text style={styles.shippingLine}>{order.shipping_address_label || 'Alamat tujuan'}</Text>
              <Text style={styles.shippingLine}>{order.shipping_recipient_name} · {order.shipping_phone}</Text>
              <Text style={styles.shippingLine}>
                {order.shipping_address_line}, {order.shipping_city}, {order.shipping_province} {order.shipping_postal_code}
              </Text>
            </Card>
          ) : null}

          {order.status === 'verified_in_transit' || order.status === 'completed' ? (
            <Card style={styles.shippingCard}>
              <Text style={styles.sectionTitle}>Informasi pengiriman</Text>
              <Text style={styles.shippingLine}>Kurir: {order.courier_name || 'Belum dicatat'}</Text>
              <Text style={styles.shippingLine}>Nomor resi: {order.tracking_number || 'Belum tersedia'}</Text>
            </Card>
          ) : null}

          {order.status === 'verified_in_transit' ? (
            <PrimaryButton
              title="Konfirmasi barang diterima"
              icon="inventory"
              variant="emerald"
              style={styles.confirmButton}
              onPress={() => navigation.navigate('KonfirmasiTerimaEscrow', { orderId: order.id })}
            />
          ) : null}
          {error ? <Text style={styles.refreshError}>{error}</Text> : null}
        </ScrollView>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.canvas },
  content: { width: '100%', maxWidth: 760, alignSelf: 'center', padding: 16, paddingBottom: 36 },
  centerState: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  stateText: { color: COLORS.textSubtle, fontFamily: FONTS.bodyMedium, fontSize: 13, marginTop: 10 },
  errorText: { color: COLORS.crimsonDark, fontFamily: FONTS.bodyMedium, fontSize: 13, marginTop: 10, textAlign: 'center' },
  retryButton: { alignSelf: 'stretch', marginTop: 14 },
  statusCard: { backgroundColor: COLORS.obsidian, borderColor: COLORS.obsidian },
  statusDescription: { color: COLORS.white, fontFamily: FONTS.bodyRegular, fontSize: 13, lineHeight: 20, marginTop: 12 },
  progressRow: { flexDirection: 'row', alignItems: 'flex-start', marginTop: 20 },
  progressStage: { width: 61, alignItems: 'center', gap: 6 },
  progressNode: { width: 26, height: 26, borderRadius: RADIUS.full, borderWidth: 1, borderColor: '#6B7280', backgroundColor: '#262626', alignItems: 'center', justifyContent: 'center' },
  progressNodeDone: { borderColor: COLORS.emerald, backgroundColor: COLORS.emerald },
  progressNodeActive: { borderColor: COLORS.crimson, backgroundColor: COLORS.crimson },
  progressLabel: { color: '#9CA3AF', fontFamily: FONTS.bodyMedium, fontSize: 9, textAlign: 'center' },
  progressLabelDone: { color: COLORS.emeraldBright },
  progressLabelActive: { color: COLORS.white, fontFamily: FONTS.bodyBold },
  progressConnector: { height: 2, flex: 1, minWidth: 5, marginTop: 12, backgroundColor: '#4B5563' },
  progressConnectorDone: { backgroundColor: COLORS.emerald },
  noteBox: { flexDirection: 'row', alignItems: 'flex-start', gap: 8, padding: 10, marginTop: 14, borderRadius: RADIUS.md, backgroundColor: '#262626' },
  noteText: { flex: 1, color: '#E5E7EB', fontFamily: FONTS.bodyRegular, fontSize: 11, lineHeight: 16 },
  verifiedNote: { flexDirection: 'row', alignItems: 'center', gap: 7, padding: 10, marginTop: 14, borderRadius: RADIUS.md, backgroundColor: '#064E3B' },
  verifiedText: { flex: 1, color: '#D1FAE5', fontFamily: FONTS.bodySemiBold, fontSize: 11 },
  productCard: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 14 },
  productImage: { width: 78, height: 78, borderRadius: RADIUS.md, backgroundColor: COLORS.borderLight },
  imageFallback: { alignItems: 'center', justifyContent: 'center' },
  productInfo: { flex: 1, minWidth: 0 },
  productName: { color: COLORS.textDark, fontFamily: FONTS.displayBold, fontSize: 14 },
  productMeta: { color: COLORS.textSubtle, fontFamily: FONTS.bodyRegular, fontSize: 11, marginTop: 4 },
  price: { fontSize: 15, marginTop: 4 },
  shippingCard: { marginTop: 12 },
  sectionTitle: { color: COLORS.textDark, fontFamily: FONTS.displayBold, fontSize: 14, marginBottom: 5 },
  shippingLine: { color: COLORS.textSubtle, fontFamily: FONTS.bodyRegular, fontSize: 12, lineHeight: 19 },
  confirmButton: { marginTop: 14 },
  refreshError: { color: COLORS.crimsonDark, fontFamily: FONTS.bodyRegular, fontSize: 11, marginTop: 10, textAlign: 'center' },
});
