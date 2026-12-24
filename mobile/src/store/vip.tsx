import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { logEvent } from '@/lib/analytics';
import { setAdsAllowed } from '@/lib/ads';
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import {
  Alert,
  StyleSheet,
  AppState,
  Linking,
  Modal,
  ScrollView,
  Platform,
  Pressable,
  Text,
  View,
} from 'react-native';
import type { ProductSubscription, Purchase } from 'expo-iap';

const sku = 'com.chutuan.stories.vip.monthly';
const store =
  Platform.OS === 'ios' || Platform.OS === 'android'
    // eslint-disable-next-line @typescript-eslint/no-require-imports -- native billing is unavailable on web
    ? (require('expo-iap') as typeof import('expo-iap'))
    : null;
const Vip = createContext({ active: false, price: '', busy: false, buy: () => {}, restore: () => {} });
export const useVip = () => useContext(Vip);

/** Vừa mua xong mà danh sách quyền của cửa hàng chưa kịp có giao dịch: vẫn tin giao dịch chừng này. */
const GRANT_GRACE_MS = 60_000;
/** Cửa hàng báo lỗi nhưng giao dịch có thể về ngay sau đó: chờ chừng này rồi mới báo cho người dùng. */
const SETTLE_MS = 5_000;

const errorCode = (error: unknown) => String((error as { code?: unknown } | null)?.code ?? '');
const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));
const showWaiting = () =>
  Alert.alert('Waiting for approval', 'VIP turns on automatically once the purchase is approved.');

