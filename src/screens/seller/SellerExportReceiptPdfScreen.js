import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Badge, Card, HeaderBar, OutlineButton, PriceText, PrimaryButton } from '../../components/UI';
import { useApp } from '../../context/AppContext';
import { COLORS, FONTS } from '../../theme/tokens';

export default function SellerExportReceiptPdfScreen({ navigation }) {
  const { sellerPro } = useApp();

  return (
    <View style={styles.container}>
      <HeaderBar
        title="Ekspor Struk Transfer PDF"
        subtitle="SHA-256 Terotentikasi • Enkripsi Perbankan"
        onBack={() => navigation.goBack()}
      />

      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
        <Card style={{ borderWidth: 1.5, borderColor: COLORS.obsidian }}>
          <Badge label="SETTLEMENT CLEARING SLIP (BI-FAST)" variant="obsidian" icon="verified" />
          <Text style={styles.title}>BUKTI PENCAIRAN DANA INSTAN</Text>
          <Text style={styles.meta}>Kode Referensi: {sellerPro.lastPayout.refCode}</Text>

          <View style={styles.row}>
            <Text style={styles.meta}>Penerbit Dokumen</Text>
            <Text style={styles.val}>PT Duta Kicks Indonesia (SCBD)</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.meta}>Rekening Tujuan</Text>
            <Text style={styles.val}>Bank BCA {sellerPro.bankMasked}</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.meta}>Nilai Pelepasan Escrow</Text>
            <PriceText value={sellerPro.lastPayout.amount} style={{ fontSize: 13 }} />
          </View>
          <View style={styles.row}>
            <Text style={styles.meta}>Biaya Kliring BI-FAST</Text>
            <Text style={[styles.val, { color: COLORS.emerald }]}>Rp 0 (Disubsidi)</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.val}>Total Diterima Penjual</Text>
            <PriceText value={sellerPro.lastPayout.amount} style={{ fontSize: 15, color: COLORS.emeraldDark }} />
          </View>
        </Card>

        <View style={{ gap: 10, marginTop: 18 }}>
          <PrimaryButton
            title="Unduh Struk PDF (480 KB)"
            icon="file-download"
            onPress={() => navigation.navigate('SellerNotifDownloadStruk')}
          />
          <OutlineButton
            title="Buka PDF Viewer Layar Penuh"
            icon="fullscreen"
            onPress={() => navigation.navigate('SellerPdfViewerStruk')}
          />
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.canvas },
  title: { fontFamily: FONTS.displayExtraBold, fontSize: 16, color: COLORS.textDark, marginTop: 10 },
  meta: { fontFamily: FONTS.bodyRegular, fontSize: 11, color: COLORS.textSubtle, marginBottom: 8 },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 7,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
  },
  val: { fontFamily: FONTS.displayBold, fontSize: 12, color: COLORS.textDark },
});
