import React, { useEffect, useState } from 'react';
import { Alert, Image, Text, View } from 'react-native';
import { Card, OutlineButton, PrimaryButton } from './UI';
import { supabase } from '../lib/supabase';
import { formatRp } from '../theme/tokens';

export default function ListingList({ sneakerId, onBought, onOffer }) {
  const [items, setItems] = useState([]);
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);

  async function load() {
    if (!supabase) {
      setLoading(false);
      Alert.alert('Gagal memuat', 'Supabase belum dikonfigurasi.');
      return;
    }
    setLoading(true);
    const { data, error } = await supabase
      .from('dk_listings').select('*')
      .eq('sneaker_id', sneakerId).eq('status', 'available').order('price');
    setLoading(false);
    if (error) return Alert.alert('Gagal memuat', error.message);
    setItems(data || []);
  }
  useEffect(() => { load(); }, [sneakerId]);

  async function buy(id) {
    if (!supabase) return Alert.alert('Gagal membeli', 'Supabase belum dikonfigurasi.');
    setBusy(true);
    const { error } = await supabase.rpc('beli', { p_listing: id });
    setBusy(false);
    if (error) return Alert.alert('Gagal membeli', error.message);
    await load();
    onBought();
  }

  return (
    <Card style={{ marginVertical: 12 }}>
      <Text>Dijual oleh penjual</Text>
      {items.length === 0 && (
        <Text>{loading ? 'Memuat listing...' : 'Belum ada yang menjual sepatu ini.'}</Text>
      )}
      {items.map((l) => (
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
          {l.box_image_url ? (
            <Image source={{ uri: l.box_image_url }} style={{ width: 120, height: 90, marginTop: 6 }} resizeMode="cover" />
          ) : null}
          <PrimaryButton title="Beli (simulasi bayar)" disabled={busy} onPress={() => buy(l.id)} />
          <OutlineButton
            title="Tawar harga"
            onPress={() => onOffer(l)}
            style={{ marginTop: 8 }}
          />
        </View>
      ))}
    </Card>
  );
}
