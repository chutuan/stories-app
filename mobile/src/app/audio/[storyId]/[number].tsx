import { VipOffer } from '@/store/vip';
import { usePlayback } from '@/store/playback';
import AsyncStorage from '@react-native-async-storage/async-storage';
/**
 * MÀN NGHE SÁCH NÓI — route `/audio/[storyId]/[number]`
 *
 * NGUỒN ÂM THANH: chỉ lấy link MP3 thật từ backend (`audio_url` của API chương)
 * rồi phát bằng expo-audio (useAudioPlayer / useAudioPlayerStatus — SDK 57).
 * KHÔNG dùng TTS trên máy (expo-speech đã bị gỡ khỏi dự án).
 *
 * Chương chưa có file MP3 -> `audio_url` = null: KHÔNG dựng nút Phát, thanh tua hay nút tốc độ,
 * chỉ hiện thẻ có nút "Request audio" (Tuấn chọn 24/12/2026). Bản cũ để nút Phát xám bấm không
 * ăn, và Apple từ chối 1.1.0 (24) vì đúng chuyện đó: "unresponsive when we tapped on the play
 * button" (Guideline 2.1(a)). Đừng bao giờ hiện nút Phát mà bấm không có gì xảy ra.
 * TUYỆT ĐỐI không giả lập tiến trình chạy khi không có file thật.
 *
 * MỞ AUDIO BẰNG QUẢNG CÁO (Tuấn yêu cầu 10/11/2026): mọi chương, miễn phí hay trả xu, đều
 * phải xem một quảng cáo có thưởng mới nghe được; mỗi lượt mở đúng chương này trong 24 giờ
 * (store/audio-unlocks). Không có quảng cáo để chiếu thì MỞ LUÔN chương đó 24 giờ (Tuấn chọn
 * 22/12/2026): bản cũ báo "Audio is currently unavailable" và Apple từ chối 1.1.0 vì máy duyệt
 * không có quảng cáo nên bấm Phát chỉ thấy lỗi (Guideline 2.1(a)).
 * Chương chưa có MP3 thì không chiếu quảng cáo (không có gì để thưởng).
 *
 * Mỗi lần màn này mở một chương do người dùng bấm (không tính tự chuyển chương) được báo
 * lên server (`recordAudioRequest`) — trang admin/audio xếp chương theo số người muốn nghe.
 */

import { Ionicons } from '@expo/vector-icons';
import Slider from '@react-native-community/slider';
import { useEventListener } from 'expo';
import { setAudioModeAsync, useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { Stack, useIsFocused, useLocalSearchParams, useRouter } from 'expo-router';
import type { Href } from 'expo-router';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Animated,
  Easing,
  FlatList,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { EmptyState } from '@/components/empty-state';
import { Skeleton } from '@/components/skeleton';
import {
  coverGradient,
  FontSize,
  FontWeight,
  Gradients,
  Layout,
  LineHeight,
  Palette,
  Radius,
  Shadow,
  Spacing,
  withAlpha,
} from '@/constants/theme';
import { useAdsAllowed, showRewarded, waitForAds, type RewardedResult } from '@/lib/ads';
import { logEvent, logLoadError } from '@/lib/analytics';
import { request as fetchJson, recordAudioRequest } from '@/lib/api';
import { CONTENT_MAX_WIDTH, SHEET_MAX_WIDTH, useResponsive } from '@/lib/responsive';
import { useAudioUnlocks } from '@/store/audio-unlocks';
import { useHistory } from '@/store/history';

type IoniconName = keyof typeof Ionicons.glyphMap;

/* ------------------------------------------------------------------ */
/* KIỂU DỮ LIỆU + GỌI API                                              */
/* ------------------------------------------------------------------ */
/* `audio_url` / `has_audio` là field MỚI của backend, chưa có trong
   src/lib/api.ts. Chỉ agent "màn khám phá" được sửa file đó, nên ở đây
   khai báo kiểu và gọi fetch cục bộ để tránh tranh chấp file. */

interface AudioChapter {
  id: number;
  story_id: number;
  number: number;
  title: string;
  is_free: boolean;
  /** URL MP3 tuyệt đối, null khi chương chưa có bản audio */
  audio_url: string | null;
  prev: number | null;
  next: number | null;
  story: { id: number; title: string; free_chapters: number };
}

interface AudioChapterMeta {
  id: number;
  number: number;
  title: string;
  is_free: boolean;
  /** chương đã có file MP3 chưa */
  has_audio?: boolean;
}

interface AudioStory {
  id: number;
  title: string;
  author: string | null;
  thumbnail_url: string | null;
  chapters_count: number;
  chapters?: AudioChapterMeta[];
}

/**
 * Phiên âm thanh: nghe được cả khi máy đang ở chế độ im lặng và khi khoá màn hình.
 * Nút điều khiển trên màn hình khoá chỉ hiện khi interruptionMode là 'doNotMix' (tài liệu
 * expo-audio, setActiveForLockScreen). Gọi lại sau mỗi lượt quảng cáo.
 */
function applyAudioMode(): void {
  setAudioModeAsync({
    playsInSilentMode: true,
    shouldPlayInBackground: true,
    interruptionMode: 'doNotMix',
  }).catch(() => {});
}



/* ------------------------------------------------------------------ */
/* HẰNG SỐ                                                             */
/* ------------------------------------------------------------------ */

/** Các mức tốc độ phát, áp thẳng vào player bằng setPlaybackRate. */

const SPEEDS = [1, 1.25, 1.5, 2] as const;
/** Nhãn hiển thị (dấu chấm thập phân) cho từng mức tốc độ. */
const SPEED_LABELS = ['1x', '1.25x', '1.5x', '2x'] as const;
/** Người dùng đã bấm Phát và đang chờ: quảng cáo tải lâu hơn mức này thì mở luôn chương. */
const AUDIO_AD_LOAD_TIMEOUT_MS = 15_000;
/** Vừa mở app: chờ cửa hàng báo có VIP hay không (store/vip.tsx tự chốt sau 5 giây). */
const ADS_READY_TIMEOUT_MS = 6_000;
/** Đã bấm "Request audio" thì nhớ chừng này; cũ hơn mà vẫn chưa có audio thì cho bấm lại. */
const AUDIO_REQUEST_TTL_MS = 72 * 60 * 60 * 1000;
/** Số giây tua mỗi lần bấm nút lùi/tiến. */
const SKIP_SECONDS = 15;
/** Chiều cao 1 dòng trong bảng mục lục (cố định để FlatList nhảy đúng vị trí). */
const SHEET_ROW_HEIGHT = 56;
/**
 * Bìa to nhất: iPhone 232, màn rộng (iPad) 440 — vẫn bị chặn theo chiều cao cửa sổ: iPhone
 * 28% chiều cao, iPad 36% (thanh điều khiển dưới đáy cao cố định, nên màn cao còn dư chỗ).
 */
const COVER_MAX = 232;
const COVER_MAX_WIDE = 440;
const COVER_HEIGHT_SHARE = 0.28;
const COVER_HEIGHT_SHARE_WIDE = 0.36;

/* ------------------------------------------------------------------ */
/* HÀM PHỤ                                                             */
/* ------------------------------------------------------------------ */

/** Giây -> "m:ss" (hoặc "h:mm:ss" khi dài hơn 1 tiếng). */
function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds <= 0) return '0:00';
  const total = Math.floor(seconds);
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  const ss = String(s).padStart(2, '0');
  if (h > 0) return `${h}:${String(m).padStart(2, '0')}:${ss}`;
  return `${m}:${ss}`;
}

/** Bỏ tiền tố "Chương N:" trùng lặp trong tên chương (số chương đã hiện riêng). */
function chapterLabel(chapter: { number: number; title: string }): string {
  const raw = (chapter.title ?? '').trim();
  if (!raw) return `Chapter ${chapter.number}`;
  const prefix = new RegExp(`^(chương|chuong|chapter)\\s*0*${chapter.number}\\b\\s*[:.\\-–—]*\\s*`, 'i');
  const stripped = raw.replace(prefix, '').trim();
  return stripped.length > 0 ? stripped : raw;
}

