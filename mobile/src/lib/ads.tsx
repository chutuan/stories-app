import { useState, useSyncExternalStore } from 'react';
import {
  Platform,
  StyleSheet,
  Text,
  TurboModuleRegistry,
  View,
  type LayoutChangeEvent,
} from 'react-native';

import { FontSize, FontWeight, Palette, Radius, Spacing } from '@/constants/theme';
import { logEvent } from '@/lib/analytics';

/**
 * Wrapper cho react-native-google-mobile-ads với fallback an toàn.
 *
 * Trong Expo Go / web / khi chưa build native, native module không tồn tại.
 * Khi đó BannerAd hiển thị placeholder và showRewarded() trả thưởng ngay
 * để luồng xu vẫn test được. Khi có native build, dùng banner/rewarded thật
 * bằng unit ID lấy từ biến môi trường (fallback về Google TEST unit IDs).
 */

// Google test unit IDs — dùng khi chưa cấu hình biến môi trường.
const BANNER_TEST_ID = 'ca-app-pub-3940256099942544/6300978111';
const REWARDED_TEST_ID = 'ca-app-pub-3940256099942544/5224354917';

/**
 * Unit ID thật lấy từ biến môi trường EXPO_PUBLIC_* (Expo inline giá trị này
 * vào bundle lúc build, nên phải viết nguyên `process.env.EXPO_PUBLIC_X`,
 * không được destructure hay dựng chuỗi tên biến động).
 *
 * QUAN TRỌNG: trong AdMob, iOS và Android là HAI APP RIÊNG, mỗi app có bộ ad
 * unit riêng. Unit ID của app iOS KHÔNG phục vụ quảng cáo cho bản Android và
 * ngược lại — Google sẽ không trả quảng cáo. Vì vậy mỗi vị trí quảng cáo cần
 * hai biến, tách theo nền tảng.
 *
 * Thứ tự ưu tiên: biến theo nền tảng -> biến chung (nếu chỉ phát hành 1 nền
 * tảng) -> ID TEST của Google.
 */
const BANNER_UNIT_ID =
  Platform.select({
    ios: process.env.EXPO_PUBLIC_ADMOB_BANNER_ID_IOS,
    android: process.env.EXPO_PUBLIC_ADMOB_BANNER_ID_ANDROID,
  }) ||
  process.env.EXPO_PUBLIC_ADMOB_BANNER_ID ||
  BANNER_TEST_ID;

/**
 * Banner 300×250 chen trong nội dung chương (InlineAd). Unit RIÊNG, không dùng chung
 * với banner đầu màn đọc: hai vị trí có tỉ lệ hiển thị/nhấp rất khác nhau, gộp một
 * unit thì báo cáo AdMob không còn tách được vị trí nào đang ra tiền.
 */
const INLINE_UNIT_ID =
  Platform.select({
    ios: process.env.EXPO_PUBLIC_ADMOB_INLINE_ID_IOS,
    android: process.env.EXPO_PUBLIC_ADMOB_INLINE_ID_ANDROID,
  }) ||
  process.env.EXPO_PUBLIC_ADMOB_INLINE_ID ||
  BANNER_TEST_ID;

const REWARDED_UNIT_ID =
  Platform.select({
    ios: process.env.EXPO_PUBLIC_ADMOB_REWARDED_ID_IOS,
    android: process.env.EXPO_PUBLIC_ADMOB_REWARDED_ID_ANDROID,
  }) ||
  process.env.EXPO_PUBLIC_ADMOB_REWARDED_ID ||
  REWARDED_TEST_ID;

/** Tuỳ chọn gắn vào MỌI yêu cầu quảng cáo — xem NON_PERSONALIZED. */
type AdRequestOptions = { requestNonPersonalizedAdsOnly: boolean };

type AdsModule = {
  default: () => {
    initialize: () => Promise<unknown>;
    setRequestConfiguration?: (config: Record<string, unknown>) => Promise<unknown>;
  };
  BannerAd: React.ComponentType<{
    unitId: string;
    size: string;
    requestOptions?: AdRequestOptions;
    onAdFailedToLoad?: (error: unknown) => void;
  }>;
  BannerAdSize: Record<string, string>;
  RewardedAd: {
    createForAdRequest: (unitId: string, options?: AdRequestOptions) => RewardedAdInstance;
  };
  RewardedAdEventType: { LOADED: string; EARNED_REWARD: string };
  /** Sự kiện chung của mọi loại quảng cáo. Khai optional vì bản cũ của thư viện có thể thiếu. */
  AdEventType?: { ERROR: string; OPENED: string; CLOSED: string };
};

