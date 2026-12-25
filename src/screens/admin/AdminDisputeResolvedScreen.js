import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Badge, Card, HeaderBar, OutlineButton, PriceText, PrimaryButton } from '../../components/UI';
import { useApp } from '../../context/AppContext';
import { COLORS, FONTS } from '../../theme/tokens';

export default function AdminDisputeResolvedScreen({ navigation }) {
  const { dispute } = useApp();

  return (
    <View style={styles.container}>
      <HeaderBar
        dark
        title="Putusan Final Dieksekusi"
        subtitle={`Settled & Closed • ${dispute.disputeCode}`}
        onBack={() => navigation.goBack()}
      />

      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
        <Card style={{ backgroundColor: '#064E3B', borderColor: '#065F46' }}>
          <Badge label="SETTLED & CLOSED • INKRACHT" variant="emerald" icon="verified" />
          <Text style={styles.heroTitle}>Status Escrow: DILUNASI</Text>
          <PriceText value={dispute.escrowAmount} style={{ fontSize: 24, color: COLORS.emeraldBright, marginVertical: 4 }} />
          <Text style={styles.metaLight}>
            Komplain Pembeli DITOLAK (Klaim Invalid) • Dieksekusi melalui Terminal Lab #JKT-01
          </Text>
        </Card>

        <Card style={{ marginTop: 14 }}>
          <Text style={styles.title}>Dasar Pertimbangan Forensik & Legalitas Lab (3/3 Bukti Konklusif)</Text>
          <Text style={styles.bullet}>✓ Spektrometri Molekuler FTIR / NIR: 99.84% Identik Authentic Genuine</Text>
          <Text style={styles.bullet}>✓ Audit Hardware NTAG 424 DNA & Segel Fisik Utuh</Text>
          <Text style={styles.bullet}>✓ Rekaman Kamera Unboxing 4K Hub Senopati Valid</Text>
        </Card>

        <View style={{ gap: 10, marginTop: 18 }}>
          <PrimaryButton
            title="Buka Berita Acara Putusan PDF (Hal 1)"
            icon="picture-as-pdf"
            onPress={() => navigation.navigate('AdminBapPdfHal1')}
          />
          <OutlineButton
            title="Kembali ke Antrean DutaHub Admin"
            onPress={() => navigation.navigate('AdminAntreanInbound')}
          />
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.canvas },
  heroTitle: { fontFamily: FONTS.displayExtraBold, fontSize: 18, color: COLORS.white, marginTop: 10 },
  metaLight: { fontFamily: FONTS.bodyRegular, fontSize: 11, color: '#D1FAE5' },
  title: { fontFamily: FONTS.displayBold, fontSize: 13, color: COLORS.textDark, marginBottom: 8 },
  bullet: { fontFamily: FONTS.bodyRegular, fontSize: 12, color: COLORS.textDark, marginBottom: 6, lineHeight: 18 },
});
