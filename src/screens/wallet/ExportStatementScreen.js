import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Badge, Card, HeaderBar, OutlineButton, PriceText, PrimaryButton } from '../../components/UI';
import { COLORS, FONTS, RADIUS } from '../../theme/tokens';

export default function ExportStatementScreen({ navigation }) {
  const [period, setPeriod] = useState('Okt 2024 (Bulan Ini)');
  const [format, setFormat] = useState('PDF');

  return (
    <View style={styles.container}>
      <HeaderBar
        title="Ekspor Rekening Koran"
        subtitle="DutaVault FinTech Engine â€¢ BCA Escrow"
        onBack={() => navigation.goBack()}
      />

      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
        <Card>
          <Text style={styles.sectionTitle}>Pilih Rentang Periode</Text>
          <View style={{ flexDirection: 'row', gap: 8, marginTop: 8 }}>
            {['Okt 2024 (Bulan Ini)', '3 Bulan Terakhir', 'Tahun 2024'].map((p) => {
              const active = period === p;
              return (
                <TouchableOpacity
                  key={p}
                  onPress={() => setPeriod(p)}
                  style={[styles.pill, active && styles.pillActive]}
                >
                  <Text style={[styles.pillText, active && { color: COLORS.white }]}>{p}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </Card>

        <Card style={{ marginTop: 14 }}>
          <Text style={styles.sectionTitle}>Format Dokumen Rekening Koran</Text>
          <TouchableOpacity
            onPress={() => setFormat('PDF')}
            style={[styles.fmtBox, format === 'PDF' && styles.fmtBoxActive]}
          >
            <Text style={styles.fmtTitle}>PDF Resmi Terenkripsi (e-Meterai & Cap QR BCA)</Text>
            <Text style={styles.metaText}>Sah untuk pelaporan pajak SPT & audit</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setFormat('CSV')}
            style={[styles.fmtBox, format === 'CSV' && styles.fmtBoxActive]}
          >
            <Text style={styles.fmtTitle}>CSV / Spreadsheet Excel</Text>
            <Text style={styles.metaText}>Kompatibel Accurate & Jurnal.id</Text>
          </TouchableOpacity>
        </Card>

        {/* Pratinjau A4 */}
        <Card style={{ marginTop: 14, borderColor: COLORS.obsidian, borderWidth: 1.5 }}>
          <Badge label="100% TERAUTENTIKASI â€¢ LEMBAR RESMI" variant="emerald" icon="verified" />
          <Text style={[styles.sectionTitle, { marginTop: 8 }]}>
            DUTAVAULT FINANCIAL ESCROW STATEMENT
          </Text>
          <Text style={styles.metaText}>No. Dokumen #STMT-DK-202410-8829 â€¢ {period}</Text>
          <View style={styles.previewRow}>
            <Text style={styles.metaText}>Dana Masuk (Hub Pass)</Text>
            <PriceText value={4000000} style={{ fontSize: 13 }} />
          </View>
          <View style={styles.previewRow}>
            <Text style={styles.metaText}>Pencairan BCA (*1021)</Text>
            <PriceText value={-4850000} style={{ fontSize: 13, color: COLORS.crimson }} />
          </View>
          <View style={styles.previewRow}>
            <Text style={styles.metaText}>Escrow Mengendap</Text>
            <PriceText value={2200000} style={{ fontSize: 13 }} />
          </View>
        </Card>

        <View style={{ gap: 10, marginTop: 18 }}>
          <PrimaryButton
            title={`Unduh ${format} Rekening Koran (1.4 MB)`}
            icon="file-download"
            onPress={() => navigation.navigate('NotifikasiUnduhanRekeningKoran')}
          />
          <OutlineButton
            title="Buka PDF Viewer Layar Penuh"
            icon="fullscreen"
            onPress={() => navigation.navigate('PdfViewerRekeningKoran')}
          />
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.canvas },
  sectionTitle: { fontFamily: FONTS.displayBold, fontSize: 14, color: COLORS.textDark },
  pill: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 6,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.borderDefault,
    alignItems: 'center',
  },
  pillActive: { backgroundColor: COLORS.obsidian, borderColor: COLORS.obsidian },
  pillText: { fontFamily: FONTS.bodySemiBold, fontSize: 10, color: COLORS.textDark, textAlign: 'center' },
  fmtBox: {
    padding: 12,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.borderDefault,
    marginTop: 8,
  },
  fmtBoxActive: { borderColor: COLORS.obsidian, backgroundColor: COLORS.canvas },
  fmtTitle: { fontFamily: FONTS.displayBold, fontSize: 12, color: COLORS.textDark },
  metaText: { fontFamily: FONTS.bodyRegular, fontSize: 11, color: COLORS.textSubtle, marginTop: 2 },
  previewRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
    marginTop: 4,
  },
});
