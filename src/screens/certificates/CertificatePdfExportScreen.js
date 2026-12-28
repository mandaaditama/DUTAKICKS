import React, { useState } from 'react';
import { Alert, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { jsPDF } from './jsPdfRuntime';
import { Badge, Card, HeaderBar, PriceText, PrimaryButton } from '../../components/UI';
import { useApp } from '../../context/AppContext';
import { ORDER_INSPECTION_POINTS } from '../../data/orderInspectionPoints';
import { COLORS, FONTS } from '../../theme/tokens';

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, (character) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  })[character]);
}

function formatRupiah(value) {
  return `Rp ${new Intl.NumberFormat('id-ID').format(Number(value) || 0)}`;
}

function createCertificateHtml(order) {
  const inspectionRows = ORDER_INSPECTION_POINTS.map((point, index) => `
    <li><span>${String(index + 1).padStart(2, '0')}</span>${escapeHtml(point)}</li>
  `).join('');

  return `<!doctype html>
<html lang="id">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Sertifikat ${escapeHtml(order.certCode)}</title>
  <style>
    @page { size: A4; margin: 16mm; }
    * { box-sizing: border-box; }
    body { margin: 0; color: #171717; font-family: Arial, sans-serif; font-size: 11pt; }
    .page { min-height: 265mm; page-break-after: always; break-after: page; }
    .page:last-child { page-break-after: auto; break-after: auto; }
    .brand { font-size: 11pt; font-weight: 700; letter-spacing: 1px; }
    .badge { display: inline-block; margin-top: 16px; padding: 6px 10px; border-radius: 20px; color: #065f46; background: #d1fae5; font-size: 9pt; font-weight: 700; }
    h1 { margin: 10px 0 4px; font-size: 21pt; }
    h2 { margin: 25px 0 7px; font-size: 15pt; }
    .muted { color: #667085; line-height: 1.5; }
    .rule { height: 1px; margin: 18px 0; background: #d1d5db; }
    .product { margin: 0 0 7px; font-size: 16pt; }
    .panel { margin-top: 18px; padding: 14px; border: 1px solid #d1d5db; border-radius: 10px; }
    .row { display: flex; justify-content: space-between; gap: 18px; margin: 9px 0; }
    .row strong { text-align: right; }
    .notice { margin-top: 20px; padding: 13px; border-left: 4px solid #10b981; background: #ecfdf5; line-height: 1.5; }
    .points { margin: 15px 0 0; padding: 0; list-style: none; }
    .points li { display: flex; gap: 9px; padding: 5px 0; border-bottom: 1px solid #e5e7eb; line-height: 1.3; }
    .points span { flex: 0 0 22px; color: #047857; font-weight: 700; }
    .footer { margin-top: 20px; color: #667085; font-size: 9pt; }
  </style>
</head>
<body>
  <section class="page">
    <div class="brand">DUTAKICKS</div>
    <div class="badge">RINGKASAN PEMERIKSAAN</div>
    <h1>Sertifikat Pemeriksaan Keaslian</h1>
    <div class="muted">Nomor sertifikat: ${escapeHtml(order.certCode)}</div>
    <div class="rule"></div>
    <h2 class="product">${escapeHtml(order.sneakerName)}</h2>
    <div class="muted">SKU: ${escapeHtml(order.sku)} | ${escapeHtml(order.euSize)} / ${escapeHtml(order.usSize)} | ${escapeHtml(order.condition)}</div>
    <div class="panel">
      <div class="row"><span>Nomor pesanan</span><strong>${escapeHtml(order.orderCode)}</strong></div>
      <div class="row"><span>Nilai pesanan</span><strong>${formatRupiah(order.price)}</strong></div>
      <div class="row"><span>Segel produk</span><strong>${escapeHtml(order.sealCode)}</strong></div>
    </div>
    <div class="notice"><strong>Pemeriksaan fisik admin, 27 titik.</strong><br />Admin DutaKicks memeriksa model, bahan, konstruksi, kondisi, dan kelengkapan produk.</div>
    <div class="footer">Lampiran pada halaman berikut memuat ruang lingkup pemeriksaan.</div>
  </section>
  <section class="page">
    <div class="brand">DUTAKICKS | LAMPIRAN SERTIFIKAT</div>
    <div class="muted">Pesanan ${escapeHtml(order.orderCode)}</div>
    <h1>Rincian Pemeriksaan Fisik</h1>
    <div class="muted">Daftar 27 butir yang digunakan admin saat memeriksa sepatu dan kelengkapannya.</div>
    <ol class="points">${inspectionRows}</ol>
  </section>
</body>
</html>`;
}

