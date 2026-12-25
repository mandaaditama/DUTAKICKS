import React from 'react';
import { Image, ScrollView, StyleSheet, Text, TouchableOpacity, useWindowDimensions, View } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { HeaderBar } from '../../components/UI';
import { COLORS, FONTS } from '../../theme/tokens';

const HERO_SHOE_IMAGES = [
  'https://lh3.googleusercontent.com/aida-public/AB6AXuBpyr42CMofghRkTbuLykl9J8Reo_iMeEjAcx-krdFNVNpSqJT_iyV_j6sXZmdttqMSlnSB1xjPAmjL2it3x2XTL-7pcB4M18cFbi9C1FadFRwVVxlUCL3q1lgPeHEtnDshJvS8iMuyD5UQfJ_H_PpdGimBoejXbmNOJe1sqgva7VEYZvsykD0LV0Zp2P-ivIfTre-I1Yj2ru1_QloNIaCDfnk0oHSq5pZKEXJCwWxuZHs0JHQhbbTWLg',
  'https://lh3.googleusercontent.com/aida-public/AB6AXuB6ot1Zp0ItNNVVunDLS1Ex-T-z-S2-kSy__AMoN1oyNTUdSzFUWQmdswldPOBIV6CEE7nLYzABWYYI3dirElva7SCQ1alRXsRd8f0zLC6Z67OEhbEzqVb_sYVntwC83idejJCJb5wopp3f2aM721QLiegUFOixmUGSqb4qUjz5J0KGRCBT75LHJZgnEpm3p-Q4I9mdJ9Bae4uMFCfzZB7lk5FyFTgyptXBlQbPRJI1',
];

const SELLING_STEPS = [
  {
    image: require('../../../assets/seller-step-create-listing.png'),
    title: 'Buat Iklan',
  },
  {
    image: require('../../../assets/seller-step-ship-hub.png'),
    title: 'Kirim ke Pusat',
  },
  {
    image: require('../../../assets/seller-step-authentication.png'),
    title: 'Cek Keaslian',
  },
  {
    image: require('../../../assets/seller-step-ship-buyer.png'),
    title: 'Kirim ke Pembeli',
  },
  {
    image: require('../../../assets/seller-step-earnings.png'),
    title: 'Terima Hasil',
  },
];

