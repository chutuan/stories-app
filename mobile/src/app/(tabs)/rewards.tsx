import { VipCard } from '@/store/vip';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import type { LayoutChangeEvent } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  FontSize,
  FontWeight,
  Gradients,
  Layout,
  LineHeight,
  Palette,
  Radius,
  Shadow,
  Spacing,
  Typography,
} from '@/constants/theme';
import { AboutLinks } from '@/components/about-links';
import { useAdsAllowed, showRewarded } from '@/lib/ads';
import { formatCoins, plural } from '@/lib/format';
import { CONTENT_MAX_WIDTH, useResponsive } from '@/lib/responsive';
import { AD_REWARD, READING_MILESTONES, useRewards } from '@/store/rewards';
import { COIN_PER_CHAPTER, useWallet } from '@/store/wallet';

/**
 * TRANG PHẦN THƯỞNG.
 *
 * Provider được bọc NGAY TRONG màn này (không đụng `_layout.tsx`), nên toàn bộ
 * số liệu nhiệm vụ chỉ sống cùng tab "Phần thưởng"; xu vẫn đi qua ví chung.
 */

/* ------------------------------------------------------------------ */
/* THANH MỐC DÙNG CHUNG                                                */
/* ------------------------------------------------------------------ */

/** Cửa sổ rộng từ chừng này (iPad 12,9"/13" dọc, mọi iPad xoay ngang) thì chia hai cột thẻ,
 *  mỗi cột ~470pt — vừa đủ cho thanh 4 mốc thời gian đọc. */
const REWARDS_SPLIT_MIN = 960;
const REWARDS_SPLIT_MAX_WIDTH = 1040;
/** bề rộng 1 ô mốc (vòng tròn + nhãn dưới) */
const CELL_WIDTH = 56;
/** đường kính vòng tròn mốc */
const NODE_SIZE = 38;
/** độ dày đường ray */
const RAIL_HEIGHT = 6;

type TrackTone = 'accent';
type NodeState = 'done' | 'ready' | 'todo';

const TRACK_TONES = {
  accent: {
    solid: Palette.accentDeep,
    on: Palette.onAccent,
    deep: Palette.accentDeep,
    fill: Gradients.accent,
  },
} as const;

interface TrackItem {
  key: string;
  /** chữ trong vòng tròn khi chưa hoàn thành, vd '+15' */
  value: string;
  /** nhãn dưới vòng tròn, vd '10 phút' */
  label: string;
  state: NodeState;
  onPress?: () => void;
}

interface MilestoneTrackProps {
  items: TrackItem[];
  /** vị trí tiến trình tính theo CHỈ SỐ MỐC (0 = mốc đầu, n-1 = mốc cuối) */
  position: number;
  tone: TrackTone;
}

/**
 * Thanh ngang nối các mốc: đường ray xám + phần đã đạt tô gradient + vòng tròn.
 * Toạ độ tâm mốc tính từ bề rộng đo được, nên co giãn theo mọi khổ máy.
 */
function MilestoneTrack({ items, position, tone }: MilestoneTrackProps) {
  const [width, setWidth] = useState(0);
  const colors = TRACK_TONES[tone];

  const onLayout = useCallback((e: LayoutChangeEvent) => {
    setWidth(e.nativeEvent.layout.width);
  }, []);

  /** bề rộng phần ray đã tô, tính từ tâm mốc đầu tiên */
  const fillWidth = useMemo(() => {
    if (width <= 0 || items.length < 2) return 0;
    const step = (width - CELL_WIDTH) / (items.length - 1);
    const clamped = Math.max(0, Math.min(items.length - 1, position));
    return clamped * step;
  }, [width, items.length, position]);

  return (
    <View style={styles.track} onLayout={onLayout}>
      <View style={styles.rail} />
      {fillWidth > 0 ? (
        <LinearGradient
          colors={colors.fill}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={[styles.railFill, { width: fillWidth }]}
        />
      ) : null}

      <View style={styles.trackCells}>
        {items.map((item) => {
          const done = item.state === 'done';
          const ready = item.state === 'ready';
          const nodeStyle = done
            ? { backgroundColor: colors.solid, borderColor: colors.solid, borderWidth: 2 }
            : ready
              ? // nền ĐẶC (không phải màu mờ) để đường ray không lộ qua con số
                { backgroundColor: Palette.surface, borderColor: colors.deep, borderWidth: 2 }
              : {
                  backgroundColor: Palette.surfaceAlt,
                  borderColor: Palette.border,
                  borderWidth: StyleSheet.hairlineWidth,
                };

          const body = (
            <>
              <View style={[styles.node, nodeStyle]}>
                {done ? (
                  <Ionicons name="checkmark" size={18} color={colors.on} />
                ) : (
                  <Text
                    style={[styles.nodeValue, { color: ready ? colors.deep : Palette.faint }]}
                    numberOfLines={1}>
                    {item.value}
                  </Text>
                )}
              </View>
              <Text
                style={[
                  styles.nodeLabel,
                  (done || ready) && styles.nodeLabelActive,
                ]}
                numberOfLines={1}>
                {item.label}
              </Text>
            </>
          );

          if (item.onPress) {
            return (
              <Pressable
                key={item.key}
                onPress={item.onPress}
                accessibilityRole="button"
                accessibilityLabel={`Claim ${item.label} reward`}
                style={({ pressed }) => [styles.trackCell, pressed && styles.pressed]}>
                {body}
              </Pressable>
            );
          }

          return (
            <View key={item.key} style={styles.trackCell}>
              {body}
            </View>
          );
        })}
      </View>
    </View>
  );
}

