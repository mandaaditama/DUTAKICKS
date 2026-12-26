import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Badge, Card, HeaderBar, OutlineButton, PriceText, PrimaryButton } from '../../components/UI';
import { useApp } from '../../context/AppContext';
import { COLORS, FONTS, RADIUS } from '../../theme/tokens';

export default function AdminDisputeAuditScreen({ navigation }) {
  const { dispute, resolveDispute } = useApp();

  async function handleExecuteVerdict() {
    await resolveDispute('resolved_release_seller');
    navigation.navigate('AdminPutusanSengketaSelesai');
  }

  return (
    <View style={styles.container}>
      <HeaderBar
        dark
        title={`Audit Sengketa ${dispute.disputeCode}`}
        subtitle="Escrow Vault Integrity PASS 100% • SLA Mediasi 04:12:30"
        onBack={() => navigation.goBack()}
      />

      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
        <Card style={{ backgroundColor: COLORS.obsidian, borderColor: COLORS.obsidian }}>
          <Badge label="SENGKETA KLAIM AKTIF" variant="crimson" icon="gavel" />
          <Text style={styles.heroTitle}>{dispute.sneakerName}</Text>
          <Text style={styles.metaLight}>Ref: {dispute.orderCode} • Arbiter: {dispute.auditorName}</Text>
          <View style={styles.holdBox}>
            <Text style={styles.metaLight}>Dana Tertahan Escrow</Text>
            <PriceText value={dispute.escrowAmount} style={{ fontSize: 18, color: COLORS.amberSoft }} />
          </View>
        </Card>

        <Card style={{ marginTop: 14 }}>
          <Badge label={`PELAPOR • ${dispute.buyerName} (${dispute.buyerHandle})`} variant="neutral" />
          <Text style={styles.quote}>
            &quot;Indikasi perbedaan kardus sudut sobek &amp; jahitan lidah. Kardus terlihat remuk di sudut kanan.&quot;
          </Text>
          <Text style={styles.meta}>Bukti Unggahan Pembeli: 3 Foto (Sudut Kardus, Lidah Sepatu, Receipt Slip)</Text>
        </Card>

        <Card style={{ marginTop: 14 }}>
          <Badge label={`TERMOHON • ${dispute.sellerName} (Power Merchant 99.4%)`} variant="emerald" />
          <Text style={styles.quote}>
            &quot;Barang Brand New In Box, sudah lolos uji lab 27 titik DutaHub dan dilengkapi segel NFC utuh.&quot;
          </Text>
          <Text style={styles.meta}>Spektrometri FTIR/NIR: 99.84% Identik Authentic Genuine</Text>
        </Card>

        <View style={{ gap: 10, marginTop: 18 }}>
          <PrimaryButton
            title="Eksekusi Putusan Final & Lepas Escrow ke Penjual"
            icon="gavel"
            variant="emerald"
            onPress={handleExecuteVerdict}
          />
          <OutlineButton
            title="Lihat Berita Acara Arbitrase (PDF Hal 1 & 2)"
            icon="picture-as-pdf"
            onPress={() => navigation.navigate('AdminBapPdfHal1')}
          />
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.canvas },
  heroTitle: { fontFamily: FONTS.displayExtraBold, fontSize: 15, color: COLORS.white, marginTop: 10 },
  metaLight: { fontFamily: FONTS.bodyRegular, fontSize: 11, color: '#D1D5DB', marginTop: 3 },
  holdBox: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#262626',
    padding: 10,
    borderRadius: RADIUS.md,
    marginTop: 10,
  },
  quote: { fontFamily: FONTS.bodySemiBold, fontSize: 12, color: COLORS.textDark, marginTop: 8, lineHeight: 18 },
  meta: { fontFamily: FONTS.bodyRegular, fontSize: 11, color: COLORS.textSubtle, marginTop: 4 },
});