type RewardedAdInstance = {
  addAdEventListener: (type: string, listener: (payload?: unknown) => void) => () => void;
  load: () => void;
  show: () => void;
};

let adsModule: AdsModule | null = null;
let nativeAvailable = false;

// QUAN TRỌNG: chỉ coi là "có ads thật" khi native module ĐÃ được link.
// Package JS luôn nằm trong node_modules nên require() không throw trong Expo Go;
// vì vậy phải kiểm tra native trước, nếu không banner/rewarded thật sẽ crash.
//
// PHẢI TRA CỨU THEO TÊN, KHÔNG ĐƯỢC LIỆT KÊ. Bản cũ dùng
// `Object.keys(NativeModules).some(...)` và im lặng tắt sạch quảng cáo trên
// bản phát hành: với New Architecture (RCT_NEW_ARCH_ENABLED=1, mặc định từ
// SDK 54) `NativeModules` là `global.nativeModuleProxy` — một jsi::HostObject
// mà BridgelessNativeModuleProxy KHÔNG cài `getPropertyNames`, nên
// `Object.keys()` luôn trả mảng rỗng dù module đã link đủ. Hậu quả: banner
// thành ô xám, showRewarded() trả `unavailable` ngay, người dùng không còn
// đường kiếm xu nào.
//
// `TurboModuleRegistry.get` trả null (không ném) khi thiếu module, nên vẫn
// đúng cho Expo Go và web.
const nativeModulePresent =
  TurboModuleRegistry.get('RNGoogleMobileAdsModule') != null;

function initializeAds() {
  if (!nativeModulePresent || nativeAvailable) return;
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const mod = require('react-native-google-mobile-ads') as AdsModule;
    if (mod && typeof mod.default === 'function' && mod.BannerAd) {
      adsModule = mod;
      // initialize; nếu thất bại vẫn không crash
      // Đặt cấu hình TRƯỚC initialize để lần lấy quảng cáo đầu tiên cũng đúng chế độ.
      const ads = mod.default();
      ads
        .setRequestConfiguration?.({
          maxAdContentRating: 'T',
          tagForChildDirectedTreatment: false,
          tagForUnderAgeOfConsent: false,
        })
        ?.catch(() => {});
      ads.initialize().catch(() => {});
      nativeAvailable = true;
    }
  } catch {
    adsModule = null;
    nativeAvailable = false;
  }
}

/**
 * App KHÔNG theo dõi người dùng qua các app/website khác, nên MỌI yêu cầu quảng cáo
 * đều ở chế độ không cá nhân hoá.
 *
 * Vì sao chọn hướng này: muốn quảng cáo cá nhân hoá trên iOS thì bắt buộc phải hiện
 * hộp thoại App Tracking Transparency (Guideline 5.1.2(i)). Bản trước khai
 * NSUserTrackingUsageDescription trong Info.plist mà KHÔNG hề gọi hộp thoại — hồ sơ
 * nói có theo dõi còn app thì không xin phép, đúng thứ Apple đánh trượt. Bỏ hẳn
 * tracking là cách gọn nhất: không cần ATT, không cần CMP, và bảng App Privacy khai
 * "Used for Tracking = No" cho mọi mục.
 *
 * Đánh đổi: doanh thu mỗi lượt hiển thị thấp hơn quảng cáo cá nhân hoá.
 */
const NON_PERSONALIZED: AdRequestOptions = { requestNonPersonalizedAdsOnly: true };

export const adsAvailable = nativeModulePresent;
let allowed = false;
const listeners = new Set<() => void>();
function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}
export function setAdsAllowed(next: boolean) {
  if (next === allowed) return;
  if (next) initializeAds();
  allowed = next;
  listeners.forEach(listener => listener());
}
const canShowAds = () => allowed;
export function useAdsAllowed() {
  return useSyncExternalStore(subscribe, canShowAds, () => false);
}

/**
 * Chờ tới khi được phép chiếu quảng cáo. Vừa mở app thì quảng cáo còn TẮT cho tới khi cửa hàng
 * báo người dùng có VIP hay không (store/vip.tsx, chậm nhất khoảng 5 giây). `false` = hết giờ mà
 * vẫn chưa được phép.
 */
