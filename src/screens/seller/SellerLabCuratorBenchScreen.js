import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Badge, Card, HeaderBar, PrimaryButton } from '../../components/UI';
import { useApp } from '../../context/AppContext';
import { COLORS, FONTS, RADIUS } from '../../theme/tokens';

const INSTRUMENTS = [
  { title: '365nm Spektrometer UV', desc: 'Pendaran Lem Normal' },
  { title: '200x Mikroskop', desc: 'Mikro Strobel Stitch Otentik' },
  { title: '±2g Gramasi Digital', desc: '1.418g (Std Nike OG)' },
  { title: 'DutaTag™ RFID', desc: 'Siap Enkripsi Final' },
];

export default function SellerLabCuratorBenchScreen({ navigation }) {
  const { activeOrder } = useApp();

  return (
    <View style={styles.container}>
      <HeaderBar
        title="Uji Fisik 27 Titik (Meja Lab)"
        subtitle="Station B-04 • Live Lab Feed 4K Aktif"
        onBack={() => navigation.goBack()}
      />

      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
        <Card style={{ backgroundColor: COLORS.obsidian, borderColor: COLORS.obsidian }}>
          <Badge label="TAHAP 4 DARI 5 • 21/27 TERUJI (78%)" variant="emerald" icon="biotech" />
          <Text style={styles.heroTitle}>{activeOrder.sneakerName}</Text>
          <Text style={styles.metaLight}>
            Lead Verifier L3: Reno Adiputra • Pencairan Otomatis via DutaVault Est. ~3 Menit
          </Text>
          <View style={styles.progTrack}>
            <View style={styles.progFill} />
          </View>
        </Card>

        <Card style={{ marginTop: 14 }}>
          <Text style={styles.sectionTitle}>Instrumen Lab Aktif (Streaming Telemetri)</Text>
          <View style={styles.grid}>
            {INSTRUMENTS.map((ins) => (
              <View key={ins.title} style={styles.insBox}>
                <Text style={styles.insTitle}>{ins.title}</Text>
                <Text style={styles.metaText}>{ins.desc}</Text>
              </View>
            ))}
          </View>
        </Card>

        <Card style={{ marginTop: 14 }}>
          <View style={styles.rowBetween}>
            <Text style={styles.sectionTitle}>Kategori A: Kemasan & Boks Vintage</Text>
            <Badge label="6/6 LOLOS" variant="emerald" />
          </View>
          <Text style={styles.metaText}>
            Font & Ketajaman Cetak Boks 1985 • Label Barcode UPC • Tekstur Distress Kardus • Kertas Koran Vintage
          </Text>
        </Card>

        <PrimaryButton
          title="Selesaikan Uji 27/27 & Cairkan Dana →"
          icon="verified"
          variant="emerald"
          style={{ marginTop: 16 }}
          onPress={() => navigation.navigate('SellerVerifikasiLolosCair')}
        />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.canvas },
  heroTitle: { fontFamily: FONTS.displayExtraBold, fontSize: 16, color: COLORS.white, marginTop: 10 },
  metaLight: { fontFamily: FONTS.bodyRegular, fontSize: 11, color: '#D1D5DB', marginTop: 4 },
  progTrack: { height: 8, backgroundColor: '#374151', borderRadius: RADIUS.full, marginTop: 12, overflow: 'hidden' },
  progFill: { width: '78%', height: '100%', backgroundColor: COLORS.emerald },
  sectionTitle: { fontFamily: FONTS.displayBold, fontSize: 14, color: COLORS.textDark, marginBottom: 8 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  insBox: { width: '48%', backgroundColor: COLORS.canvas, padding: 10, borderRadius: RADIUS.md },
  insTitle: { fontFamily: FONTS.displayBold, fontSize: 12, color: COLORS.textDark },
  metaText: { fontFamily: FONTS.bodyRegular, fontSize: 11, color: COLORS.textSubtle, marginTop: 2 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
});
