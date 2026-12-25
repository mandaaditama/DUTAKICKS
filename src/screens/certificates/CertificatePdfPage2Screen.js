import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Badge, Card, HeaderBar, OutlineButton } from '../../components/UI';
import { useApp } from '../../context/AppContext';
import { COLORS, FONTS, RADIUS } from '../../theme/tokens';

const SPECTRO_ITEMS = [
  { title: 'Resin Outsole Rubber', desc: '99.7% kohesi polimer alami & sulfur cross-link.' },
  { title: 'Dye Pigment Red', desc: "Pewarna solvent non-toksik spek resmi Beaverton Oregon '85." },
  { title: 'Insole PU Density', desc: '0.38 g/cmÂ³, selaras cetakan mold arsip pabrikan.' },
  { title: 'Midsole EVA Foam', desc: 'Nihil optical brightener sintesis / zat pemutih tiruan.' },
];

export default function CertificatePdfPage2Screen({ navigation }) {
  const { activeOrder } = useApp();

  return (
    <View style={styles.container}>
      <HeaderBar
        dark
        title="Sertifikat DK-AUTH-882910 (Hal 2/2)"
        subtitle="Log Audit Spektrometer & Validasi On-Chain"
        onBack={() => navigation.goBack()}
      />

      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
        <Card style={styles.paper}>
          <View style={styles.rowBetween}>
            <Badge label="ON-CHAIN VERIFIED" variant="emerald" icon="task-alt" />
            <Badge label="ISO/IEC 17025" variant="obsidian" />
          </View>
          <Text style={styles.docTitle}>LAMPIRAN TEKNIS LAB: LOG SPEKTROMETER</Text>
          <Text style={styles.docSub}>
            Thermo Scientific FTIR-Raman v3.4 â€¢ Batch: {activeOrder.orderCode}-ID
          </Text>

          <View style={styles.matchBox}>
            <Text style={styles.matchTitle}>01. Spektroskopi Raman & Resonansi Kimiawi</Text>
            <Text style={styles.matchScore}>99.8% Match (Passed) â€¢ Î” Peak Deviation &lt; 0.04%</Text>
          </View>

          {SPECTRO_ITEMS.map((item) => (
            <View key={item.title} style={styles.specRow}>
              <Text style={styles.specTitle}>{item.title}</Text>
              <Text style={styles.specDesc}>{item.desc}</Text>
            </View>
          ))}

          <View style={styles.nfcBox}>
            <Text style={styles.matchTitle}>02. Audit Hardware Enkripsi NTAG 424 DNA</Text>
            <Text style={styles.specDesc}>UID Tag Fisik (Left Collar Tab): {activeOrder.nfcUid}</Text>
            <Text style={styles.specDesc}>Status: LOCKED â€¢ Kriptografi AES-128 Verified</Text>
          </View>
        </Card>

        <OutlineButton
          title="â€¹ Kembali ke Halaman 1"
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
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 },
  docTitle: { fontFamily: FONTS.displayExtraBold, fontSize: 15, color: COLORS.textDark },
  docSub: { fontFamily: FONTS.bodyRegular, fontSize: 11, color: COLORS.textSubtle, marginBottom: 12 },
  matchBox: { backgroundColor: '#ECFDF5', padding: 12, borderRadius: RADIUS.md, marginBottom: 10 },
  matchTitle: { fontFamily: FONTS.displayBold, fontSize: 13, color: COLORS.textDark },
  matchScore: { fontFamily: FONTS.displayBold, fontSize: 12, color: COLORS.emeraldDark, marginTop: 3 },
  specRow: { borderBottomWidth: 1, borderBottomColor: COLORS.borderLight, paddingVertical: 8 },
  specTitle: { fontFamily: FONTS.displayBold, fontSize: 12, color: COLORS.textDark },
  specDesc: { fontFamily: FONTS.bodyRegular, fontSize: 11, color: COLORS.textSubtle, marginTop: 2 },
  nfcBox: { backgroundColor: COLORS.canvas, padding: 12, borderRadius: RADIUS.md, marginTop: 12 },
});
