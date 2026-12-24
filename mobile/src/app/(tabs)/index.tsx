import { VipOffer } from '@/store/vip';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import type { LayoutChangeEvent, ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Chip } from '@/components/chip';
import { EmptyState } from '@/components/empty-state';
import { ReadProgress } from '@/components/read-progress';
import { Skeleton } from '@/components/skeleton';
import { StoryCardSkeleton, StoryCardView, StoryCover } from '@/components/story-card';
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
import {
  getCategories,
  getHome,
  getStories,
  type Category,
  type HomeData,
  type Story,
  type StoryCard,
  type StorySort,
} from '@/lib/api';
import {
  logEvent,
  logLoadError,
  logMilestones,
  logSelectStory,
  type StoryPlacement,
} from '@/lib/analytics';
import { formatViews, plural, storyStatusLabel } from '@/lib/format';
import { gridFor, useResponsive } from '@/lib/responsive';
import { useHistory, useHasRead, useHideFinished, useReadPercent } from '@/store/history';

type IoniconName = keyof typeof Ionicons.glyphMap;

/* ------------------------------------------------------------------ */
/* HẰNG SỐ                                                             */
/* ------------------------------------------------------------------ */

/** Bề rộng bìa trong hero màn rộng. */
const HERO_WIDE_COVER = 200;
/** Ô thể loại hẹp nhất trên màn rộng (iPhone giữ 2 cột). */
const CATEGORY_TILE_MIN = 200;
/** Số thẻ giả khi lưới đang tải. */
const GRID_SKELETON_COUNT = 6;
/** Số hàng giả khi bảng xếp hạng đang tải. */
const RANK_SKELETON_COUNT = 5;

const NETWORK_ERROR = 'Could not load data. Check your connection and try again.';

/** 4 tab ngang dưới header — đổi tab là đổi nguồn dữ liệu. */
type TabKey = 'discover' | 'newest' | 'ranking' | 'free';

/** Tab Xếp hạng: theo lượt xem 7 ngày qua hay từ trước tới giờ. */
type RankPeriod = 'week' | 'all';

const TABS: { key: TabKey; label: string }[] = [
  { key: 'discover', label: 'Discover' },
  { key: 'newest', label: 'New' },
  { key: 'ranking', label: 'Ranking' },
  { key: 'free', label: 'Free' },
];

/* ------------------------------------------------------------------ */
/* MÀN HÌNH                                                            */
/* ------------------------------------------------------------------ */

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const [tab, setTab] = useState<TabKey>('discover');
  /** Giữ ở màn hình (không ở RankFeed) để "More" của hàng tuần mở sẵn "This week". */
  const [rankPeriod, setRankPeriod] = useState<RankPeriod>('all');
  /** Tăng lên mỗi lần bấm icon "Thể loại" -> tab Khám phá cuộn tới mục Thể loại. */
  const [categoryFocus, setCategoryFocus] = useState(0);

  const focusCategories = useCallback(() => {
    logEvent('home_tab_tap', { tab: 'genres' });
    setTab('discover');
    setCategoryFocus((n) => n + 1);
  }, []);

  const openTab = useCallback((next: TabKey) => {
    logEvent('home_tab_tap', { tab: next });
    setTab(next);
  }, []);

  const showNewest = useCallback(() => openTab('newest'), [openTab]);

  const showWeeklyRanking = useCallback(() => {
    setRankPeriod('week');
    openTab('ranking');
  }, [openTab]);

  return (
    <View style={[styles.screen, { paddingTop: insets.top + Spacing.xs }]}>
      {/* ---------- Header: logo + thể loại + VIP ---------- */}
      <View style={styles.header}>
        <Text style={styles.logo} accessibilityRole="header">
          Stories
        </Text>
        <View style={styles.headerActions}>
          <Pressable
            onPress={focusCategories}
            accessibilityRole="button"
            style={({ pressed }) => [styles.genresButton, pressed && styles.pressed]}>
            <Text style={styles.tabLabel}>Genres</Text>
          </Pressable>
          <VipOffer placement="home" />
        </View>
      </View>

      {/* ---------- Hàng tab ---------- */}
      <TabRow value={tab} onChange={openTab} />

      {/* ---------- Nội dung theo tab ---------- */}
      <View style={styles.body}>
        {tab === 'discover' ? (
          <DiscoverTab focusToken={categoryFocus} onSeeNewest={showNewest} onSeeRanking={showWeeklyRanking} />
        ) : tab === 'ranking' ? (
          <RankFeed key="ranking" period={rankPeriod} onPeriodChange={setRankPeriod} />
        ) : (
          <GridFeed
            key={tab}
            sort={tab === 'newest' ? 'newest' : undefined}
            free={tab === 'free'}
            emptyIcon={tab === 'free' ? 'gift-outline' : 'sparkles-outline'}
            emptyTitle={tab === 'free' ? 'No free stories yet' : 'No new stories yet'}
            emptyDescription={
              tab === 'free'
                ? 'No fully free stories right now. Check back soon.'
                : 'The shelf is empty. Pull down to refresh.'
            }
            countLabel={(n) =>
              tab === 'free'
                ? plural(n, 'free story', 'free stories')
                : plural(n, 'new story', 'new stories')
            }
          />
        )}
      </View>
    </View>
  );
}

/* ------------------------------------------------------------------ */
/* HEADER                                                              */
/* ------------------------------------------------------------------ */