function createWebCertificatePdf(order) {
  const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const left = 18;
  const right = 192;
  let y = 20;

  pdf.setTextColor(23, 23, 23);
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(11);
  pdf.text('DUTAKICKS', left, y);
  pdf.setFillColor(209, 250, 229);
  pdf.roundedRect(left, y + 8, 48, 8, 4, 4, 'F');
  pdf.setTextColor(6, 95, 70);
  pdf.setFontSize(8);
  pdf.text('RINGKASAN PEMERIKSAAN', left + 4, y + 13.5);

  y += 27;
  pdf.setTextColor(23, 23, 23);
  pdf.setFontSize(20);
  pdf.text('Sertifikat Pemeriksaan Keaslian', left, y);
  y += 8;
  pdf.setTextColor(102, 112, 133);
  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(10);
  pdf.text(`Nomor sertifikat: ${order.certCode}`, left, y);
  pdf.setDrawColor(209, 213, 219);
  pdf.line(left, y + 6, right, y + 6);

  y += 17;
  pdf.setTextColor(23, 23, 23);
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(15);
  const productLines = pdf.splitTextToSize(String(order.sneakerName || 'Produk'), right - left);
  pdf.text(productLines, left, y);
  y += productLines.length * 6 + 3;
  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(9);
  pdf.setTextColor(102, 112, 133);
  pdf.text(`SKU: ${order.sku || '-'} | ${order.euSize || '-'} / ${order.usSize || '-'} | ${order.condition || '-'}`, left, y);

  y += 10;
  pdf.setDrawColor(209, 213, 219);
  pdf.roundedRect(left, y, right - left, 29, 3, 3, 'S');
  pdf.setTextColor(102, 112, 133);
  pdf.setFontSize(9);
  pdf.text('Nomor pesanan', left + 5, y + 8);
  pdf.text('Nilai pesanan', left + 5, y + 16);
  pdf.text('Segel produk', left + 5, y + 24);
  pdf.setTextColor(23, 23, 23);
  pdf.setFont('helvetica', 'bold');
  pdf.text(String(order.orderCode || '-'), right - 5, y + 8, { align: 'right' });
  pdf.text(formatRupiah(order.price), right - 5, y + 16, { align: 'right' });
  pdf.text(String(order.sealCode || '-'), right - 5, y + 24, { align: 'right' });

  y += 39;
  pdf.setFillColor(236, 253, 245);
  pdf.roundedRect(left, y, right - left, 29, 3, 3, 'F');
  pdf.setTextColor(6, 95, 70);
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(10);
  pdf.text('Pemeriksaan fisik admin, 27 titik.', left + 5, y + 8);
  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(9);
  const noteLines = pdf.splitTextToSize(
    'Admin DutaKicks memeriksa model, bahan, konstruksi, kondisi, dan kelengkapan produk.',
    right - left - 10
  );
  pdf.text(noteLines, left + 5, y + 15);
  pdf.setTextColor(102, 112, 133);
  pdf.setFontSize(8);
  pdf.text('Lampiran pada halaman berikut memuat ruang lingkup pemeriksaan.', left, 270);

  pdf.addPage('a4', 'portrait');
  y = 20;
  pdf.setTextColor(23, 23, 23);
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(11);
  pdf.text('DUTAKICKS | LAMPIRAN SERTIFIKAT', left, y);
  pdf.setFont('helvetica', 'normal');
  pdf.setTextColor(102, 112, 133);
  pdf.setFontSize(9);
  pdf.text(`Pesanan ${order.orderCode || '-'}`, left, y + 7);
  pdf.setTextColor(23, 23, 23);
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(18);
  pdf.text('Rincian Pemeriksaan Fisik', left, y + 20);
  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(9);
  pdf.setTextColor(102, 112, 133);
  pdf.text('Daftar 27 butir yang digunakan admin saat memeriksa sepatu dan kelengkapannya.', left, y + 28);

  y += 39;
  ORDER_INSPECTION_POINTS.forEach((point, index) => {
    pdf.setFont('helvetica', 'bold');
    pdf.setFontSize(9);
    pdf.setTextColor(4, 120, 87);
    pdf.text(String(index + 1).padStart(2, '0'), left, y);
    pdf.setFont('helvetica', 'normal');
    pdf.setTextColor(23, 23, 23);
    const lines = pdf.splitTextToSize(point, right - left - 10);
    pdf.text(lines, left + 9, y);
    const rowHeight = Math.max(7, lines.length * 4.2 + 2);
    pdf.setDrawColor(229, 231, 235);
    pdf.line(left, y + rowHeight - 2, right, y + rowHeight - 2);
    y += rowHeight;
  });

  const safeOrderCode = String(order.orderCode || order.certCode || 'DutaKicks')
    .replace(/[^a-z0-9_-]/gi, '-');
  const fileName = `Sertifikat-${safeOrderCode}.pdf`;
  const blob = pdf.output('blob');
  const fileUrl = URL.createObjectURL(blob);
  const downloadLink = document.createElement('a');
  downloadLink.href = fileUrl;
  downloadLink.download = fileName;
  downloadLink.style.display = 'none';
  document.body.appendChild(downloadLink);
  downloadLink.click();
  downloadLink.remove();
  setTimeout(() => URL.revokeObjectURL(fileUrl), 60_000);
}

