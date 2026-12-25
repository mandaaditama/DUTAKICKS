import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { Badge, Card, HeaderBar, PriceText, PrimaryButton } from '../../components/UI';
import { useApp } from '../../context/AppContext';
import { COLORS, FONTS, RADIUS, formatRp } from '../../theme/tokens';

const CHECKLIST = [
  {
    id: 'seal',
    title: 'Segel Keamanan Utuh & Belum Terpotong',
    desc: 'Kode tag hijau (DK-SEAL-882910) terpasang paten pada lubang tali sepatu kiri.',
  },
  {
    id: 'box',
    title: 'Kelengkapan Box, Laces, & Kartu NFC',
    desc: 'Vintage box koran receipt, tali hitam & putih, serta kartu fisik verifikasi digital ada.',
  },
  {
    id: 'cond',
    title: 'Kondisi BNIB Sesuai Deskripsi Listing',
    desc: 'Sol tanpa noda pemakaian, collar leather utuh, tidak ada kerusakan ekspedisi.',
  },
];

export default function OrderConfirmEscrowScreen({ navigation }) {
  const { activeOrder, releaseEscrow } = useApp();
  const [checked, setChecked] = useState({ seal: true, box: true, cond: false });
  const [released, setReleased] = useState(false);

  const allChecked = checked.seal && checked.box && checked.cond;

  async function handleRelease() {
    await releaseEscrow();
    setReleased(true);
  }

  return (
    <View style={styles.container}>
      <HeaderBar
        title="Konfirmasi Terima Barang"
        subtitle={`Paket Telah Tiba â€¢ ${activeOrder.orderCode}`}
        onBack={() => navigation.goBack()}
      />

      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
        {released ? (
          <Card style={{ backgroundColor: '#ECFDF5', borderColor: '#10B981', marginBottom: 14 }}>
            <Badge label="ESCROW DICAIRKAN" variant="emerald" icon="verified" />
            <Text style={[styles.title, { color: COLORS.emeraldDark, marginTop: 8 }]}>
              Dana Escrow Berhasil Dicairkan ke Penjual!
            </Text>
            <Text style={[styles.desc, { color: '#065F46' }]}>
              {formatRp(activeOrder.price)} telah masuk ke saldo {activeOrder.sellerHandle}.
            </Text>
            <PrimaryButton
              title="Beri Rating Penjual (+50 EXP)"
              icon="star"
              variant="emerald"
              style={{ marginTop: 12 }}
              onPress={() => navigation.replace('TransaksiSelesaiRating')}
            />
          </Card>
        ) : null}

        <Card>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <Badge label="DutaPay Rekber Escrow" variant="obsidian" icon="verified-user" />
            <PriceText value={activeOrder.price} style={{ fontSize: 16 }} />
          </View>
          <Text style={[styles.title, { marginTop: 8 }]}>{activeOrder.sneakerName}</Text>
          <Text style={styles.desc}>
            {activeOrder.euSize} / {activeOrder.usSize} â€¢ Segel: {activeOrder.sealCode}
          </Text>
        </Card>

        <Card style={{ marginTop: 14 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 }}>
            <Text style={styles.sectionTitle}>Checklist Uji Fisik Mandiri</Text>
            <Badge label="Wajib Dicentang" variant="crimson" />
          </View>

          {CHECKLIST.map((item) => {
            const isOn = checked[item.id];
            return (
              <TouchableOpacity
                key={item.id}
                activeOpacity={0.8}
                onPress={() => setChecked((prev) => ({ ...prev, [item.id]: !prev[item.id] }))}
                style={styles.checkItem}
              >
                <MaterialIcons
                  name={isOn ? 'check-box' : 'check-box-outline-blank'}
                  size={22}
                  color={isOn ? COLORS.emerald : COLORS.textSubtle}
                />
                <View style={{ flex: 1 }}>
                  <Text style={styles.checkTitle}>{item.title}</Text>
                  <Text style={styles.desc}>{item.desc}</Text>
                </View>
              </TouchableOpacity>
            );
          })}
        </Card>

        {!released ? (
          <PrimaryButton
            title={`Konfirmasi & Lepas Dana ${formatRp(activeOrder.price)}`}
            icon="lock-open"
            variant="emerald"
            disabled={!allChecked}
            style={{ marginTop: 18 }}
            onPress={handleRelease}
          />
        ) : null}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.canvas },
  title: { fontFamily: FONTS.displayBold, fontSize: 15, color: COLORS.textDark },
  desc: { fontFamily: FONTS.bodyRegular, fontSize: 12, color: COLORS.textSubtle, marginTop: 2 },
  sectionTitle: { fontFamily: FONTS.displayBold, fontSize: 14, color: COLORS.textDark },
  checkItem: {
    flexDirection: 'row',
    gap: 10,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
  },
  checkTitle: { fontFamily: FONTS.displayBold, fontSize: 13, color: COLORS.textDark },
});
