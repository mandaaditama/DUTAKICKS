import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Badge, Card, HeaderBar, PrimaryButton } from '../../components/UI';
import { useApp } from '../../context/AppContext';
import { COLORS, FONTS, RADIUS } from '../../theme/tokens';

const METHODS = [
  { id: 'dropoff', title: 'Drop-Off Mandiri ke Hub (GRATIS)', desc: 'Prioritas 1 • Buka s/d 21:00 WIB' },
  { id: 'instant', title: 'Penjemputan Instant Kurir (Rp 40.000)', desc: 'GoSend Instant / GrabExpress • Maks. 2 Jam' },
  { id: 'ekspedisi', title: 'Ekspedisi Logistik (JNE / SiCepat / J&T)', desc: 'Kirim mandiri & input nomor resi' },
];

export default function SellerResiHubScreen({ navigation }) {
  const { activeOrder, sellerPro } = useApp();
  const [method, setMethod] = useState('dropoff');

  return (
    <View style={styles.container}>
      <HeaderBar
        title="Detail Pengiriman ke Hub"
        subtitle="Batas Kirim 35:48:12 • 2 Hari Kerja"
        onBack={() => navigation.goBack()}
      />

      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 110 }}>
        <Card style={{ backgroundColor: '#ECFDF5', borderColor: '#A7F3D0' }}>
          <Badge label="DANA RP 2.200.000 TERKUNCI DI ESCROW" variant="emerald" icon="verified-user" />
          <Text style={[styles.metaText, { color: '#065F46', marginTop: 6 }]}>
            Otomatis cair ke saldo penjual dalam 15 menit setelah sepatu lolos uji fisik di Lab.
          </Text>
        </Card>

        <Card style={{ marginTop: 14 }}>
          <Badge label="LAB VERIFIKASI DIRECT" variant="obsidian" icon="shield" />
          <Text style={styles.resiCode}>{sellerPro.inboundResi}</Text>
          <Text style={styles.boldText}>{activeOrder.sneakerName}</Text>
          <Text style={styles.metaText}>{activeOrder.euSize} / {activeOrder.usSize} • SKU: {activeOrder.sku}</Text>

          <View style={styles.addrBox}>
            <Text style={styles.boldText}>TUJUAN: DutaKicks Authentication Hub Jakarta Selatan</Text>
            <Text style={styles.metaText}>
              Gedung DutaVault Lt. 2, Jl. Senopati No. 88, Kebayoran Baru, Jakarta Selatan 12190 (PIC: Reno 01)
            </Text>
          </View>
        </Card>

        <Card style={{ marginTop: 14 }}>
          <Text style={styles.boldText}>Pilih Metode Kirim ke Hub</Text>
          {METHODS.map((m) => {
            const active = method === m.id;
            return (
              <TouchableOpacity
                key={m.id}
                onPress={() => setMethod(m.id)}
                style={[styles.methodBox, active && styles.methodBoxActive]}
              >
                <Text style={styles.boldText}>{m.title}</Text>
                <Text style={styles.metaText}>{m.desc}</Text>
              </TouchableOpacity>
            );
          })}
        </Card>
      </ScrollView>

      <View style={styles.bottomBar}>
        <PrimaryButton
          title="Konfirmasi Kirim & Lacak Menuju Hub →"
          icon="local-shipping"
          onPress={() => navigation.navigate('SellerStatusKeHub')}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.canvas },
  resiCode: { fontFamily: FONTS.displayExtraBold, fontSize: 18, color: COLORS.textDark, marginVertical: 8 },
  boldText: { fontFamily: FONTS.displayBold, fontSize: 13, color: COLORS.textDark },
  metaText: { fontFamily: FONTS.bodyRegular, fontSize: 11, color: COLORS.textSubtle, marginTop: 2 },
  addrBox: { backgroundColor: COLORS.canvas, padding: 10, borderRadius: RADIUS.md, marginTop: 10 },
  methodBox: {
    padding: 12,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.borderDefault,
    marginTop: 8,
  },
  methodBoxActive: { borderColor: COLORS.obsidian, backgroundColor: COLORS.canvas },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 16,
    paddingBottom: 24,
    backgroundColor: COLORS.white,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderDefault,
  },
});
