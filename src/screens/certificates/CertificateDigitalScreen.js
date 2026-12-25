import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { Badge, Card, HeaderBar, OutlineButton, PrimaryButton } from '../../components/UI';
import { useApp } from '../../context/AppContext';
import { COLORS, FONTS, RADIUS } from '../../theme/tokens';

const LAB_MATRIX = [
  { label: 'Material & Kulit', score: '6 / 6' },
  { label: 'Konstruksi Jahitan', score: '6 / 6' },
  { label: 'Kotak & Kemasan', score: '5 / 5' },
  { label: 'Spektrum UV 365nm', score: '5 / 5' },
  { label: 'Sensorik & Bobot', score: '5 / 5' },
];

export default function CertificateDigitalScreen({ navigation }) {
  const { activeOrder } = useApp();

  return (
    <View style={styles.container}>
      <HeaderBar
        title="Sertifikat Keaslian Digital"
        subtitle="DutaKicks Verification Protocol"
        rightIcon="download"
        onRightPress={() => navigation.navigate('EksporSertifikatPdf')}
      />

      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
        {/* Cryptographic Vault Card */}
        <Card style={{ backgroundColor: COLORS.obsidian, borderColor: COLORS.obsidian }}>
          <View style={styles.rowBetween}>
            <Badge label="ON-CHAIN SEAL" variant="emerald" icon="lock" />
            <Text style={styles.nodeText}>Node: DK-JKT-09</Text>
          </View>
          <Text style={styles.vaultTitle}>DUTAKICKS LABS CRYPTOGRAPHIC VAULT</Text>
          <Text style={styles.certId}>#{activeOrder.certCode}</Text>
          <View style={styles.chipRow}>
            <Badge label={`NFC ${activeOrder.nfcTagId}`} variant="emerald" icon="nfc" />
            <Badge label={`Seal: ${activeOrder.sealCode}`} variant="neutral" />
          </View>
          <Text style={styles.hashText}>Ledger Hash: {activeOrder.ledgerHash}</Text>
        </Card>

        {/* Product Details */}
        <Card style={{ marginTop: 14 }}>
          <Badge label="100% TERVERIFIKASI" variant="emerald" icon="verified" />
          <Text style={styles.prodTitle}>{activeOrder.sneakerName}</Text>
          <Text style={styles.metaText}>
            SKU: {activeOrder.sku} â€¢ {activeOrder.euSize} / {activeOrder.usSize} â€¢ {activeOrder.condition}
          </Text>
          <View style={styles.metaBox}>
            <Text style={styles.metaBold}>Authenticator: {activeOrder.inspectorName}</Text>
            <Text style={styles.metaText}>
              {activeOrder.hubLocation} â€¢ Spectrometer AI v3.4 â€¢ FINAL & IMMUTABLE
            </Text>
          </View>
        </Card>

        {/* QR & NFC Validation */}
        <Card style={{ marginTop: 14, alignItems: 'center' }}>
          <MaterialIcons name="qr-code-2" size={96} color={COLORS.obsidian} />
          <Text style={styles.prodTitle}>Pindai Validasi Eksternal</Text>
          <Text style={[styles.metaText, { textAlign: 'center', marginTop: 4 }]}>
            Pindai QR atau tempel smartphone ber-NFC pada lidah sepatu untuk verifikasi real-time.
          </Text>
          <Badge label="auth.dutakicks.id/v/882910" variant="neutral" />
        </Card>

        {/* 27-Point Matrix */}
        <Card style={{ marginTop: 14 }}>
          <View style={styles.rowBetween}>
            <Text style={styles.prodTitle}>27 Titik Uji Laboratorium</Text>
            <Badge label="27 / 27 LOLOS" variant="emerald" icon="check-circle" />
          </View>
          {LAB_MATRIX.map((row) => (
            <View key={row.label} style={styles.matrixRow}>
              <Text style={styles.matrixLabel}>{row.label}</Text>
              <Text style={styles.matrixScore}>{row.score}</Text>
            </View>
          ))}
        </Card>

        <View style={{ gap: 10, marginTop: 18 }}>
          <PrimaryButton
            title="Ekspor / Unduh Sertifikat PDF (A4)"
            icon="picture-as-pdf"
            onPress={() => navigation.navigate('EksporSertifikatPdf')}
          />
          <OutlineButton
            title="Buka PDF Viewer (Hal 1 & Log Spektrometer Hal 2)"
            icon="visibility"
            onPress={() => navigation.navigate('PdfViewerSertifikatHal1')}
          />
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.canvas },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  nodeText: { fontFamily: FONTS.bodySemiBold, fontSize: 11, color: '#9CA3AF' },
  vaultTitle: { fontFamily: FONTS.bodyBold, fontSize: 11, color: '#9CA3AF', marginTop: 12 },
  certId: { fontFamily: FONTS.displayExtraBold, fontSize: 22, color: COLORS.white, marginTop: 4 },
  chipRow: { flexDirection: 'row', gap: 8, marginTop: 10 },
  hashText: { fontFamily: FONTS.bodyRegular, fontSize: 11, color: COLORS.emeraldBright, marginTop: 10 },
  prodTitle: { fontFamily: FONTS.displayBold, fontSize: 15, color: COLORS.textDark, marginTop: 8 },
  metaText: { fontFamily: FONTS.bodyRegular, fontSize: 12, color: COLORS.textSubtle, marginTop: 2 },
  metaBold: { fontFamily: FONTS.displayBold, fontSize: 12, color: COLORS.textDark },
  metaBox: { backgroundColor: COLORS.canvas, padding: 10, borderRadius: RADIUS.md, marginTop: 10 },
  matrixRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
  },
  matrixLabel: { fontFamily: FONTS.bodyRegular, fontSize: 13, color: COLORS.textDark },
  matrixScore: { fontFamily: FONTS.displayBold, fontSize: 13, color: COLORS.emerald },
});