export function waitForAds(ms: number): Promise<boolean> {
  if (allowed) return Promise.resolve(true);
  return new Promise((resolve) => {
    const done = () => {
      clearTimeout(timer);
      off();
      resolve(allowed);
    };
    const timer = setTimeout(done, ms);
    const off = subscribe(() => {
      if (allowed) done();
    });
  });
}

/** Banner ở đầu màn đọc. Placeholder khi không có native module. */
export function BannerAd() {
  if (!useAdsAllowed()) return null;
  if (adsModule && nativeAvailable) {
    const RealBanner = adsModule.BannerAd;
    const size = adsModule.BannerAdSize.ANCHORED_ADAPTIVE_BANNER ?? adsModule.BannerAdSize.BANNER;
    return (
      <View style={styles.bannerReal}>
        <RealBanner unitId={BANNER_UNIT_ID} size={size} requestOptions={NON_PERSONALIZED} />
      </View>
    );
  }
  return (
    <View style={styles.placeholder}>
      <Text style={styles.placeholderText}>Advertisement</Text>
    </View>
  );
}

/** Kích thước cố định của ô trong nội dung (MEDIUM_RECTANGLE). */
const INLINE_W = 300;
const INLINE_H = 250;

/**
 * Ô quảng cáo 300×250 chen trong nội dung chương: một hoặc hai ô trong thân chương tuỳ độ
 * dài (inContentAdSlots ở màn đọc) và một ô sau dòng "End of Chapter".
 *
 * GIỮ CHỖ ĐỦ 250pt ngay từ đầu, không để ô nở ra khi quảng cáo về: chữ bên dưới mà
 * nhảy xuống đúng lúc người đọc chạm màn hình là bấm nhầm vào quảng cáo — AdMob tính
 * là click không hợp lệ, và banner đầu màn đọc đã từng gây đúng chuyện đó.
 *
 * Không có hàng (no fill / lỗi) thì thu gọn hẳn thay vì để một khoảng trống giữa
 * truyện. Quảng cáo được yêu cầu ngay khi mở chương nên lỗi về sau vài giây, lúc
 * đó ô còn nằm dưới màn hình — thu gọn không xô dòng chữ người đọc đang nhìn.
 *
 * Nhãn "Advertisement" phía trên để quảng cáo không lẫn với nội dung truyện.
 *
 * `onFrame`: khung của ô (nhãn + quảng cáo, KHÔNG tính lề) trong nội dung cuộn, để màn
 * đọc biết khi nào ô đang trên màn hình. Thu gọn vì không có hàng thì báo cao 0.
 */
export interface InlineFrame {
  y: number;
  height: number;
}

export function InlineAd({
  labelColor,
  onFrame,
}: {
  labelColor?: string;
  onFrame?: (frame: InlineFrame) => void;
}) {
  const [failed, setFailed] = useState(false);
  if (!useAdsAllowed()) return null;
  const onLayout = onFrame
    ? (e: LayoutChangeEvent) => onFrame({ y: e.nativeEvent.layout.y, height: e.nativeEvent.layout.height })
    : undefined;

  if (!adsModule || !nativeAvailable) {
    // Expo Go / build thiếu native: chỉ bản dev hiện ô giữ chỗ để còn thấy vị trí.
    if (!__DEV__) return null;
    return (
      <View style={styles.inline} onLayout={onLayout}>
        <View style={[styles.inlineBox, styles.placeholder, styles.inlinePlaceholder]}>
          <Text style={styles.placeholderText}>Advertisement 300×250</Text>
        </View>
      </View>
    );
  }
  if (failed) return null;

  const RealBanner = adsModule.BannerAd;
  const size = adsModule.BannerAdSize.MEDIUM_RECTANGLE ?? '300x250';
  return (
    <View style={styles.inline} onLayout={onLayout}>
      <Text style={[styles.inlineLabel, labelColor ? { color: labelColor } : null]}>ADVERTISEMENT</Text>
      <View style={styles.inlineBox}>
        <RealBanner
          unitId={INLINE_UNIT_ID}
          size={size}
          requestOptions={NON_PERSONALIZED}
          onAdFailedToLoad={() => {
            setFailed(true);
            onFrame?.({ y: 0, height: 0 });
          }}
        />
      </View>
    </View>
  );
}

