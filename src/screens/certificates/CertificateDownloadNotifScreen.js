import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { Badge, Card, HeaderBar, OutlineButton, PrimaryButton } from '../../components/UI';
import { COLORS, FONTS, RADIUS } from '../../theme/tokens';

export default function CertificateDownloadNotifScreen({ navigation }) {
  return (
    <View style={styles.container}>
      <HeaderBar
        title="Certificate Viewer"
        subtitle="Unduhan Selesai â€¢ Baru saja"
        onBack={() => navigation.goBack()}
      />

      <ScrollView contentContainerStyle={{ padding: 16 }}>
        <Card style={{ backgroundColor: '#ECFDF5', borderColor: COLORS.emerald }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <MaterialIcons name="check-circle" size={28} color={COLORS.emerald} />
            <View style={{ flex: 1 }}>
              <Text style={styles.title}>Unduhan Selesai</Text>
              <Text style={styles.sub}>Sertifikat_Keabsahan_DK-AUTH-882910.pdf</Text>
              <Text style={styles.meta}>2.4 MB â€¢ Penyimpanan Internal/Downloads/DutaKicks</Text>
            </View>
          </View>
        </Card>

        <Card style={{ marginTop: 14 }}>
          <Badge label="SHA-256 SIGNED â€¢ VALID" variant="obsidian" icon="lock" />
          <Text style={[styles.title, { marginTop: 10 }]}>Arsip Sertifikat Forensik</Text>
          <Text style={styles.meta}>
            Dokumen PDF A4 (2480 Ã— 3508 px) mencakup Matriks Verifikasi 27 Titik, 4 Foto Makro Lab, dan Lampiran Log Spektrometer On-Chain.
          </Text>
        </Card>

        <View style={{ gap: 10, marginTop: 18 }}>
          <PrimaryButton
            title="Buka Dokumen (Fullscreen Viewer)"
            icon="visibility"
            onPress={() => navigation.navigate('PdfViewerSertifikatHal1')}
          />
          <OutlineButton
            title="Lihat Halaman 2: Log Spektrometer"
            icon="biotech"
            onPress={() => navigation.navigate('PdfViewerSertifikatHal2')}
          />
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.canvas },
  title: { fontFamily: FONTS.displayBold, fontSize: 15, color: COLORS.textDark },
  sub: { fontFamily: FONTS.bodySemiBold, fontSize: 12, color: COLORS.emeraldDark, marginTop: 2 },
  meta: { fontFamily: FONTS.bodyRegular, fontSize: 11, color: COLORS.textSubtle, marginTop: 4, lineHeight: 17 },
});