export function VipProvider({ children }: { children: ReactNode }) {
  const [active, setActive] = useState(false);
  const [product, setProduct] = useState<ProductSubscription>();
  const [busy, setBusy] = useState(false);
  const [expires, setExpires] = useState<number>();
  const revision = useRef(0);
  const nextRevision = useCallback(() => ++revision.current, []);
  // Đã biết chắc VIP hay không ít nhất một lần. Chưa biết thì quảng cáo vẫn TẮT, nên
  // cửa hàng lỗi (máy không có Play Store, mất mạng lúc mở app...) phải mở lại quảng
  // cáo, nếu không người dùng thường mất luôn quảng cáo thưởng = mất đường kiếm xu.
  const known = useRef(false);
  /** Lúc bấm mua (0 = không có lần mua nào đang chờ kết quả). */
  const attempt = useRef(0);
  /** Người dùng đã bấm mua và chưa biết kết quả cuối — chỉ để ghi `vip_result` (lib/analytics). */
  const buying = useRef(false);
  /** Lần cuối một giao dịch mua bật VIP. */
  const grantedAt = useRef(0);
  const refresh = useCallback(async () => {
    const request = nextRevision();
    if (!store) return false;
    const subs = await store.getActiveSubscriptions([sku]);
    const sub = subs.find(
      (s) => s.productId === sku && s.isActive && (!s.expirationDateIOS || s.expirationDateIOS > Date.now()),
    );
    if (request !== revision.current) return !!sub;
    if (!sub && Date.now() - grantedAt.current < GRANT_GRACE_MS) return true;
    known.current = true;
    setAdsAllowed(!sub);
    setExpires(sub?.expirationDateIOS ?? undefined);
    setActive(!!sub);
    return !!sub;
  }, [nextRevision]);
  /**
   * Cửa hàng đã xác minh và báo "purchased" thì bật VIP NGAY từ chính giao dịch đó. Không
   * chờ refresh(): danh sách quyền có thể về chậm vài giây, và một lần đọc lỗi lúc này từng
   * hiện hộp báo lỗi ngay sau khi người dùng trả tiền xong (Apple từ chối 1.1.0, 2.1(b)).
   */
  const accept = useCallback(
    async (purchase: Purchase) => {
      if (!store || purchase.productId !== sku) return;
      if (purchase.purchaseState === 'pending' && attempt.current) {
        // Android: trả bằng cách cần chờ (chuyển khoản, tiền mặt) về đây như một giao dịch
        // "pending", không phải lỗi. iOS báo việc chờ duyệt bằng lỗi (xem settleFailure).
        attempt.current = 0;
        logEvent('vip_result', { result: 'pending' });
        showWaiting();
      }
      if (purchase.purchaseState !== 'purchased') return;
      const until = 'expirationDateIOS' in purchase ? (purchase.expirationDateIOS ?? undefined) : undefined;
      // iOS phát lại cả kỳ gia hạn cũ chưa chốt: chỉ chốt, không bật VIP.
      const current = until === undefined || until > Date.now();
      if (current) {
        nextRevision(); // bỏ kết quả của lần đọc quyền bắt đầu trước khi mua
        known.current = true;
        grantedAt.current = Date.now();
        attempt.current = 0;
        // Chỉ tính giao dịch do người dùng vừa bấm mua, không tính gia hạn hay khôi phục.
        if (buying.current) logEvent('vip_result', { result: 'purchased' });
        buying.current = false;
        setAdsAllowed(false);
        setExpires(until);
        setActive(true);
      }
      // Chốt lỗi thì cửa hàng tự phát lại giao dịch (Android: load() xác nhận lại lần mở sau).
      // App không có máy chủ kiểm hoá đơn, cửa hàng đã báo "purchased" là đủ.
      await store.finishTransaction({ purchase, isConsumable: false }).catch(() => {});
      if (!current) await refresh().catch(() => {});
    },
    [nextRevision, refresh],
  );
  /**
   * Báo lỗi của MỘT lần bấm mua, nhiều nhất một hộp. Thư viện gửi cùng một lỗi qua hai đường
   * (promise và purchaseErrorListener), và báo lỗi cả khi giao dịch chỉ đang chờ: tài khoản
   * phải đồng ý điều khoản, chờ phụ huynh duyệt... rồi giao dịch về sau qua listener.
   */
  const settleFailure = useCallback(
    async (startedAt: number, error: unknown) => {
      const code = errorCode(error);
      if (code.includes('cancel')) {
        buying.current = false;
        logEvent('vip_result', { result: 'canceled' });
        return;
      }
      if (code === 'deferred-payment' || code === 'pending') {
        logEvent('vip_result', { result: 'pending' });
        showWaiting();
        return;
      }
      await wait(SETTLE_MS);
      if (grantedAt.current >= startedAt || (await refresh().catch(() => false))) return;
      logEvent('vip_result', { result: 'failed' });
      Alert.alert(
        'Purchase not completed yet',
        'If you confirmed it, VIP turns on automatically when the store finishes. Otherwise, please try again.',
      );
    },
    [refresh],
  );
  const report = useRef<Promise<void>>(Promise.resolve());
  /** Đường nào tới trước thì báo; đường tới sau chờ chung, để nút mua không mở lại sớm. */
  const reportFailure = useCallback(
    (error: unknown) => {
      if (attempt.current) {
        report.current = settleFailure(attempt.current, error);
        attempt.current = 0;
      }
      return report.current;
    },
    [settleFailure],
  );
  useEffect(() => {
    if (!expires) return;
    let timer: ReturnType<typeof setTimeout>;
    const check = () => {
      const left = expires - Date.now();
      if (left > 0) timer = setTimeout(check, Math.min(2147483647, left));
      // Hỏi cửa hàng TRƯỚC khi tắt: kỳ gia hạn thường đã có sẵn, tắt rồi bật lại là cắt ngang
      // audio đang phát (sandbox gia hạn mỗi 5 phút nên người duyệt gặp ngay).
      else refresh().catch(() => setActive(false));
    };
    timer = setTimeout(check, Math.min(2147483647, Math.max(0, expires - Date.now())));
    return () => clearTimeout(timer);
  }, [expires, refresh]);
  useEffect(() => {
    if (!store) return;
    const iap = store;
    let alive = true;
    const updates = iap.purchaseUpdatedListener((purchase) => {
      setBusy(false);
      accept(purchase);
    });
    const errors = iap.purchaseErrorListener((error) => {
      reportFailure(error).finally(() => setBusy(false));
    });
    const fallbackToAds = () => {
      if (alive && !known.current) setAdsAllowed(true);
    };
    const load = async () => {
      await iap.initConnection();
      if (!alive) return;
      await refresh();
      if (Platform.OS === 'android') {
        // Giao dịch mua lúc app bị tắt giữa chừng (hoặc lần xác nhận trước lỗi) chưa được
        // xác nhận: xác nhận lại mỗi lần mở app để Google không hoàn tiền.
        const owned = await iap.getAvailablePurchases().catch(() => []);
        for (const purchase of owned) {
          if (
            purchase.productId === sku &&
            purchase.purchaseState === 'purchased' &&
            'isAcknowledgedAndroid' in purchase &&
            purchase.isAcknowledgedAndroid === false
          ) {
            await iap.finishTransaction({ purchase, isConsumable: false }).catch(() => {});
          }
        }
      }
      const products = await iap.fetchProducts({ skus: [sku], type: 'subs' });
      if (alive) setProduct(products?.find((p) => p.id === sku) as ProductSubscription | undefined);
    };
    load().catch(fallbackToAds);
    // Cửa hàng treo, không trả lời cũng không báo lỗi: sau 5 giây vẫn chưa biết thì bật quảng cáo.
    const fallback = setTimeout(fallbackToAds, 5000);
    const app = AppState.addEventListener('change', (state) => {
      if (state === 'active') load().catch(fallbackToAds);
    });
    const timer = setInterval(() => {
      if (AppState.currentState === 'active') refresh().catch(() => {});
    }, 60000);
    return () => {
      alive = false;
      clearTimeout(fallback);
      nextRevision();
      setAdsAllowed(false);
      updates.remove();
      errors.remove();
      app.remove();
      clearInterval(timer);
      iap.endConnection().catch(() => {});
    };
  }, [refresh, nextRevision, accept, reportFailure]);
  const offer = product?.subscriptionOffers?.find(
    (o) => o.offerTokenAndroid && o.basePlanIdAndroid === 'monthly',
  );
  // Không dùng giá khuyến mãi ban đầu làm giá gia hạn mỗi tháng.
  const phases = offer?.pricingPhasesAndroid?.pricingPhaseList;
  const monthlyPrice = phases?.length ? phases[phases.length - 1].formattedPrice : offer?.displayPrice;
  const buy = async () => {
    if (!store || busy || !product || active) return;
    setBusy(true);
    attempt.current = Date.now();
    buying.current = true;
    try {
      if (Platform.OS === 'android' && !offer?.offerTokenAndroid) throw new Error();
      const result = await store.requestPurchase({
        type: 'subs',
        request: {
          apple: { sku },
          google: { skus: [sku], subscriptionOffers: [{ sku, offerToken: offer?.offerTokenAndroid ?? '' }] },
        },
      });
      // iOS không phát lại qua listener một giao dịch đã phát trong phiên này (mua lại gói đang
      // có), nên nhận luôn từ kết quả trả về.
      if (Platform.OS === 'ios' && result) {
        for (const purchase of Array.isArray(result) ? result : [result]) await accept(purchase);
      }
    } catch (error) {
      await reportFailure(error);
    } finally {
      setBusy(false);
    }
  };
  const restore = async () => {
    if (!store || busy) return;
    setBusy(true);
    try {
      await store.restorePurchases();
      Alert.alert((await refresh()) ? 'VIP restored' : 'No active VIP subscription found');
    } catch (error) {
      if (!errorCode(error).includes('cancel'))
        Alert.alert('Cannot reach the store', 'Please try again later.');
    } finally {
      setBusy(false);
    }
  };
  return (
    <Vip.Provider
      value={{
        active,
        price: Platform.OS === 'android' ? (monthlyPrice ?? '') : (product?.displayPrice ?? ''),
        busy,
        buy,
        restore,
      }}
    >
      {children}
    </Vip.Provider>
  );
}

