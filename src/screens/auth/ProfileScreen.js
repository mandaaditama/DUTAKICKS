import React, { useState } from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { Badge, Card, HeaderBar, OutlineButton, PrimaryButton } from '../../components/UI';
import { useApp } from '../../context/AppContext';
import { supabase } from '../../lib/supabase';
import { COLORS, FONTS, RADIUS } from '../../theme/tokens';

function ProfileMenuRow({ icon, title, subtitle, onPress, accent = false, last = false, disabled = false }) {
  return (
    <TouchableOpacity onPress={onPress} disabled={disabled || !onPress} style={[styles.menuRow, last && styles.menuRowLast, disabled && styles.disabledRow]} accessibilityRole="button">
      <MaterialIcons name={icon} size={22} color={accent ? COLORS.crimson : COLORS.textDark} />
      <View style={styles.menuCopy}>
        <Text style={styles.menuTitle}>{title}</Text>
        {subtitle ? <Text style={styles.menuSubtitle}>{subtitle}</Text> : null}
      </View>
      <MaterialIcons name="chevron-right" size={22} color={COLORS.textSubtle} />
    </TouchableOpacity>
  );
}

export default function ProfileScreen({ navigation }) {
  const { user, expPoints, isSupabaseConfigured, updateProfile, signOut } = useApp();

  const [editing, setEditing] = useState(false);
  const [fullName, setFullName] = useState(user?.fullName || 'Member DutaKicks');
  const [username, setUsername] = useState(user?.username || '');
  const [bankName, setBankName] = useState(user?.bankName || '');
  const [bankAccount, setBankAccount] = useState(user?.bankAccount || '');
  const [bankHolder, setBankHolder] = useState(user?.bankHolder || user?.fullName || '');
  const [savedMsg, setSavedMsg] = useState('');
  const [saving, setSaving] = useState(false);
  const canEditProfile = Boolean(user && !user.isDemo && isSupabaseConfigured);
  const isSeller = user?.role === 'seller';
  const isBuyer = user?.role === 'buyer';
  const currentLevel = Math.floor(Number(expPoints || 0) / 500) + 1;
  const currentLevelExp = Number(expPoints || 0) % 500;

  const roleLabel =
    user?.role === 'admin'
      ? 'DUTAHUB ADMIN'
      : user?.role === 'seller'
      ? 'PENJUAL'
      : 'PEMBELI / KOLEKTOR';

  const initials = (user?.fullName || 'DK')
    .split(' ')
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  async function handleSave() {
    if (!fullName.trim() || !username.trim()) {
      Alert.alert('Profil belum lengkap', 'Nama lengkap dan username wajib diisi.');
      return;
    }

    setSaving(true);
    try {
      const { error } = await updateProfile({ fullName, username, bankName, bankAccount, bankHolder });
      if (error) {
        Alert.alert('Gagal menyimpan profil', error);
        return;
      }
      setEditing(false);
      setSavedMsg('Profil berhasil disimpan.');
      setTimeout(() => setSavedMsg(''), 3000);
    } catch (error) {
      Alert.alert('Gagal menyimpan profil', error.message || 'Silakan coba lagi.');
    } finally {
      setSaving(false);
    }
  }

  function cancelEditing() {
    setFullName(user?.fullName || '');
    setUsername(user?.username || '');
    setBankName(user?.bankName || '');
    setBankAccount(user?.bankAccount || '');
    setBankHolder(user?.bankHolder || user?.fullName || '');
    setEditing(false);
  }

  function hapusAkun() {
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

  function openParentTab(tabName) {
    navigation.getParent()?.navigate(tabName);
  }

  return (
    <View style={styles.container}>
      <HeaderBar title="Profil" subtitle="Kelola informasi dan aktivitas akun Anda." rightIcon="settings" onRightPress={() => navigation.navigate('ProfileSettings')} />

      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 38 }} showsVerticalScrollIndicator={false}>
        <Card style={styles.heroCard}>
          <View style={styles.profileTop}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{initials}</Text>
            </View>
            <View style={styles.heroIdentity}>
              <Text style={styles.name}>{user?.fullName || 'Member DutaKicks'}</Text>
              <Text style={styles.handle}>{user?.username || '@member'}</Text>
              <View style={styles.roleBadge}><Badge label={roleLabel} variant="emerald" icon="verified" /></View>
            </View>
            <TouchableOpacity
              onPress={() => (editing ? cancelEditing() : setEditing(true))}
              disabled={!canEditProfile || saving}
              style={[styles.editButton, !canEditProfile && styles.editButtonDisabled]}
              accessibilityRole="button"
            >
              <MaterialIcons name="edit" size={17} color={COLORS.white} />
              <Text style={styles.editButtonText}>{editing ? 'Batal' : 'Edit Profil'}</Text>
            </TouchableOpacity>
          </View>
          {isBuyer ? (
            <>
              <View style={styles.expHeader}>
                <View style={styles.expBadge}>
                  <MaterialIcons name="stars" size={16} color={COLORS.crimson} />
                  <Text style={styles.expBadgeText}>Level {currentLevel}</Text>
                </View>
                <Text style={styles.expTotal}>{Number(expPoints || 0).toLocaleString('id-ID')} EXP</Text>
              </View>
              <View style={styles.expCaptionRow}>
                <Text style={styles.expCaption}>EXP menuju level berikutnya</Text>
                <Text style={styles.expCaption}>{currentLevelExp} / 500</Text>
              </View>
              <View style={styles.expTrack}>
                <View style={[styles.expFill, { width: `${Math.min(100, (currentLevelExp / 500) * 100)}%` }]} />
              </View>
              <Text style={styles.expHint}>Setiap ulasan berhasil menambah 50 EXP. Level naik tiap 500 EXP.</Text>
            </>
          ) : null}
          {user?.isDemo ? <Text style={styles.demoHint}>Akun demo hanya untuk melihat tampilan aplikasi.</Text> : null}
        </Card>

        {savedMsg ? (
          <Card style={styles.savedCard}>
            <Text style={[styles.boldText, { color: COLORS.emeraldDark }]}>Profil berhasil disimpan.</Text>
          </Card>
        ) : null}

        <Card style={styles.accountCard}>
          <Text style={styles.sectionTitle}>Informasi akun</Text>
          {editing && canEditProfile ? (
            <View style={{ marginTop: 6 }}>
              <Text style={styles.inputLabel}>Nama lengkap</Text>
              <TextInput value={fullName} onChangeText={setFullName} style={styles.input} />
              <Text style={styles.inputLabel}>Username</Text>
              <TextInput value={username} onChangeText={setUsername} style={styles.input} autoCapitalize="none" />
              {isSeller ? (
                <>
                  <Text style={styles.inputLabel}>Nama bank payout</Text>
                  <TextInput value={bankName} onChangeText={setBankName} style={styles.input} />
                  <Text style={styles.inputLabel}>Nomor rekening</Text>
                  <TextInput value={bankAccount} onChangeText={setBankAccount} style={styles.input} keyboardType="numeric" />
                  <Text style={styles.inputLabel}>Nama pemilik rekening</Text>
                  <TextInput value={bankHolder} onChangeText={setBankHolder} style={styles.input} />
                </>
              ) : null}
              <PrimaryButton title={saving ? 'Menyimpan...' : 'Simpan perubahan'} icon="save" variant="emerald" onPress={handleSave} disabled={saving} style={{ marginTop: 14 }} />
            </View>
          ) : (
            <>
              <ProfileMenuRow icon="mail-outline" title="Email" subtitle={user?.email || 'Belum tersedia'} last={!isSeller} />
              <ProfileMenuRow icon="person-outline" title="Username" subtitle={user?.username || 'Belum tersedia'} last={!isSeller} />
              {isSeller ? (
                <ProfileMenuRow
                  icon="account-balance"
                  title="Rekening payout"
                  subtitle={bankName && bankAccount ? `${bankName} • ${bankAccount}` : 'Tambahkan rekening payout'}
                  onPress={canEditProfile ? () => setEditing(true) : undefined}
                  disabled={!canEditProfile}
                  last
                />
              ) : (
                <ProfileMenuRow icon="location-on" title="Alamat pengiriman" subtitle="Tambah atau lihat alamat" onPress={() => navigation.navigate('ProfileAddresses')} last />
              )}
            </>
          )}
          {!canEditProfile && !user?.isDemo ? <Text style={styles.editNotice}>Profil hanya dapat diedit dengan akun Supabase aktif.</Text> : null}
        </Card>

        {user?.role !== 'admin' ? (
          <Card style={styles.orderCard}>
            <ProfileMenuRow
              icon="shopping-bag"
              title={isSeller ? 'Pesanan penjualan' : 'Pesanan Saya'}
              subtitle="Lihat riwayat dan status pesanan Anda"
              accent
              onPress={() => openParentTab('PesananTab')}
              last
            />
          </Card>
        ) : null}

        <Card style={styles.menuCard}>
          {user?.role === 'buyer' ? <ProfileMenuRow icon="favorite-border" title="Wishlist" onPress={() => navigation.navigate('ProfileWishlist')} /> : null}
          {user?.role === 'buyer' ? <ProfileMenuRow icon="location-on" title="Alamat pengiriman" onPress={() => navigation.navigate('ProfileAddresses')} /> : null}
          {user?.role === 'buyer' ? <ProfileMenuRow icon="credit-card" title="Metode pembayaran" onPress={() => navigation.navigate('ProfilePayments')} /> : null}
          <ProfileMenuRow icon="notifications-none" title="Notifikasi" onPress={() => navigation.navigate('ProfileNotifications')} />
          <ProfileMenuRow icon="support-agent" title="Bantuan" onPress={() => navigation.navigate('ProfileHelp')} />
          <ProfileMenuRow icon="info-outline" title="Tentang aplikasi" onPress={() => navigation.navigate('ProfileAbout')} last />
        </Card>

        <OutlineButton title="Keluar akun" icon="logout" onPress={signOut} style={styles.logoutButton} />
        <TouchableOpacity onPress={hapusAkun} style={styles.deleteButton} accessibilityRole="button">
          <Text style={styles.deleteText}>Hapus akun</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.canvas },
  heroCard: { backgroundColor: COLORS.obsidian, borderColor: COLORS.obsidian, padding: 18, marginBottom: 14 },
  profileTop: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  heroIdentity: { flex: 1 },
  avatar: {
    width: 54,
    height: 54,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.crimson,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { fontFamily: FONTS.displayExtraBold, fontSize: 18, color: COLORS.white },
  name: { fontFamily: FONTS.displayExtraBold, fontSize: 19, color: COLORS.white },
  handle: { fontFamily: FONTS.bodyRegular, fontSize: 12, color: '#D1D5DB', marginTop: 3 },
  roleBadge: { alignSelf: 'flex-start', marginTop: 9 },
  editButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 5, borderWidth: 1, borderColor: '#A3A3A3', borderRadius: RADIUS.md, paddingHorizontal: 10, paddingVertical: 9, maxWidth: 106 },
  editButtonDisabled: { opacity: 0.55 },
  editButtonText: { color: COLORS.white, fontFamily: FONTS.displaySemiBold, fontSize: 11 },
  expHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 18 },
  expBadge: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: '#3B1C28', borderRadius: RADIUS.full, paddingHorizontal: 10, paddingVertical: 6 },
  expBadgeText: { fontFamily: FONTS.bodySemiBold, fontSize: 11, color: '#F9A8C0' },
  expTotal: { fontFamily: FONTS.displayBold, fontSize: 13, color: COLORS.white },
  expCaptionRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 13 },
  expCaption: { fontFamily: FONTS.bodyMedium, fontSize: 10, color: '#E5E7EB' },
  expTrack: { height: 7, borderRadius: RADIUS.full, overflow: 'hidden', backgroundColor: '#404040', marginTop: 7 },
  expFill: { height: '100%', backgroundColor: COLORS.crimson, borderRadius: RADIUS.full },
  expHint: { fontFamily: FONTS.bodyRegular, fontSize: 10, lineHeight: 15, color: '#A3A3A3', marginTop: 8 },
  demoHint: { color: '#D1D5DB', fontFamily: FONTS.bodyRegular, fontSize: 10, marginTop: 9 },
  savedCard: { marginBottom: 12, backgroundColor: COLORS.emeraldSoft, borderColor: COLORS.emerald },
  accountCard: { marginBottom: 12 },
  orderCard: { marginBottom: 12, borderColor: COLORS.borderDefault },
  menuCard: { marginBottom: 14, paddingVertical: 2 },
  sectionTitle: { fontFamily: FONTS.displayBold, fontSize: 16, color: COLORS.textDark, marginBottom: 5 },
  menuRow: { minHeight: 54, flexDirection: 'row', alignItems: 'center', gap: 12, borderBottomWidth: 1, borderBottomColor: COLORS.borderLight, paddingVertical: 9 },
  menuRowLast: { borderBottomWidth: 0 },
  menuCopy: { flex: 1 },
  menuTitle: { fontFamily: FONTS.bodySemiBold, fontSize: 13, color: COLORS.textDark },
  menuSubtitle: { fontFamily: FONTS.bodyRegular, fontSize: 11, color: COLORS.textSubtle, marginTop: 2 },
  disabledRow: { opacity: 0.6 },
  logoutButton: { borderColor: COLORS.borderDefault, marginTop: 2 },
  deleteButton: { minHeight: 44, alignItems: 'center', justifyContent: 'center', marginTop: 8 },
  deleteText: { color: COLORS.crimson, fontFamily: FONTS.displaySemiBold, fontSize: 12 },
  editNotice: {
    marginTop: 8,
    fontFamily: FONTS.bodyRegular,
    fontSize: 12,
    lineHeight: 18,
    color: COLORS.textSubtle,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 9,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderLight,
  },
  lastInfoRow: { borderBottomWidth: 0, paddingBottom: 0 },
  valueText: { flex: 1, textAlign: 'right', marginLeft: 12 },
  meta: { fontFamily: FONTS.bodyRegular, fontSize: 12, color: COLORS.textSubtle },
  boldText: { fontFamily: FONTS.displayBold, fontSize: 12, color: COLORS.textDark },
  inputLabel: { fontFamily: FONTS.bodySemiBold, fontSize: 11, color: COLORS.textSubtle, marginTop: 8, marginBottom: 4 },
  input: {
    borderWidth: 1,
    borderColor: COLORS.borderDefault,
    borderRadius: RADIUS.md,
    paddingHorizontal: 12,
    height: 44,
    fontFamily: FONTS.bodyRegular,
    fontSize: 13,
    color: COLORS.textDark,
  },
});
