import React from 'react';
import { Image, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { Badge, Card, HeaderBar, PriceText } from '../../components/UI';
import { useApp } from '../../context/AppContext';
import { COLORS, FONTS, RADIUS } from '../../theme/tokens';

export default function SellerProDashboardScreen({ navigation }) {
  const { sellerPro, sneakers } = useApp();

  return (
    <View style={styles.container}>
      <HeaderBar
        title="DUTAKICKS PRO"
        subtitle={`Gold ★ ${sellerPro.rating} • Dashboard Dompet`}
        rightIcon="add-circle"
        onRightPress={() => navigation.navigate('SellerFormPasangJual')}
      />

      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
        {/* Seller Profile Card */}
        <Card style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <View style={styles.avatar}>
              <MaterialIcons name="storefront" size={22} color={COLORS.white} />
            </View>
            <View>
              <Text style={styles.storeTitle}>{sellerPro.storeName}</Text>
              <Text style={styles.metaText}>
                ★ {sellerPro.rating} • Power Reseller • {sellerPro.totalSales} Transaksi
              </Text>
            </View>
          </View>
          <View style={{ alignItems: 'flex-end' }}>
            <Badge label="VAULT PRO" variant="emerald" />
            <Text style={styles.tierSub}>Tier VVIP</Text>
          </View>
        </Card>

        {/* Crimson SLA Alert Banner (matching sneakers2.zip) */}
        <TouchableOpacity
          activeOpacity={0.85}
          onPress={() => navigation.getParent()?.navigate('PesananTab')}
        >
          <View style={styles.crimsonBanner}>
            <View style={styles.rowBetween}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <MaterialIcons name="timer" size={18} color={COLORS.white} />
                <Text style={styles.crimsonTitle}>Pesanan Masuk</Text>
              </View>
              <View style={styles.timerBadge}>
                <Text style={styles.timerBadgeText}>Cek status</Text>
              </View>
            </View>
            <Text style={styles.crimsonDesc}>
              Pembelian dari pelanggan akan muncul di daftar pesanan penjual.
            </Text>
            <View style={styles.crimsonFooter}>
              <View style={styles.whitePillBtn}>
                <Text style={styles.whitePillText}>Lihat pesanan →</Text>
              </View>
              <Text style={styles.dropoffText}>Diperbarui otomatis</Text>
            </View>
          </View>
        </TouchableOpacity>

        {/* Black Obsidian Wallet Card with 3 Action Tiles */}
        <View style={styles.walletCard}>
          <Text style={styles.walletLabel}>SALDO DUTAPAY SIAP TARIK</Text>
          <PriceText value={sellerPro.availableBalance} style={styles.bigBalance} />
          <View style={styles.holdRow}>
            <Text style={styles.holdText}>
              ● Tertahan di Escrow (2 Pesanan): {`Rp ${(sellerPro.escrowHold / 1000000).toFixed(2)}M`}
            </Text>
            <Badge label="Kurasi 27 Titik" variant="neutral" />
          </View>

          <View style={styles.tileRow}>
            <TouchableOpacity
              style={styles.actionTile}
              onPress={() => navigation.navigate('SellerTarikSaldoBca')}
            >
              <MaterialIcons name="bolt" size={20} color={COLORS.emerald} />
              <Text style={styles.tileTitle}>Tarik Dana</Text>
              <Text style={styles.tileSub}>BCA Fast 1 Detik</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.actionTile}
              onPress={() => navigation.navigate('SellerDompet', { screen: 'RiwayatMutasiDompet' })}
            >
              <MaterialIcons name="receipt-long" size={20} color={COLORS.textDark} />
              <Text style={styles.tileTitle}>Mutasi</Text>
              <Text style={styles.tileSub}>Realtime log</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.actionTile}
              onPress={() => navigation.navigate('SellerEksporStrukPdf')}
            >
              <MaterialIcons name="file-download" size={20} color={COLORS.textDark} />
              <Text style={styles.tileTitle}>Rk. Koran</Text>
              <Text style={styles.tileSub}>PDF Otomatis</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Performa Penjualan */}
        <View style={[styles.rowBetween, { marginTop: 18, marginBottom: 10 }]}>
          <Text style={styles.sectionTitle}>Performa Penjualan</Text>
          <Text style={styles.metaText}>Bulan Berjalan</Text>
        </View>
        <View style={styles.kpiGrid}>
          <Card style={styles.kpiBox}>
            <Text style={styles.metaText}>Omset Kotor</Text>
            <PriceText value={sellerPro.monthlyGross} style={styles.kpiVal} />
            <Text style={styles.kpiPos}>↗ +18.4% vs bln lalu</Text>
          </Card>
          <Card style={styles.kpiBox}>
            <Text style={styles.metaText}>Sepatu Terjual</Text>
            <Text style={styles.kpiVal}>{sellerPro.soldCount} Pasang</Text>
            <Text style={styles.metaText}>9 Deadstock • 10 VNDS</Text>
          </Card>
          <Card style={styles.kpiBox}>
            <Text style={styles.metaText}>Kelulusan Legit Check</Text>
            <Text style={[styles.kpiVal, { color: COLORS.emerald }]}>{sellerPro.legitRate}</Text>
            <Text style={styles.metaText}>141 Lolos / 1 Dispute</Text>
          </Card>
          <Card style={styles.kpiBox}>
            <Text style={styles.metaText}>Respon Kirim ke Hub</Text>
            <Text style={styles.kpiVal}>{sellerPro.slaHours}</Text>
            <Text style={styles.kpiPos}>● SLA Super Cepat</Text>
          </Card>
        </View>

        {/* Tahap Kurasi di DutaKicks Hub */}
        <Card style={{ marginTop: 14 }}>
          <View style={styles.rowBetween}>
            <Text style={styles.sectionTitle}>Tahap Kurasi di DutaKicks Hub</Text>
            <Text style={styles.metaText}>2 Item</Text>
          </View>
          {[
            { name: 'Adidas Samba OG Core Black', size: 'Size 42 • UV & Stitching Pass', price: 2150000, pct: 'Taraf Akhir (85%)', img: sneakers[4]?.imageUrl },
            { name: 'Nike Dunk Low Panda (2023)', size: 'Size 40.5 • Box Check Hub', price: 2300000, pct: 'Tahap Box (40%)', img: sneakers[1]?.imageUrl },
          ].map((it) => (
            <TouchableOpacity
              key={it.name}
              style={styles.curRow}
              onPress={() => navigation.navigate('SellerUjiFisikMejaLab')}
            >
              <Image source={{ uri: it.img }} style={styles.curImg} resizeMode="contain" />
              <View style={{ flex: 1 }}>
                <Text style={styles.curTitle} numberOfLines={1}>{it.name}</Text>
                <Text style={styles.metaText}>{it.size}</Text>
              </View>
              <View style={{ alignItems: 'flex-end' }}>
                <PriceText value={it.price} style={{ fontSize: 13 }} />
                <Text style={styles.kpiPos}>{it.pct}</Text>
              </View>
            </TouchableOpacity>
          ))}
        </Card>

        {/* Menu Operasional Seller Pro */}
        <Card style={{ marginTop: 14 }}>
          <Text style={styles.sectionTitle}>Alur Lengkap Seller Pro (15 Layar)</Text>
          {[
            { label: 'Form Pasang Jual & Kalkulator Bersih', icon: 'calculate', route: 'SellerFormPasangJual' },
            { label: 'Penawaran Masuk Pembeli (Keputusan Bid)', icon: 'gavel', route: 'BarangSayaTab', parentTab: true },
            { label: 'Pesanan Masuk & SLA Pengiriman Hub', icon: 'schedule', route: 'PesananTab', parentTab: true },
            { label: 'Cetak Resi & Pilih Kurir ke Hub', icon: 'local-shipping', route: 'SellerDetailResiHub' },
            { label: 'Lacak Pengiriman & Scan Masuk Lab', icon: 'qr-code-scanner', route: 'SellerStatusKeHub' },
            { label: 'Live Meja Kurasi 27 Titik & Pencairan', icon: 'biotech', route: 'SellerUjiFisikMejaLab' },
          ].map((m) => (
            <TouchableOpacity
              key={m.route}
              style={styles.menuRow}
              onPress={() => (
                m.parentTab
                  ? navigation.getParent()?.navigate(m.route)
                  : navigation.navigate(m.route)
              )}
            >
              <MaterialIcons name={m.icon} size={20} color={COLORS.obsidian} />
              <Text style={styles.menuText}>{m.label}</Text>
              <MaterialIcons name="chevron-right" size={20} color={COLORS.textSubtle} />
            </TouchableOpacity>
          ))}
        </Card>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.canvas },
  avatar: {
    width: 42,
    height: 42,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.obsidian,
    alignItems: 'center',
    justifyContent: 'center',
  },
  storeTitle: { fontFamily: FONTS.displayBold, fontSize: 15, color: COLORS.textDark },
  tierSub: { fontFamily: FONTS.bodySemiBold, fontSize: 10, color: COLORS.textSubtle, marginTop: 2 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  crimsonBanner: {
    backgroundColor: COLORS.crimson,
    borderRadius: RADIUS.xl,
    padding: 16,
    marginTop: 14,
  },
  crimsonTitle: { fontFamily: FONTS.displayBold, fontSize: 14, color: COLORS.white },
  timerBadge: { backgroundColor: 'rgba(0,0,0,0.25)', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  timerBadgeText: { fontFamily: FONTS.displayExtraBold, fontSize: 11, color: COLORS.white },
  crimsonDesc: { fontFamily: FONTS.bodyRegular, fontSize: 12, color: '#FFE4E6', marginTop: 6, lineHeight: 17 },
  crimsonFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 12 },
  whitePillBtn: { backgroundColor: COLORS.white, paddingHorizontal: 14, paddingVertical: 7, borderRadius: RADIUS.full },
  whitePillText: { fontFamily: FONTS.displayBold, fontSize: 11, color: COLORS.crimson },
  dropoffText: { fontFamily: FONTS.bodySemiBold, fontSize: 11, color: '#FFE4E6' },
  walletCard: {
    backgroundColor: COLORS.obsidian,
    borderRadius: RADIUS.xl,
    padding: 16,
    marginTop: 14,
  },
  walletLabel: { fontFamily: FONTS.bodySemiBold, fontSize: 10, color: '#9CA3AF', letterSpacing: 0.6 },
  bigBalance: { fontSize: 28, color: COLORS.white, marginTop: 4 },
  holdRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 6 },
  holdText: { fontFamily: FONTS.bodySemiBold, fontSize: 11, color: COLORS.amberSoft },
  tileRow: { flexDirection: 'row', gap: 8, marginTop: 14 },
  actionTile: {
    flex: 1,
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    paddingVertical: 10,
    paddingHorizontal: 6,
    alignItems: 'center',
  },
  tileTitle: { fontFamily: FONTS.displayBold, fontSize: 12, color: COLORS.textDark, marginTop: 4 },
  tileSub: { fontFamily: FONTS.bodyRegular, fontSize: 9, color: COLORS.textSubtle },
  sectionTitle: { fontFamily: FONTS.displayBold, fontSize: 14, color: COLORS.textDark },
  kpiGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  kpiBox: { width: '48%', padding: 12 },
  kpiVal: { fontFamily: FONTS.displayExtraBold, fontSize: 16, color: COLORS.textDark, marginTop: 4 },
  kpiPos: { fontFamily: FONTS.bodySemiBold, fontSize: 10, color: COLORS.emerald, marginTop: 2 },
  metaText: { fontFamily: FONTS.bodyRegular, fontSize: 10, color: COLORS.textSubtle },
  curRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderLight,
    marginTop: 8,
  },
  curImg: { width: 44, height: 44, borderRadius: RADIUS.md, backgroundColor: COLORS.canvas },
  curTitle: { fontFamily: FONTS.displayBold, fontSize: 12, color: COLORS.textDark },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
  },
  menuText: { flex: 1, fontFamily: FONTS.bodySemiBold, fontSize: 12, color: COLORS.textDark },
});
