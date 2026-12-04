import AsyncStorage from '@react-native-async-storage/async-storage';
import * as StoreReview from 'expo-store-review';

import { logEvent } from '@/lib/analytics';

/**
 * LỜI MỜI ĐÁNH GIÁ APP (từ 1.0.7, 04/12/2026).
 *
 * Tới 1.0.6, app 0 đánh giá trên cả hai Store dù có vài trăm lượt cài mỗi tháng. Số sao và số
 * đánh giá là thứ Store xếp hạng tìm kiếm và người xem trang app nhìn đầu tiên.
 *
 * Dùng hộp đánh giá CỦA HỆ THỐNG (iOS: SKStoreReviewController, Android: Play In-App Review),
 * không tự vẽ hộp riêng. Hệ thống tự quyết có hiện hay không (iOS tối đa 3 lần/365 ngày; Play có
 * hạn mức riêng và chỉ hiện với bản cài từ Play; TestFlight không bao giờ hiện).
 *
 * Hỏi vào lúc người ta vừa có trải nghiệm trọn vẹn, KHÔNG dựa vào ý kiến:
 * - cuộn tới cuối CHƯƠNG CUỐI của một truyện (đọc hết truyện), hoặc
 * - cuộn tới cuối một chương khi đã đọc từ READ_THRESHOLD chương trở lên.
 * Cố ý KHÔNG gắn vào năm khuôn mặt chấm chương (chỉ hỏi người vừa bấm "Loved it"): Play cấm hỏi
 * ý kiến rồi mới quyết có hiện hộp đánh giá hay không, Apple cũng không muốn lọc người hài lòng.
 *
 * Trong máy: tối đa MAX_ASKS lần, cách nhau ít nhất COOLDOWN_DAYS ngày — không làm phiền ai
 * dù hệ thống có cho phép. Chỉ lưu số đếm và mốc thời gian (AsyncStorage), không gửi đi đâu.
 */

const KEY = 'stories:review-prompt';
/** Đã đọc chừng này chương (đếm mỗi chương đọc được một lần) mới hỏi khi chưa đọc hết truyện nào. */
const READ_THRESHOLD = 8;
/** Cần ít nhất chừng này chương kể cả khi vừa đọc hết một truyện (truyện 1–2 chương thì chưa hỏi). */
const MIN_CHAPTERS = 3;
const MAX_ASKS = 3;
const COOLDOWN_DAYS = 90;
/** Đợi người đọc thấy dòng "End of Chapter" rồi mới hiện hộp, không bật lên giữa lúc đang cuộn. */
const DELAY_MS = 1200;

interface State {
  /** số chương đọc được, mỗi chương (truyện:chương) đếm một lần */
  read: number;
  /** vài chương gần nhất đã đếm, để mở lại cùng chương không đếm thêm */
  recent: string[];
  /** các lần đã xin hệ thống hiện hộp, ms */
  asked: number[];
}

let statePromise: Promise<State> | null = null;

function load(): Promise<State> {
  statePromise ??= AsyncStorage.getItem(KEY)
    .then((raw) => {
      const data = raw ? (JSON.parse(raw) as Partial<State>) : {};
      return {
        read: typeof data.read === 'number' ? data.read : 0,
        recent: Array.isArray(data.recent) ? data.recent.slice(-50) : [],
        asked: Array.isArray(data.asked) ? data.asked.filter((t) => typeof t === 'number') : [],
      };
    })
    .catch(() => ({ read: 0, recent: [], asked: [] }));
  return statePromise;
}

async function save(state: State): Promise<void> {
  await AsyncStorage.setItem(KEY, JSON.stringify(state)).catch(() => {});
}

/** Gọi mỗi khi một chương ĐỌC ĐƯỢC hiện ra (cùng chỗ ghi sự kiện `read_chapter`). */
export async function noteChapterRead(storyId: number, chapter: number): Promise<void> {
  const state = await load();
  const key = `${storyId}:${chapter}`;
  if (state.recent.includes(key)) return;
  state.recent = [...state.recent, key].slice(-50);
  state.read += 1;
  await save(state);
}

let pending = false;

/**
 * Gọi khi người đọc cuộn tới cuối một chương. `finishedStory`: đó là chương cuối của truyện.
 * Tự kiểm mọi điều kiện; không đủ thì không làm gì.
 */
export async function maybeAskForReview(finishedStory: boolean): Promise<void> {
  if (pending) return;
  pending = true;
  try {
    const state = await load();
    if (state.read < (finishedStory ? MIN_CHAPTERS : READ_THRESHOLD)) return;
    if (state.asked.length >= MAX_ASKS) return;
    const last = state.asked[state.asked.length - 1] ?? 0;
    if (Date.now() - last < COOLDOWN_DAYS * 24 * 60 * 60 * 1000) return;
    if (!(await StoreReview.isAvailableAsync())) return;

    // Ghi trước khi hiện: hộp có hiện hay không là do hệ thống, mình chỉ biết đã xin.
    state.asked = [...state.asked, Date.now()];
    await save(state);
    await new Promise((resolve) => setTimeout(resolve, DELAY_MS));
    logEvent('review_prompt', { reason: finishedStory ? 'finished_story' : 'chapters' });
    await StoreReview.requestReview();
  } catch {
    // Không bao giờ để lời mời đánh giá làm hỏng màn đọc.
  } finally {
    pending = false;
  }
}
