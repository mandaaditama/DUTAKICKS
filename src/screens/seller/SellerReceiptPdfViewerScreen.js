import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Badge, Card, HeaderBar, PriceText } from '../../components/UI';
import { useApp } from '../../context/AppContext';
import { COLORS, FONTS, RADIUS } from '../../theme/tokens';

export default function SellerReceiptPdfViewerScreen({ navigation }) {
  const { sellerPro, activeOrder } = useApp();

  return (
    <View style={styles.container}>
      <HeaderBar
        dark
        title="STRUK-PENCAIRAN-BCA-98214.pdf"
        subtitle="480 KB • PDF/A-1b • SHA-256 Valid"
        onBack={() => navigation.goBack()}
      />

      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
        <Card style={styles.paper}>
          <Badge label="ORIGINAL / SAH • BI-FAST COMPLIANT" variant="emerald" icon="verified" />
          <Text style={styles.docTitle}>BUKTI PENCAIRAN DANA INSTAN (BI-FAST)</Text>
          <Text style={styles.meta}>
            Ref: {sellerPro.lastPayout.refCode} • {sellerPro.lastPayout.date}
          </Text>

          <View style={styles.box}>
            <Text style={styles.secTitle}>1. Pihak Pengirim & Rekening Tujuan</Text>
            <Text style={styles.meta}>Pengirim: PT Duta Kicks Indonesia (Treasury Tower SCBD Lt. 28)</Text>
            <Text style={styles.meta}>Penerima: {sellerPro.name.toUpperCase()} • BCA {sellerPro.bankMasked}</Text>
            <Text style={styles.meta}>Jaringan: BFST-ID-20231024-9821448-BCA</Text>
          </View>

          <View style={styles.box}>
            <Text style={styles.secTitle}>2. Pesanan & Verifikasi Fisik</Text>
            <Text style={styles.meta}>Order: {activeOrder.orderCode} • {activeOrder.sneakerName}</Text>
            <Text style={styles.meta}>Sertifikat Lab: #{activeOrder.certCode} (27 Titik Lolos 100%)</Text>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 8 }}>
              <Text style={styles.secTitle}>Total Settlement Lunas</Text>
              <PriceText value={sellerPro.lastPayout.amount} style={{ fontSize: 15, color: COLORS.emeraldDark }} />
            </View>
          </View>
        </Card>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#1F2937' },
  paper: { padding: 18, backgroundColor: COLORS.white },
  docTitle: { fontFamily: FONTS.displayExtraBold, fontSize: 16, color: COLORS.textDark, marginTop: 10 },
  meta: { fontFamily: FONTS.bodyRegular, fontSize: 11, color: COLORS.textSubtle, marginTop: 3 },
  box: { backgroundColor: COLORS.canvas, padding: 12, borderRadius: RADIUS.md, marginTop: 12 },
  secTitle: { fontFamily: FONTS.displayBold, fontSize: 13, color: COLORS.textDark, marginBottom: 4 },
});
