import React, { useCallback, useEffect, useState } from 'react';
import { Alert, Text, View } from 'react-native';
import { Card, OutlineButton, PrimaryButton } from './UI';
import { supabase } from '../lib/supabase';
import { formatRp } from '../theme/tokens';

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

  async function buy(id) {
    if (!supabase) return Alert.alert('Gagal membeli', 'Supabase belum dikonfigurasi.');
    setBusy(true);
    try {
      const { error } = await supabase.rpc('beli', { p_listing: id });
      if (error) return Alert.alert('Gagal membeli', error.message);
      await load();
      Alert.alert(
        'Pembelian berhasil',
        'Pembayaran simulasi berhasil diproses dan pesanan Anda sudah dibuat.',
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
              title={busy ? 'Memproses pembayaran...' : 'Bayar & Beli (simulasi)'}
              disabled={busy}
              onPress={() => buy(l.id)}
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
    </Card>
  );
}