/* ------------------------------------------------------------------ */
/* MÀN HÌNH                                                            */
/* ------------------------------------------------------------------ */

export default function RewardsScreen() {
  // RewardsProvider đã nằm ở app/_layout.tsx. Bọc thêm ở đây sẽ tạo SỔ CÁI THỨ
  // HAI độc lập với màn đọc/màn nghe, hai bên cùng ghi đè một khoá AsyncStorage
  // -> hạn mức lượt quảng cáo mỗi ngày mất tác dụng.
  return <RewardsContent />;
}

/** Vị trí tiến trình của thanh mốc thời gian đọc, theo chỉ số mốc. */
function readingPosition(minutes: number): number {
  const list = READING_MILESTONES;
  for (let i = 0; i < list.length - 1; i += 1) {
    const from = list[i].minutes;
    const to = list[i + 1].minutes;
    if (minutes < from) return 0;
    if (minutes < to) return i + (minutes - from) / (to - from);
  }
  return list.length - 1;
}

function RewardsContent() {
  const insets = useSafeAreaInsets();
  const { width } = useResponsive();
  const split = width >= REWARDS_SPLIT_MIN;
  const router = useRouter();
  const { coins } = useWallet();
  const {
    ready,
    streak, readingMinutes,
    readingClaimed,
    claimableReading,
    nextReading,
    claimReading,
    adsWatched,
    adsCoins,
    recordAdWatch,
  } = useRewards();

  const [message, setMessage] = useState<{ text: string; ok: boolean; at: number } | null>(null);
  const [watchingAd, setWatchingAd] = useState(false);

  /** Hiện thông báo ngắn rồi tự ẩn. */
  const notify = useCallback((text: string, ok: boolean) => {
    setMessage({ text, ok, at: Date.now() });
  }, []);

  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => setMessage(null), 3000);
    return () => clearTimeout(timer);
  }, [message]);

  // --- Mốc thời gian đọc ---
  const readingItems = useMemo<TrackItem[]>(
    () =>
      READING_MILESTONES.map((m) => {
        const claimed = readingClaimed.includes(m.minutes);
        const reached = readingMinutes >= m.minutes;
        const state: NodeState = claimed ? 'done' : reached ? 'ready' : 'todo';
        return {
          key: String(m.minutes),
          value: `+${m.coins}`,
          label: `${m.minutes} min`,
          state,
          onPress:
            state === 'ready'
              ? () => {
                  const got = claimReading(m.minutes);
                  if (got > 0) notify(`Nice! You earned +${formatCoins(got)}.`, true);
                }
              : undefined,
        };
      }),
    [readingClaimed, readingMinutes, claimReading, notify],
  );

  const onPrimaryPress = useCallback(() => {
    if (claimableReading) {
      const got = claimReading(claimableReading.minutes);
      if (got > 0) notify(`Nice! You earned +${formatCoins(got)}.`, true);
      return;
    }
    router.navigate('/');
  }, [claimableReading, claimReading, notify, router]);

  // --- Xem quảng cáo: không giới hạn lượt ---
  const onWatchAd = useCallback(async () => {
    if (watchingAd) return;
    setWatchingAd(true);
    try {
      const { rewarded, unavailable } = await showRewarded('rewards');

      // KHÔNG CHIẾU ĐƯỢC QUẢNG CÁO -> KHÔNG CẤP XU Ở ĐÂY.
      //
      // Bản 1.0(4)–(7) cấp +90 cả khi không có quảng cáo, để không ai bị kẹt (lỗi
      // Guideline 2.1(a) của bản 1.0(3)). Nhưng ở tab này không ai đang kẹt cả, và
      // thế là ai chặn quảng cáo cũng bấm liên tục lấy xu không. Việc chống kẹt giờ
      // nằm ở màn chương bị khoá: thiếu xu mà không có quảng cáo thì cấp bù vừa đủ
      // một chương (xem handleWatchAd trong reader và store/config).
      if (unavailable) {
        notify('No ad is available right now. Please try again later.', false);
        return;
      }
      if (!rewarded) {
        notify('You need to watch the whole ad to earn coins.', false);
        return;
      }
      const got = recordAdWatch();
      if (got > 0) notify(`Got +${formatCoins(got)} from the ad!`, true);
    } catch {
      notify('Could not load the ad, please try again later.', false);
    } finally {
      setWatchingAd(false);
    }
  }, [watchingAd, recordAdWatch, notify]);

  // --- Chữ phụ dưới nút lớn ---
  const readHint = nextReading
    ? `Read ${Math.max(1, nextReading.minutes - readingMinutes)} more min to get +${formatCoins(nextReading.coins)}`
    : "You've completed every reading milestone today";

  /* --- Mốc thời gian đọc --- */
  const milestonesCard = (
    <View style={styles.card}>
      <View style={styles.cardHead}>
        <View style={[styles.cardIcon, { backgroundColor: Palette.accentDim }]}>
          <Ionicons name="time" size={17} color={Palette.accentDeep} />
        </View>
        <View style={styles.cardHeadText}>
          <Text style={styles.cardTitle}>Reading milestones</Text>
          <Text style={styles.cardSub}>Earn coins as you read</Text>
        </View>
        <View style={styles.cardBadge}>
          <Text style={styles.cardBadgeText}>{readingMinutes} min</Text>
        </View>
      </View>

      <MilestoneTrack
        items={readingItems}
        position={readingPosition(readingMinutes)}
        tone="accent"
      />

      <Pressable
        onPress={onPrimaryPress}
        disabled={!ready}
        accessibilityRole="button"
        style={({ pressed }) => [
          styles.primaryWrap,
          !ready && styles.disabled,
          pressed && styles.pressed,
        ]}>
        <LinearGradient
          colors={Gradients.accent}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.primary}>
          <Ionicons
            name={claimableReading ? 'gift' : 'book'}
            size={18}
            color={Palette.onAccent}
          />
          <Text style={styles.primaryText}>
            {claimableReading ? `Get +${formatCoins(claimableReading.coins)}` : 'Read now'}
          </Text>
        </LinearGradient>
      </Pressable>

      <Text style={styles.primaryHint}>
        You&apos;ve read <Text style={styles.primaryHintStrong}>{readingMinutes} min</Text> today ·{' '}
        {readHint}
      </Text>
    </View>
  );

  /* --- Xem quảng cáo (không giới hạn) --- */
  const chaptersPerAd = Math.floor(AD_REWARD / COIN_PER_CHAPTER);
  const adsCard = !useAdsAllowed() ? null : (
    <View style={styles.card}>
      <View style={styles.cardHead}>
        <View style={[styles.cardIcon, { backgroundColor: Palette.coinDim }]}>
          <Ionicons name="videocam" size={17} color={Palette.coinDeep} />
        </View>
        <View style={styles.cardHeadText}>
          <Text style={styles.cardTitle}>Watch ads</Text>
          <Text style={styles.cardSub}>
            <Text style={styles.cardSubStrong}>+{AD_REWARD}</Text> coins for every ad · no daily limit
          </Text>
        </View>
        {adsWatched > 0 ? (
          <View style={[styles.cardBadge, styles.cardBadgeCoin]}>
            <Text style={[styles.cardBadgeText, styles.cardBadgeTextCoin]}>
              {adsWatched} today
            </Text>
          </View>
        ) : null}
      </View>

      <Pressable
        onPress={onWatchAd}
        disabled={!ready || watchingAd}
        accessibilityRole="button"
        accessibilityLabel={`Watch an ad to get ${formatCoins(AD_REWARD)}`}
        style={({ pressed }) => [
          styles.adButton,
          !ready && styles.adButtonOff,
          pressed && styles.pressed,
        ]}>
        {watchingAd ? (
          <ActivityIndicator size="small" color={Palette.coinDeep} />
        ) : (
          <Ionicons name="play-circle" size={19} color={Palette.coinDeep} />
        )}
        <Text style={styles.adButtonText} numberOfLines={1}>
          {watchingAd ? 'Loading ad…' : `Watch ad · +${formatCoins(AD_REWARD)}`}
        </Text>
      </Pressable>

      <Text style={styles.adHint}>
        {adsCoins > 0
          ? `You've earned +${formatCoins(adsCoins)} from ads today`
          : `Each ad unlocks ${plural(chaptersPerAd, 'chapter', 'chapters')}`}
      </Text>
    </View>
  );

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={[
        styles.content,
        split && styles.contentSplit,
        { paddingTop: insets.top + Spacing.sm, paddingBottom: Spacing.huge },
      ]}
      showsVerticalScrollIndicator={false}>
      {/* --- Đầu trang: tiêu đề + ví xu --- */}
      <View style={styles.header}>
        <View style={styles.headerText}>
          <Text style={styles.heading}>Reading Rewards</Text>
          <View style={styles.refreshRow}>
            <Ionicons name="refresh-outline" size={12} color={Palette.faint} />
            <Text style={styles.subheading}>Resets daily at 00:00</Text>
          </View>
        </View>

        <View style={styles.wallet}>
          <View style={styles.walletCoin}>
            <Ionicons name="logo-usd" size={12} color={Palette.white} />
          </View>
          <Text style={styles.walletValue}>{coins}</Text>
          <Text style={styles.walletUnit}>{coins === 1 ? 'coin' : 'coins'}</Text>
        </View>
      </View>

      {message ? (
        <View style={[styles.toast, message.ok ? styles.toastOk : styles.toastWarn]}>
          <Ionicons
            name={message.ok ? 'checkmark-circle' : 'information-circle'}
            size={16}
            color={message.ok ? Palette.freeDeep : Palette.coinDeep}
          />
          <Text
            style={[
              styles.toastText,
              { color: message.ok ? Palette.freeDeep : Palette.coinDeep },
            ]}>
            {message.text}
          </Text>
        </View>
      ) : null}

      <Text style={styles.adHint}>Reading streak · {streak} days. Claim daily for up to 7 extra coins.</Text>
      {split ? (
        // Màn rộng (iPad dọc 12,9"/13", iPad xoay ngang): hai cột thẻ thay vì một cột dài
        // 720pt giữa màn, trang ngắn lại còn non nửa.
        <View style={styles.split}>
          <View style={styles.splitCol}>
            {milestonesCard}
          </View>
          <View style={styles.splitCol}>
            <VipCard />
            {adsCard}
            {/* Link quyền riêng tư / điều khoản / liên hệ — Guideline 5.1.1(i). */}
            <AboutLinks />
          </View>
        </View>
      ) : (
        <>
          <VipCard />
          {milestonesCard}
          {adsCard}
          {/* Link quyền riêng tư / điều khoản / liên hệ — Guideline 5.1.1(i). */}
          <AboutLinks />
        </>
      )}
    </ScrollView>
  );
}

