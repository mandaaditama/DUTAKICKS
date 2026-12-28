import React, { useCallback, useEffect, useState } from 'react';
import { Alert, Modal, Text, TouchableOpacity, View } from 'react-native';
import { Card, OutlineButton, PrimaryButton } from './UI';
import PaymentMethodSelector from './PaymentMethodSelector';
import { supabase } from '../lib/supabase';
import { COLORS, FONTS, RADIUS, formatRp } from '../theme/tokens';

async function fetchListings(sneakerId) {
  if (!supabase) {
    Alert.alert('Gagal memuat', 'Supabase belum dikonfigurasi.');
    return null;
  }

  const { data, error } = await supabase
    .from('dk_listings').select('*')
    .eq('sneaker_id', sneakerId).eq('status', 'available').order('price');
  if (error) {
    Alert.alert('Gagal memuat', error.message);
    return null;
  }

  return data || [];
}

export default function ListingList({
  sneakerId,
  selectedSize,
  actionMode,
  onBought,
  onOffer,
}) {
  const [items, setItems] = useState([]);
  const [busy, setBusy] = useState(false);
  const [purchaseListing, setPurchaseListing] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState('BCA Virtual Account');
  const [loadedSneakerId, setLoadedSneakerId] = useState(null);
  const loading = Boolean(supabase) && loadedSneakerId !== sneakerId;
  const selectedItems = items.filter(
    (listing) => String(listing.eu_size) === String(selectedSize)
  );

  const load = useCallback(async () => {
    const data = await fetchListings(sneakerId);
    if (data) setItems(data);
    setLoadedSneakerId(sneakerId);
  }, [sneakerId]);

  useEffect(() => {
    let active = true;
    fetchListings(sneakerId).then((data) => {
      if (!active) return;
      if (data) setItems(data);
      setLoadedSneakerId(sneakerId);
    });

    return () => {
      active = false;
    };
  }, [sneakerId]);

  async function buy(id, method) {
    if (!supabase) return Alert.alert('Gagal membeli', 'Supabase belum dikonfigurasi.');
    setBusy(true);
    try {
      const { error } = await supabase.rpc('beli_dengan_metode', { p_listing: id, p_payment_method: method });
      if (error) return Alert.alert('Gagal membeli', error.message);
      setPurchaseListing(null);
      await load();
      Alert.alert(
        'Pembelian berhasil',
        `Metode ${method} dipilih. Pembayaran simulasi berhasil diproses dan pesanan Anda sudah dibuat.`,
        [{ text: 'Lihat pesanan', onPress: onBought }]
      );
    } catch (error) {
      Alert.alert('Gagal membeli', error?.message || 'Terjadi kesalahan. Silakan coba lagi.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card style={{ marginVertical: 12 }}>
      <Text>
        {actionMode === 'buy' ? 'Pilih listing untuk dibeli' : 'Pilih listing untuk ditawar'}
      </Text>
      {selectedItems.length === 0 && (
        <Text>
          {loading ? 'Memuat listing...' : 'Belum ada listing untuk ukuran ini.'}
        </Text>
      )}
      {selectedItems.map((l) => (
        <View key={l.id} style={{ marginTop: 10 }}>
          <Text>{l.eu_size} / US {l.us_size} - {formatRp(l.price)}</Text>
          <Text>
            {l.item_condition === 'pre_owned' ? 'Bekas (Pre-owned)' : 'Baru (Brand New)'}
            {' · '}
            {l.box_condition === 'defect_box'
              ? 'Kardus Cacat'
              : l.box_condition === 'missing_box'
                ? 'Tanpa Kardus'
                : 'Kardus Sempurna'}
          </Text>
          {actionMode === 'buy' ? (
            <PrimaryButton
              title="Pilih metode & beli"
              disabled={busy}
              onPress={() => {
                setPaymentMethod('BCA Virtual Account');
                setPurchaseListing(l);
              }}
            />
          ) : (
            <OutlineButton
              title="Tawar harga"
              onPress={() => onOffer(l)}
              style={{ marginTop: 8 }}
            />
          )}
        </View>
      ))}

      <Modal visible={Boolean(purchaseListing)} transparent animationType="slide" onRequestClose={() => setPurchaseListing(null)}>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalSheet}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Pilih metode pembayaran</Text>
              <TouchableOpacity onPress={() => setPurchaseListing(null)} accessibilityRole="button" accessibilityLabel="Tutup">
                <Text style={styles.closeText}>Tutup</Text>
              </TouchableOpacity>
            </View>
            {purchaseListing ? <Text style={styles.modalAmount}>{purchaseListing.eu_size} · {formatRp(purchaseListing.price)}</Text> : null}
            <Text style={styles.modalHint}>Pilih rekening bank atau e-wallet. Pembayaran di aplikasi masih simulasi.</Text>
            <PaymentMethodSelector value={paymentMethod} onChange={setPaymentMethod} />
            <PrimaryButton
              title={busy ? 'Memproses...' : 'Bayar & buat pesanan'}
              disabled={busy || !purchaseListing}
              onPress={() => purchaseListing && buy(purchaseListing.id, paymentMethod)}
              style={{ marginTop: 14 }}
            />
            <OutlineButton title="Batal" onPress={() => setPurchaseListing(null)} style={{ marginTop: 8 }} />
          </View>
        </View>
      </Modal>
    </Card>
  );
}

const styles = {
  modalBackdrop: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(17,17,17,0.5)' },
  modalSheet: { backgroundColor: COLORS.white, borderTopLeftRadius: RADIUS.xl, borderTopRightRadius: RADIUS.xl, padding: 18, paddingBottom: 26 },
  modalHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  modalTitle: { color: COLORS.textDark, fontFamily: FONTS.displayBold, fontSize: 16 },
  closeText: { color: COLORS.crimson, fontFamily: FONTS.bodySemiBold, fontSize: 12 },
  modalAmount: { color: COLORS.textDark, fontFamily: FONTS.displaySemiBold, fontSize: 13, marginTop: 13 },
  modalHint: { color: COLORS.textSubtle, fontFamily: FONTS.bodyRegular, fontSize: 11, lineHeight: 16, marginVertical: 10 },
};
