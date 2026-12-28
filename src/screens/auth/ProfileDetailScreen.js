import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { Card, HeaderBar, OutlineButton } from '../../components/UI';
import PaymentMethodSelector from '../../components/PaymentMethodSelector';
import { COLORS, FONTS, RADIUS } from '../../theme/tokens';

const PAGE_CONTENT = {
  ProfileSettings: {
    title: 'Pengaturan akun',
    subtitle: 'Kelola akses dan informasi akun DutaKicks.',
    icon: 'settings',
    sections: [
      { title: 'Data akun', body: 'Nama, username, dan informasi rekening penjual dikelola dari halaman Profil.' },
      { title: 'Keamanan', body: 'Gunakan email akun Anda untuk masuk. Jangan bagikan kata sandi atau kode verifikasi.' },
    ],
  },
  ProfileWishlist: {
    title: 'Wishlist',
    subtitle: 'Sepatu yang ingin Anda pantau.',
    icon: 'favorite-border',
    empty: 'Wishlist belum memiliki data tersimpan.',
    detail: 'Fitur menyimpan produk ke wishlist belum tersedia di aplikasi saat ini.',
  },
  ProfileAddresses: {
    title: 'Alamat pengiriman',
    subtitle: 'Alamat tujuan untuk pesanan Anda.',
    icon: 'location-on',
    empty: 'Belum ada alamat pengiriman.',
    detail: 'Pengelolaan dan penyimpanan alamat belum tersedia. Detail pengiriman akan mengikuti informasi yang dicatat pada pesanan.',
  },
  ProfilePayments: {
    title: 'Metode pembayaran',
    subtitle: 'Pilih rekening bank atau e-wallet saat transaksi.',
    icon: 'credit-card',
    paymentMethods: true,
  },
  ProfileNotifications: {
    title: 'Notifikasi',
    subtitle: 'Pembaruan terkait pesanan dan akun.',
    icon: 'notifications-none',
    empty: 'Belum ada notifikasi.',
    detail: 'Notifikasi pesanan akan terlihat pada status pesanan. Kotak notifikasi akun belum tersedia.',
  },
  ProfileHelp: {
    title: 'Bantuan',
    subtitle: 'Informasi singkat tentang penggunaan DutaKicks.',
    icon: 'support-agent',
    sections: [
      { title: 'Bagaimana memantau pesanan?', body: 'Buka tab Pesanan untuk melihat perubahan status transaksi.' },
      { title: 'Bagaimana autentikasi dilakukan?', body: 'Admin memeriksa barang melalui checklist fisik 27 titik sebelum barang diteruskan kepada pembeli.' },
      { title: 'Bagaimana jika ada masalah?', body: 'Simpan nomor pesanan dan catatan masalahnya agar mudah dirujuk saat meminta bantuan.' },
    ],
  },
  ProfileAbout: {
    title: 'Tentang DutaKicks',
    subtitle: 'Marketplace sepatu dengan alur transaksi dan pemeriksaan barang.',
    icon: 'info-outline',
    sections: [
      { title: 'Pemeriksaan barang', body: 'Barang yang melalui proses autentikasi diperiksa admin menggunakan checklist fisik 27 titik.' },
      { title: 'Versi aplikasi', body: 'DutaKicks' },
    ],
  },
};

export default function ProfileDetailScreen({ route, navigation }) {
  const page = PAGE_CONTENT[route.name] || PAGE_CONTENT.ProfileSettings;
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState('BCA Virtual Account');

  return (
    <View style={styles.container}>
      <HeaderBar title={page.title} subtitle={page.subtitle} onBack={() => navigation.goBack()} />
      <ScrollView contentContainerStyle={styles.content}>
        {!page.paymentMethods ? (
          <Card style={styles.hero}>
            <View style={styles.heroIcon}>
              <MaterialIcons name={page.icon} size={25} color={COLORS.crimson} />
            </View>
            <Text style={styles.heroTitle}>{page.title}</Text>
            <Text style={styles.heroCopy}>{page.subtitle}</Text>
          </Card>
        ) : null}

        {page.empty ? (
          <Card style={styles.emptyCard}>
            <MaterialIcons name={page.icon} size={34} color={COLORS.textSubtle} />
            <Text style={styles.sectionTitle}>{page.empty}</Text>
            <Text style={styles.body}>{page.detail}</Text>
          </Card>
        ) : null}

        {page.sections?.map((section) => (
          <Card key={section.title} style={styles.sectionCard}>
            <Text style={styles.sectionTitle}>{section.title}</Text>
            <Text style={styles.body}>{section.body}</Text>
          </Card>
        ))}

        {page.paymentMethods ? (
          <Card style={styles.sectionCard}>
            <Text style={styles.body}>Pilih rekening bank atau e-wallet untuk transaksi. Pembayaran saat ini masih simulasi.</Text>
            <View style={{ marginTop: 12 }}>
              <PaymentMethodSelector value={selectedPaymentMethod} onChange={setSelectedPaymentMethod} />
            </View>
            <Text style={styles.selectionHint}>Metode yang dipakai dipilih kembali pada langkah transaksi.</Text>
          </Card>
        ) : null}

        <OutlineButton title="Kembali ke Profil" icon="person" onPress={() => navigation.popToTop()} style={styles.backButton} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.canvas },
  content: { padding: 16, paddingBottom: 34 },
  hero: { alignItems: 'center', paddingVertical: 24, marginBottom: 12 },
  heroIcon: { width: 54, height: 54, borderRadius: RADIUS.full, backgroundColor: COLORS.crimsonSoft, alignItems: 'center', justifyContent: 'center' },
  heroTitle: { fontFamily: FONTS.displayBold, fontSize: 18, color: COLORS.textDark, marginTop: 12 },
  heroCopy: { fontFamily: FONTS.bodyRegular, fontSize: 12, lineHeight: 18, color: COLORS.textSubtle, textAlign: 'center', marginTop: 4 },
  emptyCard: { alignItems: 'center', paddingVertical: 24, gap: 8 },
  sectionCard: { marginBottom: 10 },
  sectionTitle: { fontFamily: FONTS.displayBold, fontSize: 14, color: COLORS.textDark, textAlign: 'center' },
  body: { fontFamily: FONTS.bodyRegular, fontSize: 12, lineHeight: 18, color: COLORS.textSubtle, marginTop: 7, textAlign: 'center' },
  selectionHint: { fontFamily: FONTS.bodySemiBold, fontSize: 11, color: COLORS.emeraldDark, marginTop: 12 },
  backButton: { marginTop: 8 },
});