/** Chữ cái đầu cho bìa dự phòng. */
function initialOf(title?: string | null): string {
  const ch = (title ?? '').trim().charAt(0);
  return ch ? ch.toUpperCase() : '?';
}

/** Chương gần nhất đã ghi `audio_start`; ở ngoài component vì trình phát sống lâu hơn màn này. */
let lastStartedKey = '';

/* ------------------------------------------------------------------ */
/* MÀN HÌNH                                                            */
/* ------------------------------------------------------------------ */

interface ChapterRow {
  number: number;
  title: string;
  hasAudio: boolean;
  /** có file nhưng chưa mở bằng quảng cáo (hoặc đã quá 24 giờ) */
  locked: boolean;
}

/** Chương kế tiếp — dữ liệu cần để quyết định làm gì khi nghe hết chương này. */
interface NextChapter {
  number: number;
  /** đã có file MP3 chưa; `null` = chưa biết (mục lục chưa tải xong) */
  hasAudio: boolean | null;
}

export default function AudioPlayerScreen() {
  const { storyId, number, autoplay } = useLocalSearchParams<{
    storyId: string;
    number: string;
    /** '1' khi màn hình mở ra do TỰ CHUYỂN CHƯƠNG -> phát ngay sau khi nạp xong */
    autoplay?: string;
  }>();
  const chapterNumber = Number(number);
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { width, height, wide, contentInset } = useResponsive();
  /** Audio mở bằng quảng cáo, mỗi chương 24 giờ — tách khỏi khoá xu của chữ. */
  const { isAudioUnlocked, unlockAudio } = useAudioUnlocks();
  const { record: recordHistory } = useHistory();
  /**
   * Modal của React Native phủ TOÀN BỘ cửa sổ app, không nằm trong ngăn xếp
   * điều hướng. Nếu màn này vẫn còn mount bên dưới một màn khác (deep link đẩy
   * route mới lên trên), modal sẽ nổi đè lên màn đang xem. Suy ra theo tiêu điểm
   * để mọi modal của màn này tự biến mất khi màn không còn được xem.
   */
  const focused = useIsFocused();
  const autoplayRequested = autoplay === '1';

  /** Chương đã tải (kèm số chương của nó để đổi chương là tự về trạng thái tải). */
  const [chapterData, setChapterData] = useState<AudioChapter | null>(null);
  /** Số chương tải lỗi — so với chapterNumber để biết lỗi còn hiệu lực không. */
  const [failedNumber, setFailedNumber] = useState<number | null>(null);
  const [retryCount, setRetryCount] = useState(0);
  const [story, setStory] = useState<AudioStory | null>(null);
  const [speedIndex, setSpeedIndex] = useState(0);
  const [tocOpen, setTocOpen] = useState(false);
  /** Vị trí đang kéo trên thanh tiến trình (null = không kéo). */
  const [seeking, setSeeking] = useState<number | null>(null);
  const [coverFailed, setCoverFailed] = useState(false);
  /** Đang chiếu quảng cáo mở audio. */
  const [watchingAd, setWatchingAd] = useState(false);
  /** Chương vừa đóng quảng cáo sớm; giữ số chương để không dính sang chương khác. */
  const [unfinishedAd, setUnfinishedAd] = useState<number | null>(null);
  /** Chương vừa mở bằng quảng cáo: phát luôn khi file nạp xong, người dùng đã bấm Phát rồi. */
  const [startAfterUnlock, setStartAfterUnlock] = useState<number | null>(null);

  /* ---- Tải chương ---- */
  useEffect(() => {
    let alive = true;
    fetchJson<AudioChapter>(`/stories/${storyId}/chapters/${chapterNumber}`)
      .then((data) => {
        if (alive) setChapterData(data);
      })
      .catch(() => {
        if (!alive) return;
        setFailedNumber(chapterNumber);
        logLoadError('audio');
      });
    return () => {
      alive = false;
    };
  }, [storyId, chapterNumber, retryCount]);

  /* ---- Tải truyện (bìa, tác giả, mục lục) — lỗi thì bỏ qua ---- */
  useEffect(() => {
    let alive = true;
    fetchJson<AudioStory>(`/stories/${storyId}`)
      .then((data) => {
        if (alive) setStory(data);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [storyId, retryCount]);

  /* ---- Lượt bấm nghe: báo server mỗi lần màn này mở một chương do NGƯỜI DÙNG chọn
         (nút tai nghe, nút Listen, đổi chương trong trình phát). Tự chuyển chương khi nghe
         hết (`autoplay=1`) không phải lượt bấm nên không tính. ---- */
  useEffect(() => {
    if (autoplayRequested) return;
    recordAudioRequest(storyId, chapterNumber, 'click');
  }, [storyId, chapterNumber, autoplayRequested]);

  /* ---- Cấu hình phiên âm thanh (xem applyAudioMode) ---- */
  useEffect(() => {
    applyAudioMode();
  }, []);

  const chapter = chapterData && chapterData.number === chapterNumber ? chapterData : null;
  const failed = failedNumber === chapterNumber;
  const loading = !chapter && !failed;

  /* Có file MP3 nhưng chưa xem quảng cáo mở chương này (hoặc đã quá 24 giờ). */
  const locked = chapter ? chapter.audio_url != null && !isAudioUnlocked(storyId, chapterNumber) : false;
  const audioUrl = chapter && !locked ? chapter.audio_url : null;
  /** Nghe được ngay: có file VÀ đã mở bằng quảng cáo. */
  const {player: shared, track, select, until, setUntil} = usePlayback();
  const idle = useAudioPlayer(null);
  const hasAudio = !!audioUrl && track?.id === storyId && track.number === chapterNumber && track.url === audioUrl;
  useEffect(() => {
    if (!focused || !chapter || hasAudio) return;
    select(audioUrl ? {url:audioUrl,id:storyId,number:chapterNumber,title:chapter.story.title} : null);
  },[focused,chapter,audioUrl,storyId,chapterNumber,select,hasAudio]);
  /**
   * Nút Phát bấm được: phát luôn, hoặc (khi còn khoá) chiếu quảng cáo để mở. Không đợi
   * `adsAllowed`: vài giây đầu sau khi mở app nó còn tắt, bấm thì watchAdToListen tự chờ.
   */
  const adsAllowed = useAdsAllowed();
  const playEnabled = hasAudio || locked;

  /* ---- Chương chưa có MP3: xin giọng đọc ---- */
  const noAudio = chapter != null && chapter.audio_url == null;
  const requestKey = `audio-requested:${storyId}:${chapterNumber}`;
  const [requests, setRequests] = useState<Record<string, 'sending' | 'sent' | undefined>>({});
  const requestState = requests[requestKey];
  useEffect(() => {
    if (!noAudio) return;
    let alive = true;
    AsyncStorage.getItem(requestKey)
      .then((at) => {
        if (alive && Date.now() - Number(at ?? 0) < AUDIO_REQUEST_TTL_MS)
          setRequests((r) => ({ ...r, [requestKey]: 'sent' }));
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [noAudio, requestKey]);
  const requestAudio = useCallback(async () => {
    logEvent('audio_request', { story_id: Number(storyId), chapter: chapterNumber });
    setRequests((r) => ({ ...r, [requestKey]: 'sending' }));
    const ok = await recordAudioRequest(storyId, chapterNumber, 'click');
    setRequests((r) => ({ ...r, [requestKey]: ok ? 'sent' : undefined }));
    if (ok) AsyncStorage.setItem(requestKey, String(Date.now())).catch(() => {});
    else Alert.alert("Couldn't send your request", 'Check your connection and try again.');
  }, [requestKey, storyId, chapterNumber]);

  // Lịch sử đọc: nghe một chương cũng tính là đã đọc tới đó. Chỉ ghi khi chương nghe được
  // (màn khoá / chương chưa có audio thì người dùng chưa nghe gì).
  useEffect(() => {
    if (!chapter || !hasAudio) return;
    recordHistory({
      storyId: chapter.story.id,
      title: chapter.story.title,
      thumbnailUrl: story?.thumbnail_url ?? null,
      chapter: chapter.number,
      chapterTitle: chapter.title,
      chaptersCount: story?.chapters_count ?? null,
    });
  }, [chapter, hasAudio, story, recordHistory]);

  /* ---- PLAYER (expo-audio) ----
     Đổi `source` là hook tự tạo player mới và giải phóng player cũ;
     rời màn hình thì hook tự release, không cần gọi remove(). */
  const player = hasAudio ? shared : idle;
  const status = useAudioPlayerStatus(player);

  /**
   * STATUS CÓ THỂ CÒN LÀ CỦA PLAYER CŨ.
   * `useAudioPlayerStatus` dựng trên `useEvent`, mà `useEvent` chỉ nhận giá trị
   * khởi tạo ở lần render ĐẦU TIÊN. Đổi chương -> player mới được tạo nhưng state
   * vẫn giữ bản tin cuối của player cũ cho tới khi player mới bắn sự kiện đầu tiên;
   * bản tin đó còn mang `didJustFinish: true` và thời lượng của chương trước. Tin
   * vào nó thì tự chuyển chương sẽ nhảy dây chuyền qua sạch các chương còn lại.
   * `status.id` rỗng (nền tảng không điền) thì coi như hợp lệ, để không kẹt mãi.
   */
  const statusFresh = !status.id || status.id === player.id;

  const playing = statusFresh && status.playing;
  const duration = statusFresh && status.duration > 0 ? status.duration : 0;
  const currentTime = statusFresh ? Math.max(0, status.currentTime) : 0;
  const audioKey = `listen:${storyId}:${chapterNumber}`;

  /* ---- Google Analytics: mở màn nghe (do người dùng chọn), rồi có phát được thật không ---- */
  const openedKey = useRef('');
  useEffect(() => {
    if (!chapter || autoplayRequested || openedKey.current === audioKey) return;
    openedKey.current = audioKey;
    logEvent('audio_open', {
      story_id: chapter.story.id,
      chapter: chapter.number,
      narrated: chapter.audio_url ? 'yes' : 'no',
    });
  }, [chapter, autoplayRequested, audioKey]);
  useEffect(() => {
    // Trình phát dùng chung cả app: mở lại màn này lúc đang phát thì không tính là lần phát mới.
    if (!playing || !chapter || lastStartedKey === audioKey) return;
    lastStartedKey = audioKey;
    logEvent('audio_start', { story_id: chapter.story.id, chapter: chapter.number });
  }, [playing, chapter, audioKey]);

  const resumed = useRef('');
  const [clock,setClock]=useState(Date.now);
  useEffect(()=>{
    if (!until) return;
    const timer=setInterval(()=>setClock(Date.now()),1000);
    return ()=>clearInterval(timer);
  },[until]);
  const sleep = Math.max(0, Math.ceil((until - clock) / 60000));
  useEffect(() => {
    if (!hasAudio || !duration || resumed.current === audioKey) return;
    let active = true;
    AsyncStorage.getItem(audioKey).then(async value => {
      if (!active) return;
      const time = Number(value);
      if (player.currentTime < 1 && time > 0 && time < duration - 2) await player.seekTo(time);
    }).catch(() => {}).finally(() => { if (active) resumed.current = audioKey; });
    return () => { active = false; };
  }, [audioKey, player, hasAudio, duration]);
  /**
   * Nút điều khiển trên màn hình khoá: đăng ký MỘT lần cho mỗi player. expo-audio (iOS) gắn thêm
   * một bộ nút ở mỗi lần gọi mà không gỡ bộ cũ, nên gọi lại sau mỗi lần bấm Phát thì một lần
   * bấm nút tai nghe chạy nhiều lần (dừng rồi phát lại ngay).
   */
  const lockScreenPlayer = useRef('');
  const lockTitle = chapter ? chapter.title || 'Chapter ' + chapter.number : null;
  const lockArtist = story?.title;
  useEffect(() => {
    if (!playing || !lockTitle) return;
    const metadata = { title: lockTitle, artist: lockArtist };
    try {
      if (lockScreenPlayer.current === player.id) player.updateLockScreenMetadata(metadata);
      else player.setActiveForLockScreen(true, metadata);
      lockScreenPlayer.current = player.id;
    } catch {
      // player vừa được giải phóng — bỏ qua
    }
  }, [playing, player, lockTitle, lockArtist]);
  const lastSave = useRef(0);
  const position = seeking ?? currentTime;
  const playbackError = statusFresh ? status.error : null;
  /**
   * Đang nạp/đệm file: nút phát hiện vòng xoay thay vì icon.
   * Có lỗi phát thì thôi quay (không để vòng xoay chạy mãi), lỗi đã có thẻ
   * thông báo riêng phía trên thanh tiến trình.
   */
  const busy =
    hasAudio &&
    !playbackError &&
    (!statusFresh || !status.isLoaded || (status.isBuffering && playing));

  /* ---- Áp tốc độ phát (áp lại mỗi khi đổi mức hoặc file vừa nạp xong) ---- */
  useEffect(() => {
    if (!hasAudio) return;
    try {
      player.setPlaybackRate(SPEEDS[speedIndex], 'high');
    } catch {
      // một số nền tảng không đổi được tốc độ — bỏ qua
    }
  }, [player, speedIndex, hasAudio, status.isLoaded]);

  /* ---- Hành động ---- */

  const retry = useCallback(() => {
    setFailedNumber(null);
    setRetryCount((n) => n + 1);
  }, []);

  const togglePlay = useCallback(() => {
    if (!hasAudio) return;
    if (playing) {
      player.pause();
      return;
    }
    // Đã nghe hết chương -> tua về đầu rồi phát lại.
    // (Cố tình KHÔNG tự tua về 0 lúc `didJustFinish`: thanh tiến trình cần
    //  đứng ở cuối để người dùng biết đã nghe hết, và để nút tua +15 giây
    //  không bị nhảy ngược về đầu.)
    if (duration > 0 && currentTime >= duration - 0.25) {
      player
        .seekTo(0)
        .then(() => player.play())
        .catch(() => {});
      return;
    }
    player.play();
  }, [hasAudio, playing, player, duration, currentTime]);

  const skip = useCallback(
    (delta: number) => {
      if (!hasAudio) return;
      const upper = duration > 0 ? Math.max(duration - 0.2, 0) : currentTime + Math.abs(delta);
      const target = Math.min(Math.max(currentTime + delta, 0), upper);
      player.seekTo(target).catch(() => {});
    },
    [hasAudio, player, duration, currentTime],
  );

  const handleSeekStart = useCallback((value: number) => {
    setSeeking(value);
  }, []);

  const handleSeekChange = useCallback(
    (value: number) => {
      // Chỉ nhận khi người dùng đang thực sự kéo, tránh nhiễu khi `value` tự cập nhật.
      if (seeking != null) setSeeking(value);
    },
    [seeking],
  );

  const handleSeekEnd = useCallback(
    (value: number) => {
      if (!hasAudio) {
        setSeeking(null);
        return;
      }
      // Giữ vị trí vừa thả cho tới khi player tua xong -> thanh không bị giật về.
      player
        .seekTo(Math.max(0, value))
        .catch(() => {})
        .finally(() => setSeeking(null));
    },
    [hasAudio, player],
  );

  /**
   * Chiếu quảng cáo có thưởng để mở audio chương này 24 giờ. Mỗi lượt xem hết chỉ mở ĐÚNG
   * chương đang mở. Không có quảng cáo (no-fill, chặn quảng cáo) thì mở luôn: lúc đó vốn
   * không có gì để thu, còn người bấm Phát thì phải nghe được.
   */
  const watchAdToListen = useCallback(async () => {
    if (watchingAd || !chapter || chapter.audio_url == null) return;
    const number = chapter.number;
    setUnfinishedAd(null);
    setWatchingAd(true);
    try {
      const adsReady = await waitForAds(ADS_READY_TIMEOUT_MS);
      const { rewarded, unavailable }: RewardedResult = adsReady
        ? await showRewarded('audio', AUDIO_AD_LOAD_TIMEOUT_MS)
        : { rewarded: false, unavailable: true };
      // SDK quảng cáo chưa sẵn sàng thì showRewarded không chạy, nên không tự ghi sự kiện này.
      if (!adsReady) logEvent('rewarded_ad_result', { placement: 'audio', result: 'unavailable' });
      if (!rewarded && !unavailable) {
        setUnfinishedAd(number);
        return;
      }
      unlockAudio(storyId, number);
      // `unlock` trên admin/audio nghĩa là "đã xem hết quảng cáo": lượt mở bù không tính.
      if (rewarded) recordAudioRequest(storyId, number, 'unlock');
      // SDK quảng cáo có thể đổi phiên âm thanh của máy lúc chiếu video: đặt lại trước khi phát.
      applyAudioMode();
      setStartAfterUnlock(number);
    } finally {
      setWatchingAd(false);
    }
  }, [watchingAd, chapter, storyId, unlockAudio]);

  const pressPlay = useCallback(() => {
    if (locked) {
      watchAdToListen();
      return;
    }
    togglePlay();
  }, [locked, watchAdToListen, togglePlay]);

  const cycleSpeed = useCallback(() => {
    setSpeedIndex((i) => (i + 1) % SPEEDS.length);
  }, []);

  const goChapter = useCallback(
    (target: number | null, options?: { autoplay?: boolean }) => {
      if (target == null) return;
      setTocOpen(false);
      setSeeking(null);
      // `autoplay=1` để màn hình đích tự bấm phát; chuyển chương THỦ CÔNG không
      // gắn cờ này, giữ nguyên nếp cũ là người dùng tự bấm nút phát.
      // `dir` để app/_layout.tsx chọn chiều trượt (lùi chương thì vào từ trái) và
      // để không trượt lên từ đáy mỗi lần đổi chương — hoạt ảnh đó dành cho lúc MỞ
      // trình phát, dùng lại khi tự chuyển chương thì rất giật.
      const dir = chapter && target < chapter.number ? 'prev' : 'next';
      const query = `?dir=${dir}` + (options?.autoplay ? '&autoplay=1' : '');
      // typedRoutes đang bật nhưng route mới chỉ được sinh kiểu khi chạy expo start,
      // nên ép kiểu Href cho đường dẫn động này.
      router.replace(`/audio/${storyId}/${target}${query}` as Href);
    },
    [router, storyId, chapter],
  );

  const openReader = useCallback(() => {
    router.replace(`/reader/${storyId}/${chapterNumber}`);
  }, [router, storyId, chapterNumber]);

  /* ---- Dữ liệu hiển thị ---- */

  const storyTitle = story?.title ?? chapter?.story.title ?? null;
  const author = story?.author?.trim();
  const authorLabel = author && author.length > 0 ? author : 'Unknown author';
  const title = chapter ? chapterLabel(chapter) : null;
  const totalChapters = story?.chapters_count ?? null;

  const chapterRows = useMemo<ChapterRow[]>(() => {
    const list = story?.chapters ?? [];
    return list.map((c) => ({
      number: c.number,
      title: chapterLabel(c),
      hasAudio: c.has_audio === true,
      locked: c.has_audio === true && !isAudioUnlocked(storyId, c.number),
    }));
  }, [story, isAudioUnlocked, storyId]);

  /* ---- Chương kế tiếp ---- */
  const nextInfo = useMemo<NextChapter | null>(() => {
    const target = chapter?.next;
    if (!chapter || target == null) return null;
    const meta = story?.chapters?.find((c) => c.number === target) ?? null;
    return {
      number: target,
      hasAudio: meta ? meta.has_audio === true : null,
    };
  }, [chapter, story]);

  /* ---- Tự phát khi màn hình được mở bằng cách tự chuyển chương, hoặc ngay sau khi
     vừa xem quảng cáo mở chương này (người dùng đã bấm Phát).
     Mỗi player (mỗi chương) chỉ tự bấm phát ĐÚNG MỘT LẦN: người dùng bấm tạm
     dừng xong thì không bị hệ thống bật lại. */
  const autoStartedRef = useRef<string | null>(null);
  const wantAutoStart = autoplayRequested || startAfterUnlock === chapterNumber;
  useEffect(() => {
    if (!wantAutoStart || !hasAudio) return;
    if (!statusFresh || !status.isLoaded) return;
    if (autoStartedRef.current === player.id) return;
    autoStartedRef.current = player.id;
    try {
      player.play();
    } catch {
      // player vừa được giải phóng — bỏ qua
    }
  }, [wantAutoStart, hasAudio, statusFresh, status.isLoaded, player]);

  /* ---- Nghe hết chương thì làm gì ---- */
  const handleFinished = useCallback(() => {
    // Không còn được xem (đã sang màn khác) thì im lặng: không tự chuyển chương
    // và không bật modal đè lên màn người dùng đang đọc.
    if (!focused) return;
    // Hết truyện: không còn chương sau, cứ để thanh tiến trình đứng ở cuối.
    if (!nextInfo) return;
    // Chương sau chắc chắn CHƯA có MP3 -> ở lại, nhảy sang cũng không phát được.
    // `null` (chưa biết) thì vẫn nhảy: màn hình đích tự báo nếu thiếu audio.
    if (nextInfo.hasAudio === false) return;
    // Chương sau chưa mở bằng quảng cáo thì màn đích hiện nút "Watch ad" và chờ người dùng
    // bấm — quảng cáo có thưởng không được tự bật khi người dùng chưa chọn xem.
    goChapter(nextInfo.number, { autoplay: true });
  }, [focused, nextInfo, goChapter]);

  /**
   * Bắt lúc nghe hết TRÊN LUỒNG SỰ KIỆN, không đọc từ state đã render.
   *
   * `useAudioPlayerStatus` chỉ là `useState` bọc quanh sự kiện, nên hai bản tin bắn
   * sát nhau sẽ gộp thành MỘT lần render mang giá trị của bản tin SAU. Trên iOS,
   * ngay sau bản tin `didJustFinish: true` thường còn một bản tin của bộ đếm thời
   * gian (didJustFinish: false); component không bao giờ render với `true` và cả
   * tính năng im lặng không chạy. Nghe thẳng sự kiện thì không bản tin nào bị nuốt.
   *
   * useEventListener tự giữ listener mới nhất trong ref nên truyền closure thẳng
   * vào đây không làm đăng ký lại sau mỗi lần render.
   */
  const finishRef = useRef<{ id: string; finished: boolean }>({ id: '', finished: false });
  useEventListener(player, 'playbackStatusUpdate', (s) => {
    // Bản tin của player CŨ (vừa đổi chương) còn mang didJustFinish của chương trước.
    if (s.id && s.id !== player.id) return;
    if (s.didJustFinish) AsyncStorage.removeItem(audioKey).catch(() => {});
    else if (resumed.current === audioKey && s.playing && Date.now() - lastSave.current > 2000) {
      lastSave.current = Date.now();
      AsyncStorage.setItem(audioKey, String(s.currentTime)).catch(() => {});
    }
    if (!s.didJustFinish) {
      finishRef.current = { id: player.id, finished: false };
      return;
    }
    if (finishRef.current.id === player.id && finishRef.current.finished) return;
    finishRef.current = { id: player.id, finished: true };
    if (chapter) logEvent('audio_finish', { story_id: chapter.story.id, chapter: chapter.number });
    if (chapter && hasAudio) recordHistory({storyId:chapter.story.id,title:chapter.story.title,
      thumbnailUrl:story?.thumbnail_url ?? null,chapter:chapter.number,chapterTitle:chapter.title,
      chaptersCount:story?.chapters_count ?? null,completed:true,nextAfterRead:chapter.next});
    handleFinished();
  });


  /* Loại thông báo cần hiện phía trên thanh tiến trình. */
  const notice: 'no-audio' | 'locked' | 'ad-not-finished' | null = !chapter
    ? null
    : noAudio
      ? 'no-audio'
      : locked && adsAllowed
        ? unfinishedAd === chapterNumber
          ? 'ad-not-finished'
          : 'locked'
        : null;

  /* ---- Kích thước bìa + đĩa than ---- */
  const coverSize = Math.round(
    Math.max(
      Math.min(
        width * 0.56,
        height * (wide ? COVER_HEIGHT_SHARE_WIDE : COVER_HEIGHT_SHARE),
        wide ? COVER_MAX_WIDE : COVER_MAX,
      ),
      140,
    ),
  );
  const discSize = Math.round(coverSize * 0.94);
  const discPeek = Math.round(coverSize * 0.3);

  /* ---- Đĩa than quay khi đang phát ---- */
  const [spin] = useState(() => new Animated.Value(0));
  useEffect(() => {
    if (!playing) return;
    spin.setValue(0);
    const loop = Animated.loop(
      Animated.timing(spin, {
        toValue: 1,
        duration: 9000,
        easing: Easing.linear,
        // react-native-web không hỗ trợ native driver
        useNativeDriver: Platform.OS !== 'web',
      }),
    );
    loop.start();
    return () => {
      loop.stop();
    };
  }, [playing, spin]);
  const rotate = useMemo(
    () => spin.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] }),
    [spin],
  );

  const coverUrl = story?.thumbnail_url ?? null;
  const fallbackGradient = coverGradient(storyTitle ?? storyId);

  /* ------------------------------ RENDER ------------------------------ */

  return (
    <View style={styles.screen}>
      <Stack.Screen options={{ headerShown: false, animation: 'slide_from_bottom' }} />

      {/* ---------- Header: thu gọn · tên truyện · tốc độ ---------- */}
      <View style={[styles.header, { paddingTop: insets.top + Spacing.sm }]}>
        <Pressable
          onPress={() => router.back()}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel="Collapse player"
          style={({ pressed }) => [styles.iconBtn, pressed && styles.pressed]}
        >
          <Ionicons name="chevron-down" size={22} color={Palette.text} />
        </Pressable>

        <View style={styles.headerCenter}>
          <Text style={styles.headerLabel}>{noAudio ? 'AUDIO' : 'NOW PLAYING'}</Text>
          {storyTitle ? (
            <Text style={styles.headerTitle} numberOfLines={1}>
              {storyTitle}
            </Text>
          ) : (
            <Skeleton width={132} height={13} radius={Radius.xs} />
          )}
        </View>

        {noAudio ? (
          // Giữ tên truyện ở giữa: chừa đúng bề rộng của nút thu gọn bên trái.
          <View style={styles.headerSpacer} />
        ) : (
        <>
        <Pressable accessibilityRole="button" accessibilityLabel="Sleep timer" style={styles.sleepBtn}
          onPress={() => {
            setClock(Date.now());
            const next = sleep >= 60 ? 0 : sleep >= 30 ? 60 : sleep >= 15 ? 30 : 15;
            setUntil(next ? Date.now() + next * 60000 : 0);
          }}>
          <Text style={styles.sleepText}>{sleep ? sleep + ' min' : 'Sleep'}</Text>
        </Pressable>
        <Pressable
          onPress={cycleSpeed}
          disabled={!hasAudio}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel={`Speed ${SPEED_LABELS[speedIndex]}, tap to change`}
          style={({ pressed }) => [
            styles.speedBtn,
            !hasAudio && styles.speedBtnOff,
            pressed && hasAudio && styles.pressed,
          ]}
        >
          <Ionicons
            name="speedometer-outline"
            size={13}
            color={hasAudio ? Palette.accentDeep : Palette.faint}
          />
          <Text style={[styles.speedText, !hasAudio && styles.speedTextOff]}>
            {SPEED_LABELS[speedIndex]}
          </Text>
        </Pressable>
        </>
        )}
      </View>

      {failed ? (
        /* ---------- Lỗi tải chương ---------- */
        <View style={styles.center}>
          <EmptyState
            danger
            icon="cloud-offline-outline"
            title="Couldn't load this chapter"
            description="Check your connection and try again."
            actionLabel="Retry"
            onAction={retry}
          />
        </View>
      ) : (
        <>
          {/* ---------- Bìa + đĩa than + thông tin ---------- */}
          <ScrollView
            style={styles.flex}
            contentContainerStyle={styles.body}
            showsVerticalScrollIndicator={false}
          >
            <View style={[styles.stage, { width: coverSize + discPeek, height: coverSize }]}>
              {/* Đĩa than thò ra bên phải, vẽ hoàn toàn bằng View bo tròn */}
              <Animated.View
                style={[
                  styles.disc,
                  {
                    width: discSize,
                    height: discSize,
                    borderRadius: discSize / 2,
                    top: (coverSize - discSize) / 2,
                    transform: [{ rotate }],
                  },
                ]}
              >
                {[0.1, 0.2, 0.3].map((f) => {
                  const inset = Math.round(discSize * f);
                  return (
                    <View
                      key={f}
                      style={[
                        styles.discRing,
                        {
                          top: inset,
                          left: inset,
                          right: inset,
                          bottom: inset,
                          borderRadius: (discSize - inset * 2) / 2,
                        },
                      ]}
                    />
                  );
                })}
                {/* vệt sáng để thấy được đĩa đang quay */}
                <View
                  style={[
                    styles.discStreak,
                    {
                      top: Math.round(discSize * 0.06),
                      left: discSize / 2 - 1,
                      height: Math.round(discSize * 0.2),
                    },
                  ]}
                />
                <View
                  style={[
                    styles.discLabel,
                    {
                      width: Math.round(discSize * 0.32),
                      height: Math.round(discSize * 0.32),
                      borderRadius: Math.round(discSize * 0.16),
                      top: Math.round(discSize * 0.34),
                      left: Math.round(discSize * 0.34),
                    },
                  ]}
                >
                  <View
                    style={[
                      styles.discHole,
                      {
                        width: Math.round(discSize * 0.07),
                        height: Math.round(discSize * 0.07),
                        borderRadius: Math.round(discSize * 0.035),
                      },
                    ]}
                  />
                </View>
              </Animated.View>

              {/* Bìa vuông bo góc */}
              <View style={[styles.coverBox, { width: coverSize, height: coverSize }]}>
                {loading ? (
                  <Skeleton width={coverSize} height={coverSize} radius={Radius.xxl} />
                ) : coverUrl && !coverFailed ? (
                  <Image
                    source={{ uri: coverUrl }}
                    style={styles.fill}
                    contentFit="cover"
                    transition={220}
                    cachePolicy="memory-disk"
                    recyclingKey={coverUrl}
                    accessible={false}
                    onError={() => setCoverFailed(true)}
                  />
                ) : (
                  <LinearGradient
                    colors={fallbackGradient}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={styles.coverFallback}
                  >
                    <Text style={styles.coverInitial}>{initialOf(storyTitle)}</Text>
                  </LinearGradient>
                )}
              </View>
            </View>

            {/* Tên chương */}
            {title ? (
              <Text
                style={[styles.title, wide && [styles.titleWide, { maxWidth: coverSize + discPeek }]]}
                numberOfLines={2}
              >
                {title}
              </Text>
            ) : (
              <View style={styles.titleSkeleton}>
                <Skeleton width="72%" height={18} radius={Radius.xs} />
              </View>
            )}

            {/* Tác giả + vị trí chương */}
            <View style={styles.metaRow}>
              <Ionicons name="person-outline" size={wide ? 15 : 13} color={Palette.muted} />
              <Text style={[styles.metaText, wide && styles.metaTextWide]} numberOfLines={1}>
                {authorLabel}
              </Text>
              <View style={styles.metaDot} />
              <Text style={[styles.metaText, wide && styles.metaTextWide]} numberOfLines={1}>
                {totalChapters != null
                  ? `Chapter ${chapterNumber}/${totalChapters}`
                  : `Chapter ${chapterNumber}`}
              </Text>
            </View>
          </ScrollView>

          {/* ---------- Khối điều khiển ---------- */}
          {/* Màn rộng: nền trải hết bề ngang, còn thanh tua và hàng nút gói trong cột giữa. */}
          <ScrollView
            style={{ flexGrow: 0, maxHeight: '78%' }}
            contentContainerStyle={[
              styles.bottom,
              {
                paddingHorizontal: Math.max(Spacing.xl, contentInset),
                paddingBottom: Math.max(insets.bottom, Spacing.md),
              },
            ]}>
            {notice === 'no-audio' ? (
              requestState === 'sent' ? (
                <Notice
                  icon="checkmark-circle-outline"
                  title="Audio requested"
                  description="Thank you! We'll narrate this chapter soon. Please check back later."
                  actionLabel="Read this chapter"
                  onAction={openReader}
                />
              ) : (
                <Notice
                  icon="mic-outline"
                  title="This chapter isn't narrated yet"
                  description="Tap Request audio and we'll narrate it for you. You can read it in the meantime."
                  actionLabel="Request audio"
                  busy={requestState === 'sending'}
                  onAction={requestAudio}
                  secondaryLabel="Read this chapter"
                  onSecondary={openReader}
                />
              )
            ) : notice === 'ad-not-finished' ? (
              <Notice
                icon="play-circle-outline"
                title="Watch the whole ad to listen"
                description={
                  watchingAd ? 'Loading the ad…' : 'The audio for this chapter unlocks when the ad finishes.'
                }
                actionLabel="Watch ad"
                busy={watchingAd}
                onAction={watchAdToListen}
              />
            ) : notice === 'locked' ? (
              <Notice
                icon="play-circle-outline"
                title="Watch a short ad to listen"
                description={
                  watchingAd ? 'Loading the ad…' : 'One ad unlocks the audio for this chapter for 24 hours.'
                }
                actionLabel="Watch ad"
                busy={watchingAd}
                onAction={watchAdToListen}
              />
            ) : hasAudio && playbackError ? (
              <Notice
                danger
                icon="alert-circle-outline"
                title="Couldn't play this audio"
                description="Check your connection and try again."
                actionLabel="Retry"
                onAction={retry}
              />
            ) : null}

            {locked && !watchingAd && <VipOffer placement="audio" />}

            {noAudio ? null : (
            <>
            {/* Thanh tiến trình */}
            <Slider
              style={styles.slider}
              minimumValue={0}
              maximumValue={duration > 0 ? duration : 1}
              value={duration > 0 ? Math.min(position, duration) : 0}
              disabled={!hasAudio || duration <= 0}
              minimumTrackTintColor={hasAudio ? Palette.accentDeep : Palette.borderStrong}
              maximumTrackTintColor={Palette.borderStrong}
              thumbTintColor={hasAudio ? Palette.accentDeep : Palette.faint}
              tapToSeek
              onSlidingStart={handleSeekStart}
              onValueChange={handleSeekChange}
              onSlidingComplete={handleSeekEnd}
              accessibilityLabel="Playback progress"
            />

            {/* Nút tua · thời gian */}
            <View style={styles.timeRow}>
              <SkipButton
                direction="back"
                disabled={!hasAudio}
                onPress={() => skip(-SKIP_SECONDS)}
              />
              <Text style={styles.timeText}>{formatTime(position)}</Text>
              <View style={styles.flex} />
              <Text style={styles.timeText}>{hasAudio ? formatTime(duration) : '0:00'}</Text>
              <SkipButton
                direction="forward"
                disabled={!hasAudio}
                onPress={() => skip(SKIP_SECONDS)}
              />
            </View>

            </>
            )}

            {/* Mục lục · Chương trước · Phát/Dừng · Chương sau · Đọc chữ */}
            <View style={styles.controls}>
              <ControlItem
                icon="list-outline"
                label="List"
                accessibilityLabel="Open chapter contents"
                disabled={chapterRows.length === 0}
                onPress={() => setTocOpen(true)}
              />
              <ControlItem
                icon="play-skip-back"
                label="Prev"
                accessibilityLabel="Previous chapter"
                disabled={chapter?.prev == null}
                onPress={() => goChapter(chapter?.prev ?? null)}
              />

              {/*
                Chương chưa có MP3 thì không có nút Phát (xem đầu file).
                key theo playEnabled: nút được dựng MỚI khi đổi giữa tắt (nền xám, viền) và bật
                (nền cam, bóng, dải màu). Đổi style tại chỗ thì Android (RN 0.86, Fabric) vẽ sai:
                nút chỉ còn hình tròn cam trơn trên một ô vuông nhạt, mất icon play/pause (thấy
                trên emulator 09/11/2026; iOS không bị). Đừng bỏ key.
                Còn khoá (chưa xem quảng cáo) thì nút vẫn BẬT: bấm là chiếu quảng cáo để mở.
              */}
              {noAudio ? null : (
              <Pressable
                key={playEnabled ? 'play-on' : 'play-off'}
                onPress={pressPlay}
                disabled={!playEnabled || watchingAd}
                accessibilityRole="button"
                accessibilityLabel={locked ? 'Watch an ad to listen' : playing ? 'Pause' : 'Play'}
                accessibilityState={{ disabled: !playEnabled, busy: watchingAd || loading }}
                style={({ pressed }) => [
                  styles.playBtn,
                  !playEnabled && styles.playBtnOff,
                  pressed && playEnabled && styles.pressed,
                ]}
              >
                {playEnabled ? (
                  <LinearGradient
                    colors={Gradients.accent}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={StyleSheet.absoluteFill}
                  />
                ) : null}
                {busy || watchingAd || loading ? (
                  <ActivityIndicator
                    size="small"
                    color={playEnabled ? Palette.onAccent : Palette.faint}
                  />
                ) : (
                  <Ionicons
                    name={playing ? 'pause' : 'play'}
                    size={30}
                    color={playEnabled ? Palette.onAccent : Palette.faint}
                    style={playing ? undefined : styles.playIcon}
                  />
                )}
              </Pressable>
              )}

              <ControlItem
                icon="play-skip-forward"
                label="Next"
                accessibilityLabel="Next chapter"
                disabled={chapter?.next == null}
                onPress={() => goChapter(chapter?.next ?? null)}
              />
              <ControlItem
                icon="book-outline"
                label="Read"
                accessibilityLabel="Back to reading"
                onPress={openReader}
              />
            </View>
          </ScrollView>
        </>
      )}

      {/* ---------- Mục lục ---------- */}
      <ChapterSheet
        visible={tocOpen && focused}
        rows={chapterRows}
        current={chapterNumber}
        storyTitle={storyTitle}
        bottomInset={insets.bottom}
        onSelect={goChapter}
        onClose={() => setTocOpen(false)}
      />
    </View>
  );
}

/* ------------------------------------------------------------------ */
/* THÀNH PHẦN PHỤ                                                      */
/* ------------------------------------------------------------------ */

/** Nút tua 15 giây. */
function SkipButton({
  direction,
  disabled,
  onPress,
}: {
  direction: 'back' | 'forward';
  disabled: boolean;
  onPress: () => void;
}) {
  const back = direction === 'back';
  const color = disabled ? Palette.faint : Palette.text;
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      hitSlop={6}
      accessibilityRole="button"
      accessibilityLabel={back ? `Back ${SKIP_SECONDS} seconds` : `Forward ${SKIP_SECONDS} seconds`}
      accessibilityState={{ disabled }}
      style={({ pressed }) => [
        styles.skipBtn,
        disabled && styles.skipBtnOff,
        pressed && !disabled && styles.pressed,
      ]}
    >
      {back ? <Ionicons name="play-back" size={12} color={color} /> : null}
      <Text style={[styles.skipText, { color }]}>{SKIP_SECONDS}</Text>
      {back ? null : <Ionicons name="play-forward" size={12} color={color} />}
    </Pressable>
  );
}

/** Nút phụ trong hàng điều khiển (icon tròn + nhãn nhỏ). */
function ControlItem({
  icon,
  label,
  accessibilityLabel,
  disabled = false,
  onPress,
}: {
  icon: IoniconName;
  label: string;
  accessibilityLabel: string;
  disabled?: boolean;
  onPress: () => void;
}) {
  const color = disabled ? Palette.faint : Palette.text;
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled }}
      style={({ pressed }) => [styles.control, pressed && !disabled && styles.pressed]}
    >
      <View style={[styles.controlIcon, disabled && styles.controlIconOff]}>
        <Ionicons name={icon} size={19} color={color} />
      </View>
      <Text style={[styles.controlLabel, { color: disabled ? Palette.faint : Palette.muted }]} numberOfLines={1}>
        {label}
      </Text>
    </Pressable>
  );
}