export interface RewardedResult {
  rewarded: boolean;
  /**
   * true = không có quảng cáo để chiếu (bản build thiếu native module).
   * Khác hẳn `rewarded: false` do người dùng đóng sớm, nên nơi gọi phải báo khác
   * nhau — đổ lỗi "bạn chưa xem hết" khi thực ra app không chiếu được là sai.
   */
  unavailable?: boolean;
}

/** Chờ AdMob trả quảng cáo về. Không có hàng thì 'error' thường tới sớm hơn mốc này. */
const AD_LOAD_TIMEOUT_MS = 30_000;
/** Chặn cuối cho trường hợp quảng cáo đã mở nhưng không bao giờ báo đóng. */
const AD_WATCH_TIMEOUT_MS = 300_000;

/**
 * Hiện rewarded ad. Resolve { rewarded: true } khi nhận thưởng.
 * Fallback (không native): resolve ngay { rewarded: true }.
 *
 * Promise này BẮT BUỘC phải kết thúc ở mọi nhánh. Nơi gọi đều theo khuôn
 * `setBusy(true) ... finally setBusy(false)`, nên một lần không kết thúc là nút bấm
 * kẹt vĩnh viễn ở trạng thái đang quay, không cách nào thoát ngoài đổi màn hình.
 */
/** Nơi chiếu quảng cáo có thưởng — chỉ để Google Analytics phân biệt (xem src/lib/analytics.ts). */
export type RewardedPlacement = 'reader' | 'rewards' | 'audio';

export function showRewarded(
  placement: RewardedPlacement,
  loadTimeoutMs = AD_LOAD_TIMEOUT_MS,
): Promise<RewardedResult> {
  if (!allowed) return Promise.resolve({ rewarded: false });
  if (!adsModule || !nativeAvailable) {
    // KHÔNG có native module (Expo Go, web, hoặc build thiếu). Chỉ bản dev mới được
    // cấp thưởng giả để thử luồng xu; bản phát hành phải TỪ CHỐI.
    //
    // Đây là đường DUY NHẤT có thể nhận xu mà không xem quảng cáo: nhánh thật bên
    // dưới chỉ đặt earned = true khi AdMob bắn EARNED_REWARD, tức người dùng đã xem
    // đủ lâu để được tính thưởng. Đóng sớm thì 'closed' trả về earned = false.
    return Promise.resolve(__DEV__ ? { rewarded: true } : { rewarded: false, unavailable: true });
  }

  return new Promise<RewardedResult>((resolve) => {
    const mod = adsModule as AdsModule;
    // Bản thư viện cũ có thể chưa xuất AdEventType -> dùng đúng chuỗi mà nó phát ra.
    const events = mod.AdEventType ?? { ERROR: 'error', OPENED: 'opened', CLOSED: 'closed' };

    let earned = false;
    // Quảng cáo đã thực sự hiện lên màn hình chưa. Dùng để phân biệt HAI thứ mà
    // người dùng đọc rất khác nhau: chưa chiếu được (lỗi/no-fill/hết giờ tải) và
    // đã chiếu nhưng đóng sớm. Nhập nhèm hai cái là đổ lỗi oan cho người dùng.
    let opened = false;
    let settled = false;
    let timer: ReturnType<typeof setTimeout> | null = null;
    const unsubs: (() => void)[] = [];

    const finish = (result: RewardedResult) => {
      if (settled) return;
      settled = true;
      if (timer) clearTimeout(timer);
      // Gỡ listener ở MỌI lối ra. Bản trước chỉ gỡ trong nhánh 'closed' nên khi
      // quảng cáo lỗi thì listener treo lại mãi.
      for (const off of unsubs) {
        try {
          off();
        } catch {
          // đã gỡ rồi — bỏ qua
        }
      }
      if (result.rewarded) logEvent('rewarded_ad_watched', { placement });
      logEvent('rewarded_ad_result', {
        placement,
        result: result.rewarded ? 'watched' : result.unavailable ? 'unavailable' : 'skipped',
      });
      resolve(result);
    };

    /**
     * Đặt lại mốc chờ. Hết giờ trong lúc còn ĐANG TẢI (chưa từng mở) là lỗi phía
     * quảng cáo, phải trả `unavailable`; hết giờ sau khi đã mở mới xét tới thưởng.
     */
    const arm = (ms: number) => {
      if (timer) clearTimeout(timer);
      timer = setTimeout(
        () => finish(opened ? { rewarded: earned } : { rewarded: false, unavailable: true }),
        ms,
      );
    };

    try {
      const rewarded = mod.RewardedAd.createForAdRequest(REWARDED_UNIT_ID, NON_PERSONALIZED);

      const on = (type: string, listener: (payload?: unknown) => void) => {
        const off = rewarded.addAdEventListener(type, listener);
        if (typeof off === 'function') unsubs.push(off);
      };

      on(mod.RewardedAdEventType.LOADED, () => {
        if (!allowed || settled) return finish({ rewarded: false });
        // Đã có hàng -> chắc chắn sẽ hiện, nới ngay mốc chờ. Nếu vẫn để mốc 30s của
        // lúc tải mà mạng chậm làm tải mất 29s, mốc đó sẽ hết hạn ngay giữa lúc
        // quảng cáo vừa mở -> trả về "không nhận thưởng" trong khi người dùng đang
        // ngồi xem, và lát nữa 'closed' tới thì Promise đã chốt, xu mất trắng.
        arm(AD_WATCH_TIMEOUT_MS);
        // show() trả Promise (MobileAd.show), nên lỗi thường tới BẤT ĐỒNG BỘ và
        // `try/catch` trần không bắt được: bản cũ nuốt lỗi rồi ngồi chờ hết
        // AD_WATCH_TIMEOUT_MS = 5 phút mới nhả nút. Bắt cả hai đường.
        try {
          Promise.resolve(rewarded.show()).catch(() =>
            finish({ rewarded: false, unavailable: true }),
          );
        } catch {
          finish({ rewarded: false, unavailable: true });
        }
      });

      on(mod.RewardedAdEventType.EARNED_REWARD, () => {
        earned = true;
      });

      // Quảng cáo đã hiện: người dùng đang ngồi xem, nới mốc chờ ra.
      on(events.OPENED, () => {
        opened = true;
        arm(AD_WATCH_TIMEOUT_MS);
      });

      on(events.CLOSED, () => finish({ rewarded: earned }));

      // CHỖ BẢN CŨ THIẾU: hết hàng để trả (no fill), rớt mạng, sai unit ID... AdMob
      // chỉ bắn 'error' và KHÔNG bao giờ bắn 'closed'. Không nghe sự kiện này thì
      // Promise không bao giờ kết thúc.
      // Lỗi sau khi quảng cáo đã mở thì cứ theo `earned`; lỗi trước đó nghĩa là
      // không chiếu được -> `unavailable`, để nơi gọi báo "hiện chưa có quảng
      // cáo" thay vì "bạn chưa xem hết".
      on(events.ERROR, () =>
        finish(opened ? { rewarded: earned } : { rewarded: false, unavailable: true }),
      );

      arm(loadTimeoutMs);
      rewarded.load();
    } catch {
      finish({ rewarded: false, unavailable: true });
    }
  });
}