/* ------------------------------------------------------------------ */
/* STYLE                                                               */
/* ------------------------------------------------------------------ */

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Palette.bg,
  },
  content: {
    // Màn rộng: cột thẻ ở giữa, thanh mốc thưởng không kéo dài hết bề ngang iPad.
    width: '100%',
    maxWidth: CONTENT_MAX_WIDTH,
    alignSelf: 'center',
    paddingHorizontal: Spacing.screen,
    gap: Spacing.md,
  },
  contentSplit: {
    maxWidth: REWARDS_SPLIT_MAX_WIDTH,
  },
  split: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.lg,
  },
  splitCol: {
    flex: 1,
    minWidth: 0,
    gap: Spacing.md,
  },

  // --- Đầu trang ---
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.md,
  },
  headerText: {
    flexShrink: 1,
  },
  heading: {
    ...Typography.h1,
  },
  refreshRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    marginTop: Spacing.xxs,
  },
  subheading: {
    color: Palette.faint,
    fontSize: FontSize.caption,
    fontWeight: FontWeight.medium,
    lineHeight: LineHeight.caption,
  },
  wallet: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    paddingLeft: Spacing.xs,
    paddingRight: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: Radius.pill,
    backgroundColor: Palette.surface,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: Palette.coinBorder,
    ...Shadow.sm,
  },
  walletCoin: {
    width: 22,
    height: 22,
    borderRadius: Radius.pill,
    backgroundColor: Palette.coin,
    alignItems: 'center',
    justifyContent: 'center',
  },
  walletValue: {
    color: Palette.coinDeep,
    fontSize: FontSize.h2,
    fontWeight: FontWeight.black,
  },
  walletUnit: {
    color: Palette.coinDeep,
    fontSize: FontSize.caption,
    fontWeight: FontWeight.semibold,
  },

  // --- Thông báo ngắn ---
  toast: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.md,
    borderWidth: StyleSheet.hairlineWidth,
  },
  toastOk: {
    backgroundColor: Palette.freeDim,
    borderColor: Palette.freeBorder,
  },
  toastWarn: {
    backgroundColor: Palette.coinDim,
    borderColor: Palette.coinBorder,
  },
  toastText: {
    flex: 1,
    fontSize: FontSize.caption,
    fontWeight: FontWeight.semibold,
    lineHeight: LineHeight.caption,
  },

  // --- Card chung ---
  card: {
    backgroundColor: Palette.surface,
    borderRadius: Radius.card,
    padding: Spacing.lg,
    gap: Spacing.lg,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: Palette.border,
    ...Shadow.card,
  },
  cardHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  cardIcon: {
    width: 36,
    height: 36,
    borderRadius: Radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardHeadText: {
    flex: 1,
  },
  cardTitle: {
    color: Palette.text,
    fontSize: FontSize.h2,
    fontWeight: FontWeight.bold,
    lineHeight: LineHeight.h2,
  },
  cardSub: {
    color: Palette.muted,
    fontSize: FontSize.caption,
    fontWeight: FontWeight.medium,
    lineHeight: LineHeight.caption,
    marginTop: 1,
  },
  cardSubStrong: {
    color: Palette.coinDeep,
    fontWeight: FontWeight.bold,
  },
  cardBadge: {
    paddingHorizontal: Spacing.sm + 2,
    paddingVertical: 3,
    borderRadius: Radius.pill,
    backgroundColor: Palette.accentDim,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: Palette.accentBorder,
  },
  cardBadgeText: {
    color: Palette.accentDeep,
    fontSize: FontSize.tiny,
    fontWeight: FontWeight.bold,
  },
  cardBadgeCoin: {
    backgroundColor: Palette.coinDim,
    borderColor: Palette.coinBorder,
  },
  cardBadgeTextCoin: {
    color: Palette.coinDeep,
  },

  // --- Thanh mốc ---
  track: {
    justifyContent: 'center',
  },
  rail: {
    position: 'absolute',
    left: CELL_WIDTH / 2,
    right: CELL_WIDTH / 2,
    top: (NODE_SIZE - RAIL_HEIGHT) / 2,
    height: RAIL_HEIGHT,
    borderRadius: Radius.pill,
    backgroundColor: Palette.surfaceAlt,
  },
  railFill: {
    position: 'absolute',
    left: CELL_WIDTH / 2,
    top: (NODE_SIZE - RAIL_HEIGHT) / 2,
    height: RAIL_HEIGHT,
    borderRadius: Radius.pill,
  },
  trackCells: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  trackCell: {
    width: CELL_WIDTH,
    alignItems: 'center',
    gap: Spacing.xs,
  },
  node: {
    width: NODE_SIZE,
    height: NODE_SIZE,
    borderRadius: Radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nodeValue: {
    fontSize: FontSize.tiny,
    fontWeight: FontWeight.bold,
  },
  nodeLabel: {
    color: Palette.faint,
    fontSize: FontSize.tiny,
    fontWeight: FontWeight.medium,
  },
  nodeLabelActive: {
    color: Palette.text,
    fontWeight: FontWeight.semibold,
  },

  // --- Nút lớn ---
  primaryWrap: {
    borderRadius: Radius.pill,
    overflow: 'hidden',
    ...Shadow.float,
  },
  primary: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    height: 50,
    borderRadius: Radius.pill,
  },
  primaryText: {
    color: Palette.onAccent,
    fontSize: FontSize.h2,
    fontWeight: FontWeight.bold,
  },
  primaryHint: {
    color: Palette.muted,
    fontSize: FontSize.caption,
    fontWeight: FontWeight.medium,
    lineHeight: LineHeight.caption,
    textAlign: 'center',
    marginTop: -Spacing.sm,
  },
  primaryHintStrong: {
    color: Palette.accentDeep,
    fontWeight: FontWeight.bold,
  },

  // --- Nút quảng cáo ---
  adButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    height: 48,
    borderRadius: Radius.pill,
    backgroundColor: Palette.coinDim,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: Palette.coinBorder,
  },
  adButtonOff: {
    backgroundColor: Palette.surfaceAlt,
    borderColor: Palette.border,
  },
  adButtonText: {
    color: Palette.coinDeep,
    fontSize: FontSize.body,
    fontWeight: FontWeight.bold,
  },
  adHint: {
    color: Palette.faint,
    fontSize: FontSize.tiny,
    fontWeight: FontWeight.medium,
    textAlign: 'center',
    marginTop: -Spacing.md,
  },

  // --- Chung ---
  pressed: {
    opacity: Layout.pressedOpacity,
  },
  disabled: {
    opacity: 0.5,
  },
});
