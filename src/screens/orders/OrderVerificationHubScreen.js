import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { Badge, Card, HeaderBar, PrimaryButton } from '../../components/UI';
import { useApp } from '../../context/AppContext';
import { COLORS, FONTS, RADIUS, formatRp } from '../../theme/tokens';

const LAB_CHECKS = [
  { label: 'Uji UV & Barcode', status: 'Lolos', done: true },
  { label: 'Stitching & Insole', status: 'Lolos', done: true },
  { label: 'Aroma Lem Pabrik', status: 'Sedang Uji', done: false, active: true },
  { label: 'NFC Chip NTAG 424', status: 'Antrean', done: false },
];

export default function OrderVerificationHubScreen({ navigation }) {
  const { activeOrder, updateOrderStatus } = useApp();

  return (
    <View style={styles.container}>
      <HeaderBar
        title={`Status Pesanan ${activeOrder.orderCode}`}
        subtitle="VERIFIKASI FISIK 27 TITIK"
        onBack={() => navigation.goBack()}
      />

      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
        <Card style={{ backgroundColor: COLORS.obsidian, borderColor: COLORS.obsidian }}>
          <Badge label="TAHAP 3/4 â€¢ SEDANG BERJALAN" variant="emerald" icon="biotech" />
          <Text style={styles.heroTitle}>Paket Tiba di {activeOrder.hubLocation} ðŸ”¬</Text>
          <Text style={styles.heroDesc}>
            Spesialis autentikator kami sedang melakukan inspeksi fisik 27 titik keaslian dengan instrumen presisi dan sinar UV berakurasi tinggi.
          </Text>

          <View style={styles.progressBox}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 }}>
              <Text style={styles.progLabel}>Progres Uji Lab: 18 / 27 Titik</Text>
              <Text style={styles.progPct}>66% SELESAI</Text>
            </View>
            <View style={styles.progTrack}>
              <View style={styles.progFill} />
            </View>
          </View>
        </Card>

        <Card style={{ marginTop: 14 }}>
          <Text style={styles.sectionTitle}>Checklist Laboratorium Forensik</Text>
          {LAB_CHECKS.map((item) => (
            <View key={item.label} style={styles.checkRow}>
              <MaterialIcons
                name={
                  item.done
                    ? 'check-circle'
                    : item.active
                    ? 'hourglass-top'
                    : 'radio-button-unchecked'
                }
                size={18}
                color={item.done ? COLORS.emerald : item.active ? COLORS.amber : COLORS.textSubtle}
              />
              <Text style={styles.checkLabel}>{item.label}</Text>
              <Badge
                label={item.status}
                variant={item.done ? 'emerald' : item.active ? 'amber' : 'neutral'}
              />
            </View>
          ))}
        </Card>

        <Card style={{ marginTop: 14 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <View style={styles.avatar}>
              <MaterialIcons name="verified-user" size={22} color={COLORS.white} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.checkLabel}>Inspector: Lead Authenticator {activeOrder.inspectorName}</Text>
              <Text style={styles.metaText}>{activeOrder.hubLocation} â€¢ ISO/IEC 17025</Text>
            </View>
          </View>
        </Card>

        <Card style={{ marginTop: 14, backgroundColor: '#ECFDF5', borderColor: '#A7F3D0' }}>
          <Text style={[styles.sectionTitle, { color: COLORS.emeraldDark }]}>
            Garansi Uang Kembali 100% + Escrow Aman
          </Text>
          <Text style={[styles.metaText, { color: '#065F46', lineHeight: 18 }]}>
            Jika produk tidak lolos verifikasi 27 titik uji fisik, deposit {formatRp(activeOrder.price)} dikembalikan seketika secara otomatis ke akun DutaPay Anda.
          </Text>
        </Card>

        <PrimaryButton
          title="Lanjut: Lolos Verifikasi & Dikirim"
          icon="verified"
          variant="emerald"
          style={{ marginTop: 18 }}
          onPress={() => {
            updateOrderStatus('verified_in_transit', { verificationProgress: 27 });
            navigation.navigate('PelacakanVerifikasiLolos');
          }}
        />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.canvas },
  heroTitle: { fontFamily: FONTS.displayExtraBold, fontSize: 18, color: COLORS.white, marginTop: 10 },
  heroDesc: { fontFamily: FONTS.bodyRegular, fontSize: 12, color: '#D1D5DB', marginTop: 6, lineHeight: 18 },
  progressBox: { backgroundColor: '#262626', padding: 12, borderRadius: RADIUS.md, marginTop: 14 },
  progLabel: { fontFamily: FONTS.bodySemiBold, fontSize: 12, color: COLORS.white },
  progPct: { fontFamily: FONTS.displayBold, fontSize: 12, color: COLORS.emeraldBright },
  progTrack: { height: 8, backgroundColor: '#404040', borderRadius: RADIUS.full, overflow: 'hidden' },
  progFill: { width: '66%', height: '100%', backgroundColor: COLORS.emerald },
  sectionTitle: { fontFamily: FONTS.displayBold, fontSize: 14, color: COLORS.textDark, marginBottom: 8 },
  checkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
  },
  checkLabel: { flex: 1, fontFamily: FONTS.bodySemiBold, fontSize: 13, color: COLORS.textDark },
  avatar: {
    width: 42,
    height: 42,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.obsidian,
    alignItems: 'center',
    justifyContent: 'center',
  },
  metaText: { fontFamily: FONTS.bodyRegular, fontSize: 11, color: COLORS.textSubtle, marginTop: 2 },
});
