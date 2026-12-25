import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { Badge, Card, HeaderBar, OutlineButton, PriceText, PrimaryButton } from '../../components/UI';
import { useApp } from '../../context/AppContext';
import { COLORS, FONTS } from '../../theme/tokens';

export default function SellerReceiptDownloadNotifScreen({ navigation }) {
  const { sellerPro } = useApp();

  return (
    <View style={styles.container}>
      <HeaderBar
        title="Download Selesai"
        subtitle="Pengelola Unduhan • Baru Saja"
        onBack={() => navigation.goBack()}
      />

      <ScrollView contentContainerStyle={{ padding: 16 }}>
        <Card style={{ backgroundColor: '#ECFDF5', borderColor: COLORS.emerald }}>
          <View style={{ flexDirection: 'row', gap: 10, alignItems: 'center' }}>
            <MaterialIcons name="check-circle" size={28} color={COLORS.emerald} />
            <View style={{ flex: 1 }}>
              <Text style={styles.title}>Berkas Berhasil Disimpan!</Text>
              <Text style={styles.file}>STRUK-PENCAIRAN-BCA-98214.pdf</Text>
              <Text style={styles.meta}>480 KB • /Download/DutaKicks_Receipts</Text>
            </View>
          </View>
        </Card>

        <Card style={{ marginTop: 14 }}>
          <Badge label="ISO-19005-1 PDF/A VALID" variant="obsidian" icon="lock" />
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 10 }}>
            <Text style={styles.meta}>Nominal Penarikan Bersih</Text>
            <PriceText value={sellerPro.lastPayout.amount} style={{ fontSize: 15, color: COLORS.emeraldDark }} />
          </View>
          <Text style={[styles.meta, { marginTop: 6 }]}>
            SHA-256: a8f9c210d...4e019bca • DutaKicks Ledger Verified
          </Text>
        </Card>

        <View style={{ gap: 10, marginTop: 18 }}>
          <PrimaryButton
            title="Lihat Dokumen PDF (Viewer Layar Penuh)"
            icon="open-in-new"
            onPress={() => navigation.navigate('SellerPdfViewerStruk')}
          />
          <OutlineButton title="Kembali ke Dashboard Pro" onPress={() => navigation.navigate('SellerProDashboard')} />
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
});
