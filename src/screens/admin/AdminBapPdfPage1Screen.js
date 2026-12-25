import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Badge, Card, HeaderBar, PrimaryButton } from '../../components/UI';
import { useApp } from '../../context/AppContext';
import { COLORS, FONTS, RADIUS } from '../../theme/tokens';

export default function AdminBapPdfPage1Screen({ navigation }) {
  const { dispute } = useApp();

  return (
    <View style={styles.container}>
      <HeaderBar
        dark
        title="BA-DSP-40912-Settled-Escrow.pdf"
        subtitle="Hal 1 / 2 • E-Signed Arbitrase Putusan DutaHub"
        onBack={() => navigation.goBack()}
      />

      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
        <Card style={styles.paper}>
          <Badge label="FINAL & INKRACHT • LEDGER NODE #01" variant="emerald" icon="verified" />
          <Text style={styles.docTitle}>BERITA ACARA PUTUSAN SIDANG ARBITRASE</Text>
          <Text style={styles.docSub}>Nomor: {dispute.bapDocCode}</Text>

          <View style={styles.box}>
            <Text style={styles.meta}>Divisi Arbitrase, Mediasi & Forensik Otentikasi Sneaker</Text>
            <Text style={styles.meta}>Duta Central Hub JKT-01, Jakarta Barat 11520</Text>
            <Text style={styles.meta}>Registrasi: REG/JKT/2025/02/40912</Text>
          </View>

          <View style={styles.box}>
            <Text style={styles.secTitle}>Data Register Perkara & Para Pihak</Text>
            <Text style={styles.meta}>Nomor Sengketa: {dispute.disputeCode}</Text>
            <Text style={styles.meta}>Ref Pesanan: {dispute.orderCode}</Text>
            <Text style={styles.meta}>Pelapor (Pembeli): {dispute.buyerName}</Text>
            <Text style={styles.meta}>Termohon (Penjual): {dispute.sellerName}</Text>
            <Text style={styles.meta}>SHA-256: e3b0c442...855</Text>
          </View>
        </Card>

        <PrimaryButton
          title="Halaman 2: Lampiran Bukti Forensik Lab ›"
          icon="biotech"
          variant="emerald"
          style={{ marginTop: 16 }}
          onPress={() => navigation.navigate('AdminBapPdfHal2')}
        />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#1F2937' },
  paper: { padding: 18, backgroundColor: COLORS.white },
  docTitle: { fontFamily: FONTS.displayExtraBold, fontSize: 16, color: COLORS.textDark, marginTop: 10 },
  docSub: { fontFamily: FONTS.bodySemiBold, fontSize: 11, color: COLORS.textSubtle, marginTop: 2 },
  box: { backgroundColor: COLORS.canvas, padding: 12, borderRadius: RADIUS.md, marginTop: 12 },
  secTitle: { fontFamily: FONTS.displayBold, fontSize: 13, color: COLORS.textDark, marginBottom: 4 },
  meta: { fontFamily: FONTS.bodyRegular, fontSize: 11, color: COLORS.textSubtle, marginTop: 2 },
});
