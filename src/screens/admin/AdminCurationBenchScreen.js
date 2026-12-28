import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Badge, Card, HeaderBar, PrimaryButton } from '../../components/UI';
import { useApp } from '../../context/AppContext';
import { COLORS, FONTS } from '../../theme/tokens';

export default function AdminCurationBenchScreen({ navigation }) {
  const { activeOrder } = useApp();

  return (
    <View style={styles.container}>
      <HeaderBar
        dark
        title="Pemeriksaan Fisik 27 Titik"
        subtitle={`Inspection Bench #04 • ${activeOrder.orderCode}`}
        onBack={() => navigation.goBack()}
      />

      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
        <Card>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Badge label="27 / 27 LOLOS • 100%" variant="emerald" icon="verified" />
            <Text style={styles.meta}>UPC 00196154145781</Text>
          </View>
          <Text style={styles.title}>{activeOrder.sneakerName}</Text>
          <Text style={styles.meta}>
            Chief Inspector: Dimas R., M.Sc. • Dana Escrow Terkunci: Rp 2.200.000
          </Text>
        </Card>

        <Card style={{ marginTop: 14 }}>
          <Badge label="PEMERIKSAAN BAHAN & TEKSTUR" variant="neutral" />
          <Text style={[styles.title, { marginTop: 8 }]}>Cocokkan bahan dengan referensi model</Text>
          <Text style={styles.meta}>
            Admin mencatat hasil pengamatan bahan, tekstur, jahitan, dan detail konstruksi pada checklist pesanan.
          </Text>
        </Card>

        <Card style={{ marginTop: 14 }}>
          <Badge label="PEMERIKSAAN UV PENDUKUNG" variant="obsidian" icon="flare" />
          <Text style={[styles.title, { marginTop: 8 }]}>Nilai bersama kecocokan detail lain</Text>
          <Text style={styles.meta}>Temuan UV dicatat sebagai indikator pendukung dan tidak menjadi satu-satunya dasar keputusan.</Text>
        </Card>

        <PrimaryButton
          title="Kembali ke pemeriksaan 27 titik"
          icon="fact-check"
          style={{ marginTop: 18 }}
          onPress={() => navigation.goBack()}
        />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.canvas },
  title: { fontFamily: FONTS.displayBold, fontSize: 14, color: COLORS.textDark, marginTop: 6 },
  meta: { fontFamily: FONTS.bodyRegular, fontSize: 11, color: COLORS.textSubtle, marginTop: 3, lineHeight: 17 },
});