/** Thẻ thông báo (chưa có audio / cần xem quảng cáo / lỗi phát), một nút chính và có thể thêm nút phụ. */
function Notice({
  icon,
  title,
  description,
  actionLabel,
  onAction,
  danger = false,
  busy = false,
  secondaryLabel,
  onSecondary,
}: {
  icon: IoniconName;
  title: string;
  description: string;
  actionLabel: string;
  onAction: () => void;
  danger?: boolean;
  /** đang chạy việc của nút (chiếu quảng cáo): hiện vòng xoay, không bấm lại được */
  busy?: boolean;
  secondaryLabel?: string;
  onSecondary?: () => void;
}) {
  const tint = danger ? Palette.dangerDeep : Palette.accentDeep;
  return (
    <View
      style={[
        styles.notice,
        {
          backgroundColor: danger ? Palette.dangerDim : Palette.accentDim,
          borderColor: danger ? withAlpha(Palette.danger, 0.3) : Palette.accentBorder,
        },
      ]}
    >
      <View style={styles.noticeHeading}>
        <Ionicons name={icon} size={22} color={tint} />
        <Text style={[styles.noticeTitle, { color: tint }]}>{title}</Text>
      </View>
      <Text style={styles.noticeDesc}>{description}</Text>
      <Pressable
        onPress={onAction}
        disabled={busy}
        accessibilityRole="button"
        accessibilityLabel={actionLabel}
        accessibilityState={{ busy }}
        style={({ pressed }) => [
          styles.noticeBtn,
          { backgroundColor: tint },
          pressed && !busy && styles.pressed,
        ]}
      >
        {busy ? (
          <ActivityIndicator size="small" color={Palette.onAccent} />
        ) : (
          <Text style={styles.noticeBtnText}>{actionLabel}</Text>
        )}
      </Pressable>
      {secondaryLabel ? (
        <Pressable
          onPress={onSecondary}
          accessibilityRole="button"
          accessibilityLabel={secondaryLabel}
          style={({ pressed }) => [styles.noticeSecondary, pressed && styles.pressed]}
        >
          <Text style={[styles.noticeBtnText, { color: tint }]}>{secondaryLabel}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

/* ---------------------- Mục lục dạng bottom sheet ---------------------- */

interface ChapterSheetProps {
  visible: boolean;
  rows: ChapterRow[];
  current: number;
  storyTitle: string | null;
  bottomInset: number;
  onSelect: (n: number) => void;
  onClose: () => void;
}

function ChapterSheet({
  visible,
  rows,
  current,
  storyTitle,
  bottomInset,
  onSelect,
  onClose,
}: ChapterSheetProps) {
  const currentIndex = rows.findIndex((r) => r.number === current);

  const renderItem = useCallback(
    ({ item }: { item: ChapterRow }) => (
      <Pressable
        onPress={() => onSelect(item.number)}
        accessibilityRole="button"
        accessibilityState={{ selected: item.number === current }}
        accessibilityLabel={`Chapter ${item.number}. ${item.title}. ${
          item.hasAudio ? 'Audio available' : 'No audio yet'
        }`}
        style={({ pressed }) => [
          styles.row,
          item.number === current && styles.rowActive,
          pressed && styles.pressed,
        ]}
      >
        <View style={[styles.rowNum, item.number === current && styles.rowNumActive]}>
          <Text style={[styles.rowNumText, item.number === current && styles.rowNumTextActive]}>
            {item.number}
          </Text>
        </View>
        <Text
          style={[styles.rowTitle, item.number === current && styles.rowTitleActive]}
          numberOfLines={1}
        >
          {item.title}
        </Text>
        {item.locked ? <Ionicons name="lock-closed" size={13} color={Palette.faint} /> : null}
        {item.hasAudio ? (
          <Ionicons name="headset" size={16} color={Palette.accentDeep} />
        ) : (
          <Text style={styles.rowNoAudio}>No audio</Text>
        )}
      </Pressable>
    ),
    [current, onSelect],
  );

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <View style={styles.sheetWrap}>
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel="Close contents"
        />
        <View style={[styles.sheet, { paddingBottom: Math.max(bottomInset, Spacing.md) }]}>
          <View style={styles.sheetHandle} />
          <View style={styles.sheetHead}>
            <View style={styles.flex}>
              <Text style={styles.sheetTitle}>Contents</Text>
              {storyTitle ? (
                <Text style={styles.sheetSubtitle} numberOfLines={1}>
                  {storyTitle}
                </Text>
              ) : null}
            </View>
            <Pressable
              onPress={onClose}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel="Close contents"
              style={({ pressed }) => [styles.iconBtn, pressed && styles.pressed]}
            >
              <Ionicons name="close" size={20} color={Palette.text} />
            </Pressable>
          </View>

          <FlatList
            data={rows}
            keyExtractor={(item) => String(item.number)}
            renderItem={renderItem}
            getItemLayout={(_, index) => ({
              length: SHEET_ROW_HEIGHT,
              offset: SHEET_ROW_HEIGHT * index,
              index,
            })}
            initialScrollIndex={currentIndex > 0 ? currentIndex : undefined}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.sheetList}
          />
        </View>
      </View>
    </Modal>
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
  flex: {
    flex: 1,
  },
  fill: {
    width: '100%',
    height: '100%',
  },
  pressed: {
    opacity: Layout.pressedOpacity,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },

  // --- Header ---
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    paddingHorizontal: Spacing.screen,
    paddingBottom: Spacing.md,
    backgroundColor: Palette.bgDeep,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Palette.border,
  },
  iconBtn: {
    width: 48,
    height: 48,
    borderRadius: Radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Palette.surfaceAlt,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: Palette.border,
  },
  headerSpacer: { width: 48 },
  headerCenter: {
    flex: 1,
    alignItems: 'center',
    gap: 2,
  },
  headerLabel: {
    color: Palette.faint,
    fontSize: FontSize.micro,
    fontWeight: FontWeight.bold,
    letterSpacing: 1.1,
  },
  headerTitle: {
    color: Palette.text,
    fontSize: FontSize.small,
    fontWeight: FontWeight.bold,
    lineHeight: LineHeight.small,
    textAlign: 'center',
  },
  speedBtn: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    minWidth: 62,
    justifyContent: 'center',
    paddingHorizontal: Spacing.sm + 2,
    paddingVertical: 7,
    borderRadius: Radius.pill,
    backgroundColor: Palette.accentDim,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: Palette.accentBorder,
  },
  speedBtnOff: {
    backgroundColor: Palette.surfaceAlt,
    borderColor: Palette.border,
  },
  sleepBtn: { minHeight: 48, minWidth: 48, alignItems: 'center', justifyContent: 'center' },
  sleepText: { color: Palette.accentDeep, fontSize: FontSize.caption, fontWeight: FontWeight.bold },
  speedText: {
    color: Palette.accentDeep,
    fontSize: FontSize.tiny,
    fontWeight: FontWeight.black,
  },
  speedTextOff: {
    color: Palette.faint,
  },

  // --- Thân màn ---
  body: {
    flexGrow: 1,
    // Màn rộng: cụm bìa + điều khiển ở giữa, thanh tua không kéo dài hết bề ngang iPad.
    width: '100%',
    maxWidth: CONTENT_MAX_WIDTH,
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.xl,
    gap: Spacing.md,
  },

  // --- Bìa + đĩa than ---
  stage: {
    alignSelf: 'center',
    marginBottom: Spacing.sm,
    // chỉ để nhìn — không nhận chạm (props.pointerEvents đã bị deprecated)
    pointerEvents: 'none',
  },
  disc: {
    position: 'absolute',
    right: 0,
    backgroundColor: Palette.text,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadow.card,
  },
  discRing: {
    position: 'absolute',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: withAlpha(Palette.white, 0.18),
  },
  discStreak: {
    position: 'absolute',
    width: 2,
    borderRadius: 2,
    backgroundColor: withAlpha(Palette.white, 0.22),
  },
  discLabel: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Palette.accentDeep,
  },
  discHole: {
    backgroundColor: Palette.bg,
  },
  coverBox: {
    position: 'absolute',
    left: 0,
    top: 0,
    borderRadius: Radius.xxl,
    overflow: 'hidden',
    backgroundColor: Palette.surfaceAlt,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: Palette.border,
    ...Shadow.float,
  },
  coverFallback: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  coverInitial: {
    color: withAlpha(Palette.white, 0.92),
    fontSize: 56,
    fontWeight: FontWeight.black,
  },

  // --- Đánh giá / tên chương / tác giả ---
  title: {
    color: Palette.text,
    fontSize: FontSize.h1,
    fontWeight: FontWeight.black,
    lineHeight: LineHeight.h1,
    textAlign: 'center',
  },
  // iPad: bìa lên tới 440pt mà tên chương vẫn 20pt thì lọt thỏm — tăng theo bìa.
  titleWide: {
    fontSize: FontSize.display,
    lineHeight: LineHeight.display,
  },
  titleSkeleton: {
    alignSelf: 'stretch',
    alignItems: 'center',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    maxWidth: '100%',
  },
  metaText: {
    color: Palette.muted,
    fontSize: FontSize.caption,
    fontWeight: FontWeight.medium,
    flexShrink: 1,
  },
  metaTextWide: {
    fontSize: FontSize.body,
  },
  metaDot: {
    width: 3,
    height: 3,
    borderRadius: 2,
    backgroundColor: Palette.faint,
    marginHorizontal: Spacing.xxs,
  },

  // --- Khối điều khiển dưới ---
  bottom: {
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.md,
    gap: Spacing.sm,
    backgroundColor: Palette.bgDeep,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: Palette.border,
    ...Shadow.sheet,
  },
  slider: {
    width: '100%',
    height: 44,
  },
  timeRow: {
    flexWrap: 'wrap',
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginTop: -Spacing.xs,
  },
  timeText: {
    color: Palette.muted,
    fontSize: FontSize.caption,
    fontWeight: FontWeight.semibold,
    fontVariant: ['tabular-nums'],
  },
  skipBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    minHeight: 48,
    paddingHorizontal: Spacing.sm + 2,
    borderRadius: Radius.pill,
    backgroundColor: Palette.surfaceAlt,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: Palette.border,
    ...Shadow.sm,
  },
  skipBtnOff: {
    opacity: 0.5,
  },
  skipText: {
    fontSize: FontSize.tiny,
    fontWeight: FontWeight.black,
  },

  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.xs,
    marginTop: Spacing.xs,
  },
  control: {
    flex: 1,
    alignItems: 'center',
    gap: Spacing.xs,
  },
  controlIcon: {
    width: 48,
    height: 48,
    borderRadius: Radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Palette.surfaceAlt,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: Palette.border,
  },
  controlIconOff: {
    backgroundColor: Palette.surface,
    opacity: 0.6,
  },
  controlLabel: {
    fontSize: FontSize.tiny,
    fontWeight: FontWeight.semibold,
  },
  playBtn: {
    width: 74,
    height: 74,
    borderRadius: Radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    marginHorizontal: Spacing.xs,
    marginBottom: Spacing.lg,
    backgroundColor: Palette.accentDeep,
    ...Shadow.float,
  },
  playBtnOff: {
    backgroundColor: Palette.surfaceAlt,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: Palette.border,
    shadowOpacity: 0,
    elevation: 0,
  },
  playIcon: {
    marginLeft: 4,
  },

  // --- Thông báo ---
  noticeHeading: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  notice: {
    gap: Spacing.xs,
    padding: Spacing.md,
    borderRadius: Radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    marginBottom: Spacing.xs,
  },
  noticeTitle: {
    flex: 1,
    fontSize: FontSize.small,
    fontWeight: FontWeight.black,
    lineHeight: LineHeight.small,
  },
  noticeDesc: {
    color: Palette.muted,
    fontSize: FontSize.caption,
    fontWeight: FontWeight.regular,
    lineHeight: LineHeight.caption + 2,
    marginTop: 2,
  },
  noticeBtn: {
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: Spacing.sm,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.pill,
  },
  noticeSecondary: { minHeight: 48, alignItems: 'center', justifyContent: 'center' },
  noticeBtnText: {
    color: Palette.onAccent,
    fontSize: FontSize.body,
    fontWeight: FontWeight.black,
  },

  // --- Mục lục ---
  sheetWrap: {
    flex: 1,
    justifyContent: 'flex-end',
    // cùng độ mờ với bảng cài đặt đọc để 2 bottom sheet đồng bộ
    backgroundColor: Palette.overlay,
  },
  sheet: {
    // Màn rộng: bảng nổi giữa đáy màn thay vì trải hết bề ngang.
    width: '100%',
    maxWidth: SHEET_MAX_WIDTH,
    alignSelf: 'center',
    maxHeight: '72%',
    backgroundColor: Palette.surfaceHigh,
    borderTopLeftRadius: Radius.xxl,
    borderTopRightRadius: Radius.xxl,
    paddingHorizontal: Spacing.screen,
    paddingTop: Spacing.sm,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: Palette.border,
    ...Shadow.sheet,
  },
  sheetHandle: {
    alignSelf: 'center',
    width: 40,
    height: 4,
    borderRadius: Radius.pill,
    backgroundColor: Palette.borderStrong,
    marginBottom: Spacing.md,
  },
  sheetHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    paddingBottom: Spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Palette.border,
  },
  sheetTitle: {
    color: Palette.text,
    fontSize: FontSize.h2,
    fontWeight: FontWeight.black,
    lineHeight: LineHeight.h2,
  },
  sheetSubtitle: {
    color: Palette.muted,
    fontSize: FontSize.caption,
    fontWeight: FontWeight.medium,
  },
  sheetList: {
    paddingVertical: Spacing.sm,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    height: SHEET_ROW_HEIGHT,
    paddingHorizontal: Spacing.sm,
    borderRadius: Radius.md,
  },
  rowActive: {
    backgroundColor: Palette.accentDim,
  },
  rowNum: {
    minWidth: 30,
    height: 26,
    paddingHorizontal: Spacing.xs,
    borderRadius: Radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Palette.surfaceAlt,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: Palette.border,
  },
  rowNumActive: {
    backgroundColor: Palette.accentDeep,
    borderColor: 'transparent',
  },
  rowNumText: {
    color: Palette.muted,
    fontSize: FontSize.tiny,
    fontWeight: FontWeight.black,
  },
  rowNumTextActive: {
    color: Palette.onAccent,
  },
  rowTitle: {
    flex: 1,
    color: Palette.text,
    fontSize: FontSize.small,
    fontWeight: FontWeight.semibold,
    lineHeight: LineHeight.small,
  },
  rowTitleActive: {
    color: Palette.accentDeep,
    fontWeight: FontWeight.black,
  },
  rowNoAudio: {
    color: Palette.faint,
    fontSize: FontSize.micro,
    fontWeight: FontWeight.semibold,
  },

});
