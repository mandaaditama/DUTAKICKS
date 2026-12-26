import React from 'react';
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS, FONTS, RADIUS, SHADOWS, formatRp } from '../theme/tokens';

export function HeaderBar({
  title,
  subtitle,
  onBack,
  rightIcon,
  onRightPress,
  rightBadge,
  dark = false,
  showBrandMark = true,
}) {
  return (
    <SafeAreaView
      edges={['top']}
      style={[
        styles.headerWrap,
        dark && { backgroundColor: COLORS.obsidian, borderBottomColor: '#222' },
      ]}
    >
      <View style={styles.headerRow}>
        <View style={styles.headerLeft}>
          {onBack ? (
            <TouchableOpacity
              onPress={onBack}
              style={[styles.iconBtn, dark && { backgroundColor: '#222' }]}
              hitSlop={8}
            >
              <MaterialIcons
                name="arrow-back"
                size={20}
                color={dark ? COLORS.white : COLORS.textDark}
              />
            </TouchableOpacity>
          ) : showBrandMark ? (
            <View style={styles.brandDot}>
              <Text style={styles.brandDotText}>DK</Text>
            </View>
          ) : null}
          <View style={{ flex: 1 }}>
            <Text
              numberOfLines={1}
              style={[styles.headerTitle, dark && { color: COLORS.white }]}
            >
              {title}
            </Text>
            {subtitle ? (
              <Text
                numberOfLines={1}
                style={[styles.headerSub, dark && { color: '#9CA3AF' }]}
              >
                {subtitle}
              </Text>
            ) : null}
          </View>
        </View>
        <View style={styles.headerRight}>
          {rightBadge}
          {rightIcon ? (
            <TouchableOpacity
              onPress={onRightPress}
              style={[styles.iconBtn, dark && { backgroundColor: '#222' }]}
              hitSlop={8}
            >
              <MaterialIcons
                name={rightIcon}
                size={20}
                color={dark ? COLORS.white : COLORS.textDark}
              />
            </TouchableOpacity>
          ) : null}
        </View>
      </View>
    </SafeAreaView>
  );
}

export function Card({ children, style }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

export function Badge({ label, variant = 'neutral', icon }) {
  const palette = {
    emerald: { bg: COLORS.emeraldSoft, text: COLORS.emeraldDark, icon: COLORS.emerald },
    crimson: { bg: COLORS.crimsonSoft, text: COLORS.crimsonDark, icon: COLORS.crimson },
    obsidian: { bg: COLORS.obsidian, text: COLORS.white, icon: COLORS.white },
    amber: { bg: COLORS.amberSoft, text: '#92400E', icon: COLORS.amber },
    neutral: { bg: COLORS.borderLight, text: COLORS.textSubtle, icon: COLORS.textSubtle },
  }[variant] || { bg: COLORS.borderLight, text: COLORS.textSubtle };

  return (
    <View style={[styles.badge, { backgroundColor: palette.bg }]}>
      {icon ? (
        <MaterialIcons name={icon} size={12} color={palette.icon} style={{ marginRight: 4 }} />
      ) : null}
      <Text style={[styles.badgeText, { color: palette.text }]}>{label}</Text>
    </View>
  );
}

export function PrimaryButton({ title, onPress, icon, style, disabled, variant = 'obsidian' }) {
  const bg =
    variant === 'crimson'
      ? COLORS.crimson
      : variant === 'emerald'
      ? COLORS.emerald
      : COLORS.obsidian;

  return (
    <TouchableOpacity
      activeOpacity={0.85}
      disabled={disabled}
      onPress={onPress}
      style={[
        styles.btnPrimary,
        { backgroundColor: bg },
        disabled && { opacity: 0.45 },
        style,
      ]}
    >
      {icon ? (
        <MaterialIcons name={icon} size={18} color={COLORS.white} style={{ marginRight: 8 }} />
      ) : null}
      <Text style={styles.btnPrimaryText}>{title}</Text>
    </TouchableOpacity>
  );
}

export function OutlineButton({ title, onPress, icon, style, disabled }) {
  return (
    <TouchableOpacity
      activeOpacity={0.8}
      disabled={disabled}
      onPress={onPress}
      style={[styles.btnOutline, disabled && { opacity: 0.45 }, style]}
    >
      {icon ? (
        <MaterialIcons name={icon} size={17} color={COLORS.textDark} style={{ marginRight: 6 }} />
      ) : null}
      <Text style={styles.btnOutlineText}>{title}</Text>
    </TouchableOpacity>
  );
}

export function PriceText({ value, style }) {
  return (
    <Text style={[styles.priceText, style]}>
      {formatRp(value)}
    </Text>
  );
}

const styles = StyleSheet.create({
  headerWrap: {
    backgroundColor: COLORS.white,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderDefault,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 10,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  brandDot: {
    width: 34,
    height: 34,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.obsidian,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandDotText: {
    color: COLORS.white,
    fontFamily: FONTS.displayExtraBold,
    fontSize: 13,
    letterSpacing: 0.5,
  },
  headerTitle: {
    fontFamily: FONTS.displayBold,
    fontSize: 16,
    color: COLORS.textDark,
  },
  headerSub: {
    fontFamily: FONTS.bodyRegular,
    fontSize: 11,
    color: COLORS.textSubtle,
  },
  iconBtn: {
    width: 36,
    height: 36,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.canvas,
    alignItems: 'center',
    justifyContent: 'center',
  },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.borderDefault,
    padding: 14,
    ...SHADOWS.level1,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
    alignSelf: 'flex-start',
  },
  badgeText: {
    fontFamily: FONTS.bodySemiBold,
    fontSize: 10,
    letterSpacing: 0.3,
  },
  btnPrimary: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    paddingHorizontal: 18,
    borderRadius: RADIUS.lg,
  },
  btnPrimaryText: {
    color: COLORS.white,
    fontFamily: FONTS.displayBold,
    fontSize: 14,
  },
  btnOutline: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.borderDefault,
    backgroundColor: COLORS.white,
  },
  btnOutlineText: {
    color: COLORS.textDark,
    fontFamily: FONTS.displaySemiBold,
    fontSize: 13,
  },
  priceText: {
    fontVariant: ['tabular-nums'],
    fontFamily: FONTS.displayExtraBold,
    color: COLORS.textDark,
  },
});
