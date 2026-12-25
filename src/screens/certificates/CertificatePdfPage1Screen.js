import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Badge, Card, HeaderBar, PrimaryButton } from '../../components/UI';
import { useApp } from '../../context/AppContext';
import { COLORS, FONTS, RADIUS } from '../../theme/tokens';

export default function CertificatePdfPage1Screen({ navigation }) {
  const { activeOrder } = useApp();

  return (
    <View style={styles.container}>
      <HeaderBar
        dark
        title="Sertifikat_Keabsahan_DK-AUTH-882910.pdf"
        subtitle="Hal 1 dari 2 â€¢ 100% Terautentikasi â€¢ SHA-256 SIGNED"
        onBack={() => navigation.goBack()}
      />

      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
        <Card style={styles.paper}>
          <Text style={styles.watermark}>DUTAKICKS LABS OFFICIAL CERTIFICATE â€¢ FORENSIC VALIDATED</Text>
          <View style={styles.rowBetween}>
            <Badge label="PROTOCOL V3.4" variant="obsidian" icon="verified" />
            <Badge label="ASLI 100%" variant="emerald" icon="verified-user" />
          </View>
          <Text style={styles.docTitle}>SURAT RESMI KEABSAHAN</Text>
          <Text style={styles.docSub}>Balai Forensik dan Sertifikasi Sneakers Jakarta</Text>

          <View style={styles.infoGrid}>
            <View style={styles.infoRow}>
              <Text style={styles.label}>Nomor Sertifikat</Text>
              <Text style={styles.val}>#{activeOrder.certCode}</Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.label}>No. Pesanan Escrow</Text>
              <Text style={styles.val}>{activeOrder.orderCode}-ID</Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.label}>RFID / NFC Chip</Text>
              <Text style={styles.val}>{activeOrder.nfcTagId} (NTAG 424 DNA)</Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.label}>Ledger Hash Block</Text>
              <Text style={styles.val}>{activeOrder.ledgerHash}</Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.label}>Produk</Text>
              <Text style={styles.val}>{activeOrder.sneakerName}</Text>
            </View>
          </View>
        </Card>

        <PrimaryButton
          title="Halaman 2: Log Audit Spektrometer On-Chain â€º"
          icon="biotech"
          variant="emerald"
          style={{ marginTop: 16 }}
          onPress={() => navigation.navigate('PdfViewerSertifikatHal2')}
        />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#1F2937' },
  paper: { padding: 18, backgroundColor: COLORS.white },
  watermark: {
    fontFamily: FONTS.bodyBold,
    fontSize: 9,
    color: '#9CA3AF',
    textAlign: 'center',
    marginBottom: 10,
    letterSpacing: 1,
  },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 },
  docTitle: { fontFamily: FONTS.displayExtraBold, fontSize: 18, color: COLORS.textDark },
  docSub: { fontFamily: FONTS.bodyRegular, fontSize: 12, color: COLORS.textSubtle, marginBottom: 14 },
  infoGrid: { gap: 8, backgroundColor: COLORS.canvas, padding: 12, borderRadius: RADIUS.md },
  infoRow: { borderBottomWidth: 1, borderBottomColor: COLORS.borderDefault, paddingBottom: 6 },
  label: { fontFamily: FONTS.bodyRegular, fontSize: 10, color: COLORS.textSubtle },
  val: { fontFamily: FONTS.displayBold, fontSize: 12, color: COLORS.textDark, marginTop: 2 },
});
