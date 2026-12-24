import { Ionicons } from '@expo/vector-icons';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Chip } from '@/components/chip';
import { EmptyState } from '@/components/empty-state';
import { StoryCardSkeleton, StoryCardView } from '@/components/story-card';
import {
  FontSize,
  FontWeight,
  Layout,
  LineHeight,
  Palette,
  Radius,
  Shadow,
  Spacing,
  Typography,
} from '@/constants/theme';
import { logEvent, logLoadError } from '@/lib/analytics';
import { getCategories, getStories, type Category, type StoryCard } from '@/lib/api';
import { plural } from '@/lib/format';
import { useResponsive } from '@/lib/responsive';

/** Số thẻ giả hiển thị khi đang tải. */
const SKELETON_COUNT = 6;
/** Thời gian chờ trước khi gọi API sau mỗi lần gõ. */
const DEBOUNCE_MS = 350;

export default function SearchScreen() {
  const insets = useSafeAreaInsets();
  const { columns, cellWidth, gap } = useResponsive();
  const [query, setQuery] = useState('');
  const [inputFocused, setInputFocused] = useState(false);
  const inputRef = useRef<TextInput>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [results, setResults] = useState<StoryCard[]>([]);
  // bật sẵn để lần vào đầu tiên thấy skeleton thay vì nháy màn hình rỗng trong lúc debounce
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  /** Số thứ tự lần gọi API gần nhất — bỏ qua kết quả về muộn của lần gõ cũ. */
  const requestId = useRef(0);


  const activeCategoryName = useMemo(
    () => categories.find((c) => c.slug === activeCategory)?.name ?? null,
    [categories, activeCategory],
  );

  useEffect(() => {
    getCategories()
      .then(setCategories)
      .catch(() => {});
  }, []);

  const [filters, setFilters] = useState<Record<string, boolean>>({});
  const nextPage = useRef<number | null>(null);
  const search = useCallback(async (searchText: string, category: string | null, page = 1) => {
    // tăng bộ đếm NGOÀI thân render (trong callback) — hợp lệ với React Compiler
    const id = requestId.current + 1;
    requestId.current = id;

    nextPage.current = null;
    setLoading(true);
    setError(null);
    try {
      const res = await getStories({
        ...filters, page, search: searchText || undefined,
        category: category || undefined,
      });
      if (requestId.current !== id) return; // đã có lần tìm mới hơn
      // Chỉ gửi SỐ kết quả, không gửi chữ đã gõ (xem lib/analytics).
      if (page === 1 && searchText.trim()) logEvent('search_results', { results: res.total });
      nextPage.current = res.current_page < res.last_page ? page + 1 : null;
      setResults(old => page === 1 ? res.data : [...old, ...res.data.filter(item => !old.some(x => x.id === item.id))]);
    } catch {
      if (requestId.current !== id) return;
      logLoadError('search');
      setError('Could not reach the server. Check your connection and try again.');
      setResults([]);
    } finally {
      if (requestId.current === id) setLoading(false);
    }
  }, [filters]);

  // Tìm kiếm khi query (debounce) hoặc category đổi
  useEffect(() => {
    nextPage.current = null;
    requestId.current++;
    const t = setTimeout(() => {
      search(query, activeCategory);
    }, DEBOUNCE_MS);
    return () => clearTimeout(t);
  }, [query, activeCategory, search]);

  const toggleCategory = useCallback((slug: string) => {
    setActiveCategory((prev) => (prev === slug ? null : slug));
  }, []);

  const clearFilters = useCallback(() => {
    setFilters({});
    setQuery('');
    setActiveCategory(null);
  }, []);

  const hasFilter = Object.values(filters).some(Boolean) || query.trim().length > 0 || activeCategory !== null;
  const showSkeleton = loading && results.length === 0;

  return (
    <View style={[styles.screen, { paddingTop: insets.top + Spacing.sm }]}>
      <View style={styles.header}>
        <Text style={styles.heading}>Search</Text>
        <Text style={styles.subheading}>Find stories by title, author or genre</Text>
      </View>

      {/*
        Ô nhập từ khoá. Khung là Pressable nên chạm vào kính lúp hay phần lề cũng focus ô nhập.
        Còn một lý do bắt buộc trên Android (RN 0.86, Fabric): khi khung là View trơn, không có
        trình xử lý chạm nào, chạm vào TextInput không tới được JS -> ô không bao giờ focus,
        không gõ được chữ nào (thấy trên emulator 09/11/2026; iOS không bị). Đừng đổi lại View.
        accessible={false}: để TalkBack vẫn thấy ô nhập, không gộp cả khung thành một nút.
      */}
      <Pressable
        onPress={() => inputRef.current?.focus()}
        accessible={false}
        style={[styles.searchBar, inputFocused && styles.searchBarFocused]}>
        <Ionicons
          name="search"
          size={18}
          color={inputFocused ? Palette.accentDeep : Palette.faint}
        />
        <TextInput
          ref={inputRef}
          style={styles.input}
          placeholder="Search stories or authors"
          placeholderTextColor={Palette.faint}
          value={query}
          onChangeText={setQuery}
          onFocus={() => setInputFocused(true)}
          onBlur={() => setInputFocused(false)}
          returnKeyType="search"
          autoCorrect={false}
          selectionColor={Palette.accentDeep}
          accessibilityLabel="Search field"
        />
        {query.length > 0 ? (
          <Pressable
            onPress={() => setQuery('')}
            hitSlop={10}
            accessibilityRole="button"
            accessibilityLabel="Clear search"
            style={({ pressed }) => (pressed ? styles.pressed : undefined)}>
            <Ionicons name="close-circle" size={26} color={Palette.faint} />
          </Pressable>
        ) : null}
      </Pressable>

      {/* Bộ lọc thể loại — chip đang chọn tô cam đặc, chữ trắng */}
      <FlatList
        horizontal
        data={categories}
        keyExtractor={(item) => item.slug}
        showsHorizontalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        style={styles.chipsRow}
        contentContainerStyle={styles.chipsList}
        ListHeaderComponent={
          <View style={{flexDirection:'row'}}>
          <Chip
            label="All"
            icon="apps-outline"
            selected={!hasFilter}
            onPress={clearFilters}
            style={[styles.chip, activeCategory !== null && styles.chipIdle]}
          />
          {Object.entries({free:'Free', completed:'Completed', audio:'Audio'}).map(([key,label]) => (
            <Chip key={key} label={label} selected={!!filters[key]} style={styles.chip}
              onPress={() => setFilters(old => ({...old, [key]: !old[key]}))} />
          ))}
          </View>
        }
        renderItem={({ item }) => {
          const active = item.slug === activeCategory;
          return (
            <Chip
              label={item.name}
              selected={active}
              onPress={() => toggleCategory(item.slug)}
              style={[styles.chip, !active && styles.chipIdle]}
            />
          );
        }}
      />

      {showSkeleton ? (
        <View style={[styles.skeletonGrid, { columnGap: gap }]}>
          {Array.from({ length: Math.max(SKELETON_COUNT, columns * 2) }).map((_, i) => (
            <StoryCardSkeleton key={i} width={cellWidth} />
          ))}
        </View>
      ) : error ? (
        <View style={styles.stateWrap}>
          <EmptyState
            danger
            icon="cloud-offline-outline"
            title="Couldn't load results"
            description={error}
            actionLabel="Retry"
            onAction={() => search(query, activeCategory)}
          />
        </View>
      ) : results.length === 0 ? (
        <View style={styles.stateWrap}>
          <EmptyState
            icon="search-outline"
            title="No stories found"
            description={
              hasFilter
                ? 'Try another keyword or clear the genre filter.'
                : 'Type a story title or pick a genre to get started.'
            }
            actionLabel={hasFilter ? 'Clear filters' : undefined}
            onAction={hasFilter ? clearFilters : undefined}
          />
        </View>
      ) : (
        <FlatList
          data={results}
          onEndReachedThreshold={0.4}
          onEndReached={() => {
            if (!loading && nextPage.current) search(query, activeCategory, nextPage.current);
          }}
          keyExtractor={(item) => String(item.id)}
          // FlatList không đổi numColumns tại chỗ được: xoay máy / kéo cửa sổ thì dựng lại.
          key={`grid-${columns}`}
          numColumns={columns}
          // đang tải lại (đổi từ khoá/thể loại) thì làm mờ kết quả cũ thay vì nháy skeleton
          style={loading ? styles.dimmed : undefined}
          columnWrapperStyle={[styles.gridRow, { gap }]}
          contentContainerStyle={styles.grid}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          showsVerticalScrollIndicator={false}
          ListHeaderComponent={
            <Text style={styles.resultCount}>
              Found {plural(results.length, 'story', 'stories')}
              {activeCategoryName ? ` in ${activeCategoryName}` : ''}
            </Text>
          }
          renderItem={({ item, index }) => (
            <StoryCardView story={item} width={cellWidth} placement="search" position={index + 1} />
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Palette.bg,
  },
  header: {
    paddingHorizontal: Spacing.screen,
    marginBottom: Spacing.md,
  },
  heading: {
    ...Typography.display,
  },
  subheading: {
    color: Palette.muted,
    fontSize: FontSize.caption,
    fontWeight: FontWeight.medium,
    lineHeight: LineHeight.caption,
    marginTop: Spacing.xxs,
  },

  // --- Ô tìm kiếm ---
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginHorizontal: Spacing.screen,
    paddingHorizontal: Spacing.lg,
    minHeight: 54,
    backgroundColor: Palette.surfaceAlt,
    borderRadius: Radius.pill,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: Palette.border,
  },
  // đang gõ -> nền trắng nổi lên + viền cam mảnh
  searchBarFocused: {
    backgroundColor: Palette.surface,
    borderColor: Palette.accentBorder,
    ...Shadow.sm,
  },
  input: {
    flex: 1,
    minHeight: 52,
    paddingVertical: 0,
    color: Palette.text,
    fontSize: FontSize.body,
    fontWeight: FontWeight.medium,
  },
  pressed: {
    opacity: Layout.pressedOpacity,
  },

  // --- Chip thể loại ---
  chipsRow: {
    // ScrollView mặc định có flexShrink: 1 -> khi lưới kết quả bên dưới dài,
    // hàng chip bị bóp dẹp và cắt mất chữ. Khoá lại cả grow lẫn shrink.
    flexGrow: 0,
    flexShrink: 0,
    marginTop: Spacing.md,
  },
  chipsList: {
    paddingHorizontal: Spacing.screen,
    gap: Spacing.sm,
    paddingVertical: Spacing.xs,
  },
  chip: {
    ...Shadow.sm,
  },
  // chip chưa chọn: khối trắng nổi nhẹ trên nền kem (chip đã chọn giữ nền cam đặc)
  chipIdle: {
    backgroundColor: Palette.surface,
  },

  // --- Lưới kết quả ---
  grid: {
    paddingHorizontal: Spacing.screen,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.xxxl,
    rowGap: Spacing.xl,
  },
  gridRow: {
    gap: Spacing.gutter,
  },
  resultCount: {
    color: Palette.faint,
    fontSize: FontSize.caption,
    fontWeight: FontWeight.medium,
    lineHeight: LineHeight.caption,
  },
  dimmed: {
    opacity: 0.45,
  },
  skeletonGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: Spacing.screen,
    paddingTop: Spacing.lg,
    columnGap: Spacing.gutter,
    rowGap: Spacing.xl,
  },

  // --- Trạng thái rỗng / lỗi ---
  stateWrap: {
    flex: 1,
    justifyContent: 'center',
    paddingBottom: Spacing.huge,
  },
});
