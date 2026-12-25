import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { Badge, Card, HeaderBar, PrimaryButton } from '../../components/UI';
import { useApp } from '../../context/AppContext';
import { COLORS, FONTS } from '../../theme/tokens';

const CHECKIN_ITEMS = [
  { label: 'Barcode Resi Inbound: DK-HUB-JKT-98214-SL', badge: 'Match' },
  { label: 'Double Box Luar: Utuh & Bebas Kerusakan', badge: 'Lolos' },
  { label: 'Segel Pengaman Resi DutaHub: Sesuai', badge: 'Lolos' },
  { label: 'Berat Paket Aktual: 1.42 kg (Standar)', badge: 'Sesuai' },
];

export default function SellerHubArrivalScanScreen({ navigation }) {
  const { activeOrder } = useApp();

  return (
    <View style={styles.container}>
      <HeaderBar
        title="Scan Masuk Lab Kurasi"
        subtitle="Tiba di Lab DutaHub Senopati • Tahap 3/5"
        onBack={() => navigation.goBack()}
      />

      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
        <Card style={{ backgroundColor: '#ECFDF5', borderColor: COLORS.emerald }}>
          <Badge label="SCAN MASUK VALID • BEBAS PENALTI" variant="emerald" icon="done-all" />
          <Text style={[styles.title, { color: COLORS.emeraldDark, marginTop: 8 }]}>
            Paket Diterima Petugas Inbound: Reno 01 (Meja 04)
          </Text>
          <Text style={[styles.metaText, { color: '#065F46' }]}>
            {activeOrder.orderCode} • {activeOrder.sneakerName} • Kamera Unboxing 4K Aktif (#REC-98214-4K)
          </Text>
        </Card>

        <Card style={{ marginTop: 14 }}>
          <Text style={styles.title}>Check-In Lab Kurasi (Validasi Fisik Awal)</Text>
          {CHECKIN_ITEMS.map((item) => (
            <View key={item.label} style={styles.row}>
              <MaterialIcons name="check-circle" size={18} color={COLORS.emerald} />
              <Text style={styles.itemText}>{item.label}</Text>
              <Badge label={item.badge} variant="emerald" />
            </View>
          ))}
        </Card>

        <PrimaryButton
          title="Lanjut ke Meja Kurator (Uji 27 Titik) →"
          icon="biotech"
          style={{ marginTop: 16 }}
          onPress={() => navigation.navigate('SellerUjiFisikMejaLab')}
        />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.canvas },
  title: { fontFamily: FONTS.displayBold, fontSize: 14, color: COLORS.textDark, marginBottom: 6 },
  metaText: { fontFamily: FONTS.bodyRegular, fontSize: 11, color: COLORS.textSubtle },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 9,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
  },
  itemText: { flex: 1, fontFamily: FONTS.bodySemiBold, fontSize: 12, color: COLORS.textDark },
});
