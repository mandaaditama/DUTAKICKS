import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { Badge, Card, HeaderBar, PrimaryButton } from '../../components/UI';
import { useApp } from '../../context/AppContext';
import { COLORS, FONTS, RADIUS } from '../../theme/tokens';

const STEPS = [
  { label: '1. Paket Diserahkan Penjual', desc: 'Selesai • Drop-Off Point Senopati', done: true },
  { label: '2. Dalam Perjalanan ke Hub', desc: 'Aktif • Estimasi Tiba ~3 Jam 10 Menit', active: true },
  { label: '3. Tiba & Scan Masuk Lab Kurasi', desc: 'PIC: Reno 01 • Meja Inspeksi Masuk' },
  { label: '4. Uji Fisik 27 Titik Keaslian', desc: 'UV, Insole Stitching & Segel NFC' },
  { label: '5. Lolos & Dana Cair ke Saldo', desc: 'Otomatis masuk DutaVault Seller Pro' },
];

export default function SellerShippingToHubScreen({ navigation }) {
  const { activeOrder, sellerPro } = useApp();

  return (
    <View style={styles.container}>
      <HeaderBar
        title="Status Pengiriman ke Hub"
        subtitle={`Resi: ${sellerPro.inboundResi}`}
        onBack={() => navigation.goBack()}
      />

      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
        <Card style={{ backgroundColor: COLORS.obsidian, borderColor: COLORS.obsidian }}>
          <Badge label="PENALTI 0% • ESCROW AMAN RP 2.200.000" variant="emerald" icon="verified" />
          <Text style={styles.heroTitle}>Paket Menuju Hub Autentikasi DutaHub</Text>
          <Text style={styles.metaLight}>
            DutaLogistics Instant Shuttle • Kurir: Budi Santoso (B 3821 SOH)
          </Text>
        </Card>

        <Card style={{ marginTop: 14 }}>
          <Text style={styles.sectionTitle}>Progres Menuju Cair (5 Tahapan)</Text>
          {STEPS.map((st) => (
            <View key={st.label} style={styles.stepRow}>
              <MaterialIcons
                name={st.done ? 'check-circle' : st.active ? 'local-shipping' : 'radio-button-unchecked'}
                size={20}
                color={st.done ? COLORS.emerald : st.active ? COLORS.crimson : COLORS.textSubtle}
              />
              <View style={{ flex: 1 }}>
                <Text style={styles.stepTitle}>{st.label}</Text>
                <Text style={styles.metaText}>{st.desc}</Text>
              </View>
            </View>
          ))}
        </Card>

        <PrimaryButton
          title="Simulasi: Paket Tiba & Scan Masuk Lab →"
          icon="qr-code-scanner"
          style={{ marginTop: 16 }}
          onPress={() => navigation.navigate('SellerPaketTibaLab')}
        />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.canvas },
  heroTitle: { fontFamily: FONTS.displayExtraBold, fontSize: 17, color: COLORS.white, marginTop: 10 },
  metaLight: { fontFamily: FONTS.bodyRegular, fontSize: 11, color: '#D1D5DB', marginTop: 4 },
  sectionTitle: { fontFamily: FONTS.displayBold, fontSize: 14, color: COLORS.textDark, marginBottom: 10 },
  stepRow: { flexDirection: 'row', gap: 10, paddingVertical: 8, alignItems: 'flex-start' },
  stepTitle: { fontFamily: FONTS.displayBold, fontSize: 13, color: COLORS.textDark },
  metaText: { fontFamily: FONTS.bodyRegular, fontSize: 11, color: COLORS.textSubtle },
});
