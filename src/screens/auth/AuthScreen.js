import React, { useState } from 'react';
import {
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { MaterialCommunityIcons, MaterialIcons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useApp } from '../../context/AppContext';
import { COLORS, FONTS, RADIUS } from '../../theme/tokens';

const ROLES = [
  { id: 'buyer', label: 'Pembeli / Kolektor' },
  { id: 'seller', label: 'Seller Pro' },
];

const SOCIAL_OPTIONS = [
  { id: 'apple', label: 'Login with Apple', icon: 'apple', color: '#111111' },
  { id: 'google', label: 'Login with Google', icon: 'google', color: '#4285F4' },
  { id: 'facebook', label: 'Login with Facebook', icon: 'facebook', color: '#1877F2' },
];

export default function AuthScreen() {
  const { signIn, signUp } = useApp();
  const [mode, setMode] = useState('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [username, setUsername] = useState('');
  const [role, setRole] = useState('buyer');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  async function handleSubmit() {
    setMessage({ type: '', text: '' });
    if (!email.trim() || !password) {
      setMessage({ type: 'error', text: 'Email dan kata sandi wajib diisi.' });
      return;
    }

    if (mode === 'register' && (!fullName.trim() || !username.trim())) {
      setMessage({ type: 'error', text: 'Nama lengkap dan username wajib diisi.' });
      return;
    }

    setLoading(true);
    try {
      if (mode === 'login') {
        const res = await signIn({ email, password });
        if (res.error) setMessage({ type: 'error', text: res.error });
      } else {
        const res = await signUp({ email, password, fullName, username, role });
        if (res.error) {
          setMessage({ type: 'error', text: res.error });
        } else if (res.needsEmailConfirm) {
          setMessage({
            type: 'success',
            text: 'Pendaftaran berhasil! Cek email Anda untuk konfirmasi.',
          });
          setMode('login');
        }
      }
    } catch (error) {
      setMessage({
        type: 'error',
        text: error?.message || 'Terjadi kesalahan. Silakan coba lagi.',
      });
    } finally {
      setLoading(false);
    }
  }

  function showUnavailableMessage(provider) {
    setMessage({
      type: 'error',
      text: `Login ${provider} belum tersedia. Silakan gunakan email.`,
    });
  }

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.keyboardView}
      >
        <ScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={[
            styles.scrollContent,
            mode === 'login' && styles.loginScrollContent,
          ]}
        >
          <View style={styles.heroBanner}>
            <Image
              source={require('../../../assets/login-hero.png')}
              style={styles.heroBackground}
              resizeMode="contain"
              accessibilityLabel="Logo DutaKicks dan sneaker merah putih"
            />
          </View>

          {mode === 'register' ? (
            <View style={styles.intro}>
              <Text style={styles.title}>Create Account</Text>
              <Text style={styles.subtitle}>
                Buat akun untuk memulai perjalananmu di DutaKicks.
              </Text>
              <View style={styles.titleAccent} />
            </View>
          ) : null}

          <View style={[styles.form, mode === 'login' && styles.loginForm]}>
            {mode === 'register' ? (
              <>
                <Text style={styles.label}>Nama Lengkap</Text>
                <TextInput
                  value={fullName}
                  onChangeText={setFullName}
                  placeholder="Nama lengkap"
                  placeholderTextColor={COLORS.textSubtle}
                  style={styles.input}
                  autoCapitalize="words"
                  returnKeyType="next"
                />
                <Text style={styles.label}>Username</Text>
                <TextInput
                  value={username}
                  onChangeText={setUsername}
                  placeholder="@username"
                  autoCapitalize="none"
                  placeholderTextColor={COLORS.textSubtle}
                  style={styles.input}
                  returnKeyType="next"
                />
                <Text style={styles.label}>Pilih Peran Akun</Text>
                <View style={styles.roleRow}>
                  {ROLES.map((item) => {
                    const active = role === item.id;
                    return (
                      <TouchableOpacity
                        key={item.id}
                        onPress={() => setRole(item.id)}
                        style={[styles.roleButton, active && styles.roleButtonActive]}
                        accessibilityRole="button"
                        accessibilityState={{ selected: active }}
                      >
                        <Text style={[styles.roleText, active && styles.roleTextActive]}>
                          {item.label}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </>
            ) : null}

            <Text style={styles.label}>
              Email<Text style={styles.required}>*</Text>
            </Text>
            <View style={styles.inputWrap}>
              <MaterialIcons name="mail-outline" size={23} color={COLORS.textSubtle} />
              <TextInput
                value={email}
                onChangeText={setEmail}
                placeholder="Enter Email"
                keyboardType="email-address"
                autoCapitalize="none"
                autoComplete="email"
                placeholderTextColor="#9CA3AF"
                style={styles.inputText}
                returnKeyType="next"
              />
            </View>

            <View style={styles.passwordLabelRow}>
              <Text style={[styles.label, styles.passwordLabel]}>
                Password<Text style={styles.required}>*</Text>
              </Text>
              {mode === 'login' ? (
                <TouchableOpacity
                  onPress={() =>
                    setMessage({
                      type: 'error',
                      text: 'Fitur lupa kata sandi belum tersedia. Hubungi administrator.',
                    })
                  }
                  accessibilityRole="button"
                >
                  <Text style={styles.forgotText}>Forgot Password?</Text>
                </TouchableOpacity>
              ) : null}
            </View>
            <View style={styles.inputWrap}>
              <MaterialIcons name="lock-outline" size={23} color={COLORS.textSubtle} />
              <TextInput
                value={password}
                onChangeText={setPassword}
                placeholder="Enter Password"
                secureTextEntry={!showPass}
                autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                placeholderTextColor="#9CA3AF"
                style={styles.inputText}
                returnKeyType="done"
                onSubmitEditing={handleSubmit}
              />
              <TouchableOpacity
                onPress={() => setShowPass(!showPass)}
                hitSlop={8}
                accessibilityRole="button"
                accessibilityLabel={showPass ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
              >
                <MaterialIcons
                  name={showPass ? 'visibility-off' : 'visibility'}
                  size={23}
                  color={COLORS.textSubtle}
                />
              </TouchableOpacity>
            </View>

            {message.text ? (
              <View
                style={[
                  styles.messageBox,
                  message.type === 'error' ? styles.messageError : styles.messageSuccess,
                ]}
                accessibilityRole="alert"
              >
                <Text
                  style={[
                    styles.messageText,
                    { color: message.type === 'error' ? COLORS.crimsonDark : COLORS.emeraldDark },
                  ]}
                >
                  {message.text}
                </Text>
              </View>
            ) : null}

            <TouchableOpacity
              activeOpacity={0.85}
              disabled={loading}
              onPress={handleSubmit}
              style={[styles.primaryButton, loading && styles.buttonDisabled]}
              accessibilityRole="button"
            >
              <Text style={styles.primaryButtonText}>
                {loading
                  ? 'Memproses...'
                  : mode === 'login'
                    ? 'Login with Email'
                    : 'Daftar & Buat Profil'}
              </Text>
            </TouchableOpacity>
          </View>

          {mode === 'login' ? (
            <>
              <View style={styles.divider}>
                <View style={styles.dividerLine} />
                <Text style={styles.dividerText}>or</Text>
                <View style={styles.dividerLine} />
              </View>
              <View style={styles.socialButtons}>
                {SOCIAL_OPTIONS.map((option) => (
                  <TouchableOpacity
                    key={option.id}
                    onPress={() => showUnavailableMessage(option.label.replace('Login with ', ''))}
                    style={styles.socialButton}
                    accessibilityRole="button"
                  >
                    <MaterialCommunityIcons
                      name={option.icon}
                      size={24}
                      color={option.color}
                      style={styles.socialIcon}
                    />
                    <Text style={styles.socialText}>{option.label}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </>
          ) : null}

          <View style={styles.footer}>
            <View style={styles.registerRow}>
              <Text style={styles.registerPrompt}>
                {mode === 'login' ? 'Don’t have an account?' : 'Sudah punya akun?'}
              </Text>
              <TouchableOpacity
                onPress={() => {
                  setMode(mode === 'login' ? 'register' : 'login');
                  setMessage({ type: '', text: '' });
                }}
                accessibilityRole="button"
              >
                <Text style={styles.registerLink}>
                  {mode === 'login' ? 'Register' : 'Login'}
                </Text>
              </TouchableOpacity>
            </View>
            <Text style={styles.version}>Version 1.0.0</Text>
          </View>

          {mode === 'login' ? (
            <View style={styles.bottomDecoration}>
              <Image
                source={require('../../../assets/login-footer.png')}
                style={styles.bottomDecorationImage}
                resizeMode="contain"
                accessibilityLabel="Dekorasi gelombang merah dan hitam"
              />
            </View>
          ) : null}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.white },
  keyboardView: { flex: 1 },
  scrollContent: { paddingBottom: 22 },
  loginScrollContent: { paddingBottom: 0 },
  heroBanner: {
    width: '100%',
    aspectRatio: 1365 / 768,
    overflow: 'hidden',
    backgroundColor: COLORS.white,
  },
  heroBackground: {
    width: '100%',
    height: '100%',
  },
  intro: { paddingHorizontal: 23, marginBottom: 20 },
  title: {
    color: COLORS.textDark,
    fontFamily: FONTS.displayExtraBold,
    fontSize: 32,
    lineHeight: 40,
    letterSpacing: -0.8,
  },
  subtitle: {
    color: COLORS.textSubtle,
    fontFamily: FONTS.bodySemiBold,
    fontSize: 14,
    lineHeight: 20,
    marginTop: 4,
  },
  titleAccent: {
    width: 44,
    height: 4,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.crimson,
    marginTop: 11,
  },
  form: { paddingHorizontal: 23 },
  loginForm: { marginTop: 8 },
  label: {
    color: COLORS.textDark,
    fontFamily: FONTS.displayBold,
    fontSize: 14,
    marginBottom: 7,
  },
  required: { color: COLORS.crimson, fontSize: 15 },
  inputWrap: {
    height: 48,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: '#D9D9DE',
    borderRadius: 14,
    backgroundColor: COLORS.white,
  },
  inputText: {
    flex: 1,
    height: '100%',
    color: COLORS.textDark,
    fontFamily: FONTS.bodyRegular,
    fontSize: 14,
  },
  input: {
    height: 46,
    paddingHorizontal: 13,
    borderWidth: 1,
    borderColor: '#D9D9DE',
    borderRadius: 14,
    color: COLORS.textDark,
    fontFamily: FONTS.bodyRegular,
    fontSize: 14,
    marginBottom: 8,
  },
  passwordLabelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 17,
    marginBottom: 7,
  },
  passwordLabel: { marginBottom: 0 },
  forgotText: {
    color: COLORS.crimsonDark,
    fontFamily: FONTS.displayBold,
    fontSize: 13,
  },
  primaryButton: {
    height: 52,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.obsidian,
    borderRadius: 15,
    marginTop: 20,
  },
  buttonDisabled: { opacity: 0.55 },
  primaryButtonText: {
    color: COLORS.white,
    fontFamily: FONTS.displayBold,
    fontSize: 16,
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 23,
    marginTop: 16,
    marginBottom: 15,
  },
  dividerLine: { flex: 1, height: 1, backgroundColor: '#D9D9DE' },
  dividerText: {
    color: COLORS.textDark,
    fontFamily: FONTS.bodyMedium,
    fontSize: 13,
  },
  socialButtons: { paddingHorizontal: 23, gap: 8 },
  socialButton: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#D9D9DE',
    borderRadius: 14,
    backgroundColor: COLORS.white,
  },
  socialIcon: { marginRight: 13 },
  socialText: {
    color: COLORS.textDark,
    fontFamily: FONTS.displayBold,
    fontSize: 14,
  },
  footer: { alignItems: 'center', marginTop: 21, paddingHorizontal: 20 },
  bottomDecoration: {
    height: 130,
    marginTop: 8,
    overflow: 'hidden',
    position: 'relative',
  },
  bottomDecorationImage: {
    position: 'absolute',
    left: 0,
    bottom: 0,
    width: '100%',
    aspectRatio: 2,
  },
  registerRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  registerPrompt: {
    color: COLORS.textSubtle,
    fontFamily: FONTS.bodySemiBold,
    fontSize: 14,
  },
  registerLink: {
    color: COLORS.crimsonDark,
    fontFamily: FONTS.displayBold,
    fontSize: 14,
  },
  version: {
    color: '#92939A',
    fontFamily: FONTS.bodyRegular,
    fontSize: 12,
    marginTop: 17,
  },
  roleRow: { flexDirection: 'row', gap: 8, marginBottom: 12 },
  roleButton: {
    flex: 1,
    minHeight: 40,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 7,
    borderWidth: 1,
    borderColor: '#D9D9DE',
    borderRadius: 12,
  },
  roleButtonActive: { backgroundColor: COLORS.obsidian, borderColor: COLORS.obsidian },
  roleText: {
    color: COLORS.textDark,
    fontFamily: FONTS.bodySemiBold,
    fontSize: 11,
    textAlign: 'center',
  },
  roleTextActive: { color: COLORS.white },
  messageBox: { padding: 10, borderRadius: RADIUS.md, marginTop: 12 },
  messageError: { backgroundColor: COLORS.crimsonSoft },
  messageSuccess: { backgroundColor: COLORS.emeraldSoft },
  messageText: { fontFamily: FONTS.bodySemiBold, fontSize: 11, lineHeight: 16 },
});
