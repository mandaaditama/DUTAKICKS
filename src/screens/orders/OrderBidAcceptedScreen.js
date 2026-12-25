import React from 'react';
import { Image, ScrollView, StyleSheet, Text, View } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { Badge, Card, HeaderBar, OutlineButton, PriceText, PrimaryButton } from '../../components/UI';
import { useApp } from '../../context/AppContext';
import { COLORS, FONTS, RADIUS, formatRp } from '../../theme/tokens';

export default function OrderBidAcceptedScreen({ navigation }) {
  const { activeOrder, updateOrderStatus } = useApp();

  return (
    <View style={styles.container}>
      <HeaderBar
        title={`Status Pesanan ${activeOrder.orderCode}`}
        subtitle="PENAWARAN DITERIMA PENJUAL"
        onBack={() => navigation.goBack()}
      />

      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
        <Card style={{ backgroundColor: COLORS.obsidian, borderColor: COLORS.obsidian }}>
          <Badge label="TAHAP 1/4 â€¢ TERJADWAL" variant="emerald" icon="celebration" />
          <Text style={styles.heroTitle}>Penjual Telah Menerima Tawaran Anda! ðŸŽ‰</Text>
          <Text style={styles.heroDesc}>
            Kecocokan harga berhasil di {formatRp(activeOrder.price)}. Dana escrow Anda resmi dialihkan ke jaminan transaksi. Penjual sedang mempersiapkan paket ke {activeOrder.hubLocation}.
          </Text>
          <View style={styles.timerBox}>
            <MaterialIcons name="timer" size={16} color={COLORS.amber} />
            <Text style={styles.timerText}>Batas Kirim Penjual: 23 jam 42 menit (Maks 2x24 jam)</Text>
          </View>
        </Card>

        <Card style={{ marginTop: 14, flexDirection: 'row', gap: 12, alignItems: 'center' }}>
          <Image source={{ uri: activeOrder.imageUrl }} style={styles.img} resizeMode="contain" />
          <View style={{ flex: 1 }}>
            <Badge label={activeOrder.euSize} variant="obsidian" />
            <Text style={styles.prodName}>{activeOrder.sneakerName}</Text>
            <PriceText value={activeOrder.price} style={{ fontSize: 15, marginTop: 4 }} />
            <Text style={styles.metaText}>
              {activeOrder.sellerHandle} â€¢ â˜… {activeOrder.sellerRating} ({activeOrder.sellerSales} Transaksi)
            </Text>
          </View>
        </Card>

        <Card style={{ marginTop: 14, backgroundColor: '#ECFDF5', borderColor: '#A7F3D0' }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 6 }}>
            <MaterialIcons name="verified-user" size={20} color={COLORS.emerald} />
            <Text style={[styles.sectionTitle, { color: COLORS.emeraldDark }]}>
              Deposit Escrow DutaPay Terproteksi
            </Text>
          </View>
          <Text style={[styles.metaText, { color: '#065F46', lineHeight: 18 }]}>
            Dana {formatRp(activeOrder.price)} aman di rekening penampung. Dana HANYA diteruskan ke penjual setelah sepatu lolos 27 titik uji autentikasi DutaKicks.
          </Text>
        </Card>

        <Card style={{ marginTop: 14 }}>
          <Text style={styles.sectionTitle}>Alur Escrow & Verifikasi 2-Tahap</Text>
          <View style={styles.stepRow}>
            <MaterialIcons name="check-circle" size={18} color={COLORS.emerald} />
            <View style={{ flex: 1 }}>
              <Text style={styles.stepTitle}>1. Penawaran Diterima & Dana Terkunci</Text>
              <Text style={styles.metaText}>Selesai â€¢ Disetujui {activeOrder.sellerHandle}</Text>
            </View>
          </View>
          <View style={styles.stepRow}>
            <MaterialIcons name="local-shipping" size={18} color={COLORS.amber} />
            <View style={{ flex: 1 }}>
              <Text style={styles.stepTitle}>2. Penjual Mengemas & Menuju Hub</Text>
              <Text style={styles.metaText}>Menunggu resi kurir ke Hub BSD City</Text>
            </View>
          </View>
        </Card>

        <View style={{ gap: 10, marginTop: 18 }}>
          <PrimaryButton
            title="Lanjut: Paket Tiba di Hub (Uji 27 Titik)"
            icon="biotech"
            onPress={() => {
              updateOrderStatus('verifying_27_points', { verificationProgress: 18 });
              navigation.navigate('PelacakanVerifikasi27Titik');
            }}
          />
          <OutlineButton title="Kembali ke Riwayat" onPress={() => navigation.goBack()} />
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.canvas },
  heroTitle: { fontFamily: FONTS.displayExtraBold, fontSize: 18, color: COLORS.white, marginTop: 10 },
  heroDesc: { fontFamily: FONTS.bodyRegular, fontSize: 12, color: '#D1D5DB', marginTop: 6, lineHeight: 18 },
  timerBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#262626',
    padding: 10,
    borderRadius: RADIUS.md,
    marginTop: 12,
  },
  timerText: { fontFamily: FONTS.bodySemiBold, fontSize: 11, color: COLORS.amberSoft },
  img: { width: 76, height: 76, borderRadius: RADIUS.md, backgroundColor: COLORS.canvas },
  prodName: { fontFamily: FONTS.displayBold, fontSize: 13, color: COLORS.textDark, marginTop: 4 },
  metaText: { fontFamily: FONTS.bodyRegular, fontSize: 11, color: COLORS.textSubtle, marginTop: 2 },
  sectionTitle: { fontFamily: FONTS.displayBold, fontSize: 14, color: COLORS.textDark, marginBottom: 8 },
  stepRow: { flexDirection: 'row', gap: 10, paddingVertical: 8, alignItems: 'flex-start' },
  stepTitle: { fontFamily: FONTS.displayBold, fontSize: 13, color: COLORS.textDark },
});
