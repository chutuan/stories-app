import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { StoryCover } from '@/components/story-card';
import { FontSize, FontWeight, LineHeight, Palette, Radius, Spacing } from '@/constants/theme';
import { logEvent, logSelectStory } from '@/lib/analytics';
import { getStories, type CategoryRef, type StoryCard } from '@/lib/api';
import { plural } from '@/lib/format';
import { useHistory } from '@/store/history';
import type { ReaderTheme } from '@/store/reader-prefs';

interface Props {
  storyId: number;
  genre?: CategoryRef;
  rt: ReaderTheme;
}

// Chỉ tải khi đã thấy dòng kết chương cuối. Không mở truyện thay người đọc.
export function ReadingSuggestions({ storyId, genre, rt }: Props) {
  const router = useRouter();
  const { progress } = useHistory();
  const [items, setItems] = useState<StoryCard[]>([]);

  useEffect(() => {
    let alive = true;
    getStories({ category: genre?.slug, sort: 'views' })
      .then(({ data }) => {
        if (alive) setItems(data);
      })
      .catch(() => {
        if (alive) setItems([]);
      });
    return () => { alive = false; };
  }, [genre?.slug]);

  const picks = items.filter(
    (item) => item.id !== storyId && item.chapters_count > 0 && progress[item.id] == null &&
      (!genre || item.categories.some((category) => category.id === genre.id)),
  ).slice(0, 2);
  const accent = rt.dark ? Palette.accentSoft : Palette.accentDeep;

  return (
    <View style={styles.group}>
      <Text accessibilityRole="header" style={[styles.heading, { color: rt.text }]}>
        {genre ? `More in ${genre.name}` : 'What to read next'}
      </Text>
      {picks.map((story, index) => (
        <Pressable
          key={story.id}
          accessibilityRole="link"
          onPress={() => {
            logEvent('reading_suggestion_tap', { placement: 'story_end' });
            logSelectStory('story_end', story.id, index + 1);
            router.push(`/story/${story.id}`);
          }}
          style={({ pressed }) => [
            styles.item, { borderColor: rt.border }, pressed && styles.pressed,
          ]}>
          <View style={styles.cover}>
            <StoryCover
              seed={story.id}
              title={story.title}
              thumbnailUrl={story.thumbnail_url}
              showRibbon={false}
              showChapters={false}
              radius={Radius.sm}
            />
          </View>
          <View style={styles.info}>
            <Text style={[styles.title, { color: rt.text }]}>{story.title}</Text>
            <Text style={[styles.meta, { color: rt.muted }]}>
              {plural(story.chapters_count, 'chapter', 'chapters')}
            </Text>
          </View>
        </Pressable>
      ))}
      <Pressable
        accessibilityRole="link"
        style={({ pressed }) => [styles.browse, pressed && styles.pressed]}
        onPress={() => {
          if (genre) router.push({ pathname: '/category/[slug]', params: { slug: genre.slug } });
          else router.push('/search');
        }}>
        <Text style={[styles.title, { color: accent }]}>
          {genre ? 'Browse this genre' : 'Find a story'}
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  group: { marginVertical: Spacing.xl },
  heading: { fontSize: FontSize.h2, fontWeight: FontWeight.bold, marginBottom: Spacing.md },
  item: {
    flexDirection: 'row',
    gap: Spacing.md,
    alignItems: 'center',
    paddingVertical: Spacing.md,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  pressed: { opacity: 0.7 },
  cover: { width: 66 },
  info: { flex: 1, gap: Spacing.xs },
  title: { fontSize: FontSize.body, lineHeight: LineHeight.body, fontWeight: FontWeight.bold },
  meta: { fontSize: FontSize.caption },
  browse: { minHeight: 48, justifyContent: 'center', alignItems: 'center' },
});
