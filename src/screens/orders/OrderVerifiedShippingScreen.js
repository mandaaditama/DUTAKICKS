import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Badge, Card, HeaderBar, OutlineButton, PriceText, PrimaryButton } from '../../components/UI';
import { useApp } from '../../context/AppContext';
import { COLORS, FONTS, RADIUS } from '../../theme/tokens';

export default function OrderVerifiedShippingScreen({ navigation }) {
  const { activeOrder } = useApp();

  return (
    <View style={styles.container}>
      <HeaderBar
        title={`Status Pesanan ${activeOrder.orderCode}`}
        subtitle={`Seal: ${activeOrder.sealCode}`}
        onBack={() => navigation.goBack()}
      />

      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
        <Card style={{ backgroundColor: '#064E3B', borderColor: '#065F46' }}>
          <Badge label="100% VERIFIED & DIKIRIM" variant="emerald" icon="verified" />
          <Text style={styles.heroTitle}>Sepatu Lolos Uji 27 Titik & Dalam Pengiriman! ðŸš€</Text>
          <Text style={styles.heroDesc}>
            Sertifikat kriptografis resmi telah di-minting. Paket berstiker keamanan {activeOrder.sealCode} diserahkan ke {activeOrder.courierName} (Resi: {activeOrder.trackingNumber}).
          </Text>
        </Card>

        <Card style={{ marginTop: 14 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 }}>
            <Badge label="Official Certificate" variant="obsidian" icon="workspace-premium" />
            <Badge label="NFC Tag Active" variant="emerald" icon="nfc" />
          </View>
          <Text style={styles.prodName}>{activeOrder.sneakerName}</Text>
          <Text style={styles.metaText}>{activeOrder.euSize} / {activeOrder.usSize} â€¢ Kondisi: {activeOrder.condition}</Text>

          <View style={styles.certMetaBox}>
            <View>
              <Text style={styles.metaText}>No. Sertifikat</Text>
              <Text style={styles.boldText}>#{activeOrder.certCode}</Text>
            </View>
            <View>
              <Text style={styles.metaText}>Lead Verifier</Text>
              <Text style={styles.boldText}>{activeOrder.inspectorName}</Text>
            </View>
          </View>

          <OutlineButton
            title="Lihat Sertifikat Digital & Log Spektrometer"
            icon="qr-code-2"
            onPress={() => navigation.navigate('PesananTab', { screen: 'SertifikatDigital', initial: false })}
            style={{ marginTop: 12 }}
          />
        </Card>

        <Card style={{ marginTop: 14 }}>
          <Text style={styles.boldText}>Escrow DutaPay Protected</Text>
          <PriceText value={activeOrder.price} style={{ fontSize: 18, marginVertical: 4 }} />
          <Text style={styles.metaText}>
            Dana terkunci aman di DutaPay dan otomatis dicairkan ke penjual {activeOrder.sellerHandle} setelah Anda konfirmasi terima barang.
          </Text>
        </Card>

        <PrimaryButton
          title="Konfirmasi Terima Barang & Lepas Escrow"
          icon="inventory"
          style={{ marginTop: 18 }}
          onPress={() => navigation.navigate('KonfirmasiTerimaEscrow')}
        />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.canvas },
  heroTitle: { fontFamily: FONTS.displayExtraBold, fontSize: 18, color: COLORS.white, marginTop: 10 },
  heroDesc: { fontFamily: FONTS.bodyRegular, fontSize: 12, color: '#D1FAE5', marginTop: 6, lineHeight: 18 },
  prodName: { fontFamily: FONTS.displayBold, fontSize: 15, color: COLORS.textDark },
  metaText: { fontFamily: FONTS.bodyRegular, fontSize: 11, color: COLORS.textSubtle, marginTop: 2 },
  boldText: { fontFamily: FONTS.displayBold, fontSize: 13, color: COLORS.textDark },
  certMetaBox: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: COLORS.canvas,
    padding: 10,
    borderRadius: RADIUS.md,
    marginTop: 10,
  },
});
