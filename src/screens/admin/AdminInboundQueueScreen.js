import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { Badge, Card, HeaderBar, PrimaryButton } from '../../components/UI';
import { useApp } from '../../context/AppContext';
import { COLORS, FONTS, RADIUS, formatRp } from '../../theme/tokens';

const LAB_MODULES = [
  { label: 'Antrean Masuk', icon: 'inventory-2', route: 'AdminAntreanInbound', active: true },
  { label: 'Meja Kurasi 27-Titik', icon: 'biotech', route: 'AdminMejaKurasi' },
  { label: 'Log Spektrometer', icon: 'query-stats', route: 'AdminLogSpektrometer' },
  { label: 'Terbitkan Sertifikat', icon: 'workspace-premium', route: 'AdminPenerbitanSertifikat' },
  { label: 'Audit Sengketa', icon: 'gavel', route: 'AdminAuditSengketa' },
];

export default function AdminInboundQueueScreen({ navigation }) {
  const { activeOrder, hubQueueCount } = useApp();

  return (
    <View style={styles.container}>
      <HeaderBar
        title="DUTAKICKS AUTH LAB"
        subtitle="Hub JKT-01 Active • Master Curator: Dr. Dimas R. (#CUR-04)"
        rightIcon="gavel"
        onRightPress={() => navigation.navigate('AdminAuditSengketa')}
      />

      <ScrollView contentContainerStyle={{ paddingBottom: 40 }}>
        {/* Module Pills (matching sneakers3.zip sidebar) */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.modBar}
        >
          {LAB_MODULES.map((m) => (
            <TouchableOpacity
              key={m.route}
              onPress={() => navigation.navigate(m.route)}
              style={[styles.modPill, m.active && styles.modPillActive]}
            >
              <MaterialIcons
                name={m.icon}
                size={15}
                color={m.active ? COLORS.white : COLORS.textDark}
              />
              <Text style={[styles.modText, m.active && { color: COLORS.white }]}>
                {m.label}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <View style={{ paddingHorizontal: 16 }}>
          {/* 4 KPI Cards (matching sneakers3.zip bright lab workstation) */}
          <View style={styles.kpiGrid}>
            <Card style={styles.kpiCard}>
              <Text style={styles.kpiLabel}>PAKET MASUK HARI INI</Text>
              <Text style={styles.kpiVal}>84 Pasang</Text>
              <Text style={styles.kpiPos}>↗ +18.4% vs kemarin</Text>
            </Card>
            <Card style={styles.kpiCard}>
              <Text style={styles.kpiLabel}>MENUNGGU VERIFIKASI</Text>
              <Text style={[styles.kpiVal, { color: COLORS.crimson }]}>{hubQueueCount} Antrean</Text>
              <Text style={styles.kpiWarn}>● 4 High Priority</Text>
            </Card>
            <Card style={styles.kpiCard}>
              <Text style={styles.kpiLabel}>RATA-RATA KURASI</Text>
              <Text style={styles.kpiVal}>14.2 Menit</Text>
              <Text style={styles.kpiPos}>✓ SLA Target 20m</Text>
            </Card>
            <Card style={styles.kpiCard}>
              <Text style={styles.kpiLabel}>AKURASI DETEKSI</Text>
              <Text style={styles.kpiVal}>99.98%</Text>
              <Text style={styles.kpiPos}>ISO Lab Cert v4.8</Text>
            </Card>
          </View>

          {/* Stasiun Scanner Inbound & RFID Auto-Detect */}
          <Card style={{ marginTop: 14 }}>
            <View style={styles.rowBetween}>
              <Text style={styles.cardTitle}>Stasiun Scanner Inbound & RFID Auto-Detect</Text>
              <Badge label="OPTIC READER 3.2" variant="neutral" />
            </View>

            <View style={styles.rfidBox}>
              <MaterialIcons name="qr-code-scanner" size={18} color={COLORS.obsidian} />
              <Text style={styles.rfidCode}>DK-HUB-JKT-98214-SL</Text>
              <Badge label="RFID LOCK" variant="obsidian" />
            </View>

            <View style={styles.manifestBox}>
              <MaterialIcons name="check-box" size={18} color={COLORS.emerald} />
              <View style={{ flex: 1 }}>
                <Text style={styles.manifestLabel}>BARCODE TERDETEKSI & SESUAI MANIFEST</Text>
                <Text style={styles.manifestTitle}>
                  {activeOrder.sneakerName} ({activeOrder.euSize})
                </Text>
                <Text style={styles.metaText}>
                  Staging Bay: Trolley A-04 • Lab Meja 03 (Dr. Dimas)
                </Text>
              </View>
            </View>

            <PrimaryButton
              title="Mulai Uji Kurasi Meja #3"
              icon="assignment-turned-in"
              variant="emerald"
              style={{ marginTop: 12 }}
              onPress={() => navigation.navigate('AdminMejaKurasi')}
            />
          </Card>

          {/* Sensor UV 365nm & Spektro */}
          <Card style={{ marginTop: 14 }}>
            <View style={styles.rowBetween}>
              <Text style={styles.cardTitle}>Sensor UV 365nm & Spektro</Text>
              <Badge label="CALIBRATED" variant="emerald" />
            </View>
            <Text style={styles.metaText}>
              Panjang Gelombang UV Optik: 365.2 nm (Optimal) • Toleransi Deviasi: ±0.05%
            </Text>
          </Card>

          {/* Daftar Antrean Fisik Masuk */}
          <Card style={{ marginTop: 14 }}>
            <View style={styles.rowBetween}>
              <Text style={styles.cardTitle}>Daftar Antrean Fisik Masuk</Text>
              <Badge label="12 Total" variant="neutral" />
            </View>
            {[
              { id: '#ORD-98214', name: 'Air Jordan 1 Lost & Found', spec: 'EU 42 • BNIB • JNE Cargo', val: 2200000, risk: false },
              { id: '#ORD-98215', name: 'Nike Dunk Low Panda', spec: 'EU 41 • BNIB • SiCepat', val: 1890000, risk: false },
              { id: '#ORD-98210', name: 'Travis Scott Jordan 1 Low', spec: 'EU 43 • Reverse Mocha', val: 14500000, risk: true },
            ].map((q) => (
              <TouchableOpacity
                key={q.id}
                style={styles.queueRow}
                onPress={() => navigation.navigate('AdminMejaKurasi')}
              >
                <View style={{ flex: 1 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                    <Text style={styles.qId}>{q.id}</Text>
                    {q.risk ? <Badge label="HIGH RISK" variant="crimson" /> : null}
                  </View>
                  <Text style={styles.qName}>{q.name}</Text>
                  <Text style={styles.metaText}>{q.spec}</Text>
                </View>
                <Text style={styles.qPrice}>{formatRp(q.val)}</Text>
              </TouchableOpacity>
            ))}
          </Card>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.canvas },
  modBar: { paddingHorizontal: 16, paddingVertical: 12, gap: 8 },
  modPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.borderDefault,
  },
  modPillActive: { backgroundColor: COLORS.obsidian, borderColor: COLORS.obsidian },
  modText: { fontFamily: FONTS.bodySemiBold, fontSize: 12, color: COLORS.textDark },
  kpiGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  kpiCard: { width: '48%', padding: 12 },
  kpiLabel: { fontFamily: FONTS.bodySemiBold, fontSize: 9, color: COLORS.textSubtle, letterSpacing: 0.4 },
  kpiVal: { fontFamily: FONTS.displayExtraBold, fontSize: 18, color: COLORS.textDark, marginTop: 4 },
  kpiPos: { fontFamily: FONTS.bodySemiBold, fontSize: 10, color: COLORS.emerald, marginTop: 2 },
  kpiWarn: { fontFamily: FONTS.bodySemiBold, fontSize: 10, color: COLORS.crimson, marginTop: 2 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cardTitle: { fontFamily: FONTS.displayBold, fontSize: 14, color: COLORS.textDark },
  rfidBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.canvas,
    padding: 10,
    borderRadius: RADIUS.md,
    marginTop: 10,
  },
  rfidCode: { flex: 1, fontFamily: FONTS.displayBold, fontSize: 13, color: COLORS.textDark },
  manifestBox: {
    flexDirection: 'row',
    gap: 8,
    backgroundColor: '#ECFDF5',
    padding: 10,
    borderRadius: RADIUS.md,
    marginTop: 10,
  },
  manifestLabel: { fontFamily: FONTS.bodyBold, fontSize: 9, color: COLORS.emeraldDark },
  manifestTitle: { fontFamily: FONTS.displayBold, fontSize: 12, color: COLORS.textDark, marginTop: 2 },
  metaText: { fontFamily: FONTS.bodyRegular, fontSize: 11, color: COLORS.textSubtle, marginTop: 2 },
  queueRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderLight,
    marginTop: 8,
  },
  qId: { fontFamily: FONTS.displayExtraBold, fontSize: 12, color: COLORS.textDark },
  qName: { fontFamily: FONTS.displayBold, fontSize: 13, color: COLORS.textDark, marginTop: 2 },
  qPrice: { fontFamily: FONTS.displayExtraBold, fontSize: 13, color: COLORS.textDark, fontVariant: ['tabular-nums'] },
});
