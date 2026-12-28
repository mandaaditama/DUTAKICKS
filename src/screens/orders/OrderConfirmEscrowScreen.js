import React, { useState } from 'react';
import { ActivityIndicator, Image, ScrollView, StyleSheet, Text, View } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { Badge, Card, HeaderBar, PriceText, PrimaryButton } from '../../components/UI';
import { supabase } from '../../lib/supabase';
import { COLORS, FONTS, RADIUS } from '../../theme/tokens';
import useBuyerOrder from './useBuyerOrder';

export default function OrderConfirmEscrowScreen({ navigation, route }) {
  const { order, loading, error, reload } = useBuyerOrder(route?.params?.orderId);
  const [submitting, setSubmitting] = useState(false);
  const [actionError, setActionError] = useState('');
  const canConfirm = order?.status === 'verified_in_transit';
  const escrowLabel = {
    locked: 'Terkunci',
    released: 'Dilepas',
    refunded: 'Dikembalikan',
  }[order?.escrow_status] || 'Tidak tersedia';
  const statusLabel = order?.status === 'completed'
    ? 'Selesai'
    : canConfirm
      ? 'Dalam pengiriman'
      : order?.status?.replace(/_/g, ' ') || 'Tidak tersedia';

  async function confirmReceipt() {
    if (!canConfirm || submitting) return;
    if (!supabase) {
      setActionError('Koneksi Supabase tidak tersedia.');
      return;
    }
    setSubmitting(true);
    setActionError('');
    try {
      const { error: transitionError } = await supabase.rpc('lanjut', {
        p_order: order.id,
      });
      if (transitionError) {
        setActionError(transitionError.message || 'Konfirmasi penerimaan gagal.');
        return;
      }
      await reload();
    } catch (transitionError) {
      setActionError(transitionError.message || 'Konfirmasi penerimaan gagal.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <View style={styles.container}>
      <HeaderBar
        title="Konfirmasi Terima Barang"
        subtitle={order?.order_code || 'Pembelian Saya'}
        onBack={() => navigation.goBack()}
      />
      {loading && !order ? (
        <View style={styles.centerState}>
          <ActivityIndicator size="large" color={COLORS.crimson} />
          <Text style={styles.stateText}>Memuat pesanan...</Text>
        </View>
      ) : error && !order ? (
        <View style={styles.centerState}>
          <MaterialIcons name="error-outline" size={30} color={COLORS.crimson} />
          <Text style={styles.errorText}>{error}</Text>
          <PrimaryButton title="Coba lagi" onPress={reload} style={styles.actionButton} />
        </View>
      ) : order ? (
        <ScrollView contentContainerStyle={styles.content}>
          <Card>
            <Badge
              label={order.status === 'completed' ? 'PESANAN SELESAI' : canConfirm ? 'MENUNGGU KONFIRMASI ANDA' : 'BELUM DAPAT DIKONFIRMASI'}
              variant={order.status === 'completed' ? 'emerald' : canConfirm ? 'amber' : 'neutral'}
              icon={order.status === 'completed' ? 'check-circle' : 'inventory'}
            />
            <Text style={styles.title}>
              {order.status === 'completed'
                ? 'Penerimaan barang sudah dikonfirmasi.'
                : canConfirm
                  ? 'Pastikan paket sudah Anda terima.'
                  : 'Konfirmasi tersedia setelah barang lolos pemeriksaan dan dikirim.'}
            </Text>
            <Text style={styles.description}>
              Status pesanan: {statusLabel}. Status escrow: {escrowLabel}.
            </Text>
          </Card>

          <Card style={styles.productCard}>
            {order.sneakers?.image_url ? (
              <Image source={{ uri: order.sneakers.image_url }} style={styles.productImage} resizeMode="contain" />
            ) : (
              <View style={[styles.productImage, styles.imageFallback]}>
                <MaterialIcons name="checkroom" size={26} color={COLORS.textSubtle} />
              </View>
            )}
            <View style={styles.productInfo}>
              <Text style={styles.productName}>{order.sneakers?.name || 'Sneakers'}</Text>
              <Text style={styles.description}>Ukuran EU {order.eu_size?.replace(/^EU\s*/, '') || '-'}</Text>
              <PriceText value={order.price} style={styles.price} />
              {order.tracking_number ? <Text style={styles.description}>Resi: {order.tracking_number}</Text> : null}
            </View>
          </Card>

          {actionError ? <Text style={styles.actionError}>{actionError}</Text> : null}
          {canConfirm ? (
            <PrimaryButton
              title={submitting ? 'Menyimpan konfirmasi...' : 'Konfirmasi barang diterima'}
              icon={submitting ? undefined : 'check-circle'}
              variant="emerald"
              disabled={submitting}
              onPress={confirmReceipt}
              style={styles.actionButton}
            />
          ) : null}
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
  title: { color: COLORS.textDark, fontFamily: FONTS.displayBold, fontSize: 16, lineHeight: 22, marginTop: 12 },
  description: { color: COLORS.textSubtle, fontFamily: FONTS.bodyRegular, fontSize: 12, lineHeight: 18, marginTop: 4 },
  productCard: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 14 },
  productImage: { width: 76, height: 76, borderRadius: RADIUS.md, backgroundColor: COLORS.borderLight },
  imageFallback: { alignItems: 'center', justifyContent: 'center' },
  productInfo: { flex: 1, minWidth: 0 },
  productName: { color: COLORS.textDark, fontFamily: FONTS.displayBold, fontSize: 14 },
  price: { fontSize: 15, marginTop: 4 },
  actionButton: { marginTop: 16 },
  actionError: { color: COLORS.crimsonDark, fontFamily: FONTS.bodyMedium, fontSize: 12, marginTop: 12 },
});
