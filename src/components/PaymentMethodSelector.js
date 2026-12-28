import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { PAYMENT_METHODS } from '../data/paymentMethods';
import { COLORS, FONTS, RADIUS } from '../theme/tokens';

export default function PaymentMethodSelector({ value, onChange }) {
  const [bankSearch, setBankSearch] = useState('');
  const [bankListOpen, setBankListOpen] = useState(false);
  const normalizedSearch = bankSearch.trim().toLowerCase();
  const banks = PAYMENT_METHODS.filter((method) => method.group === 'Bank'
    && `${method.bankName} ${method.label}`.toLowerCase().includes(normalizedSearch));
  const wallets = PAYMENT_METHODS.filter((method) => method.group === 'E-wallet');

  function renderWallet(method) {
    const selected = value === method.id;
    return (
      <TouchableOpacity
        key={method.id}
        onPress={() => onChange(method.id)}
        style={[styles.option, selected && styles.optionSelected]}
        accessibilityRole="radio"
        accessibilityState={{ selected }}
      >
        <MaterialIcons name={method.icon} size={18} color={selected ? COLORS.white : COLORS.textDark} />
        <Text style={[styles.optionLabel, selected && styles.optionLabelSelected]} numberOfLines={1}>{method.label}</Text>
        <MaterialIcons name={selected ? 'radio-button-checked' : 'radio-button-unchecked'} size={17} color={selected ? COLORS.white : COLORS.textSubtle} />
      </TouchableOpacity>
    );
  }

  return (
    <View>
      <Text style={styles.groupTitle}>Rekening Bank</Text>
      {bankListOpen ? (
        <View style={styles.searchWrap}>
          <MaterialIcons name="search" size={19} color={COLORS.textSubtle} />
          <TextInput
            value={bankSearch}
            onChangeText={setBankSearch}
            placeholder="Cari nama bank"
            placeholderTextColor={COLORS.textSubtle}
            style={styles.searchInput}
            returnKeyType="search"
            accessibilityLabel="Cari nama bank"
            autoFocus
          />
          {bankSearch ? (
            <TouchableOpacity onPress={() => setBankSearch('')} accessibilityRole="button" accessibilityLabel="Hapus pencarian bank">
              <MaterialIcons name="close" size={18} color={COLORS.textSubtle} />
            </TouchableOpacity>
          ) : null}
        </View>
      ) : (
        <TouchableOpacity
          activeOpacity={0.75}
          onPress={() => { setBankSearch(''); setBankListOpen(true); }}
          style={styles.searchWrap}
          accessibilityRole="button"
          accessibilityLabel="Cari nama bank"
        >
          <MaterialIcons name="search" size={19} color={COLORS.textSubtle} />
          <Text style={styles.searchInput}>Cari nama bank</Text>
        </TouchableOpacity>
      )}
      {bankListOpen ? (
        <ScrollView keyboardShouldPersistTaps="handled" style={styles.bankList} nestedScrollEnabled>
          {banks.length ? banks.map((method, index) => (
            <TouchableOpacity
              key={method.id}
              onPress={() => { onChange(method.id); setBankListOpen(false); setBankSearch(''); }}
              style={[styles.bankNameRow, index === banks.length - 1 && styles.bankNameRowLast]}
              accessibilityRole="button"
              accessibilityLabel={`Pilih ${method.bankName}`}
            >
              <Text style={styles.bankName}>{method.bankName}</Text>
            </TouchableOpacity>
          )) : <Text style={styles.noResults}>Bank tidak ditemukan.</Text>}
        </ScrollView>
      ) : null}

      <Text style={[styles.groupTitle, styles.walletTitle]}>E-wallet</Text>
      <View style={styles.grid}>{wallets.map(renderWallet)}</View>

    </View>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  groupTitle: { fontFamily: FONTS.displayBold, fontSize: 13, color: COLORS.textDark, marginBottom: 8 },
  walletTitle: { marginTop: 18 },
  searchWrap: { minHeight: 42, flexDirection: 'row', alignItems: 'center', gap: 8, borderWidth: 1, borderColor: COLORS.borderDefault, borderRadius: RADIUS.md, paddingHorizontal: 10, marginBottom: 9, backgroundColor: COLORS.white },
  searchInput: { flex: 1, paddingVertical: 7, color: COLORS.textDark, fontFamily: FONTS.bodyRegular, fontSize: 12 },
  noResults: { color: COLORS.textSubtle, fontFamily: FONTS.bodyRegular, fontSize: 11, paddingVertical: 8 },
  bankList: { maxHeight: 260, borderWidth: 1, borderColor: COLORS.borderDefault, borderRadius: RADIUS.md, overflow: 'hidden', backgroundColor: COLORS.white },
  bankNameRow: { minHeight: 48, justifyContent: 'center', paddingHorizontal: 12, borderBottomWidth: 1, borderBottomColor: COLORS.borderLight },
  bankNameRowLast: { borderBottomWidth: 0 },
  bankName: { fontFamily: FONTS.bodyMedium, fontSize: 16, color: '#111111' },
  option: { width: '48%', minHeight: 46, flexDirection: 'row', alignItems: 'center', gap: 7, paddingHorizontal: 9, paddingVertical: 8, borderWidth: 1, borderColor: COLORS.borderDefault, borderRadius: RADIUS.md, backgroundColor: COLORS.white },
  optionSelected: { backgroundColor: COLORS.obsidian, borderColor: COLORS.obsidian },
  optionLabel: { flex: 1, fontFamily: FONTS.bodySemiBold, fontSize: 10, color: COLORS.textDark },
  optionLabelSelected: { color: COLORS.white },
});