const vipLabels = {
  home: 'Explore Stories VIP',
  story: 'Read every chapter without coins',
  chapter: 'Unlock all chapters with VIP',
  audio: 'Listen without ads or time limits',
  coins: 'Read without collecting coins',
  library: 'Read and listen without ads',
  rewards: 'Read without collecting coins',
};
type Placement = keyof typeof vipLabels;

const benefits = [
  ['book-outline', 'Read every chapter without spending coins.'],
  ['headset-outline', 'Listen to all available audio without the 24-hour limit.'],
  ['shield-checkmark-outline', 'Enjoy stories without ads.'],
] as const;

const manage =
  Platform.OS === 'ios'
    ? 'https://apps.apple.com/account/subscriptions'
    : 'https://play.google.com/store/account/subscriptions?sku=' + sku + '&package=com.chutuan.stories';

function openLink(url: string) {
  Linking.openURL(url).catch(() => Alert.alert('Could not open link', 'Please try again later.'));
}

export function VipCard({ placement = 'rewards' }: { placement?: Placement }) {
  const { active, price, busy, buy, restore } = useVip();
  const insets = useSafeAreaInsets();
  const detail = placement !== 'rewards';
  if (!store || (!detail && !price && !active)) return null;

  const subscribe = () => {
    if (active) return openLink(manage);
    logEvent('vip_checkout_tap', { placement });
    buy();
  };

  return (
    <LinearGradient colors={['#432D47', '#291F32']} style={[styles.card, detail && styles.detail, detail && { paddingBottom: Math.max(24, insets.bottom + 12) }]}>
      {!detail && <Brand active={active} />}
      <Text accessibilityRole="header" style={styles.headline}>
        {active
          ? 'Your VIP benefits'
          : placement === 'audio'
            ? 'Listen without interruptions'
            : 'Read as much as you like'}
      </Text>
      {benefits.map(([icon, label]) => (
        <View key={icon} accessible style={styles.row}>
          <Ionicons name={icon} size={24} color="#FFDBA5" />
          <Text style={styles.benefit}>{label}</Text>
        </View>
      ))}
      {active || price ? (
        <>
          <Text style={styles.terms}>
            {active
              ? 'View your plan and renewal details in your store account.'
              : 'Renews monthly until canceled. Cancel anytime in your store account.'}
          </Text>
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ busy, disabled: busy }}
            disabled={busy}
            onPress={subscribe}
            style={({ pressed }) => [styles.buy, (pressed || busy) && styles.pressed]}
          >
            <Text style={styles.buyLabel}>
              {busy
                ? 'Checking with store…'
                : active
                  ? 'Manage subscription'
                  : 'Subscribe · ' + price + ' / month'}
            </Text>
          </Pressable>
        </>
      ) : (
        <Text style={styles.terms}>
          The monthly price is unavailable. Check your connection or restore an existing subscription.
        </Text>
      )}
      <View style={styles.links}>
        <Pressable accessibilityRole="button" disabled={busy} onPress={restore} style={styles.link}>
          <Text style={styles.linkText}>Restore purchases</Text>
        </Pressable>
        <Pressable
          accessibilityRole="link"
          onPress={() => openLink('https://tunastory.com/privacy')}
          style={styles.link}
        >
          <Text style={styles.linkText}>Privacy</Text>
        </Pressable>
        <Pressable
          accessibilityRole="link"
          onPress={() =>
            openLink(
              Platform.OS === 'ios'
                ? 'https://www.apple.com/legal/internet-services/itunes/dev/stdeula/'
                : 'https://tunastory.com/terms',
            )
          }
          style={styles.link}
        >
          <Text style={styles.linkText}>Terms</Text>
        </Pressable>
      </View>
    </LinearGradient>
  );
}

