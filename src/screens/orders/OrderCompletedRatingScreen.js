import React, { useState } from 'react';
import {
  Alert,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { Badge, Card, HeaderBar, OutlineButton, PriceText, PrimaryButton } from '../../components/UI';
import { useApp } from '../../context/AppContext';
import { COLORS, FONTS, RADIUS } from '../../theme/tokens';

const POSITIVE_TAGS = [
  'Pengiriman cepat',
  'Packing sangat rapi',
  'Barang sesuai deskripsi',
  'Respons penjual ramah',
  'Harga sesuai',
];

export default function OrderCompletedRatingScreen({ navigation }) {
  const { activeOrder, submitReview, expPoints } = useApp();
  const [rating, setRating] = useState(5);
  const [selectedTags, setSelectedTags] = useState(['Pengiriman cepat', 'Barang sesuai deskripsi']);
  const [comment, setComment] = useState('Sepatu mulus BNIB, segel NFC & box aman!');
  const [submitted, setSubmitted] = useState(false);
  const [reviewSuccessOpen, setReviewSuccessOpen] = useState(false);
  const [reviewWasDemo, setReviewWasDemo] = useState(false);

  function toggleTag(tag) {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  }

  async function handleSend() {
    const result = await submitReview({ rating, tags: selectedTags, comment });
    if (result?.error) {
      Alert.alert('Ulasan belum terkirim', result.error);
      return;
    }
    setReviewWasDemo(Boolean(result?.demo));
    setSubmitted(true);
    setReviewSuccessOpen(true);
  }

  return (
    <View style={styles.container}>
      <HeaderBar
        title="Transaksi Selesai"
        subtitle={`${activeOrder.orderCode} | EXP: ${expPoints}`}
        onBack={() => navigation.goBack()}
      />

      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
        <Card>
          <Badge label="SELESAI & DIVERIFIKASI" variant="emerald" icon="verified" />
          <Text style={[styles.title, { marginTop: 8 }]}>Transaksi berhasil diselesaikan.</Text>
          <Text style={styles.metaText}>
            Dana escrow telah dicairkan ke penjual {activeOrder.sellerHandle}.
          </Text>
          <View style={styles.escrowRow}>
            <Text style={styles.metaText}>Total Nominal Terlepas</Text>
            <PriceText value={activeOrder.price} style={{ fontSize: 16, color: COLORS.emerald }} />
          </View>
          <OutlineButton
            title="Lihat Bukti Sertifikat Kriptografis"
            icon="qr-code-2"
            onPress={() => navigation.navigate('PesananTab', { screen: 'SertifikatDigital', initial: false })}
            style={{ marginTop: 10 }}
          />
        </Card>

        <Card style={{ marginTop: 14 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <Text style={styles.title}>Beri Ulasan Penjual</Text>
            <Badge label="Poin +50 EXP" variant="crimson" icon="stars" />
          </View>
          <Text style={styles.metaText}>Bagikan pengalaman transaksi bersama {activeOrder.sellerHandle}</Text>

          <View style={styles.starsRow}>
            {[1, 2, 3, 4, 5].map((num) => (
              <TouchableOpacity key={num} onPress={() => setRating(num)}>
                <MaterialIcons
                  name={num <= rating ? 'star' : 'star-border'}
                  size={34}
                  color={num <= rating ? COLORS.amber : COLORS.outline}
                />
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.label}>Poin Positif Transaksi:</Text>
          <View style={styles.tagsWrap}>
            {POSITIVE_TAGS.map((tag) => {
              const active = selectedTags.includes(tag);
              return (
                <TouchableOpacity
                  key={tag}
                  onPress={() => toggleTag(tag)}
                  style={[styles.tagChip, active && styles.tagChipActive]}
                >
                  <Text style={[styles.tagText, active && { color: COLORS.white }]}>{tag}</Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <Text style={[styles.label, { marginTop: 12 }]}>Tulis Ulasan Detail:</Text>
          <TextInput
            value={comment}
            onChangeText={setComment}
            multiline
            style={styles.textArea}
          />

          <PrimaryButton
            title={submitted ? 'Ulasan berhasil dikirim' : 'Kirim ulasan dan dapatkan 50 EXP'}
            disabled={submitted}
            onPress={handleSend}
            style={{ marginTop: 14 }}
          />
        </Card>
      </ScrollView>

      <Modal visible={reviewSuccessOpen} transparent animationType="fade" onRequestClose={() => setReviewSuccessOpen(false)}>
        <View style={styles.modalBackdrop}>
          <Card style={styles.modalCard}>
            <View style={styles.successIcon}>
              <MaterialIcons name="check" size={28} color={COLORS.emeraldDark} />
            </View>
            <Text style={[styles.title, { textAlign: 'center', marginTop: 12 }]}>Ulasan berhasil dikirim</Text>
            <Text style={[styles.metaText, { textAlign: 'center', marginTop: 5 }]}>
              {reviewWasDemo
                ? 'Mode demo: 50 EXP hanya tersimpan selama sesi ini.'
                : '50 EXP sudah ditambahkan ke profil Anda.'}
            </Text>
            <PrimaryButton title="Selesai" onPress={() => setReviewSuccessOpen(false)} style={{ marginTop: 16 }} />
          </Card>
        </View>
      </Modal>

    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.canvas },
  title: { fontFamily: FONTS.displayBold, fontSize: 15, color: COLORS.textDark },
  metaText: { fontFamily: FONTS.bodyRegular, fontSize: 12, color: COLORS.textSubtle, marginTop: 2 },
  escrowRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: COLORS.canvas,
    padding: 10,
    borderRadius: RADIUS.md,
    marginTop: 10,
  },
  starsRow: { flexDirection: 'row', gap: 8, marginVertical: 14, justifyContent: 'center' },
  label: { fontFamily: FONTS.displayBold, fontSize: 12, color: COLORS.textDark, marginBottom: 8 },
  tagsWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  tagChip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    borderColor: COLORS.borderDefault,
    backgroundColor: COLORS.white,
  },
  tagChipActive: { backgroundColor: COLORS.obsidian, borderColor: COLORS.obsidian },
  tagText: { fontFamily: FONTS.bodySemiBold, fontSize: 11, color: COLORS.textDark },
  textArea: {
    borderWidth: 1,
    borderColor: COLORS.borderDefault,
    borderRadius: RADIUS.md,
    padding: 10,
    minHeight: 74,
    fontFamily: FONTS.bodyRegular,
    fontSize: 13,
    textAlignVertical: 'top',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'center',
    padding: 24,
  },
  modalCard: { padding: 20 },
  successIcon: { width: 52, height: 52, borderRadius: RADIUS.full, alignSelf: 'center', alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.emeraldSoft },
});