function TabRow({ value, onChange }: { value: TabKey; onChange: (key: TabKey) => void }) {
  return (
    <View style={styles.tabRowWrap}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.tabScroll}
        contentContainerStyle={styles.tabRow}>
        {TABS.map((item) => {
          const active = item.key === value;
          return (
            <Pressable
              key={item.key}
              onPress={() => onChange(item.key)}
              accessibilityRole="tab"
              accessibilityState={{ selected: active }}
              accessibilityLabel={item.label}
              style={({ pressed }) => [styles.tabItem, pressed && styles.pressed]}>
              <Text style={[styles.tabLabel, active && styles.tabLabelActive]} numberOfLines={1}>
                {item.label}
              </Text>
              <View style={[styles.tabUnderline, active && styles.tabUnderlineActive]} />
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}

/* ------------------------------------------------------------------ */
/* TAB "KHÁM PHÁ" — /api/home + /api/categories                        */
/* ------------------------------------------------------------------ */

function DiscoverTab({
  focusToken,
  onSeeNewest,
  onSeeRanking,
}: {
  focusToken: number;
  onSeeNewest: () => void;
  onSeeRanking: () => void;
}) {
  const router = useRouter();
  const { width, height, wide } = useResponsive();
  const [home, setHome] = useState<HomeData | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  /** Tăng lên mỗi lần cần gọi lại API. */
  const [reloadCount, setReloadCount] = useState(0);

  const scrollRef = useRef<ScrollView | null>(null);
  /** Toạ độ y của mục "Thể loại" trong nội dung cuộn. */
  const categoryY = useRef(0);
  /** true khi đã yêu cầu cuộn nhưng mục Thể loại chưa được đo. */
  const scrollPending = useRef(false);

  const heroHeight = Math.round(Math.min(width * 1.02, height * 0.44));
  const tiles = useMemo(() => gridFor(width, CATEGORY_TILE_MIN, 6), [width]);

  useEffect(() => {
    let alive = true;
    // Thể loại lỗi thì vẫn hiện được trang chủ -> nuốt lỗi riêng của nó.
    Promise.all([getHome(), getCategories().catch(() => [] as Category[])])
      .then(([homeData, cats]) => {
        if (!alive) return;
        setHome(homeData);
        setCategories(cats);
        setError(null);
      })
      .catch(() => {
        if (!alive) return;
        setError(NETWORK_ERROR);
        logLoadError('home');
      })
      .finally(() => {
        if (!alive) return;
        setLoading(false);
        setRefreshing(false);
      });
    return () => {
      alive = false;
    };
  }, [reloadCount]);

  const reload = useCallback(() => {
    setLoading(true);
    setReloadCount((n) => n + 1);
  }, []);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    setReloadCount((n) => n + 1);
  }, []);

  /** Cuộn tới mục Thể loại; trả về false nếu chưa đo được vị trí. */
  const scrollToCategories = useCallback(() => {
    const y = categoryY.current;
    if (y <= 0) return false;
    scrollRef.current?.scrollTo({ y: Math.max(0, y - Spacing.md), animated: true });
    return true;
  }, []);

  useEffect(() => {
    if (focusToken === 0) return;
    // chưa đo được vị trí (dữ liệu chưa về) -> hẹn cuộn lại ngay khi đo xong
    if (!scrollToCategories()) scrollPending.current = true;
  }, [focusToken, scrollToCategories]);

  /** Ghi lại vị trí mục Thể loại (ghi ref trong callback, không trong render). */
  const onCategoryLayout = useCallback(
    (e: LayoutChangeEvent) => {
      categoryY.current = e.nativeEvent.layout.y;
      if (scrollPending.current) {
        scrollPending.current = false;
        scrollToCategories();
      }
    },
    [scrollToCategories],
  );

  // Truyện người dùng đã đọc hết không mời lại ở trang chủ. Nổi bật = truyện xem nhiều nhất
  // tuần mà người dùng CHƯA MỞ chương nào (từ 1.0.4); đã đọc rồi thì lấy truyện kế trong bảng
  // xếp hạng. Đọc hết cả nhóm ứng viên thì quay về truyện chưa đọc hết đầu tiên.
  const hideFinished = useHideFinished();
  const { entries } = useHistory();
  const recent = entries.find((entry) => entry.nextAfterRead !== null);
  const resumeNumber = recent?.nextAfterRead ?? recent?.chapter;
  const hasRead = useHasRead();
  const featured = useMemo(() => {
    const pool = home?.featured_pool ?? (home?.featured ? [home.featured] : []);
    return pool.find((story) => !hasRead(story.id)) ?? hideFinished(pool)[0] ?? null;
  }, [hideFinished, hasRead, home]);
  // Mỗi truyện chỉ xuất hiện trong một mục của trang Khám phá.
  const { suggestions, weekly, updated, newest } = useMemo(() => {
    const popular = home?.weekly ?? [];
    const latest = home?.newest ?? [];
    const changes = home?.updated ?? [];
    const pool = [...new Map(
      [...popular, ...latest, ...changes, ...(home?.featured_pool ?? [])].map((item) => [item.id, item]),
    ).values()];
    const seen = new Set(entries.map((item) => item.storyId));
    const genres = new Set(
      pool.filter((item) => seen.has(item.id)).flatMap((item) => item.categories.map((c) => c.id)),
    );
    const used = new Set([featured?.id, recent?.storyId]);
    const take = (items: StoryCard[], limit = items.length) => {
      const result = hideFinished(items).filter((item) => !used.has(item.id)).slice(0, limit);
      result.forEach((item) => used.add(item.id));
      return result;
    };
    const suggestions = take(
      pool.filter((item) => !seen.has(item.id) && item.categories.some((c) => genres.has(c.id))),
      6,
    );
    const weekly = take(popular, 6);
    const newest = take(latest, 6);
    const updated = weekly.length ? [] : take(changes);
    return { suggestions, weekly, updated, newest };
  }, [entries, featured, hideFinished, home, recent?.storyId]);

  const isEmpty = !loading && !error && !featured && !recent &&
    ![suggestions, weekly, updated, newest].some((items) => items.length);

  return (
    <ScrollView
      ref={scrollRef}
      style={styles.flex}
      contentContainerStyle={styles.discoverContent}
      showsVerticalScrollIndicator={false}
      scrollEventThrottle={200}
      onScroll={(e) => {
        // Khung xương lúc đang tải thì chưa phải nội dung thật.
        if (!home) return;
        const { contentOffset, contentSize, layoutMeasurement } = e.nativeEvent;
        if (contentOffset.y <= 0 || contentSize.height <= 0) return;
        const seen = ((contentOffset.y + layoutMeasurement.height) / contentSize.height) * 100;
        // Cuộn chạm đáy có thể dừng hụt một phần điểm ảnh.
        logMilestones('home_scroll', 'home', seen + 0.5, [25, 50, 75, 100]);
      }}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          tintColor={Palette.accentDeep}
          colors={[Palette.accentDeep]}
          progressBackgroundColor={Palette.surface}
        />
      }>
      {recent && resumeNumber != null && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Continue reading ${recent.title}, chapter ${resumeNumber}`}
          style={({ pressed }) => [styles.resume, pressed && styles.pressed]}
          onPress={() => {
            logEvent('resume_tap', { target: recent.nextAfterRead ? 'next' : 'current' });
            logSelectStory('resume', recent.storyId);
            router.push(`/reader/${recent.storyId}/${resumeNumber}`);
          }}>
          <View style={{ width: 54 }}>
            <StoryCover
              thumbnailUrl={recent.thumbnailUrl}
              title={recent.title}
              seed={recent.storyId}
              showRibbon={false}
              showChapters={false}
              radius={Radius.sm}
            />
          </View>
          <View style={styles.flex}>
            <Text style={styles.resumeLabel}>{recent.nextAfterRead ? 'Next chapter' : 'Continue reading'}</Text>
            <Text numberOfLines={2} style={styles.resumeTitle}>{recent.title}</Text>
            <Text style={styles.resumeChapter}>Chapter {resumeNumber}</Text>
          </View>
          <Ionicons name="chevron-forward" size={25} color={Palette.accentDeep} />
        </Pressable>
      )}
      {loading ? (
        <DiscoverSkeleton heroHeight={heroHeight} tiles={tiles} wide={wide} />
      ) : error ? (
        <View style={[styles.stateWrap, { minHeight: height * 0.45 }]}>
          <EmptyState
            danger
            icon="cloud-offline-outline"
            title="Connection lost"
            description={error}
            actionLabel="Retry"
            onAction={reload}
          />
        </View>
      ) : isEmpty ? (
        <View style={[styles.stateWrap, { minHeight: height * 0.45 }]}>
          <EmptyState
            icon="library-outline"
            title="No stories yet"
            description="The shelf is empty. Pull down or tap the button below to reload."
            actionLabel="Reload"
            onAction={reload}
          />
        </View>
      ) : (
        <>
          {featured ? (
            wide ? (
              <HeroWide story={featured} />
            ) : (
              <Hero story={featured} height={heroHeight} />
            )
          ) : null}

          <StoryShelf title="For you" placement="for_you" stories={suggestions} />
          {weekly.length ? (
            <StoryShelf title="Most read this week" placement="week" stories={weekly} onSeeAll={onSeeRanking} />
          ) : (
            <StoryShelf title="Recently updated" placement="updated" stories={updated} />
          )}
          <StoryShelf title="Newest" placement="newest" stories={newest} onSeeAll={onSeeNewest} />

          {categories.length > 0 ? (
            <View style={styles.section} onLayout={onCategoryLayout}>
              <Text accessibilityRole="header" style={styles.shelfHeading}>Genres</Text>
              <View style={[styles.catGrid, { columnGap: tiles.gap, rowGap: tiles.gap }]}>
                {categories.map((category) => (
                  <CategoryTile key={category.id} category={category} width={tiles.cellWidth} />
                ))}
              </View>
            </View>
          ) : null}
        </>
      )}
    </ScrollView>
  );
}

/* ------------------------------------------------------------------ */
/* HERO — truyện nổi bật                                               */
/* ------------------------------------------------------------------ */

function Hero({ story, height }: { story: Story; height: number }) {
  const router = useRouter();
  const [imgState, setImgState] = useState<'loading' | 'ready' | 'error'>(
    story.thumbnail_url ? 'loading' : 'error',
  );

  const openDetail = useCallback(() => {
    logSelectStory('hero', story.id);
    router.push(`/story/${story.id}`);
  }, [router, story.id]);

  return (
    <View style={[styles.hero, { minHeight: height }]}>
      {story.thumbnail_url && imgState !== 'error' ? (
        <Image
          source={{ uri: story.thumbnail_url }}
          style={styles.heroImg}
          contentFit="cover"
          contentPosition="top center"
          transition={280}
          cachePolicy="memory-disk"
          recyclingKey={story.thumbnail_url}
          accessible={false}
          onLoad={() => setImgState('ready')}
          onError={() => setImgState('error')}
          onLoadEnd={() => setImgState((s) => (s === 'loading' ? 'ready' : s))}
        />
      ) : null}

      {imgState === 'error' ? (
        <LinearGradient
          colors={coverGradient(story.id)}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.heroImg}>
          <View style={styles.heroFallbackInner}>
            <Ionicons name="book" size={56} color={withAlpha(Palette.white, 0.35)} />
          </View>
        </LinearGradient>
      ) : null}

      {imgState === 'loading' ? (
        <Skeleton style={StyleSheet.absoluteFill} width="100%" height="100%" radius={0} />
      ) : null}

      {/* Hai đầu ảnh hoà vào NỀN SÁNG của trang */}
      <LinearGradient
        colors={Gradients.heroTopFade}
        style={styles.heroTopFade}
        pointerEvents="none"
      />
      <LinearGradient colors={Gradients.heroScrim} style={styles.heroScrim} pointerEvents="none" />

      {/* Vùng chạm phủ toàn hero -> mở trang truyện */}
      <Pressable
        style={StyleSheet.absoluteFill}
        onPress={openDetail}
        accessibilityRole="button"
        accessibilityLabel={`Featured story: ${story.title}`}
      />

      <View style={styles.heroBadge} pointerEvents="box-none">
        <Chip label="Featured" icon="sparkles" variant="accent" size="sm" solid />
      </View>

      <View style={styles.heroContent} pointerEvents="box-none">
        <HeroInfo story={story} />
      </View>
    </View>
  );
}

/** Nhãn + tên + tác giả + nút đọc của truyện nổi bật — dùng chung cho hero iPhone và màn rộng. */
function HeroInfo({
  story,
  titleLines = 2,
  showDescription = false,
}: {
  story: Story;
  titleLines?: number;
  /** hero màn rộng có chỗ cho vài dòng tóm tắt; hero iPhone thì không */
  showDescription?: boolean;
}) {
  const router = useRouter();
  const completed = story.status === 'completed';
  const canRead = story.chapters_count > 0;
  const categories = story.categories.slice(0, 2);
  const meta = [
    story.author,
    canRead ? plural(story.chapters_count, 'chapter', 'chapters') : null,
  ]
    .filter(Boolean)
    .join('  ·  ');
  // mô tả có xuống dòng giữa các đoạn: gộp thành một đoạn để cắt 3 dòng cho gọn
  const description = showDescription ? (story.description ?? '').replace(/\s+/g, ' ').trim() : '';

  const openDetail = useCallback(() => {
    logSelectStory('hero', story.id);
    router.push(`/story/${story.id}`);
  }, [router, story.id]);

  const openFirstChapter = useCallback(() => {
    logSelectStory('hero_read', story.id);
    router.push(`/reader/${story.id}/1`);
  }, [router, story.id]);

  return (
    <>
      <View style={styles.chipRow} pointerEvents="none">
        <Chip
          label={storyStatusLabel(story.status)}
          icon={completed ? 'checkmark-circle' : 'flash'}
          variant={completed ? 'free' : 'accent'}
          size="sm"
          solid
        />
        {categories.map((c) => (
          <Chip key={c.id} label={c.name} size="sm" style={styles.heroChip} />
        ))}
      </View>

      <Text style={styles.heroTitle} numberOfLines={titleLines}>
        {story.title}
      </Text>

      {meta ? (
        <Text style={styles.heroMeta} numberOfLines={1}>
          {meta}
        </Text>
      ) : null}

      {description ? (
        <Text style={styles.heroDesc} numberOfLines={3}>
          {description}
        </Text>
      ) : null}

      <View style={styles.heroActions}>
        {canRead ? (
          <>
            <Pressable
              onPress={openFirstChapter}
              accessibilityRole="button"
              accessibilityLabel="Read chapter 1 now"
              style={({ pressed }) => [styles.primaryBtn, pressed && styles.pressed]}>
              <LinearGradient
                colors={Gradients.accent}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.primaryFill}>
                <Ionicons name="play" size={15} color={Palette.onAccent} />
                <Text style={styles.primaryText}>Read now</Text>
              </LinearGradient>
            </Pressable>

            <Pressable
              onPress={openDetail}
              accessibilityRole="button"
              accessibilityLabel="View story details"
              style={({ pressed }) => [styles.ghostBtn, pressed && styles.pressed]}>
              <Ionicons name="list-outline" size={15} color={Palette.text} />
              <Text style={styles.ghostText}>Details</Text>
            </Pressable>
          </>
        ) : (
          <Pressable
            onPress={openDetail}
            accessibilityRole="button"
            accessibilityLabel="View story details"
            style={({ pressed }) => [styles.primaryBtn, pressed && styles.pressed]}>
            <LinearGradient
              colors={Gradients.accent}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.primaryFill}>
              <Ionicons name="information-circle-outline" size={15} color={Palette.onAccent} />
              <Text style={styles.primaryText}>View details</Text>
            </LinearGradient>
          </Pressable>
        )}
      </View>
    </>
  );
}

/**
 * Hero trên màn rộng (iPad). Bìa truyện là ảnh DỌC 3:4: kéo tràn ~1000pt bề ngang như
 * hero iPhone thì chỉ còn một dải giữa ảnh, nhoè và bị lớp mờ hai đầu nuốt gần hết.
 * Ở đây bìa sắc nét đứng bên trái, chữ bên phải, nền là chính ảnh bìa làm mờ.
 */
function HeroWide({ story }: { story: Story }) {
  const router = useRouter();
  const openDetail = useCallback(() => {
    logSelectStory('hero', story.id);
    router.push(`/story/${story.id}`);
  }, [router, story.id]);

  return (
    <View style={styles.heroWide}>
      {story.thumbnail_url ? (
        <Image
          source={{ uri: story.thumbnail_url }}
          style={StyleSheet.absoluteFill}
          contentFit="cover"
          blurRadius={40}
          transition={280}
          cachePolicy="memory-disk"
          accessible={false}
        />
      ) : (
        <LinearGradient
          colors={coverGradient(story.id)}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={StyleSheet.absoluteFill}
        />
      )}
      {/* phủ SÁNG như nền mờ ở trang chi tiết: chữ tối đọc được trên mọi ảnh */}
      <View style={styles.heroWideVeil} pointerEvents="none" />

      <Pressable
        style={StyleSheet.absoluteFill}
        onPress={openDetail}
        accessibilityRole="button"
        accessibilityLabel={`Featured story: ${story.title}`}
      />

      <View style={styles.heroWideCover} pointerEvents="none">
        <StoryCover
          thumbnailUrl={story.thumbnail_url}
          title={story.title}
          seed={story.id}
          showRibbon={false}
          showChapters={false}
        />
      </View>

      <View style={styles.heroWideInfo} pointerEvents="box-none">
        <View style={styles.chipRow} pointerEvents="none">
          <Chip label="Featured" icon="sparkles" variant="accent" size="sm" solid />
        </View>
        <HeroInfo story={story} titleLines={3} showDescription />
      </View>
    </View>
  );
}

/* ------------------------------------------------------------------ */
/* Danh sách truyện trên trang Khám phá */

function StoryShelf({
  title,
  placement,
  stories,
  onSeeAll,
}: {
  title: string;
  placement: StoryPlacement;
  stories: StoryCard[];
  onSeeAll?: () => void;
}) {
  const { width } = useResponsive();
  const router = useRouter();
  const percentOf = useReadPercent();
  const [expanded, setExpanded] = useState(false);
  const twoColumns = width >= 760;
  const limit = twoColumns ? 6 : 3;
  const visible = expanded ? stories : stories.slice(0, limit);
  if (!stories.length) return null;

  return (
    <View style={styles.section}>
      <Text accessibilityRole="header" style={styles.shelfHeading}>{title}</Text>
      <View style={styles.shelf}>
        {visible.map((story, index) => {
          const percent = percentOf(story.id, story.latest_chapter_number ?? story.chapters_count);
          const meta = [story.categories[0]?.name, plural(story.chapters_count, 'chapter', 'chapters')]
            .filter(Boolean).join(' · ');
          return (
            <Pressable
              key={story.id}
              accessibilityRole="link"
              accessibilityLabel={`${story.title}, ${meta}${percent == null ? '' : `, ${percent}% read`}`}
              onPress={() => {
                logSelectStory(placement, story.id, index + 1);
                router.push(`/story/${story.id}`);
              }}
              style={({ pressed }) => [
                styles.storyItem,
                twoColumns && styles.halfItem,
                index >= (twoColumns ? 2 : 1) && styles.storyDivider,
                pressed && styles.pressed,
              ]}>
              <View style={styles.smallCover}>
                <StoryCover
                  thumbnailUrl={story.thumbnail_url}
                  title={story.title}
                  seed={story.id}
                  radius={Radius.sm}
                  showRibbon={false}
                  showChapters={false}
                />
              </View>
              <View style={styles.storyInfo}>
                <Text style={styles.storyName}>{story.title}</Text>
                <Text style={styles.storyMeta}>{meta}</Text>
                {percent != null && <ReadProgress percent={percent} />}
              </View>
            </Pressable>
          );
        })}
      </View>
      {(onSeeAll || stories.length > limit) && (
        <Pressable
          accessibilityRole="button"
          accessibilityState={onSeeAll ? undefined : { expanded }}
          onPress={onSeeAll ?? (() => setExpanded((value) => !value))}
          style={({ pressed }) => [styles.more, pressed && styles.pressed]}>
          <Text style={styles.moreLabel}>{onSeeAll ? 'See all' : expanded ? 'Show less' : 'Show more'}</Text>
          <Ionicons
            name={onSeeAll ? 'chevron-forward' : expanded ? 'chevron-up' : 'chevron-down'}
            size={18}
            color={Palette.accentDeep}
          />
        </Pressable>
      )}
    </View>
  );
}

/* ------------------------------------------------------------------ */
/* Ô THỂ LOẠI — ảnh nền + lớp tối mờ + chữ trắng                       */
/* ------------------------------------------------------------------ */

function CategoryTile({ category, width }: { category: Category; width: number }) {
  const router = useRouter();
  const [failed, setFailed] = useState(false);
  const showImage = Boolean(category.cover_url) && !failed;

  const open = useCallback(() => {
    logEvent('select_category', { category: category.slug });
    router.push({ pathname: '/category/[slug]', params: { slug: category.slug } });
  }, [router, category.slug]);

  return (
    <Pressable
      onPress={open}
      accessibilityRole="link"
      accessibilityLabel={`${category.name} genre, ${plural(category.stories_count, 'story', 'stories')}`}
      style={({ pressed }) => [styles.catTile, { width }, pressed && styles.pressed]}>
      {showImage && category.cover_url ? (
        <Image
          source={{ uri: category.cover_url }}
          style={StyleSheet.absoluteFill}
          contentFit="cover"
          transition={220}
          cachePolicy="memory-disk"
          recyclingKey={category.cover_url}
          accessible={false}
          onError={() => setFailed(true)}
        />
      ) : (
        <LinearGradient
          colors={coverGradient(category.slug)}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={StyleSheet.absoluteFill}
        />
      )}

      {/* Lớp tối mờ phủ toàn ô để chữ TRẮNG luôn đọc được trên ảnh bìa */}
      <View style={styles.catVeil} pointerEvents="none" />
      <LinearGradient colors={Gradients.scrimCover} style={styles.catScrim} pointerEvents="none" />

      <View style={styles.catText} pointerEvents="none">
        <Text style={styles.catName} numberOfLines={1}>
          {category.name}
        </Text>
        <Text style={styles.catCount} numberOfLines={1}>
          {plural(category.stories_count, 'story', 'stories')}
        </Text>
      </View>
    </Pressable>
  );
}

/* ------------------------------------------------------------------ */
/* NGUỒN DỮ LIỆU CÓ PHÂN TRANG                                         */
/* ------------------------------------------------------------------ */

interface FeedParams {
  sort?: StorySort;
  free?: boolean;
}

/**
 * Tải `/api/stories` theo trang: trang 1 khi tham số đổi, nối thêm khi cuộn.
 * Chỉ nhận tham số nguyên thuỷ để mảng phụ thuộc của effect luôn ổn định.
 */
function useStoryFeed({ sort, free }: FeedParams) {
  const [items, setItems] = useState<StoryCard[]>([]);
  const [page, setPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reloadCount, setReloadCount] = useState(0);

  useEffect(() => {
    let alive = true;
    getStories({ sort, free, page: 1 })
      .then((res) => {
        if (!alive) return;
        setItems(res.data);
        setPage(res.current_page);
        setLastPage(res.last_page);
        setTotal(res.total);
        setError(null);
      })
      .catch(() => {
        if (!alive) return;
        logLoadError('home_list');
        setError(NETWORK_ERROR);
        setItems([]);
        setTotal(0);
      })
      .finally(() => {
        if (!alive) return;
        setLoading(false);
        setRefreshing(false);
      });
    return () => {
      alive = false;
    };
  }, [sort, free, reloadCount]);

  const hasMore = page < lastPage;

  const loadMore = useCallback(() => {
    if (loading || loadingMore || refreshing || page >= lastPage) return;
    const next = page + 1;
    setLoadingMore(true);
    getStories({ sort, free, page: next })
      .then((res) => {
        // lọc trùng phòng khi backend xáo thứ tự giữa hai lần gọi
        setItems((prev) => {
          const seen = new Set(prev.map((s) => s.id));
          return [...prev, ...res.data.filter((s) => !seen.has(s.id))];
        });
        setPage(res.current_page);
        setLastPage(res.last_page);
        setTotal(res.total);
      })
      .catch(() => {})
      .finally(() => setLoadingMore(false));
  }, [loading, loadingMore, refreshing, page, lastPage, sort, free]);

  const refresh = useCallback(() => {
    setRefreshing(true);
    setReloadCount((n) => n + 1);
  }, []);

  const retry = useCallback(() => {
    setLoading(true);
    setReloadCount((n) => n + 1);
  }, []);

  // Truyện đã đọc hết thì không hiện ở trang chủ. Trang ít thẻ đi thì FlatList tự gọi
  // onEndReached tải trang sau, nên không cần bù tay.
  const hideFinished = useHideFinished();
  const visible = useMemo(() => hideFinished(items), [hideFinished, items]);

  return {
    items: visible,
    total,
    loading,
    loadingMore,
    refreshing,
    error,
    hasMore,
    loadMore,
    refresh,
    retry,
  };
}

/** Chân danh sách: vòng xoay khi tải thêm, hoặc dòng "đã hết". */
function FeedFooter({
  loadingMore,
  hasMore,
  count,
}: {
  loadingMore: boolean;
  hasMore: boolean;
  count: number;
}) {
  if (loadingMore) {
    return (
      <View style={styles.footer}>
        <ActivityIndicator color={Palette.accentDeep} />
      </View>
    );
  }
  if (!hasMore && count > 0) {
    return (
      <View style={styles.footer}>
        <Text style={styles.footerText}>No more stories</Text>
      </View>
    );
  }
  return null;
}

/* ------------------------------------------------------------------ */
/* TAB LƯỚI — "Mới" và "Miễn phí"                                      */
/* ------------------------------------------------------------------ */

function GridFeed({
  sort,
  free,
  emptyIcon,
  emptyTitle,
  emptyDescription,
  countLabel,
}: {
  sort?: StorySort;
  free?: boolean;
  emptyIcon: IoniconName;
  emptyTitle: string;
  emptyDescription: string;
  countLabel: (total: number) => string;
}) {
  const { columns, cellWidth, gap } = useResponsive();
  const feed = useStoryFeed({ sort, free });

  if (feed.loading && feed.items.length === 0) {
    return (
      <View style={[styles.skeletonGrid, { columnGap: gap }]}>
        {Array.from({ length: Math.max(GRID_SKELETON_COUNT, columns * 2) }).map((_, i) => (
          <StoryCardSkeleton key={i} width={cellWidth} />
        ))}
      </View>
    );
  }

  if (feed.error && feed.items.length === 0) {
    return (
      <View style={styles.stateFlex}>
        <EmptyState
          danger
          icon="cloud-offline-outline"
          title="Connection lost"
          description={feed.error}
          actionLabel="Retry"
          onAction={feed.retry}
        />
      </View>
    );
  }

  if (feed.items.length === 0) {
    return (
      <View style={styles.stateFlex}>
        <EmptyState
          icon={emptyIcon}
          title={emptyTitle}
          description={emptyDescription}
          actionLabel="Reload"
          onAction={feed.retry}
        />
      </View>
    );
  }

  return (
    <FlatList
      // FlatList không đổi numColumns tại chỗ được: xoay máy / kéo cửa sổ đổi số cột thì dựng lại.
      key={`grid-${columns}`}
      data={feed.items}
      keyExtractor={(item) => String(item.id)}
      numColumns={columns}
      columnWrapperStyle={[styles.gridRow, { gap }]}
      contentContainerStyle={styles.grid}
      showsVerticalScrollIndicator={false}
      onEndReached={feed.loadMore}
      onEndReachedThreshold={0.4}
      ListHeaderComponent={<Text style={styles.countText}>{countLabel(feed.total)}</Text>}
      ListFooterComponent={
        <FeedFooter
          loadingMore={feed.loadingMore}
          hasMore={feed.hasMore}
          count={feed.items.length}
        />
      }
      refreshControl={
        <RefreshControl
          refreshing={feed.refreshing}
          onRefresh={feed.refresh}
          tintColor={Palette.accentDeep}
          colors={[Palette.accentDeep]}
          progressBackgroundColor={Palette.surface}
        />
      }
      renderItem={({ item, index }) => (
        <StoryCardView
          story={item}
          width={cellWidth}
          placement={free ? 'tab_free' : 'tab_newest'}
          position={index + 1}
        />
      )}
    />
  );
}

/* ------------------------------------------------------------------ */
/* TAB "XẾP HẠNG" — sort=views, hiện thứ hạng + lượt xem               */
/* ------------------------------------------------------------------ */

function RankFeed({
  period,
  onPeriodChange,
}: {
  period: RankPeriod;
  onPeriodChange: (period: RankPeriod) => void;
}) {
  return (
    <View style={styles.flex}>
      <View style={styles.periodBar}>
        <Chip
          label="This week"
          icon="flame-outline"
          selected={period === 'week'}
          onPress={() => onPeriodChange('week')}
          style={[styles.periodChip, period !== 'week' && styles.periodChipIdle]}
        />
        <Chip
          label="All time"
          icon="trophy-outline"
          selected={period === 'all'}
          onPress={() => onPeriodChange('all')}
          style={[styles.periodChip, period !== 'all' && styles.periodChipIdle]}
        />
      </View>
      {/* key theo kỳ: đổi kỳ thì dựng lại từ đầu (skeleton) thay vì hiện tạm danh sách kỳ cũ */}
      <RankList key={period} period={period} />
    </View>
  );
}

function RankList({ period }: { period: RankPeriod }) {
  const weekly = period === 'week';
  const feed = useStoryFeed({ sort: weekly ? 'weekly' : 'views' });
  // Màn rộng: bảng xếp hạng 2 cột (1 2 / 3 4…), một hàng trải hết bề ngang iPad thì thưa.
  const { width, wide, gap } = useResponsive();
  const rankColumns = wide ? 2 : 1;
  const cell: ViewStyle | undefined = wide
    ? { width: Math.floor((width - Spacing.screen * 2 - gap) / 2) }
    : undefined;

  if (feed.loading && feed.items.length === 0) {
    return (
      <View style={[styles.rankSkeletonWrap, wide && { flexDirection: 'row', flexWrap: 'wrap', columnGap: gap }]}>
        {Array.from({ length: RANK_SKELETON_COUNT * rankColumns }).map((_, i) => (
          <RankRowSkeleton key={i} style={cell} />
        ))}
      </View>
    );
  }

  if (feed.error && feed.items.length === 0) {
    return (
      <View style={styles.stateFlex}>
        <EmptyState
          danger
          icon="cloud-offline-outline"
          title="Connection lost"
          description={feed.error}
          actionLabel="Retry"
          onAction={feed.retry}
        />
      </View>
    );
  }

  if (feed.items.length === 0) {
    return (
      <View style={styles.stateFlex}>
        <EmptyState
          icon="trophy-outline"
          title={weekly ? 'No ranking this week yet' : 'No ranking yet'}
          description={
            weekly
              ? 'No one has read a story in the last 7 days yet. Try All time, or check back soon.'
              : 'Not enough view data to rank stories yet. Check back soon.'
          }
          actionLabel="Reload"
          onAction={feed.retry}
        />
      </View>
    );
  }

  return (
    <FlatList
      key={`rank-${rankColumns}`}
      data={feed.items}
      keyExtractor={(item) => String(item.id)}
      numColumns={rankColumns}
      columnWrapperStyle={wide ? { gap } : undefined}
      contentContainerStyle={styles.rankList}
      showsVerticalScrollIndicator={false}
      onEndReached={feed.loadMore}
      onEndReachedThreshold={0.4}
      ListHeaderComponent={
        <Text style={styles.countText}>
          {weekly ? 'Ranked by views in the last 7 days' : 'Ranked by most views of all time'}
        </Text>
      }
      ListFooterComponent={
        <FeedFooter
          loadingMore={feed.loadingMore}
          hasMore={feed.hasMore}
          count={feed.items.length}
        />
      }
      refreshControl={
        <RefreshControl
          refreshing={feed.refreshing}
          onRefresh={feed.refresh}
          tintColor={Palette.accentDeep}
          colors={[Palette.accentDeep]}
          progressBackgroundColor={Palette.surface}
        />
      }
      renderItem={({ item, index }) => (
        <RankRow story={item} rank={index + 1} weekly={weekly} style={cell} />
      )}
    />
  );
}

function RankRow({
  story,
  rank,
  weekly,
  style,
}: {
  story: StoryCard;
  rank: number;
  /**
   * Danh sách tuần: KHÔNG hiện số lượt xem. Thứ tự tuần đếm cả lượt đọc trên web, còn
   * `views` (All time) chỉ đếm lượt đọc chương trong app — để cạnh nhau thì có truyện
   * "79 views this week" mà All time "1 view", trông như lỗi.
   */
  weekly: boolean;
  style?: ViewStyle;
}) {
  const router = useRouter();
  const top = rank <= 3;
  const percentOf = useReadPercent();
  const percent = percentOf(story.id, story.latest_chapter_number ?? story.chapters_count);

  const open = useCallback(() => {
    logSelectStory('tab_ranking', story.id, rank);
    router.push(`/story/${story.id}`);
  }, [router, story.id, rank]);

  return (
    <Pressable
      onPress={open}
      accessibilityRole="link"
      accessibilityLabel={`Rank ${rank}: ${story.title}`}
      style={({ pressed }) => [styles.rankRow, style, pressed && styles.pressed]}>
      <View style={styles.rankBadge}>
        <Text style={[styles.rankNum, top && styles.rankNumTop]}>{rank}</Text>
      </View>

      <StoryCover
        thumbnailUrl={story.thumbnail_url}
        title={story.title}
        status={story.status}
        showRibbon={false}
        showChapters={false}
        radius={Radius.md}
        seed={story.id}
        style={styles.rankCover}
      />

      <View style={styles.rankInfo}>
        <Text style={styles.rankTitle} numberOfLines={2}>
          {story.title}
        </Text>
        {story.author ? (
          <Text style={styles.rankAuthor} numberOfLines={1}>
            {story.author}
          </Text>
        ) : null}
        <View style={styles.rankMeta}>
          {weekly ? null : (
            <>
              <Ionicons name="eye-outline" size={12} color={Palette.accentDeep} />
              <Text style={styles.rankViews}>
                {formatViews(story.views)} {story.views === 1 ? 'view' : 'views'}
              </Text>
              <Text style={styles.rankSep}>·</Text>
            </>
          )}
          <Text style={styles.rankChapters}>{plural(story.chapters_count, 'chapter', 'chapters')}</Text>
        </View>
        {percent != null ? <ReadProgress percent={percent} style={styles.rankProgress} /> : null}
      </View>

      <Ionicons name="chevron-forward" size={16} color={Palette.faint} />
    </Pressable>
  );
}

function RankRowSkeleton({ style }: { style?: ViewStyle }) {
  return (
    <View style={[styles.rankRow, style]}>
      <Skeleton width={22} height={18} radius={Radius.xs} />
      <Skeleton width={54} aspectRatio={Layout.coverAspect} radius={Radius.md} />
      <View style={styles.rankInfo}>
        <Skeleton height={13} radius={Radius.xs} />
        <Skeleton height={11} width="55%" radius={Radius.xs} />
        <Skeleton height={11} width="72%" radius={Radius.xs} />
      </View>
    </View>
  );
}

/* ------------------------------------------------------------------ */
/* SKELETON TAB KHÁM PHÁ                                               */
/* ------------------------------------------------------------------ */

function DiscoverSkeleton({
  heroHeight,
  tiles,
  wide,
}: {
  heroHeight: number;
  tiles: ReturnType<typeof gridFor>;
  wide: boolean;
}) {
  return (
    <View>
      {wide ? (
        <View style={styles.heroWideSkeleton}>
          <Skeleton
            height={Math.round(HERO_WIDE_COVER / Layout.coverAspect) + Spacing.xxl * 2}
            radius={Radius.xl}
          />
        </View>
      ) : (
        <View style={[styles.hero, { minHeight: heroHeight }]}>
          <Skeleton style={StyleSheet.absoluteFill} width="100%" height="100%" radius={0} />
          <LinearGradient colors={Gradients.heroScrim} style={styles.heroScrim} pointerEvents="none" />
          <View style={styles.heroContent} pointerEvents="none">
            <View style={styles.chipRow}>
              <Skeleton width={78} height={20} radius={Radius.pill} />
              <Skeleton width={62} height={20} radius={Radius.pill} />
            </View>
            <Skeleton width="82%" height={24} radius={Radius.xs} />
            <Skeleton width="52%" height={24} radius={Radius.xs} />
            <View style={styles.heroActions}>
              <Skeleton width={132} height={40} radius={Radius.pill} />
              <Skeleton width={104} height={40} radius={Radius.pill} />
            </View>
          </View>
        </View>
      )}

      <RowSkeleton />
      <RowSkeleton />

      <View style={styles.section}>
        <View style={styles.skelHeader}>
          <Skeleton width={96} height={18} radius={Radius.xs} />
        </View>
        <View style={[styles.catGrid, { columnGap: tiles.gap, rowGap: tiles.gap }]}>
          {Array.from({ length: tiles.columns * 2 }, (_, i) => (
            <Skeleton key={i} width={tiles.cellWidth} height={88} radius={Radius.card} />
          ))}
        </View>
      </View>
    </View>
  );
}

function RowSkeleton() {
  return (
    <View style={styles.section}>
      <View style={styles.skelHeader}>
        <Skeleton width={128} height={18} radius={Radius.xs} />
      </View>
      <View style={styles.shelf}>
        {[0, 1, 2].map((index) => (
          <View key={index} style={styles.storyItem}>
            <Skeleton width={78} height={104} radius={Radius.sm} />
            <View style={styles.storyInfo}>
              <Skeleton width="90%" height={18} radius={Radius.xs} />
              <Skeleton width="55%" height={15} radius={Radius.xs} />
            </View>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Palette.bg,
  },
  flex: {
    flex: 1,
  },
  body: {
    flex: 1,
  },
  pressed: {
    opacity: Layout.pressedOpacity,
  },

  // --- Header ---
  header: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.md,
    paddingHorizontal: Spacing.screen,
    paddingBottom: Spacing.sm,
  },
  logo: {
    flexShrink: 1,
    color: Palette.text,
    fontSize: FontSize.display,
    fontWeight: FontWeight.black,
    lineHeight: LineHeight.display,
    letterSpacing: -0.6,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  genresButton: {
    minHeight: 48,
    paddingHorizontal: Spacing.sm,
    justifyContent: 'center',
  },

  // --- Hàng tab ---
  tabRowWrap: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: Palette.border,
  },
  tabScroll: {
    flexGrow: 0,
  },
  tabRow: {
    flexGrow: 1,
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.screen,
    gap: Spacing.xl,
  },
  tabItem: {
    minHeight: 48,
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: Spacing.sm,
    gap: Spacing.sm - 2,
  },
  tabLabel: {
    color: Palette.muted,
    fontSize: FontSize.body,
    fontWeight: FontWeight.semibold,
    lineHeight: LineHeight.body,
  },
  tabLabelActive: {
    color: Palette.accentDeep,
    fontWeight: FontWeight.bold,
  },
  tabUnderline: {
    height: 3,
    width: '100%',
    borderRadius: Radius.pill,
    backgroundColor: 'transparent',
  },
  tabUnderlineActive: {
    backgroundColor: Palette.accent,
  },

  // --- Trạng thái rỗng / lỗi ---
  stateWrap: {
    justifyContent: 'center',
  },
  stateFlex: {
    flex: 1,
    justifyContent: 'center',
    paddingBottom: Spacing.huge,
  },

  // --- Tab Khám phá ---
  resume: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    padding: Spacing.md,
    marginHorizontal: Spacing.screen,
    marginBottom: Spacing.lg,
    backgroundColor: Palette.surface,
    borderRadius: Radius.card,
    borderColor: Palette.accentBorder,
    borderWidth: 1,
    ...Shadow.sm,
  },
  resumeLabel: { color: Palette.accentDeep, fontWeight: FontWeight.bold, fontSize: FontSize.small },
  resumeTitle: { color: Palette.text, fontWeight: FontWeight.bold, fontSize: FontSize.h2, marginVertical: 3 },
  resumeChapter: { color: Palette.muted, fontSize: FontSize.caption },
  discoverContent: {
    paddingTop: Spacing.md,
    paddingBottom: Spacing.xxxl,
  },
  section: {
    marginTop: Spacing.xxl,
  },
  shelfHeading: {
    marginHorizontal: Spacing.screen,
    marginBottom: Spacing.xs,
    color: Palette.text,
    fontSize: FontSize.h1,
    fontWeight: FontWeight.bold,
    lineHeight: LineHeight.h1,
  },
  shelf: {
    marginHorizontal: Spacing.screen,
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  storyItem: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.lg,
    paddingVertical: Spacing.md,
  },
  halfItem: { width: '48%' },
  storyDivider: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: Palette.borderStrong },
  smallCover: { width: 78 },
  storyInfo: { flex: 1, gap: Spacing.xs },
  storyName: { fontSize: 18, lineHeight: 24, fontWeight: FontWeight.bold, color: Palette.text },
  storyMeta: { fontSize: FontSize.caption, lineHeight: LineHeight.caption, color: Palette.muted },
  more: {
    flexDirection: 'row',
    alignSelf: 'center',
    alignItems: 'center',
    gap: Spacing.xs,
    paddingHorizontal: Spacing.lg,
    minHeight: 48,
  },
  moreLabel: { color: Palette.accentDeep, fontSize: FontSize.small, fontWeight: FontWeight.semibold },

  // --- Hero màn rộng ---
  heroWide: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xxl,
    marginHorizontal: Spacing.screen,
    padding: Spacing.xxl,
    borderRadius: Radius.xl,
    overflow: 'hidden',
    backgroundColor: Palette.surfaceAlt,
  },
  heroWideSkeleton: {
    paddingHorizontal: Spacing.screen,
  },
  heroWideVeil: {
    ...StyleSheet.absoluteFill,
    backgroundColor: withAlpha(Palette.bg, 0.72),
  },
  heroWideCover: {
    width: HERO_WIDE_COVER,
    borderRadius: Radius.cover,
    backgroundColor: Palette.surfaceAlt,
    ...Shadow.float,
  },
  heroWideInfo: {
    flex: 1,
    // xoay ngang hero rộng ~1300pt: giữ dòng tóm tắt ở độ dài đọc được
    maxWidth: 640,
    gap: Spacing.sm,
  },

  // --- Hero ---
  hero: {
    justifyContent: 'flex-end',
    width: '100%',
    backgroundColor: Palette.surfaceAlt,
    overflow: 'hidden',
  },
  heroImg: {
    ...StyleSheet.absoluteFill,
  },
  heroFallbackInner: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroTopFade: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: '20%',
  },
  heroScrim: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: '78%',
  },
  heroBadge: {
    position: 'absolute',
    top: Spacing.md,
    left: Spacing.screen,
  },
  heroContent: {
    marginTop: 138,
    marginHorizontal: Spacing.screen,
    padding: Spacing.lg,
    borderRadius: Radius.card,
    backgroundColor: withAlpha(Palette.surface, 0.96),
    gap: Spacing.sm,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: Spacing.xs + 2,
  },
  /** chip thể loại nằm trên vùng scrim đã ngả sáng -> nền trắng mờ, chữ tối */
  heroChip: {
    backgroundColor: withAlpha(Palette.white, 0.9),
    borderColor: Palette.borderStrong,
  },
  heroTitle: {
    color: Palette.text,
    fontSize: FontSize.display,
    fontWeight: FontWeight.black,
    lineHeight: LineHeight.display,
    letterSpacing: -0.3,
    // quầng SÁNG (không phải bóng đen) để chữ tối tách khỏi ảnh bìa
    textShadowColor: withAlpha(Palette.white, 0.75),
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 8,
  },
  heroMeta: {
    color: Palette.muted,
    fontSize: FontSize.caption,
    fontWeight: FontWeight.semibold,
    lineHeight: LineHeight.caption,
    marginTop: -Spacing.xs,
  },
  heroDesc: {
    color: Palette.text,
    fontSize: FontSize.body,
    fontWeight: FontWeight.regular,
    lineHeight: LineHeight.body,
    opacity: 0.82,
    marginBottom: Spacing.xs,
  },
  heroActions: {
    flexWrap: 'wrap',
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm + 2,
    marginTop: Spacing.xs,
  },
  primaryBtn: {
    borderRadius: Radius.pill,
    overflow: 'hidden',
    ...Shadow.float,
  },
  primaryFill: {
    minHeight: 50,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm - 2,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.md - 1,
  },
  primaryText: {
    color: Palette.onAccent,
    fontSize: FontSize.body,
    fontWeight: FontWeight.bold,
  },
  ghostBtn: {
    minHeight: 50,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm - 2,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md - 1,
    borderRadius: Radius.pill,
    backgroundColor: withAlpha(Palette.white, 0.9),
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: Palette.borderStrong,
    ...Shadow.sm,
  },
  ghostText: {
    color: Palette.text,
    fontSize: FontSize.body,
    fontWeight: FontWeight.semibold,
  },

  // --- Ô thể loại ---
  catGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: Spacing.screen,
    columnGap: Spacing.gutter,
    rowGap: Spacing.gutter,
  },
  catTile: {
    height: 88,
    borderRadius: Radius.card,
    overflow: 'hidden',
    justifyContent: 'flex-end',
    backgroundColor: Palette.surfaceAlt,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: Palette.border,
    ...Shadow.card,
  },
  catVeil: {
    ...StyleSheet.absoluteFill,
    backgroundColor: Palette.overlay,
  },
  catScrim: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: '65%',
  },
  catText: {
    paddingHorizontal: Spacing.md,
    paddingBottom: Spacing.sm + 2,
  },
  catName: {
    color: Palette.white,
    fontSize: FontSize.h2,
    fontWeight: FontWeight.bold,
    lineHeight: LineHeight.h2,
  },
  catCount: {
    color: withAlpha(Palette.white, 0.82),
    fontSize: FontSize.tiny,
    fontWeight: FontWeight.semibold,
    lineHeight: LineHeight.caption,
  },

  // --- Lưới truyện ---
  grid: {
    paddingHorizontal: Spacing.screen,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.xxxl,
    rowGap: Spacing.xl,
  },
  gridRow: {
    gap: Spacing.gutter,
  },
  countText: {
    color: Palette.faint,
    fontSize: FontSize.caption,
    fontWeight: FontWeight.semibold,
    lineHeight: LineHeight.caption,
  },
  skeletonGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: Spacing.screen,
    paddingTop: Spacing.lg,
    columnGap: Spacing.gutter,
    rowGap: Spacing.xl,
  },

  // --- Bảng xếp hạng ---
  rankList: {
    paddingHorizontal: Spacing.screen,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.xxxl,
    gap: Spacing.md,
  },
  periodBar: {
    flexDirection: 'row',
    gap: Spacing.sm,
    paddingHorizontal: Spacing.screen,
    paddingTop: Spacing.md,
  },
  periodChip: {
    ...Shadow.sm,
  },
  // chip chưa chọn: khối trắng nổi nhẹ trên nền kem — giống bộ lọc thể loại ở Search
  periodChipIdle: {
    backgroundColor: Palette.surface,
  },
  rankSkeletonWrap: {
    paddingHorizontal: Spacing.screen,
    paddingTop: Spacing.lg,
    gap: Spacing.md,
  },
  rankRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    padding: Spacing.sm + 2,
    backgroundColor: Palette.surface,
    borderRadius: Radius.card,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: Palette.border,
    ...Shadow.sm,
  },
  rankBadge: {
    width: 26,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rankNum: {
    color: Palette.faint,
    fontSize: FontSize.h2,
    fontWeight: FontWeight.black,
    lineHeight: LineHeight.h2,
  },
  rankNumTop: {
    color: Palette.accentDeep,
    fontSize: FontSize.h1,
    lineHeight: LineHeight.h1,
  },
  rankCover: {
    width: 54,
  },
  rankInfo: {
    flex: 1,
    gap: 3,
  },
  rankTitle: {
    color: Palette.text,
    fontSize: FontSize.body,
    fontWeight: FontWeight.bold,
    lineHeight: LineHeight.small + 2,
  },
  rankAuthor: {
    color: Palette.muted,
    fontSize: FontSize.caption,
    fontWeight: FontWeight.medium,
    lineHeight: LineHeight.caption,
  },
  rankProgress: {
    marginTop: Spacing.xs,
    maxWidth: 220,
  },
  rankMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    marginTop: 1,
  },
  rankViews: {
    color: Palette.accentDeep,
    fontSize: FontSize.tiny,
    fontWeight: FontWeight.bold,
  },
  rankSep: {
    color: Palette.faint,
    fontSize: FontSize.tiny,
    fontWeight: FontWeight.bold,
  },
  rankChapters: {
    color: Palette.muted,
    fontSize: FontSize.tiny,
    fontWeight: FontWeight.semibold,
  },

  // --- Chân danh sách ---
  footer: {
    paddingVertical: Spacing.xl,
    alignItems: 'center',
  },
  footerText: {
    color: Palette.faint,
    fontSize: FontSize.caption,
    fontWeight: FontWeight.medium,
  },

  // --- Skeleton ---
  skelHeader: {
    paddingHorizontal: Spacing.screen,
    marginBottom: Spacing.md,
  },
});
