import { PlaybackProvider } from '@/store/playback';
import { VipProvider } from '@/store/vip';
import { Stack, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { AppOpenPrompts } from '@/components/app-open-prompts';
import { WindowControlsSafeArea } from '@/components/window-controls-safe-area';
import { Palette } from '@/constants/theme';
import { logScreenView } from '@/lib/analytics';
import { AudioUnlocksProvider } from '@/store/audio-unlocks';
import { ConfigProvider } from '@/store/config';
import { HistoryProvider } from '@/store/history';
import { NotificationsProvider } from '@/store/notifications';
import { RewardsProvider } from '@/store/rewards';
import { WalletProvider } from '@/store/wallet';

/**
 * Hoạt ảnh chuyển màn theo hướng đọc.
 * `dir=prev` -> trượt từ trái, `dir=next` -> từ phải, không có `dir` (mở lần đầu
 * từ nơi khác) -> dùng hoạt ảnh mặc định của màn đó.
 */
function readingAnimation(
  route: { params?: object },
  fallback: 'slide_from_right' | 'slide_from_bottom',
): 'slide_from_left' | 'slide_from_right' | 'slide_from_bottom' {
  const dir = (route.params as { dir?: string } | undefined)?.dir;
  if (dir === 'prev') return 'slide_from_left';
  if (dir === 'next') return 'slide_from_right';
  return fallback;
}

/**
 * Báo màn đang xem cho Google Analytics. Dùng MẪU route (vd. `reader/[storyId]/[number]`)
 * chứ không dùng đường dẫn thật, để báo cáo gom theo loại màn thay vì tách theo từng truyện.
 * Nhóm `(tabs)` bị bỏ; tab đầu (route rỗng) gọi là `home`.
 */
function ScreenTracker() {
  const segments = useSegments() as string[];
  const name = segments.filter((s) => !(s.startsWith('(') && s.endsWith(')'))).join('/') || 'home';
  useEffect(() => {
    logScreenView(name);
  }, [name]);
  return null;
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      {/* iPad chạy dạng cửa sổ: đẩy safe area xuống dưới cụm nút cửa sổ của iPadOS 26. */}
      <WindowControlsSafeArea>
        {/* Cấu hình từ admin (GET /api/config). Nằm ngoài cùng vì không phụ thuộc ví
            hay sổ phần thưởng; có sẵn mặc định nên không chặn lần render đầu. */}
        <ConfigProvider>
          <VipProvider><WalletProvider>
            {/* Lịch sử đọc (chỉ lưu trên máy). Ghi từ màn đọc và màn nghe, đọc ở tab Library. */}
            <HistoryProvider>
              {/* Sổ cái nhiệm vụ hằng ngày phải nằm ở GỐC. Quảng cáo thưởng xuất hiện ở
                  cả tab Phần thưởng, màn đọc và màn nghe; chỉ khi ba nơi dùng CHUNG một
                  sổ thì hạn mức AD_TASK_LIMIT lượt/ngày mới có hiệu lực. Bọc riêng lẻ ở
                  từng màn sẽ tạo nhiều sổ độc lập cùng ghi đè một khoá AsyncStorage. */}
              <RewardsProvider>
                <NotificationsProvider>
                  {/* Audio mở bằng quảng cáo, 24 giờ mỗi chương — màn nghe và mục lục của nó đọc chung. */}
                  <AudioUnlocksProvider><PlaybackProvider>
                    {/* Giao diện SÁNG -> nội dung status bar phải TỐI */}
                    <StatusBar style="dark" />
                    <Stack
                      screenOptions={{
                        headerShown: false,
                        contentStyle: { backgroundColor: Palette.bg },
                        animation: 'slide_from_right',
                      }}>
                      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
                      <Stack.Screen name="story/[id]" />
                      {/*
                        Lùi chương phải trượt vào từ TRÁI, tiến chương từ PHẢI. Prev và Next đều
                        là router.replace trên CÙNG một route nên nếu để nguyên `slide_from_right`
                        của screenOptions thì bấm Previous vẫn trượt như Next — đúng lỗi đã gặp.

                        Hướng đi kèm trong tham số `dir` của route và phải đọc Ở ĐÂY, dạng hàm:
                        options dạng hàm được tính lúc dựng descriptor, tức TRƯỚC khi hoạt ảnh
                        chạy. Đặt trong màn hình bằng <Stack.Screen options={...}> thì tới lượt
                        effect sau lần render đầu mới áp, khi đó hoạt ảnh đã bắt đầu rồi.
                      */}
                      <Stack.Screen
                        name="reader/[storyId]/[number]"
                        options={({ route }) => ({
                          animation: readingAnimation(route, 'slide_from_right'),
                        })}
                      />
                      {/* Mở trình phát thì trượt lên từ đáy; đổi chương bên trong thì trượt ngang. */}
                      <Stack.Screen
                        name="audio/[storyId]/[number]"
                        options={({ route }) => ({
                          animation: readingAnimation(route, 'slide_from_bottom'),
                        })}
                      />
                    </Stack>
                    {/* "Đọc tiếp" khi mở app và lời mời bật thông báo — bảng trượt nằm trên mọi màn. */}
                    <AppOpenPrompts />
                    <ScreenTracker />
                  </PlaybackProvider></AudioUnlocksProvider>
                </NotificationsProvider>
              </RewardsProvider>
            </HistoryProvider>
          </WalletProvider></VipProvider>
        </ConfigProvider>
      </WindowControlsSafeArea>
    </SafeAreaProvider>
  );
}
