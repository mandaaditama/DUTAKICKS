import { useCallback, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { supabase } from '../../lib/supabase';

export default function useBuyerOrder(orderId) {
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const reload = useCallback(async () => {
    if (!supabase) {
      setError('Koneksi Supabase tidak tersedia.');
      setLoading(false);
      return;
    }
    if (!orderId) {
      setError('ID pesanan tidak tersedia. Buka status melalui daftar Pembelian Saya.');
      setLoading(false);
      return;
    }

    setLoading(true);
    setError('');
    const { data, error: loadError } = await supabase
      .from('orders')
      .select('*, sneakers(name,image_url), dk_listings(item_condition)')
      .eq('id', orderId)
      .single();
    if (loadError) {
      setOrder(null);
      setError(loadError.message || 'Status pesanan gagal dimuat.');
    } else {
      setOrder(data);
    }
    setLoading(false);
  }, [orderId]);

  useFocusEffect(useCallback(() => {
    reload();
    if (!supabase || !orderId) return undefined;

    const channel = supabase
      .channel(`buyer-order-status-${orderId}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'orders', filter: `id=eq.${orderId}` },
        reload
      )
      .subscribe();

    return () => supabase.removeChannel(channel);
  }, [orderId, reload]));

  return { order, loading, error, reload };
}
