import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { Badge, Card, HeaderBar, OutlineButton, PriceText, PrimaryButton } from '../../components/UI';
import { COLORS, FONTS } from '../../theme/tokens';

export default function StatementDownloadNotifScreen({ navigation }) {
  return (
    <View style={styles.container}>
      <HeaderBar
        title="Notification Detail"
        subtitle="Download Manager â€¢ Baru Saja"
        onBack={() => navigation.goBack()}
      />

      <ScrollView contentContainerStyle={{ padding: 16 }}>
        <Card style={{ backgroundColor: '#ECFDF5', borderColor: COLORS.emerald }}>
          <View style={{ flexDirection: 'row', gap: 10, alignItems: 'center' }}>
            <MaterialIcons name="check-circle" size={28} color={COLORS.emerald} />
            <View style={{ flex: 1 }}>
              <Text style={styles.title}>Pengunduhan Berkas Selesai</Text>
              <Text style={styles.file}>DutaVault_Rekening_Koran_Okt2024_8829.pdf</Text>
              <Text style={styles.meta}>1.4 MB â€¢ Tersimpan di Penyimpanan Internal</Text>
            </View>
          </View>
        </Card>

        <Card style={{ marginTop: 14 }}>
          <Badge label="100% TERENKRIPSI & SAH HUKUM" variant="obsidian" icon="verified-user" />
          <Text style={[styles.title, { marginTop: 10 }]}>Metadata Arsip Keuangan</Text>
          <View style={styles.row}>
            <Text style={styles.meta}>Entitas Mitra</Text>
            <Text style={styles.val}>Duta Sneaker Pro â€¢ BCA 8820491021</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.meta}>Periode Mutasi</Text>
            <Text style={styles.val}>01 - 31 Okt 2024</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.meta}>Total Payout Bersih</Text>
            <PriceText value={4850000} style={{ fontSize: 13 }} />
          </View>
          <Text style={[styles.meta, { marginTop: 10 }]}>
            SHA256: 7f8a92e10c73aa0b28...b4e1 â€¢ e-Meterai Digital Peruri Certified
          </Text>
        </Card>

        <View style={{ gap: 10, marginTop: 18 }}>
          <PrimaryButton
            title="Buka PDF di Fullscreen Viewer"
            icon="open-in-new"
            onPress={() => navigation.navigate('PdfViewerRekeningKoran')}
          />
          <OutlineButton
            title="Kembali ke Ekspor Dokumen"
            onPress={() => navigation.goBack()}
          />
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.canvas },
  title: { fontFamily: FONTS.displayBold, fontSize: 15, color: COLORS.textDark },
  file: { fontFamily: FONTS.bodySemiBold, fontSize: 12, color: COLORS.emeraldDark, marginTop: 2 },
  meta: { fontFamily: FONTS.bodyRegular, fontSize: 11, color: COLORS.textSubtle },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 7,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
  },
  val: { fontFamily: FONTS.displayBold, fontSize: 12, color: COLORS.textDark },
});
