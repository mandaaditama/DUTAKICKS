import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Badge, Card, HeaderBar, PrimaryButton } from '../../components/UI';
import { useApp } from '../../context/AppContext';
import { COLORS, FONTS, RADIUS } from '../../theme/tokens';

export default function AdminCurationBenchScreen({ navigation }) {
  const { activeOrder } = useApp();

  return (
    <View style={styles.container}>
      <HeaderBar
        dark
        title="Meja Kurasi Uji Fisik 27-Titik"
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
          <Badge label="MIKROSKOP OPTIK 200X • VALID" variant="emerald" />
          <Text style={[styles.title, { marginTop: 8 }]}>Pola Cracked: ALAMI (Bukan Cetak Sablon)</Text>
          <Text style={styles.meta}>
            Lensa Tele-Kromatis (FOV 2.4mm | MAG 200X): Pemeriksaan pori menunjukkan keretakan mekanik acak khas batch OEM 2022. Tidak terdeteksi pola stempel sintetis polyurethane.
          </Text>
        </Card>

        <Card style={{ marginTop: 14 }}>
          <Badge label="RADIASI UV BLACKLIGHT 365NM" variant="obsidian" icon="flare" />
          <Text style={[styles.title, { marginTop: 8 }]}>Spektrum UVA Terisolasi (λ: 365nm)</Text>
          <Text style={styles.meta}>INT: 4.8 mW/cm² • Nihil optical brightener pada midsole & jahitan strobel.</Text>
        </Card>

        <PrimaryButton
          title="Lihat Log Spektrometer Lab →"
          icon="query-stats"
          style={{ marginTop: 18 }}
          onPress={() => navigation.navigate('AdminLogSpektrometer')}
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
