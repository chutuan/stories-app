/**
 * Google Analytics cho app (Firebase Analytics, module native modules/stories-analytics).
 *
 * Mục đích chính: cho Google Ads đếm được LƯỢT CÀI app từ quảng cáo. Firebase tự ghi
 * `first_open` (lần mở đầu tiên = một lượt cài) và `session_start`, Google Ads nhập
 * `first_open` làm chuyển đổi. Các sự kiện dưới đây cho biết người cài có đọc thật không.
 *
 * Không gửi gì nhận dạng người dùng: không user ID, không IDFA (pod không kèm AdSupport),
 * tín hiệu cá nhân hoá quảng cáo tắt sẵn (app.config.js). Chỉ có app instance ID của Firebase.
 *
 * Web, Expo Go hoặc build thiếu module thì mọi hàm thành no-op.
 *
 * Sự kiện:
 * - `screen_view`          màn đang xem (theo route, không kèm id truyện)
 * - `read_chapter`         mở được một chương để đọc {story_id, chapter}
 * - `rewarded_ad_watched`  xem hết quảng cáo có thưởng {placement: reader|rewards|audio}
 * - `vip_offer_open`       mở chi tiết VIP từ lời mời {placement}
 * - `vip_checkout_tap`     bấm đăng ký {placement}, chưa xác nhận thanh toán
 * - `review_prompt`        đã xin hệ thống hiện hộp đánh giá app {reason: finished_story|chapters}
 *                          (hệ thống có thể không hiện — xem lib/review-prompt)
 *
 * Hành vi trong app (thêm 24/12/2026). Lý do: 28 ngày trước đó 237 người vào trang chủ mà chỉ
 * 118 mở một truyện, và không có số nào cho biết họ thấy gì, bấm gì.
 * - `home_scroll`          cuộn trang chủ tới {percent: 25|50|75|100}, mỗi mốc một lần mỗi lần mở app
 * - `home_tab_tap`         đổi mục ở trang chủ {tab: discover|newest|ranking|free|genres}
 * - `select_story`         bấm vào một truyện {placement, story_id, position} (xem StoryPlacement)
 * - `select_category`      bấm vào một thể loại {category}
 * - `story_action`         nút ở trang truyện {action: read|continue|chapter|listen|save|unsave, story_id}
 * - `chapter_progress`     đọc tới {percent: 25|50|75} của chương {story_id, chapter}; hết chương
 *                          là `chapter_end_visible`
 * - `chapter_unlock`       mở chương bằng xu {story_id, chapter}
 * - `rewarded_ad_result`   một lượt xin quảng cáo có thưởng {placement, result: watched|skipped|unavailable}
 * - `audio_open`           người dùng mở màn nghe {story_id, chapter, narrated: yes|no}
 * - `audio_request`        bấm "Request audio" {story_id, chapter}
 * - `audio_start`          audio bắt đầu phát {story_id, chapter}
 * - `audio_finish`         nghe hết chương {story_id, chapter}
 * - `search_results`       tìm bằng chữ {results}. KHÔNG gửi chữ người dùng gõ: gửi thì phải khai thêm
 *                          "Search History" trong App Privacy và sửa chính sách riêng tư
 * - `vip_result`           kết quả một lần bấm mua {result: purchased|pending|canceled|failed}
 * - `notify_prompt`        lời mời bật thông báo {action: shown|accept|dismiss}
 * - `load_error`           tải nội dung lỗi {screen}
 *
 * Tham số mới muốn xem được trong báo cáo thì phải tạo phương diện tuỳ chỉnh cùng tên trong
 * Google Analytics (Quản trị > Định nghĩa tuỳ chỉnh); chỉ có tác dụng từ lúc tạo trở đi.
 */
import { NativeModule, requireOptionalNativeModule } from 'expo';

type Params = Record<string, string | number>;

declare class StoriesAnalyticsModule extends NativeModule {
  logEvent(name: string, params?: Params | null): void;
  logScreenView(screenName: string): void;
}

const Native = requireOptionalNativeModule<StoriesAnalyticsModule>('StoriesAnalytics');

/** Luật tên của Google Analytics: chữ/số/gạch dưới, bắt đầu bằng chữ, tối đa 40 ký tự. */
const NAME_RE = /^[a-zA-Z][a-zA-Z0-9_]{0,39}$/;

export function logEvent(name: string, params?: Params): void {
  if (!Native || !NAME_RE.test(name)) return;
  try {
    Native.logEvent(name, params ?? null);
  } catch {
    // Đo lường không bao giờ được làm hỏng thao tác của người dùng.
  }
}

export function logScreenView(screenName: string): void {
  if (!Native || !screenName) return;
  try {
    Native.logScreenView(screenName.slice(0, 100));
  } catch {
    // như trên
  }
}

/**
 * Chỗ người dùng bấm vào một truyện. Tham số tên `placement` như các sự kiện khác, KHÔNG dùng
 * `source`: Google Analytics hiểu `source` là nguồn truy cập (quảng cáo, chiến dịch).
 */
export type StoryPlacement =
  | 'hero' // truyện nổi bật: mở trang truyện
  | 'hero_read' // truyện nổi bật: nút "Read now", vào thẳng chương 1
  | 'resume' // thẻ "Continue reading" ở trang chủ
  | 'resume_sheet' // bảng "Pick up where you left off" lúc mở app
  | 'for_you'
  | 'week'
  | 'updated'
  | 'newest'
  | 'tab_newest'
  | 'tab_free'
  | 'tab_ranking'
  | 'category'
  | 'search'
  | 'saved'
  | 'history'
  | 'story_end' // gợi ý cuối truyện
  | 'notification';

/** `position` đếm từ 1; bỏ trống khi chỗ đó chỉ có một truyện. */
export function logSelectStory(placement: StoryPlacement, storyId: number | string, position?: number): void {
  const params: Params = { placement, story_id: Number(storyId) };
  if (position != null) params.position = position;
  logEvent('select_story', params);
}

export type LoadErrorScreen = 'home' | 'home_list' | 'story' | 'reader' | 'audio' | 'search' | 'category';

export function logLoadError(screen: LoadErrorScreen): void {
  logEvent('load_error', { screen });
}

const reached = new Set<string>();

/**
 * Ghi các mốc phần trăm vừa đạt, mỗi mốc MỘT lần cho mỗi `key` trong một lần mở app. Gọi được
 * từ onScroll: đã ghi rồi thì chỉ tốn vài phép tra Set.
 */
export function logMilestones(
  name: string,
  key: string,
  percent: number,
  milestones: readonly number[],
  params?: Params,
): void {
  for (const mark of milestones) {
    if (percent < mark) return;
    const id = `${name}:${key}:${mark}`;
    if (reached.has(id)) continue;
    reached.add(id);
    logEvent(name, { ...params, percent: mark });
  }
}