const styles = StyleSheet.create({
  bannerReal: {
    alignItems: 'center',
    // banner thật: nền trắng, tách khỏi nội dung bằng viền mảnh dưới
    backgroundColor: Palette.bgDeep,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Palette.border,
  },
  placeholder: {
    height: 50,
    alignItems: 'center',
    justifyContent: 'center',
    // nền sáng: ô quảng cáo là khối kem nhạt, viền mảnh, chữ mờ
    backgroundColor: Palette.surfaceAlt,
    borderRadius: Radius.sm,
    marginHorizontal: Spacing.sm,
    marginVertical: Spacing.xs,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: Palette.border,
  },
  inline: {
    alignItems: 'center',
    // Cách chữ truyện một khoảng rõ ở cả hai phía: ô quảng cáo không được trông như
    // một phần của đoạn văn, và ngón tay cuộn qua chữ không chạm nhầm vào nó.
    marginVertical: Spacing.xl,
  },
  inlineLabel: {
    color: Palette.faint,
    fontSize: FontSize.caption,
    fontWeight: FontWeight.semibold,
    letterSpacing: 1.2,
    marginBottom: Spacing.xs,
  },
  inlineBox: {
    width: INLINE_W,
    height: INLINE_H,
    alignItems: 'center',
    justifyContent: 'center',
  },
  inlinePlaceholder: {
    marginHorizontal: 0,
    marginVertical: 0,
  },
  placeholderText: {
    color: Palette.faint,
    fontSize: FontSize.caption,
    fontWeight: FontWeight.semibold,
    letterSpacing: 1.2,
  },
});