export default function CertificatePdfExportScreen({ navigation }) {
  const { activeOrder } = useApp();
  const [generating, setGenerating] = useState(false);

  async function downloadCertificate() {
    if (generating) return;
    setGenerating(true);
    try {
      if (Platform.OS === 'web') {
        createWebCertificatePdf(activeOrder);
        return;
      }

      const html = createCertificateHtml(activeOrder);
      const { uri } = await Print.printToFileAsync({ html, width: 595, height: 842 });
      if (!uri) throw new Error('Berkas PDF tidak berhasil dibuat.');
      if (!(await Sharing.isAvailableAsync())) {
        Alert.alert('PDF dibuat', 'Penyimpanan atau aplikasi berbagi file tidak tersedia di perangkat ini.');
        return;
      }
      await Sharing.shareAsync(uri, {
        mimeType: 'application/pdf',
        UTI: 'com.adobe.pdf',
        dialogTitle: `Sertifikat ${activeOrder.certCode}`,
      });
    } catch (error) {
      Alert.alert('Gagal mengunduh sertifikat', error?.message || 'Silakan coba lagi.');
    } finally {
      setGenerating(false);
    }
  }

  return (
    <View style={styles.container}>
      <HeaderBar
        title="Pratinjau Sertifikat"
        subtitle={activeOrder.orderCode}
        onBack={() => navigation.goBack()}
      />

      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
        <Card style={styles.a4Card}>
          <View style={styles.a4Header}>
            <Badge label="DUTAKICKS" variant="obsidian" />
            <Badge label="RINGKASAN PEMERIKSAAN" variant="emerald" icon="verified" />
          </View>
          <Text style={styles.a4Title}>SERTIFIKAT PEMERIKSAAN KEASLIAN</Text>
          <Text style={styles.a4Sub}>Nomor sertifikat: {activeOrder.certCode}</Text>

          <View style={styles.divider} />

          <Text style={styles.prodName}>{activeOrder.sneakerName}</Text>
          <Text style={styles.metaText}>
            SKU: {activeOrder.sku} | {activeOrder.euSize} / {activeOrder.usSize} | {activeOrder.condition}
          </Text>
          <View style={styles.detailsRow}>
            <View>
              <Text style={styles.metaText}>Nilai pesanan</Text>
              <PriceText value={activeOrder.price} style={{ fontSize: 15 }} />
            </View>
            <View>
              <Text style={styles.metaText}>Segel produk</Text>
              <Text style={styles.boldText}>{activeOrder.sealCode}</Text>
            </View>
          </View>

          <View style={styles.divider} />

          <Text style={styles.boldText}>PEMERIKSAAN FISIK ADMIN</Text>
          <Text style={styles.metaText}>
            Admin DutaKicks memeriksa 27 aspek model, bahan, konstruksi, kondisi, dan kelengkapan produk.
          </Text>
          <View style={styles.pointList}>
            {ORDER_INSPECTION_POINTS.map((point, index) => (
              <View key={point} style={styles.pointRow}>
                <Text style={styles.pointNumber}>{String(index + 1).padStart(2, '0')}</Text>
                <Text style={styles.pointText}>{point}</Text>
              </View>
            ))}
          </View>
        </Card>
      </ScrollView>
      <View style={styles.saveBar}>
        <Text style={styles.saveHint}>Periksa sertifikat di atas, lalu simpan sebagai PDF.</Text>
        <PrimaryButton
          title={generating ? 'Menyiapkan PDF...' : 'Unduh Sertifikat'}
          icon={generating ? undefined : 'file-download'}
          disabled={generating}
          onPress={downloadCertificate}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.canvas },
  a4Card: { padding: 18, borderWidth: 1.5, borderColor: COLORS.obsidian },
  a4Header: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 },
  a4Title: { fontFamily: FONTS.displayExtraBold, fontSize: 16, color: COLORS.textDark },
  a4Sub: { fontFamily: FONTS.bodySemiBold, fontSize: 11, color: COLORS.textSubtle, marginTop: 2 },
  divider: { height: 1, backgroundColor: COLORS.borderDefault, marginVertical: 12 },
  prodName: { fontFamily: FONTS.displayBold, fontSize: 15, color: COLORS.textDark },
  metaText: { fontFamily: FONTS.bodyRegular, fontSize: 11, color: COLORS.textSubtle },
  boldText: { fontFamily: FONTS.displayBold, fontSize: 12, color: COLORS.textDark },
  detailsRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 10 },
  pointList: { marginTop: 8 },
  pointRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 8, borderBottomWidth: 1, borderBottomColor: COLORS.borderLight, paddingVertical: 7 },
  pointNumber: { width: 24, fontFamily: FONTS.displayBold, fontSize: 10, color: COLORS.emeraldDark },
  pointText: { flex: 1, fontFamily: FONTS.bodyRegular, fontSize: 11, lineHeight: 15, color: COLORS.textDark },
  saveBar: { paddingHorizontal: 16, paddingTop: 10, paddingBottom: 12, borderTopWidth: 1, borderTopColor: COLORS.borderLight, backgroundColor: COLORS.white },
  saveHint: { fontFamily: FONTS.bodyRegular, fontSize: 11, color: COLORS.textSubtle, marginBottom: 8, textAlign: 'center' },
});
