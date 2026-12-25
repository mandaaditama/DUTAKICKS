import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Badge, Card, HeaderBar, OutlineButton, PrimaryButton } from '../../components/UI';
import { useApp } from '../../context/AppContext';
import { COLORS, FONTS, RADIUS } from '../../theme/tokens';

export default function AdminCertificateReleaseScreen({ navigation }) {
  const { activeOrder, hubCertIssued, setHubCertIssued, releaseEscrow } = useApp();

  async function handleIssueAndRelease() {
    await releaseEscrow();
    setHubCertIssued(true);
  }

  return (
    <View style={styles.container}>
      <HeaderBar
        dark
        title="Penerbitan Sertifikat & Escrow"
        subtitle="Hub JKT-01 • Tiket Konsinyasi #CON-8849-ID"
        onBack={() => navigation.goBack()}
      />

      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
        <Card style={{ backgroundColor: COLORS.obsidian, borderColor: COLORS.obsidian }}>
          <Badge label="27/27 TITIK VERIFIKASI TUNTAS" variant="emerald" icon="verified" />
          <Text style={styles.heroTitle}>Pratinjau Sertifikat Resmi DK-CRYPT-v4.8</Text>
          <Text style={styles.certId}>#{activeOrder.certCode}</Text>
          <Text style={styles.metaLight}>
            {activeOrder.sneakerName} • {activeOrder.euSize} • SKU: {activeOrder.sku}
          </Text>
        </Card>

        <Card style={{ marginTop: 14 }}>
          <View style={styles.row}>
            <Text style={styles.meta}>Uji Spektrometer</Text>
            <Badge label="99.8% Cocok" variant="emerald" />
          </View>
          <View style={styles.row}>
            <Text style={styles.meta}>UV & Jahitan Insole</Text>
            <Badge label="Sempurna" variant="emerald" />
          </View>
          <View style={styles.row}>
            <Text style={styles.meta}>Densitas Busa EVA</Text>
            <Badge label="0.28 g/cm³" variant="emerald" />
          </View>
          <View style={styles.row}>
            <Text style={styles.meta}>Hash SHA-256</Text>
            <Text style={styles.bold}>e89a...4b12</Text>
          </View>
        </Card>

        {hubCertIssued ? (
          <Card style={{ marginTop: 14, backgroundColor: '#ECFDF5', borderColor: COLORS.emerald }}>
            <Text style={[styles.bold, { color: COLORS.emeraldDark }]}>
              ✓ Sertifikat Diterbitkan & Dana Escrow Dilepas!
            </Text>
          </Card>
        ) : null}

        <View style={{ gap: 10, marginTop: 18 }}>
          <PrimaryButton
            title={hubCertIssued ? 'Sertifikat & Escrow Sudah Dirilis ✓' : 'Terbitkan Sertifikat & Lepas Escrow'}
            icon="verified-user"
            variant="emerald"
            disabled={hubCertIssued}
            onPress={handleIssueAndRelease}
          />
          <OutlineButton
            title="Buka Modul Audit Sengketa (#DSP-40912)"
            icon="gavel"
            onPress={() => navigation.navigate('AdminAuditSengketa')}
          />
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.canvas },
  heroTitle: { fontFamily: FONTS.displayBold, fontSize: 15, color: COLORS.white, marginTop: 10 },
  certId: { fontFamily: FONTS.displayExtraBold, fontSize: 22, color: COLORS.emeraldBright, marginVertical: 4 },
  metaLight: { fontFamily: FONTS.bodyRegular, fontSize: 11, color: '#D1D5DB' },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
  },
  meta: { fontFamily: FONTS.bodyRegular, fontSize: 12, color: COLORS.textSubtle },
  bold: { fontFamily: FONTS.displayBold, fontSize: 12, color: COLORS.textDark },
});