export default function SellerHomeScreen({ navigation }) {
  const { width } = useWindowDimensions();
  const isWideScreen = width >= 768;

  return (
    <View style={styles.container}>
      <HeaderBar title="DutaKicks" showBrandMark={false} />
      <ScrollView
        contentContainerStyle={[styles.content, isWideScreen && styles.contentWide]}
        showsVerticalScrollIndicator={false}
      >
        <View style={[styles.hero, isWideScreen && styles.heroWide]}>
          <View style={[styles.heroArt, isWideScreen && styles.heroArtWide]}>
            <Image
              source={{ uri: HERO_SHOE_IMAGES[0] }}
              style={[styles.heroShoeImage, isWideScreen && styles.heroShoeImageWide, styles.heroShoeBack]}
              resizeMode="contain"
            />
            <Image
              source={{ uri: HERO_SHOE_IMAGES[1] }}
              style={[styles.heroShoeImage, isWideScreen && styles.heroShoeImageWide, styles.heroShoeFront]}
              resizeMode="contain"
            />
          </View>
          <View style={[styles.heroCopy, isWideScreen && styles.heroCopyWide]}>
            <Text style={[styles.heroTitle, isWideScreen && styles.heroTitleWide]}>
              Jual Bersama Kami dalam 5 Langkah Mudah!
            </Text>
            <Text style={[styles.heroDescription, isWideScreen && styles.heroDescriptionWide]}>
              Barang autentik, proses jual lebih mudah. Kami membantu penjualan, hasilnya untukmu.
            </Text>
          </View>
        </View>

        <View style={[styles.stepsCarousel, isWideScreen && styles.stepsCarouselWide]}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={[styles.stepCards, isWideScreen && styles.stepCardsWide]}
          >
            {SELLING_STEPS.map((step) => (
              <View key={step.title} style={[styles.stepCard, isWideScreen && styles.stepCardWide]}>
                <Image
                  source={step.image}
                  style={[styles.stepImage, isWideScreen && styles.stepImageWide]}
                  resizeMode="cover"
                />
                <Text style={[styles.stepTitle, isWideScreen && styles.stepTitleWide]} numberOfLines={1}>
                  {step.title}
                </Text>
              </View>
            ))}
          </ScrollView>
        </View>

        <TouchableOpacity
          onPress={() => navigation.navigate('SellerFormPasangJual')}
          style={[styles.sellingCard, isWideScreen && styles.sellingCardWide]}
          activeOpacity={0.85}
          accessibilityRole="button"
          accessibilityLabel="Pasang jual sepatu"
        >
          <View style={[styles.sellingIcon, isWideScreen && styles.sellingIconWide]}>
            <MaterialIcons name="sell" size={25} color={COLORS.crimsonDark} />
          </View>
          <View style={styles.sellingCopy}>
            <Text style={[styles.sellingTitle, isWideScreen && styles.sellingTitleWide]}>
              Pasang Jual
            </Text>
            <Text style={[styles.sellingDescription, isWideScreen && styles.sellingDescriptionWide]}>
              Jual sepatu melalui aplikasi kami. Tentukan harga dan terima hasil penjualan.
            </Text>
          </View>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.white },
  content: { paddingBottom: 24 },
  contentWide: { width: '100%', maxWidth: 1200, alignSelf: 'center', paddingBottom: 40 },
  hero: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 250,
    paddingHorizontal: 20,
    paddingVertical: 28,
    backgroundColor: '#F6F6F6',
  },
  heroWide: {
    minHeight: 340,
    paddingHorizontal: 56,
    paddingVertical: 40,
  },
  heroArt: { width: '48%', height: 170, justifyContent: 'center' },
  heroArtWide: { width: '44%', height: 250 },
  heroShoeImage: {
    position: 'absolute',
    width: 138,
    height: 115,
  },
  heroShoeImageWide: { width: 230, height: 190 },
  heroShoeBack: { top: 4, left: -12, transform: [{ rotate: '-9deg' }] },
  heroShoeFront: { right: -4, bottom: 1, transform: [{ rotate: '8deg' }] },
  heroCopy: { flex: 1, paddingLeft: 8 },
  heroCopyWide: { maxWidth: 560, paddingLeft: 24 },
  heroTitle: { fontFamily: FONTS.displayBold, fontSize: 20, lineHeight: 26, color: COLORS.textDark },
  heroTitleWide: { fontSize: 38, lineHeight: 48 },
  heroDescription: {
    marginTop: 10,
    fontFamily: FONTS.bodyRegular,
    fontSize: 13,
    lineHeight: 19,
    color: COLORS.textSubtle,
  },
  heroDescriptionWide: { fontSize: 17, lineHeight: 26 },
  stepsCarousel: {
    alignSelf: 'center',
    width: '100%',
    maxWidth: 400,
    marginBottom: 20,
    paddingVertical: 14,
    backgroundColor: '#F6F6F6',
  },
  stepsCarouselWide: { maxWidth: 1080, marginTop: 24, marginBottom: 32, paddingVertical: 22 },
  stepCards: { gap: 10, paddingHorizontal: 14 },
  stepCardsWide: { gap: 20, paddingHorizontal: 28 },
  stepCard: {
    width: 112,
    minHeight: 106,
    alignItems: 'center',
    gap: 6,
  },
  stepCardWide: { width: 172, minHeight: 150, gap: 10 },
  stepImage: {
    width: 108,
    height: 82,
    borderRadius: 8,
    overflow: 'hidden',
  },
  stepImageWide: { width: 164, height: 118, borderRadius: 12 },
  stepTitle: {
    width: '100%',
    fontFamily: FONTS.displaySemiBold,
    fontSize: 11,
    lineHeight: 14,
    color: COLORS.textDark,
    textAlign: 'center',
  },
  stepTitleWide: { fontSize: 14, lineHeight: 18 },
  sellingCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    padding: 18,
    marginHorizontal: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: COLORS.borderDefault,
    borderRadius: 18,
    backgroundColor: COLORS.white,
  },
  sellingCardWide: {
    width: '80%',
    maxWidth: 900,
    alignSelf: 'center',
    marginHorizontal: 0,
    marginBottom: 24,
    padding: 26,
  },
  sellingIcon: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 14,
    backgroundColor: COLORS.crimsonSoft,
  },
  sellingIconWide: { width: 60, height: 60 },
  sellingCopy: { flex: 1 },
  sellingTitle: { fontFamily: FONTS.displaySemiBold, fontSize: 16, color: COLORS.textDark },
  sellingTitleWide: { fontSize: 20 },
  sellingDescription: {
    marginTop: 5,
    fontFamily: FONTS.bodyRegular,
    fontSize: 13,
    lineHeight: 19,
    color: COLORS.textSubtle,
  },
  sellingDescriptionWide: { fontSize: 15, lineHeight: 23 },
});
