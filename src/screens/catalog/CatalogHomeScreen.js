import React, { useCallback, useState } from 'react';
import { FlatList, Image, Text, TouchableOpacity } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Card } from '../../components/UI';
import { supabase } from '../../lib/supabase';
import { formatRp } from '../../theme/tokens';

export default function CatalogHomeScreen({ navigation }) {
  const [items, setItems] = useState([]);
  const [pesan, setPesan] = useState('Memuat...');
  const [loading, setLoading] = useState(false);

  const load = useCallback(async () => {
    if (!supabase) {
      setLoading(false);
      setItems([]);
      setPesan('Supabase belum dikonfigurasi.');
      return;
    }

    setLoading(true);
    const { data: listings, error: listingError } = await supabase
      .from('dk_listings')
      .select('sneaker_id,price')
      .eq('status', 'available')
      .order('price');
    if (listingError) {
      setLoading(false);
      setItems([]);
      setPesan(listingError.message);
      return;
    }

    const lowestPriceBySneaker = new Map();
    (listings || []).forEach(({ sneaker_id, price }) => {
      const currentPrice = lowestPriceBySneaker.get(sneaker_id);
      const listingPrice = Number(price);
      if (currentPrice === undefined || listingPrice < currentPrice) {
        lowestPriceBySneaker.set(sneaker_id, listingPrice);
      }
    });

    const sneakerIds = [...lowestPriceBySneaker.keys()];
    if (sneakerIds.length === 0) {
      setLoading(false);
      setItems([]);
      setPesan('Belum ada sepatu yang dijual.');
      return;
    }

    const [sneakerResult, sizeResult] = await Promise.all([
      supabase
        .from('sneakers')
        .select('id,sku,brand,name,edition,condition,release_year,image_url,highest_bid,last_sale')
        .in('id', sneakerIds),
      supabase
        .from('sneaker_sizes')
        .select('sneaker_id,eu_size,us_size,uk_size,cm_size,ask_price,stock_count,is_ready_ship,is_bid_only')
        .in('sneaker_id', sneakerIds),
    ]);
    setLoading(false);
    if (sneakerResult.error || sizeResult.error) {
      setItems([]);
      setPesan(sneakerResult.error?.message || sizeResult.error.message);
      return;
    }

    const sizesBySneaker = new Map();
    (sizeResult.data || []).forEach((size) => {
      const sizes = sizesBySneaker.get(size.sneaker_id) || [];
      sizes.push({
        eu: size.eu_size,
        us: size.us_size,
        uk: size.uk_size,
        cm: size.cm_size,
        askPrice: size.ask_price ? Number(size.ask_price) : null,
        stock: size.stock_count,
        readyShip: size.is_ready_ship,
        bidOnly: size.is_bid_only,
      });
      sizesBySneaker.set(size.sneaker_id, sizes);
    });

    const products = (sneakerResult.data || [])
      .map((sneaker) => ({
        id: sneaker.id,
        sku: sneaker.sku,
        brand: sneaker.brand,
        name: sneaker.name,
        edition: sneaker.edition,
        condition: sneaker.condition,
        releaseYear: sneaker.release_year,
        imageUrl: sneaker.image_url,
        lowestAsk: lowestPriceBySneaker.get(sneaker.id),
        highestBid: Number(sneaker.highest_bid),
        lastSale: Number(sneaker.last_sale),
        sizes: sizesBySneaker.get(sneaker.id) || [],
      }))
      .sort((a, b) => a.lowestAsk - b.lowestAsk);
    setItems(products);
    setPesan(products.length ? '' : 'Belum ada sepatu yang dijual.');
  }, []);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <FlatList
        data={items}
        keyExtractor={(s) => s.id}
        refreshing={loading}
        onRefresh={load}
        contentContainerStyle={{ padding: 16 }}
        ListEmptyComponent={<Text>{pesan}</Text>}
        renderItem={({ item }) => (
          <TouchableOpacity onPress={() => navigation.navigate('DetailProduk', { sneaker: item })}>
            <Card style={{ marginBottom: 12 }}>
              <Image source={{ uri: item.imageUrl }} style={{ height: 160 }} resizeMode="contain" />
              <Text style={{ fontWeight: '700' }}>{item.name}</Text>
              <Text>Mulai {formatRp(item.lowestAsk)}</Text>
            </Card>
          </TouchableOpacity>
        )}
      />
    </SafeAreaView>
  );
}