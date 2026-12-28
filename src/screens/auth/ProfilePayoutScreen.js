import React, { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Card, HeaderBar, PrimaryButton } from '../../components/UI';
import { useApp } from '../../context/AppContext';
import { COLORS, FONTS, RADIUS } from '../../theme/tokens';

function Field({ label, value, onChangeText, keyboardType = 'default' }) {
  return (
    <View style={styles.fieldWrap}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        keyboardType={keyboardType}
        autoCapitalize={keyboardType === 'numeric' ? 'none' : 'words'}
        style={styles.input}
        placeholder={label}
        placeholderTextColor={COLORS.textSubtle}
      />
    </View>
  );
}

export default function ProfilePayoutScreen({ navigation }) {
  const { user, isSupabaseConfigured, updateProfile } = useApp();
  const [bankName, setBankName] = useState(user?.bankName || '');
  const [bankAccount, setBankAccount] = useState(user?.bankAccount || '');
  const [bankHolder, setBankHolder] = useState(user?.bankHolder || user?.fullName || '');
  const [saving, setSaving] = useState(false);
  const canEdit = Boolean(user && !user.isDemo && isSupabaseConfigured && user.role === 'seller');

  async function save() {
    const hasAnyValue = bankName.trim() || bankAccount.trim() || bankHolder.trim();
    const hasAllValues = bankName.trim() && bankAccount.trim() && bankHolder.trim();
    if (hasAnyValue && !hasAllValues) {
      Alert.alert('Data rekening belum lengkap', 'Isi nama bank, nomor rekening, dan nama pemilik rekening.');
      return;
    }

    setSaving(true);
    try {
      const { error } = await updateProfile({
        fullName: user?.fullName || '',
        username: user?.username || '',
        bankName,
        bankAccount,
        bankHolder,
      });
      if (error) {
        Alert.alert('Rekening belum tersimpan', error);
        return;
      }
      navigation.goBack();
    } catch (error) {
      Alert.alert('Rekening belum tersimpan', error?.message || 'Silakan coba lagi.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <View style={styles.container}>
      <HeaderBar title="Rekening payout" subtitle="Atur rekening pencairan penjualan." onBack={() => navigation.goBack()} />
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        {!canEdit ? (
          <Card>
            <Text style={styles.body}>Pengaturan rekening payout tersedia untuk akun penjual yang terhubung ke Supabase.</Text>
          </Card>
        ) : (
          <Card>
            <Text style={styles.sectionTitle}>Rekening pencairan</Text>
            <Text style={styles.body}>Dana penjualan akan diarahkan ke rekening yang Anda daftarkan di sini.</Text>
            <View style={styles.fields}>
              <Field label="Nama bank" value={bankName} onChangeText={setBankName} />
              <Field label="Nomor rekening" value={bankAccount} onChangeText={(value) => setBankAccount(value.replace(/\D/g, ''))} keyboardType="numeric" />
              <Field label="Nama pemilik rekening" value={bankHolder} onChangeText={setBankHolder} />
            </View>
            <PrimaryButton
              title={saving ? 'Menyimpan...' : 'Simpan rekening'}
              icon="save"
              onPress={save}
              disabled={saving}
            />
          </Card>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.canvas },
  content: { padding: 16, paddingBottom: 32 },
  sectionTitle: { fontFamily: FONTS.displayBold, fontSize: 16, color: COLORS.textDark },
  body: { fontFamily: FONTS.bodyRegular, color: COLORS.textSubtle, fontSize: 12, lineHeight: 18, marginTop: 5 },
  fields: { marginTop: 18 },
  fieldWrap: { marginBottom: 13 },
  label: { fontFamily: FONTS.bodySemiBold, fontSize: 11, color: COLORS.textSubtle, marginBottom: 5 },
  input: { minHeight: 46, borderWidth: 1, borderColor: COLORS.borderDefault, borderRadius: RADIUS.md, paddingHorizontal: 12, color: COLORS.textDark, fontFamily: FONTS.bodyRegular, fontSize: 13, backgroundColor: COLORS.white },
});
