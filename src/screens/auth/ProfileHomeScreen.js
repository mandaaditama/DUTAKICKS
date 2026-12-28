import React from 'react';
import { Alert, Image, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { Badge, Card, HeaderBar, OutlineButton, PriceText } from '../../components/UI';
import { useApp } from '../../context/AppContext';
import { supabase } from '../../lib/supabase';
import { COLORS, FONTS, RADIUS } from '../../theme/tokens';

function MenuRow({ icon, title, subtitle, onPress, accent = false, showChevron = true, last = false }) {
  const content = (
    <>
      <MaterialIcons name={icon} size={22} color={accent ? COLORS.crimson : COLORS.textDark} />
      <View style={styles.rowCopy}>
        <Text style={styles.rowTitle}>{title}</Text>
        {subtitle ? <Text style={styles.rowSubtitle}>{subtitle}</Text> : null}
      </View>
      {showChevron ? <MaterialIcons name="chevron-right" size={22} color={COLORS.textSubtle} /> : null}
    </>
  );
  return onPress ? (
    <TouchableOpacity onPress={onPress} style={[styles.menuRow, last && styles.lastRow]} accessibilityRole="button">{content}</TouchableOpacity>
  ) : (
    <View style={[styles.menuRow, last && styles.lastRow]}>{content}</View>
  );
}

export default function ProfileHomeScreen({ navigation }) {
  const { user, expPoints, wallet, signOut } = useApp();
  const isBuyer = user?.role === 'buyer';
  const isSeller = user?.role === 'seller';
  const isAdmin = user?.role === 'admin';
  const level = Math.floor(Number(expPoints || 0) / 500) + 1;
  const levelProgress = Number(expPoints || 0) % 500;
  const initials = (user?.fullName || 'DK').split(' ').map((word) => word[0]).join('').slice(0, 2).toUpperCase();
  const roleLabel = isAdmin ? 'ADMIN DUTAHUB' : isSeller ? 'PENJUAL' : 'PEMBELI';
  const pageSubtitle = isAdmin
    ? 'Kelola akun admin dan akses operasional DutaHub.'
    : isSeller
      ? 'Kelola profil, aktivitas penjualan, dan rekening payout Anda.'
      : 'Kelola informasi dan aktivitas akun Anda.';

  function deleteAccount() {
    if (user?.isDemo) {
      Alert.alert('Akun demo', 'Hapus akun hanya tersedia untuk akun DutaKicks yang terdaftar.');
      return;
    }
    Alert.alert('Hapus akun?', 'Akun akan dihapus permanen.', [
      { text: 'Batal', style: 'cancel' },
      {
        text: 'Hapus',
        style: 'destructive',
        onPress: async () => {
          if (!supabase) return Alert.alert('Gagal', 'Supabase belum dikonfigurasi.');
          const { error } = await supabase.rpc('hapus_akun');
          if (error) return Alert.alert('Gagal', error.message);
          await signOut();
        },
      },
    ]);
  }

  return (
    <View style={styles.container}>
      <HeaderBar title="DutaKicks" showBrandMark={false} rightIcon="settings" onRightPress={() => navigation.navigate('ProfileSettings')} />
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.pageTitle}>Profil</Text>
        <Text style={styles.pageSubtitle}>{pageSubtitle}</Text>

        <Card style={styles.hero}>
          <View style={styles.identityRow}>
            <View style={styles.avatar}>
              {user?.avatarUrl ? (
                <Image source={{ uri: user.avatarUrl }} style={styles.avatarImage} />
              ) : <Text style={styles.avatarText}>{initials}</Text>}
            </View>
            <View style={styles.identityCopy}>
              <Text style={styles.name} numberOfLines={1}>{user?.fullName || 'Member DutaKicks'}</Text>
              <Text style={styles.username} numberOfLines={1}>{user?.username || '@member'}</Text>
              <View style={styles.roleBadge}><Badge label={roleLabel} variant="emerald" icon="verified" /></View>
            </View>
            <TouchableOpacity onPress={() => navigation.navigate('ProfileEdit')} style={styles.editButton} accessibilityRole="button">
              <MaterialIcons name="edit" size={17} color={COLORS.white} />
              <Text style={styles.editText}>Edit Profil</Text>
            </TouchableOpacity>
          </View>
          {isBuyer ? (
            <>
              <View style={styles.expRow}>
                <View style={styles.levelBadge}><MaterialIcons name="stars" size={16} color={COLORS.crimson} /><Text style={styles.levelText}>Level {level}</Text></View>
                <Text style={styles.expTotal}>{Number(expPoints || 0).toLocaleString('id-ID')} EXP</Text>
              </View>
              <View style={styles.expMeta}><Text style={styles.expLabel}>EXP menuju level berikutnya</Text><Text style={styles.expLabel}>{levelProgress} / 500</Text></View>
              <View style={styles.progressTrack}><View style={[styles.progressFill, { width: `${Math.min(100, (levelProgress / 500) * 100)}%` }]} /></View>
              <Text style={styles.expHint}>Setiap ulasan berhasil menambah 50 EXP. Level naik tiap 500 EXP.</Text>
            </>
          ) : null}
          {user?.isDemo ? <Text style={styles.demoHint}>Akun demo hanya untuk melihat tampilan aplikasi.</Text> : null}
        </Card>

        {isSeller ? (
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() => navigation.getParent()?.navigate('SellerProTab', {
              screen: 'SellerDompet',
              params: { screen: 'InventarisDompetPenjual' },
            })}
            accessibilityRole="button"
            accessibilityLabel="Buka dompet penjual"
          >
            <Card style={styles.walletCard}>
              <View style={styles.walletHeader}>
                <View style={styles.walletTitleWrap}>
                  <MaterialIcons name="account-balance-wallet" size={19} color={COLORS.emeraldBright} />
                  <Text style={styles.walletTitle}>Dompet Penjual</Text>
                </View>
                <MaterialIcons name="chevron-right" size={22} color="#D1D5DB" />
              </View>
              <Text style={styles.walletLabel}>SALDO TERSEDIA</Text>
              <PriceText value={wallet.availableBalance} style={styles.walletBalance} />
              <View style={styles.escrowRow}>
                <Text style={styles.escrowLabel}>Dana dalam escrow</Text>
                <PriceText value={wallet.escrowHoldBalance} style={styles.escrowValue} />
              </View>
            </Card>
          </TouchableOpacity>
        ) : null}

        <Card style={styles.accountCard}>
          <Text style={styles.sectionTitle}>Informasi Akun</Text>
          <MenuRow icon="mail-outline" title="Email" subtitle={user?.email || 'Belum tersedia'} showChevron={false} />
          <MenuRow icon="person-outline" title="Username" subtitle={user?.username || 'Belum tersedia'} showChevron={false} last={!isSeller} />
          {isSeller ? (
            <MenuRow
              icon="account-balance"
              title="Rekening payout"
              subtitle={user?.bankName && user?.bankAccount ? `${user.bankName} · ${user.bankAccount}` : 'Tambah rekening payout'}
              onPress={() => navigation.navigate('ProfilePayout')}
              last
            />
          ) : null}
        </Card>

        {user?.role !== 'admin' ? (
          <Card style={styles.orderCard}>
            <MenuRow
              icon="shopping-bag"
              title={isSeller ? 'Pesanan penjualan' : 'Pesanan Saya'}
              subtitle="Lihat riwayat dan status pesanan Anda"
              accent
              onPress={() => navigation.getParent()?.navigate('PesananTab')}
              last
            />
          </Card>
        ) : null}

        {isAdmin ? (
          <Card style={styles.orderCard}>
            <MenuRow
              icon="biotech"
              title="Panel Operasional DutaHub"
              subtitle="Kelola antrean dan pemeriksaan pesanan"
              accent
              onPress={() => navigation.getParent()?.navigate('DutaHubTab')}
              last
            />
          </Card>
        ) : null}

        <Card style={styles.menuCard}>
          {isBuyer ? <MenuRow icon="favorite-border" title="Wishlist" onPress={() => navigation.navigate('ProfileWishlist')} /> : null}
          {isBuyer ? <MenuRow icon="location-on" title="Alamat pengiriman" onPress={() => navigation.navigate('ProfileAddresses')} /> : null}
          {isBuyer ? <MenuRow icon="credit-card" title="Metode pembayaran" onPress={() => navigation.navigate('ProfilePayments')} /> : null}
          <MenuRow icon="notifications-none" title="Notifikasi" onPress={() => navigation.navigate('ProfileNotifications')} />
          <MenuRow icon="support-agent" title="Bantuan" onPress={() => navigation.navigate('ProfileHelp')} />
          <MenuRow icon="info-outline" title="Tentang aplikasi" onPress={() => navigation.navigate('ProfileAbout')} last />
        </Card>

        <OutlineButton title="Keluar Akun" icon="logout" onPress={signOut} style={styles.logoutButton} />
        <TouchableOpacity onPress={deleteAccount} style={styles.deleteButton} accessibilityRole="button"><Text style={styles.deleteText}>Hapus akun</Text></TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.canvas },
  content: { padding: 16, paddingBottom: 38 },
  pageTitle: { fontFamily: FONTS.displayBold, fontSize: 28, color: COLORS.textDark },
  pageSubtitle: { fontFamily: FONTS.bodyRegular, fontSize: 14, color: COLORS.textSubtle, marginTop: 2, marginBottom: 18 },
  hero: { backgroundColor: COLORS.obsidian, borderColor: COLORS.obsidian, padding: 18, marginBottom: 14 },
  walletCard: { backgroundColor: COLORS.obsidian, borderColor: COLORS.obsidian, marginBottom: 14, padding: 16 },
  walletHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  walletTitleWrap: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  walletTitle: { fontFamily: FONTS.displayBold, fontSize: 14, color: COLORS.white },
  walletLabel: { fontFamily: FONTS.bodySemiBold, fontSize: 10, color: '#A3A3A3', marginTop: 14 },
  walletBalance: { fontSize: 23, color: COLORS.white, marginTop: 3 },
  escrowRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 12, paddingTop: 10, borderTopWidth: 1, borderTopColor: '#3A3A3A' },
  escrowLabel: { fontFamily: FONTS.bodyRegular, fontSize: 11, color: '#D1D5DB' },
  escrowValue: { fontSize: 13, color: COLORS.amberSoft },
  identityRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  avatar: { width: 54, height: 54, borderRadius: RADIUS.full, backgroundColor: COLORS.crimson, alignItems: 'center', justifyContent: 'center' },
  avatarImage: { width: '100%', height: '100%', borderRadius: RADIUS.full },
  avatarText: { fontFamily: FONTS.displayExtraBold, fontSize: 18, color: COLORS.white },
  identityCopy: { flex: 1, minWidth: 0 },
  name: { fontFamily: FONTS.displayExtraBold, fontSize: 18, color: COLORS.white },
  username: { fontFamily: FONTS.bodyRegular, fontSize: 12, color: '#D1D5DB', marginTop: 2 },
  roleBadge: { alignSelf: 'flex-start', marginTop: 7 },
  editButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 5, borderWidth: 1, borderColor: '#A3A3A3', borderRadius: RADIUS.md, paddingHorizontal: 9, paddingVertical: 9 },
  editText: { color: COLORS.white, fontFamily: FONTS.displaySemiBold, fontSize: 10 },
  expRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 18 },
  levelBadge: { flexDirection: 'row', alignItems: 'center', gap: 6, borderRadius: RADIUS.full, backgroundColor: '#3B1C28', paddingHorizontal: 10, paddingVertical: 6 },
  levelText: { fontFamily: FONTS.bodySemiBold, fontSize: 11, color: '#F9A8C0' },
  expTotal: { fontFamily: FONTS.displayBold, fontSize: 13, color: COLORS.white },
  expMeta: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 13 },
  expLabel: { fontFamily: FONTS.bodyMedium, fontSize: 10, color: '#E5E7EB' },
  progressTrack: { height: 7, backgroundColor: '#404040', borderRadius: RADIUS.full, overflow: 'hidden', marginTop: 7 },
  progressFill: { height: '100%', borderRadius: RADIUS.full, backgroundColor: COLORS.crimson },
  expHint: { fontFamily: FONTS.bodyRegular, fontSize: 10, color: '#A3A3A3', marginTop: 8 },
  demoHint: { fontFamily: FONTS.bodyRegular, fontSize: 10, color: '#D1D5DB', marginTop: 9 },
  accountCard: { marginBottom: 12 },
  orderCard: { marginBottom: 12 },
  menuCard: { marginBottom: 14, paddingVertical: 2 },
  sectionTitle: { fontFamily: FONTS.displayBold, fontSize: 15, color: COLORS.textDark, marginBottom: 4 },
  menuRow: { minHeight: 54, flexDirection: 'row', alignItems: 'center', gap: 12, borderBottomWidth: 1, borderBottomColor: COLORS.borderLight, paddingVertical: 9 },
  lastRow: { borderBottomWidth: 0 },
  rowCopy: { flex: 1, minWidth: 0 },
  rowTitle: { fontFamily: FONTS.bodySemiBold, fontSize: 13, color: COLORS.textDark },
  rowSubtitle: { fontFamily: FONTS.bodyRegular, fontSize: 11, color: COLORS.textSubtle, marginTop: 2 },
  logoutButton: { borderColor: COLORS.borderDefault, marginTop: 2 },
  deleteButton: { minHeight: 44, alignItems: 'center', justifyContent: 'center', marginTop: 8 },
  deleteText: { color: COLORS.crimson, fontFamily: FONTS.displaySemiBold, fontSize: 12 },
});
