import React, { useState } from 'react';
import { ActivityIndicator, Alert, Image, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { MaterialIcons } from '@expo/vector-icons';
import { Card, HeaderBar, PrimaryButton } from '../../components/UI';
import { useApp } from '../../context/AppContext';
import { supabase } from '../../lib/supabase';
import { COLORS, FONTS, RADIUS } from '../../theme/tokens';

function base64ToArrayBuffer(base64) {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
  const clean = base64.replace(/[^A-Za-z0-9+/=]/g, '');
  const padding = clean.endsWith('==') ? 2 : clean.endsWith('=') ? 1 : 0;
  const bytes = new Uint8Array(Math.max(0, Math.floor((clean.length * 3) / 4) - padding));
  let buffer = 0;
  let bits = 0;
  let offset = 0;
  for (let index = 0; index < clean.length; index += 1) {
    const char = clean[index];
    if (char === '=') break;
    const value = alphabet.indexOf(char);
    if (value < 0) continue;
    buffer = (buffer << 6) | value;
    bits += 6;
    if (bits >= 8) {
      bits -= 8;
      bytes[offset] = (buffer >> bits) & 0xff;
      offset += 1;
    }
  }
  return bytes.buffer;
}

function Field({ label, value, onChangeText, keyboardType = 'default', autoCapitalize = 'sentences' }) {
  return (
    <View style={styles.fieldWrap}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        keyboardType={keyboardType}
        autoCapitalize={autoCapitalize}
        style={styles.input}
        placeholder={label}
        placeholderTextColor={COLORS.textSubtle}
      />
    </View>
  );
}

export default function ProfileEditScreen({ navigation }) {
  const { user, isSupabaseConfigured, updateProfile, updateProfileAvatar } = useApp();
  const [fullName, setFullName] = useState(user?.fullName || '');
  const [username, setUsername] = useState(user?.username || '');
  const [saving, setSaving] = useState(false);
  const [savingPhoto, setSavingPhoto] = useState(false);
  const canEdit = Boolean(user && !user.isDemo && isSupabaseConfigured);

  async function changePhoto() {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
        base64: true,
      });
      if (result.canceled) return;
      const asset = result.assets?.[0];
      if (!asset?.uri) throw new Error('Foto tidak dapat dibaca dari perangkat.');

      if (user?.isDemo) {
        const { error } = await updateProfileAvatar({ avatarUrl: asset.uri });
        if (error) throw new Error(error);
        return;
      }
      if (!isSupabaseConfigured || !user?.id) {
        throw new Error('Masuk dengan akun aktif untuk menyimpan foto profil.');
      }

      setSavingPhoto(true);
      const mimeType = asset.mimeType || 'image/jpeg';
      if (!['image/jpeg', 'image/png', 'image/webp'].includes(mimeType)) {
        throw new Error('Gunakan foto berformat JPG, PNG, atau WebP.');
      }
      const extension = mimeType.split('/')[1];
      let fileData;
      if (asset.base64) {
        fileData = base64ToArrayBuffer(asset.base64);
      } else {
        const response = await fetch(asset.uri);
        fileData = await response.arrayBuffer();
      }
      if (!fileData?.byteLength) throw new Error('File foto kosong atau tidak dapat dibaca.');

      const path = `${user.id}/avatar-${Date.now()}.${extension}`;
      const { data: uploaded, error: uploadError } = await supabase.storage
        .from('profile-avatars')
        .upload(path, fileData, { contentType: mimeType, upsert: false });
      if (uploadError) throw new Error(uploadError.message);

      const { data: signed, error: signedError } = await supabase.storage
        .from('profile-avatars')
        .createSignedUrl(uploaded.path, 60 * 60 * 24 * 7);
      if (signedError || !signed?.signedUrl) {
        await supabase.storage.from('profile-avatars').remove([uploaded.path]);
        throw new Error(signedError?.message || 'Foto tersimpan tetapi tidak dapat ditampilkan.');
      }

      const { error } = await updateProfileAvatar({ avatarPath: uploaded.path, avatarUrl: signed.signedUrl });
      if (error) {
        await supabase.storage.from('profile-avatars').remove([uploaded.path]);
        throw new Error(error);
      }

      if (user.avatarPath && user.avatarPath !== uploaded.path) {
        await supabase.storage.from('profile-avatars').remove([user.avatarPath]);
      }
    } catch (error) {
      Alert.alert('Foto belum tersimpan', error?.message || 'Silakan coba lagi.');
    } finally {
      setSavingPhoto(false);
    }
  }

  async function save() {
    if (!fullName.trim() || !username.trim()) {
      Alert.alert('Profil belum lengkap', 'Nama lengkap dan username wajib diisi.');
      return;
    }
    setSaving(true);
    try {
      const { error } = await updateProfile({
        fullName,
        username,
        bankName: user?.bankName,
        bankAccount: user?.bankAccount,
        bankHolder: user?.bankHolder,
      });
      if (error) {
        Alert.alert('Profil belum tersimpan', error);
        return;
      }
      navigation.goBack();
    } catch (error) {
      Alert.alert('Profil belum tersimpan', error?.message || 'Silakan coba lagi.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <View style={styles.container}>
      <HeaderBar title="Edit Profil" subtitle="Ubah informasi akun Anda." onBack={() => navigation.goBack()} />
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Card style={styles.photoCard}>
          {user?.avatarUrl ? (
            <Image source={{ uri: user.avatarUrl }} style={styles.photoPreview} />
          ) : (
            <View style={styles.photoPlaceholder}>
              <MaterialIcons name="person" size={32} color={COLORS.textSubtle} />
            </View>
          )}
          <View style={styles.photoCopy}>
            <Text style={styles.sectionTitle}>Foto profil</Text>
            <Text style={styles.helper}>Pilih foto persegi untuk ditampilkan di profil Anda.</Text>
            <TouchableOpacity
              onPress={changePhoto}
              disabled={savingPhoto}
              style={styles.photoButton}
              accessibilityRole="button"
            >
              {savingPhoto ? <ActivityIndicator size="small" color={COLORS.crimson} /> : <MaterialIcons name="photo-camera" size={17} color={COLORS.crimson} />}
              <Text style={styles.photoButtonText}>{savingPhoto ? 'Menyimpan foto...' : 'Ubah foto'}</Text>
            </TouchableOpacity>
          </View>
        </Card>
        {!canEdit ? (
          <Card>
            <Text style={styles.body}>Edit profil membutuhkan akun DutaKicks aktif yang terhubung ke Supabase.</Text>
          </Card>
        ) : (
          <Card>
            <Field label="Nama lengkap" value={fullName} onChangeText={setFullName} />
            <Field label="Username" value={username} onChangeText={setUsername} autoCapitalize="none" />
            <View style={styles.readOnlyField}>
              <Text style={styles.label}>Email</Text>
              <Text style={styles.readOnlyValue}>{user?.email}</Text>
              <Text style={styles.helper}>Email akun digunakan untuk login dan tidak dapat diubah di sini.</Text>
            </View>
            <PrimaryButton title={saving ? 'Menyimpan...' : 'Simpan perubahan'} icon="save" onPress={save} disabled={saving} style={{ marginTop: 18 }} />
          </Card>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.canvas },
  content: { padding: 16, paddingBottom: 32 },
  photoCard: { flexDirection: 'row', alignItems: 'center', gap: 14, marginBottom: 12 },
  photoPreview: { width: 72, height: 72, borderRadius: RADIUS.full, backgroundColor: COLORS.borderLight },
  photoPlaceholder: { width: 72, height: 72, borderRadius: RADIUS.full, backgroundColor: COLORS.borderLight, alignItems: 'center', justifyContent: 'center' },
  photoCopy: { flex: 1 },
  photoButton: { flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start', paddingVertical: 8 },
  photoButtonText: { fontFamily: FONTS.bodySemiBold, fontSize: 12, color: COLORS.crimsonDark },
  fieldWrap: { marginBottom: 13 },
  label: { fontFamily: FONTS.bodySemiBold, fontSize: 11, color: COLORS.textSubtle, marginBottom: 5 },
  input: { minHeight: 46, borderWidth: 1, borderColor: COLORS.borderDefault, borderRadius: RADIUS.md, paddingHorizontal: 12, color: COLORS.textDark, fontFamily: FONTS.bodyRegular, fontSize: 13, backgroundColor: COLORS.white },
  readOnlyField: { borderBottomWidth: 1, borderBottomColor: COLORS.borderLight, paddingBottom: 13, marginBottom: 16 },
  readOnlyValue: { fontFamily: FONTS.bodySemiBold, fontSize: 13, color: COLORS.textDark },
  helper: { fontFamily: FONTS.bodyRegular, fontSize: 10, lineHeight: 15, color: COLORS.textSubtle, marginTop: 4 },
  sectionTitle: { fontFamily: FONTS.displayBold, fontSize: 14, color: COLORS.textDark, marginTop: 2, marginBottom: 12 },
  body: { fontFamily: FONTS.bodyRegular, color: COLORS.textSubtle, fontSize: 12, lineHeight: 18 },
});
