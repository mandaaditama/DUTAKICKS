import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Badge, Card, HeaderBar, PrimaryButton } from '../../components/UI';
import { useApp } from '../../context/AppContext';
import { COLORS, FONTS, RADIUS } from '../../theme/tokens';

export default function AdminSpectrometerLogScreen({ navigation }) {
  const { activeOrder } = useApp();

  return (
    <View style={styles.container}>
      <HeaderBar
        dark
        title="Hasil & Log Spektrometer Lab"
        subtitle={`Station 04-B • Batch Uji: ${activeOrder.orderCode}`}
        onBack={() => navigation.goBack()}
      />

      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
        <Card style={{ backgroundColor: COLORS.obsidian, borderColor: COLORS.obsidian }}>
          <Badge label="99.84% SPECTRUM MATCH" variant="emerald" icon="verified" />
          <Text style={styles.heroTitle}>FTIR / Raman Kalibrasi Aktif (99.99%)</Text>
          <Text style={styles.metaLight}>
            Suhu Ruang: 21.5 °C (ISO Target: 21.0°C ±1) • Kelembapan: 48% RH
          </Text>
        </Card>

        <Card style={{ marginTop: 14 }}>
          <Text style={styles.title}>Spektrum Absorpsi & Dispersi Kulit & Sol</Text>
          <Text style={styles.meta}>
            Uji optik NIR & Raman (400nm – 1100nm) vs Golden Dataset Nike Inc. Oregon Archives (#REF-AJ1-OG22).
          </Text>
          <View style={styles.peakBox}>
            <Text style={styles.peakText}>• Peak I: 630nm (Varsity Red Leather) — Match 99.8%</Text>
            <Text style={styles.peakText}>• Peak II: 850nm (Outsole Rubber Polymer) — Match 99.9%</Text>
            <Text style={styles.peakText}>• Filter Gauss: ON • Δ Peak Deviation &lt; 0.04%</Text>
          </View>
        </Card>

        <PrimaryButton
          title="Terbitkan Sertifikat & Lepas Escrow →"
          icon="workspace-premium"
          variant="emerald"
          style={{ marginTop: 18 }}
          onPress={() => navigation.navigate('AdminPenerbitanSertifikat')}
        />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.canvas },
  heroTitle: { fontFamily: FONTS.displayExtraBold, fontSize: 17, color: COLORS.white, marginTop: 10 },
  metaLight: { fontFamily: FONTS.bodyRegular, fontSize: 11, color: '#D1D5DB', marginTop: 4 },
  title: { fontFamily: FONTS.displayBold, fontSize: 14, color: COLORS.textDark },
  meta: { fontFamily: FONTS.bodyRegular, fontSize: 11, color: COLORS.textSubtle, marginTop: 3, lineHeight: 17 },
  peakBox: { backgroundColor: COLORS.canvas, padding: 12, borderRadius: RADIUS.md, marginTop: 10, gap: 6 },
  peakText: { fontFamily: FONTS.bodySemiBold, fontSize: 12, color: COLORS.textDark },
});
