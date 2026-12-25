import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Badge, Card, HeaderBar, OutlineButton } from '../../components/UI';
import { useApp } from '../../context/AppContext';
import { COLORS, FONTS, RADIUS } from '../../theme/tokens';

export default function AdminBapPdfPage2Screen({ navigation }) {
  const { dispute } = useApp();

  return (
    <View style={styles.container}>
      <HeaderBar
        dark
        title="BA-DSP-40912-Settled-Escrow.pdf (Hal 2/2)"
        subtitle="Lampiran Teknis Bukti Forensik Laboratorium"
        onBack={() => navigation.goBack()}
      />

      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
        <Card style={styles.paper}>
          <Badge label="EVIDENCE ARCHIVE GROUND TRUTH 100%" variant="emerald" icon="verified" />
          <Text style={styles.docTitle}>SEKSI IV: ANALISIS SPEKTROMETRI MOLEKULER FTIR / NIR</Text>
          <Text style={styles.meta}>
            Sensitivitas 0.001 A.U. • Unit Sengketa ({dispute.orderCode}) vs Master Dataset Nike Inc.
          </Text>

          <View style={styles.box}>
            <Text style={styles.secTitle}>Hasil Pengujian Spektral (1200–2400 nm)</Text>
            <Text style={styles.meta}>• Resin Outsole & Polyurethane Midsole: 99.84% Match</Text>
            <Text style={styles.meta}>• Pigmen Cracked Leather Vintage: Valid Batch OEM 2022</Text>
            <Text style={styles.meta}>• Hash Blok: 0x8f2a...c39d | Node DutaHub JKT-01 Validated</Text>
          </View>
        </Card>

        <OutlineButton
          title="‹ Kembali ke Halaman 1"
          onPress={() => navigation.goBack()}
          style={{ marginTop: 14 }}
        />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#1F2937' },
  paper: { padding: 18, backgroundColor: COLORS.white },
  docTitle: { fontFamily: FONTS.displayExtraBold, fontSize: 15, color: COLORS.textDark, marginTop: 10 },
  meta: { fontFamily: FONTS.bodyRegular, fontSize: 11, color: COLORS.textSubtle, marginTop: 4, lineHeight: 17 },
  box: { backgroundColor: COLORS.canvas, padding: 12, borderRadius: RADIUS.md, marginTop: 12 },
  secTitle: { fontFamily: FONTS.displayBold, fontSize: 13, color: COLORS.textDark, marginBottom: 4 },
});