function Brand({ active }: { active: boolean }) {
  return (
    <View style={styles.brand}>
      <Ionicons name="diamond" color="#FFDBA5" size={22} />
      <Text style={styles.brandText}>Stories VIP{active ? ' · Active' : ''}</Text>
    </View>
  );
}

export function VipOffer({ placement }: { placement: Exclude<Placement, 'rewards'> }) {
  const [open, setOpen] = useState(false);
  const { active, price } = useVip();
  const home = placement === 'home';
  if (!store || (active ? placement !== 'library' && !home : !price)) return null;
  const close = () => setOpen(false);
  const show = () => {
    if (!active) logEvent('vip_offer_open', { placement });
    setOpen(true);
  };
  return (
    <View style={!home && styles.wrapper}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={home ? (active ? 'Manage Stories VIP' : vipLabels.home) : undefined}
        accessibilityHint={active ? 'Manage your subscription' : 'View benefits and monthly price'}
        onPress={show}
        style={({ pressed }) => [styles.offer, home && styles.home, pressed && styles.pressed]}
      >
        <Ionicons name="diamond" size={home ? 17 : 22} color="#FFDBA5" />
        {home ? (
          <Text style={styles.vip}>VIP</Text>
        ) : (
          <>
            <View style={styles.copy}>
              <Text style={styles.offerTitle}>{active ? 'Manage subscription' : vipLabels[placement]}</Text>
              <Text style={styles.vip}>{active ? 'VIP active' : 'VIP · ' + price + ' / month'}</Text>
            </View>
            <Ionicons name="chevron-forward" size={22} color="#FFDBA5" />
          </>
        )}
      </Pressable>
      <Modal transparent animationType="slide" visible={open} onRequestClose={close}>
        <View style={styles.backdrop}>
          <Pressable accessible={false} onPress={close} style={StyleSheet.absoluteFill} />
          <View style={styles.sheet} accessibilityViewIsModal onAccessibilityEscape={close}>
            <View style={styles.top}>
              <Brand active={active} />
              <Pressable
                accessibilityLabel="Close VIP details"
                accessibilityRole="button"
                onPress={close}
                style={styles.close}
              >
                <Ionicons name="close" size={27} color="#fff" />
              </Pressable>
            </View>
            <ScrollView bounces={false} style={{ flexGrow: 0 }}>
              <VipCard placement={placement} />
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { alignSelf: 'stretch' },
  card: { padding: 18, borderRadius: 22, gap: 14, marginVertical: 10 },
  detail: { marginVertical: 0, borderRadius: 0 },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 9, flexShrink: 1 },
  brandText: { fontSize: 19, fontWeight: '800', color: '#FFDBA5', flexShrink: 1 },
  headline: { fontSize: 26, lineHeight: 33, fontWeight: '800', color: '#FFF9EF' },
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  benefit: { flex: 1, fontSize: 18, lineHeight: 25, color: '#fff' },
  terms: { color: '#F0E4EF', fontSize: 16, lineHeight: 23, marginTop: 4 },
  buy: { backgroundColor: '#FFDBA5', minHeight: 58, padding: 14, borderRadius: 16, justifyContent: 'center' },
  pressed: { opacity: 0.75 },
  buyLabel: { fontWeight: '800', fontSize: 19, textAlign: 'center', color: '#302036' },
  links: { flexDirection: 'row', justifyContent: 'center', flexWrap: 'wrap', columnGap: 16 },
  link: { minHeight: 48, justifyContent: 'center', maxWidth: '100%' },
  linkText: { fontSize: 16, color: '#FFDBA5', textDecorationLine: 'underline' },
  offer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 14,
    minHeight: 54,
    borderRadius: 16,
    backgroundColor: '#38263F',
  },
  home: { minHeight: 48, paddingVertical: 8, paddingHorizontal: 11, gap: 5, borderRadius: 25 },
  copy: { flex: 1, gap: 4 },
  offerTitle: { color: '#fff', fontSize: 17, lineHeight: 23, fontWeight: '700' },
  vip: { fontSize: 16, fontWeight: '700', color: '#FFDBA5' },
  backdrop: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(20,12,25,0.54)' },
  sheet: {
    maxHeight: '90%',
    width: '100%',
    maxWidth: 560,
    alignSelf: 'center',
    backgroundColor: '#432D47',
    borderTopLeftRadius: 26,
    borderTopRightRadius: 26,
    overflow: 'hidden',
  },
  top: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingTop: 14,
    gap: 8,
  },
  close: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#ffffff20',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
