import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAudioPlayer, useAudioPlayerStatus, type AudioPlayer } from 'expo-audio';
import { useRouter, useSegments } from 'expo-router';
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useAudioUnlocks } from './audio-unlocks';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

type Track = { id: string; number: number; title: string; url: string };
type Playback = {
  player: AudioPlayer;
  track: Track | null;
  select: (t: Track | null) => void;
  until: number;
  setUntil: (v: number) => void;
};
const Context = createContext<Playback | null>(null);
export function usePlayback() {
  const ctx = useContext(Context);
  if (!ctx) throw new Error('Playback provider missing');
  return ctx;
}

export function PlaybackProvider({ children }: { children: ReactNode }) {
  const [selected, select] = useState<Track | null>(null);
  const [until, setUntil] = useState(0);
  const { isAudioUnlocked } = useAudioUnlocks();
  const track = selected && isAudioUnlocked(selected.id, selected.number) ? selected : null;
  const source = useMemo(() => (track ? { uri: track.url } : null), [track]);
  const player = useAudioPlayer(source, { updateInterval: 300 });
  useEffect(() => {
    if (!until) return;
    const timer = setTimeout(
      () => {
        player.pause();
        setUntil(0);
      },
      Math.max(0, until - Date.now()),
    );
    return () => clearTimeout(timer);
  }, [until, player]);
  const value = useMemo(() => ({ player, track, select, until, setUntil }), [player, track, until]);
  return (
    <Context.Provider value={value}>
      {children}
      {track && <Mini track={track} />}
    </Context.Provider>
  );
}

function Mini({ track }: { track: Track }) {
  const { player, select, setUntil } = usePlayback();
  const status = useAudioPlayerStatus(player);
  const segments = useSegments();
  const router = useRouter();
  const { bottom } = useSafeAreaInsets();
  const hidden = segments[0] === 'audio';
  const seconds = Math.floor(status.currentTime / 3) * 3;
  useEffect(() => {
    if (hidden || !status.playing || seconds < 3 || status.id !== player.id) return;
    AsyncStorage.setItem(`listen:${track.id}:${track.number}`, String(seconds)).catch(() => {});
  }, [hidden, seconds, track, status.playing, status.id, player]);
  if (hidden) return null;
  return (
    <View
      style={{
        position: 'absolute',
        bottom: bottom + 64,
        left: 14,
        right: 14,
        backgroundColor: '#302337',
        borderRadius: 16,
        padding: 14,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 20,
      }}
    >
      <Pressable
        style={{ flex: 1 }}
        onPress={() => router.push(`/audio/${track.id}/${track.number}` as never)}
      >
        <Text numberOfLines={1} style={{ color: '#fff', fontWeight: '700' }}>
          {track.title}
        </Text>
        <Text style={{ color: '#ffd9b1' }}>
          Chapter {track.number} · {Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, '0')}
        </Text>
      </Pressable>
      <Pressable hitSlop={8} onPress={() => (status.playing ? player.pause() : player.play())}>
        <Text style={{ color: '#ffd9b1' }}>{status.playing ? 'Pause' : 'Play'}</Text>
      </Pressable>
      <Pressable
        accessibilityLabel="Close player"
        hitSlop={8}
        onPress={() => {
          player.pause();
          select(null);
          setUntil(0);
        }}
      >
        <Text style={{ color: '#fff', fontSize: 22 }}>×</Text>
      </Pressable>
    </View>
  );
}
