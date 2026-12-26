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
import { Badge, Card, HeaderBar, OutlineButton, PrimaryButton } from '../../components/UI';
import { useApp } from '../../context/AppContext';
import { supabase } from '../../lib/supabase';
import { COLORS, FONTS, RADIUS } from '../../theme/tokens';

export default function ProfileScreen() {
  const { user, isSupabaseConfigured, updateProfile, signOut } = useApp();

  const [editing, setEditing] = useState(false);
  const [fullName, setFullName] = useState(user?.fullName || 'Member DutaKicks');
  const [username, setUsername] = useState(user?.username || '');
  const [bankName, setBankName] = useState(user?.bankName || '');
  const [bankAccount, setBankAccount] = useState(user?.bankAccount || '');
  const [bankHolder, setBankHolder] = useState(user?.bankHolder || user?.fullName || '');
  const [savedMsg, setSavedMsg] = useState('');
  const [saving, setSaving] = useState(false);
  const canEditProfile = Boolean(user && !user.isDemo && isSupabaseConfigured);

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
      <HeaderBar title="DutaKicks" showBrandMark={false} />

      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
        <Text style={styles.pageTitle}>Profil Akun</Text>
        <Text style={styles.pageSubtitle}>Kelola informasi akun dan rekening payout.</Text>

        <Card style={{ backgroundColor: COLORS.obsidian, borderColor: COLORS.obsidian }}>
          <View style={styles.profileTop}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{initials}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <View style={{ flexDirection: 'row', gap: 6, flexWrap: 'wrap' }}>
                <Badge label={roleLabel} variant="emerald" icon="verified" />
                {user?.isDemo ? <Badge label="DEMO" variant="amber" /> : null}
              </View>
              <Text style={styles.name}>{user?.fullName || 'Member DutaKicks'}</Text>
              <Text style={styles.handle}>{user?.username} • {user?.email}</Text>
            </View>
          </View>
        </Card>

        {savedMsg ? (
          <Card style={{ marginTop: 12, backgroundColor: COLORS.emeraldSoft, borderColor: COLORS.emerald }}>
            <Text style={[styles.boldText, { color: COLORS.emeraldDark }]}>✓ {savedMsg}</Text>
          </Card>
        ) : null}

        {/* Detail & Edit Profil */}
        <Card style={{ marginTop: 14 }}>
          <View style={styles.rowBetween}>
            <Text style={styles.sectionTitle}>Informasi Akun & Rekening Payout</Text>
            <TouchableOpacity
              onPress={() => (editing ? cancelEditing() : setEditing(true))}
              disabled={!canEditProfile || saving}
              accessibilityRole="button"
            >
              <Text style={[styles.editLink, !canEditProfile && styles.disabledEditLink]}>
                {editing ? 'Batal' : canEditProfile ? 'Edit Profil' : 'Akun asli diperlukan'}
              </Text>
            </TouchableOpacity>
          </View>

          {!canEditProfile ? (
            <Text style={styles.editNotice}>
              Gunakan akun Supabase aktif untuk mengedit profil dan menyimpan perubahan.
            </Text>
          ) : null}

          {editing && canEditProfile ? (
            <View style={{ marginTop: 10 }}>
              <Text style={styles.inputLabel}>Nama Lengkap</Text>
              <TextInput value={fullName} onChangeText={setFullName} style={styles.input} />

              <Text style={styles.inputLabel}>Username (@handle)</Text>
              <TextInput value={username} onChangeText={setUsername} style={styles.input} autoCapitalize="none" />

              <Text style={styles.inputLabel}>Nama Bank Payout</Text>
              <TextInput value={bankName} onChangeText={setBankName} style={styles.input} />

              <Text style={styles.inputLabel}>Nomor Rekening</Text>
              <TextInput value={bankAccount} onChangeText={setBankAccount} style={styles.input} keyboardType="numeric" />

              <Text style={styles.inputLabel}>Nama Pemilik Rekening</Text>
              <TextInput value={bankHolder} onChangeText={setBankHolder} style={styles.input} />

              <PrimaryButton
                title={saving ? 'Menyimpan...' : 'Simpan Perubahan Profil'}
                icon="save"
                variant="emerald"
                onPress={handleSave}
                disabled={saving}
                style={{ marginTop: 14 }}
              />
            </View>
          ) : (
            <View style={{ marginTop: 8 }}>
              <View style={styles.infoRow}>
                <Text style={styles.meta}>Email Terdaftar</Text>
                <Text style={styles.boldText}>{user?.email}</Text>
              </View>
              <View style={styles.infoRow}>
                <Text style={styles.meta}>Username</Text>
                <Text style={styles.boldText}>{user?.username}</Text>
              </View>
              <View style={styles.infoRow}>
                <Text style={styles.meta}>Rekening Payout</Text>
                <Text style={styles.boldText}>
                  {bankName && bankAccount ? `${bankName} • ${bankAccount} (${bankHolder})` : 'Belum diisi'}
                </Text>
              </View>
            </View>
          )}
        </Card>

        <OutlineButton
          title="Keluar / Ganti Akun (Logout)"
          icon="logout"
          onPress={signOut}
          style={{ marginTop: 16, borderColor: COLORS.crimson }}
        />
        <PrimaryButton title="Hapus akun" onPress={hapusAkun} style={{ marginTop: 10 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.canvas },
  pageTitle: { fontFamily: FONTS.displayBold, fontSize: 28, color: COLORS.textDark },
  pageSubtitle: {
    fontFamily: FONTS.bodyRegular,
    fontSize: 14,
    color: COLORS.textSubtle,
    marginTop: 2,
    marginBottom: 18,
  },
  profileTop: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  avatar: {
    width: 54,
    height: 54,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.crimson,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { fontFamily: FONTS.displayExtraBold, fontSize: 18, color: COLORS.white },
  name: { fontFamily: FONTS.displayExtraBold, fontSize: 17, color: COLORS.white, marginTop: 6 },
  handle: { fontFamily: FONTS.bodyRegular, fontSize: 11, color: '#D1D5DB', marginTop: 2 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  sectionTitle: { fontFamily: FONTS.displayBold, fontSize: 14, color: COLORS.textDark },
  editLink: { fontFamily: FONTS.displayBold, fontSize: 12, color: COLORS.crimson },
  disabledEditLink: { color: COLORS.textSubtle },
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
