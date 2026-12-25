import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Badge, Card, HeaderBar, OutlineButton, PriceText, PrimaryButton } from '../../components/UI';
import { useApp } from '../../context/AppContext';
import { COLORS, FONTS, RADIUS } from '../../theme/tokens';

const EXPORT_MODES = [
  { id: 'pdf', label: 'Dokumen PDF (A4)' },
  { id: 'img', label: 'Resolusi Tinggi' },
  { id: 'print', label: 'Direct Print' },
];

export default function CertificatePdfExportScreen({ navigation }) {
  const { activeOrder } = useApp();
  const [mode, setMode] = useState('pdf');

  return (
    <View style={styles.container}>
      <HeaderBar
        title="Ekspor Sertifikat PDF"
        subtitle="Siap Diunduh (PDF A4 â€¢ 2480 Ã— 3508 px)"
        onBack={() => navigation.goBack()}
      />

      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
        <View style={{ flexDirection: 'row', gap: 8, marginBottom: 14 }}>
          {EXPORT_MODES.map((m) => {
            const active = mode === m.id;
            return (
              <TouchableOpacity
                key={m.id}
                onPress={() => setMode(m.id)}
                style={[styles.modePill, active && styles.modePillActive]}
              >
                <Text style={[styles.modeText, active && { color: COLORS.white }]}>{m.label}</Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* A4 Preview Sheet */}
        <Card style={styles.a4Card}>
          <View style={styles.a4Header}>
            <Badge label="DUTAKICKS LABS PROTOCOL v3.4" variant="obsidian" />
            <Badge label="IMMUTABLE BLOCKCHAIN" variant="emerald" icon="verified" />
          </View>
          <Text style={styles.a4Title}>OFFICIAL CERTIFICATE OF AUTHENTICITY</Text>
          <Text style={styles.a4Sub}>SURAT RESMI KEABSAHAN SNEAKERS â€¢ #{activeOrder.certCode}</Text>

          <View style={styles.divider} />

          <Text style={styles.prodName}>{activeOrder.sneakerName}</Text>
          <Text style={styles.metaText}>
            SKU: {activeOrder.sku} â€¢ {activeOrder.euSize} / {activeOrder.usSize} â€¢ BNIB
          </Text>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 10 }}>
            <View>
              <Text style={styles.metaText}>Nilai Terverifikasi</Text>
              <PriceText value={activeOrder.price} style={{ fontSize: 15 }} />
            </View>
            <View>
              <Text style={styles.metaText}>Security Seal</Text>
              <Text style={styles.boldText}>{activeOrder.sealCode}</Text>
            </View>
          </View>

          <View style={styles.divider} />

          <Text style={styles.boldText}>BUKTI MAKRO FORENSIK LAB (4 / 4 GAMBAR)</Text>
          <View style={styles.macroGrid}>
            {['Strobel Insole', 'UV 365nm Glow', 'Cracked Leather', '50x Microprint'].map((lbl) => (
              <View key={lbl} style={styles.macroBox}>
                <Text style={styles.macroText}>{lbl}</Text>
                <Badge label="LOLOS" variant="emerald" />
              </View>
            ))}
          </View>
        </Card>

        <View style={{ gap: 10, marginTop: 18 }}>
          <PrimaryButton
            title="Unduh Sertifikat PDF (2.4 MB)"
            icon="file-download"
            onPress={() => navigation.navigate('NotifikasiDownloadSertifikat')}
          />
          <OutlineButton
            title="Buka di Fullscreen PDF Viewer"
            icon="fullscreen"
            onPress={() => navigation.navigate('PdfViewerSertifikatHal1')}
          />
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.canvas },
  modePill: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.borderDefault,
    backgroundColor: COLORS.white,
    alignItems: 'center',
  },
  modePillActive: { backgroundColor: COLORS.obsidian, borderColor: COLORS.obsidian },
  modeText: { fontFamily: FONTS.bodySemiBold, fontSize: 11, color: COLORS.textDark },
  a4Card: { padding: 18, borderWidth: 1.5, borderColor: COLORS.obsidian },
  a4Header: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 },
  a4Title: { fontFamily: FONTS.displayExtraBold, fontSize: 16, color: COLORS.textDark },
  a4Sub: { fontFamily: FONTS.bodySemiBold, fontSize: 11, color: COLORS.textSubtle, marginTop: 2 },
  divider: { height: 1, backgroundColor: COLORS.borderDefault, marginVertical: 12 },
  prodName: { fontFamily: FONTS.displayBold, fontSize: 15, color: COLORS.textDark },
  metaText: { fontFamily: FONTS.bodyRegular, fontSize: 11, color: COLORS.textSubtle },
  boldText: { fontFamily: FONTS.displayBold, fontSize: 12, color: COLORS.textDark },
  macroGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 8 },
  macroBox: {
    width: '48%',
    backgroundColor: COLORS.canvas,
    padding: 10,
    borderRadius: RADIUS.md,
    gap: 4,
  },
  macroText: { fontFamily: FONTS.bodySemiBold, fontSize: 11, color: COLORS.textDark },
});
