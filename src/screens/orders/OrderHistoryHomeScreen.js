import React, { useState } from 'react';
import { Image, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { Badge, Card, HeaderBar, OutlineButton, PriceText, PrimaryButton } from '../../components/UI';
import { useApp } from '../../context/AppContext';
import { COLORS, FONTS, RADIUS } from '../../theme/tokens';

export default function OrderHistoryHomeScreen({ navigation }) {
  const { activeOrder, completedOrders } = useApp();
  const [filter, setFilter] = useState('Semua');

  return (
    <View style={styles.container}>
      <HeaderBar
        title="Pesanan & Riwayat"
        subtitle="Pelacakan Escrow & 27-Titik Hub"
        rightIcon="verified-user"
        onRightPress={() => navigation.navigate('PesananTab', { screen: 'SertifikatDigital', initial: false })}
      />

      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 32 }}>
        {/* Active Order Tracking Shortcut */}
        <Card style={styles.activeCard}>
          <View style={styles.rowBetween}>
            <Badge label="PROSES ESCROW AKTIF" variant="crimson" icon="local-shipping" />
            <Text style={styles.orderCode}>{activeOrder.orderCode}</Text>
          </View>
          <Text style={styles.prodTitle}>{activeOrder.sneakerName}</Text>
          <Text style={styles.metaText}>
            {activeOrder.euSize} / {activeOrder.usSize} â€¢ Penjual {activeOrder.sellerHandle}
          </Text>
          <View style={styles.stepLinks}>
            <TouchableOpacity
              style={styles.stepChip}
              onPress={() => navigation.navigate('PelacakanPenawaranDiterima')}
            >
              <Text style={styles.stepChipText}>1. Deal</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.stepChip}
              onPress={() => navigation.navigate('PelacakanVerifikasi27Titik')}
            >
              <Text style={styles.stepChipText}>2. Hub 27-Titik</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.stepChip}
              onPress={() => navigation.navigate('PelacakanVerifikasiLolos')}
            >
              <Text style={styles.stepChipText}>3. Dikirim</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.stepChip}
              onPress={() => navigation.navigate('KonfirmasiTerimaEscrow')}
            >
              <Text style={styles.stepChipText}>4. Lepas Escrow</Text>
            </TouchableOpacity>
          </View>
        </Card>

        {/* Pesanan Terakhir Selesai Banner */}
        <Card style={{ marginTop: 14, borderColor: '#A7F3D0', backgroundColor: '#ECFDF5' }}>
          <View style={styles.rowBetween}>
            <Badge label="SELESAI â€¢ DIVERIFIKASI 27 TITIK" variant="emerald" icon="verified" />
            <Text style={styles.orderCode}>#ORD-98214</Text>
          </View>
          <Text style={[styles.prodTitle, { color: COLORS.emeraldDark, marginTop: 8 }]}>
            Pesanan Terakhir Berhasil Selesai! ðŸŽ‰
          </Text>
          <Text style={[styles.metaText, { color: '#065F46', marginBottom: 10 }]}>
            Segel: #DK-SEAL-882910 â€¢ Sertifikat #882910 â€¢ Dana Dicairkan Rp 2.200.000
          </Text>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <PrimaryButton
              title="Sertifikat Digital"
              variant="emerald"
              icon="qr-code-2"
              onPress={() => navigation.navigate('PesananTab', { screen: 'SertifikatDigital', initial: false })}
              style={{ flex: 1, paddingVertical: 10 }}
            />
            <OutlineButton
              title="Beri Rating"
              icon="star"
              onPress={() => navigation.navigate('TransaksiSelesaiRating')}
              style={{ flex: 1, paddingVertical: 10 }}
            />
          </View>
        </Card>

        {/* Riwayat Transaksi */}
        <View style={[styles.rowBetween, { marginTop: 18, marginBottom: 10 }]}>
          <Text style={styles.sectionTitle}>Riwayat Transaksi</Text>
          <Text style={styles.metaText}>Total {completedOrders.length} Selesai</Text>
        </View>

        <View style={{ flexDirection: 'row', gap: 8, marginBottom: 12 }}>
          {['Semua', 'Sneakers (3)', 'Apparel (0)'].map((tab) => {
            const active = filter === tab;
            return (
              <TouchableOpacity
                key={tab}
                onPress={() => setFilter(tab)}
                style={[styles.filterPill, active && styles.filterPillActive]}
              >
                <Text style={[styles.filterText, active && { color: COLORS.white }]}>{tab}</Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {completedOrders.map((item) => (
          <TouchableOpacity
            key={item.orderCode}
            activeOpacity={0.85}
            onPress={() => navigation.navigate('TransaksiSelesaiRating')}
          >
            <Card style={styles.historyItem}>
              <Image source={{ uri: item.imageUrl }} style={styles.thumb} resizeMode="contain" />
              <View style={{ flex: 1 }}>
                <View style={styles.rowBetween}>
                  <Badge label={item.status} variant="emerald" icon="verified" />
                  <Text style={styles.metaText}>{item.date}</Text>
                </View>
                <Text style={styles.histTitle} numberOfLines={1}>
                  {item.name}
                </Text>
                <Text style={styles.metaText}>
                  {item.size} â€¢ {item.orderCode}
                </Text>
                <PriceText value={item.price} style={{ fontSize: 13, marginTop: 4 }} />
              </View>
              <MaterialIcons name="chevron-right" size={20} color={COLORS.textSubtle} />
            </Card>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.canvas },
  activeCard: { backgroundColor: COLORS.obsidian, borderColor: COLORS.obsidian },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  orderCode: { fontFamily: FONTS.displayBold, fontSize: 12, color: COLORS.textSubtle },
  prodTitle: { fontFamily: FONTS.displayBold, fontSize: 15, color: COLORS.white, marginTop: 8 },
  metaText: { fontFamily: FONTS.bodyRegular, fontSize: 11, color: '#9CA3AF', marginTop: 2 },
  stepLinks: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 12 },
  stepChip: {
    backgroundColor: '#262626',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: RADIUS.md,
  },
  stepChipText: { fontFamily: FONTS.bodySemiBold, fontSize: 11, color: COLORS.white },
  sectionTitle: { fontFamily: FONTS.displayBold, fontSize: 15, color: COLORS.textDark },
  filterPill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.borderDefault,
  },
  filterPillActive: { backgroundColor: COLORS.obsidian, borderColor: COLORS.obsidian },
  filterText: { fontFamily: FONTS.bodySemiBold, fontSize: 11, color: COLORS.textDark },
  historyItem: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 10 },
  thumb: { width: 58, height: 58, borderRadius: RADIUS.md, backgroundColor: COLORS.canvas },
  histTitle: { fontFamily: FONTS.displayBold, fontSize: 13, color: COLORS.textDark, marginTop: 4 },
});
