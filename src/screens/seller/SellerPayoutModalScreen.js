import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { Badge, Card, HeaderBar, OutlineButton, PriceText, PrimaryButton } from '../../components/UI';
import { useApp } from '../../context/AppContext';
import { COLORS, FONTS, RADIUS } from '../../theme/tokens';

export default function SellerPayoutModalScreen({ route, navigation }) {
  const { sellerPro } = useApp();
  const amount = route?.params?.amount || sellerPro.lastPayout.amount;
  const refCode = route?.params?.refCode || sellerPro.lastPayout.refCode;

  return (
    <View style={styles.container}>
      <HeaderBar
        title="Payout Receipt Modal"
        subtitle="DutaVault Escrow • BCA Fast Settlement"
        onBack={() => navigation.goBack()}
      />

      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
        <Card style={{ alignItems: 'center', padding: 20 }}>
          <View style={styles.iconCircle}>
            <MaterialIcons name="check-circle" size={38} color={COLORS.emerald} />
          </View>
          <Badge label="FAST • BI-FAST SLA < 120 DTK" variant="emerald" icon="bolt" />
          <Text style={styles.title}>Pencairan Berhasil!</Text>
          <Text style={styles.meta}>
            Dana penjualan sneaker telah dipindahkan instan ke rekening utama Anda.
          </Text>
          <PriceText value={amount} style={{ fontSize: 28, color: COLORS.emeraldDark, marginVertical: 8 }} />
          <Badge label={`Ref: ${refCode}`} variant="neutral" />
        </Card>

        <Card style={{ marginTop: 14 }}>
          <View style={styles.row}>
            <Text style={styles.meta}>Rekening Penerima</Text>
            <Text style={styles.val}>BCA {sellerPro.bankMasked} • {sellerPro.name.toUpperCase()}</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.meta}>Sneaker Terkait</Text>
            <Text style={styles.val}>AJ1 Lost & Found #ORD-98214</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.meta}>Sisa Saldo DutaPay</Text>
            <PriceText value={sellerPro.availableBalance} style={{ fontSize: 13 }} />
          </View>
        </Card>

        <View style={{ gap: 10, marginTop: 18 }}>
          <PrimaryButton
            title="Unduh / Ekspor Struk PDF Resmi"
            icon="picture-as-pdf"
            onPress={() => navigation.navigate('SellerEksporStrukPdf')}
          />
          <OutlineButton
            title="Kembali ke Dashboard Seller Pro"
            onPress={() => navigation.navigate('SellerProDashboard')}
          />
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.canvas },
  iconCircle: {
    width: 64,
    height: 64,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.emeraldSoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  title: { fontFamily: FONTS.displayExtraBold, fontSize: 19, color: COLORS.textDark, marginTop: 8 },
  meta: { fontFamily: FONTS.bodyRegular, fontSize: 11, color: COLORS.textSubtle, textAlign: 'center', marginTop: 4 },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
  },
  val: { fontFamily: FONTS.displayBold, fontSize: 12, color: COLORS.textDark },
});
