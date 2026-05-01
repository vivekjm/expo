import { Column, Spacer, Text } from '@expo/ui';
import PagerView from '@expo/ui/community/pager-view';
import { useRef, useState } from 'react';
import { Button, ScrollView, StyleSheet, Switch, View, Text as RNText } from 'react-native';

const PAGE_HEIGHT = 320;

const PAGE_COLORS = ['#6200EE', '#03DAC5', '#FF5722', '#4CAF50', '#2196F3', '#E91E63', '#9C27B0'];

function ColorPage({ index, label }: { index: number; label?: string }) {
  const color = PAGE_COLORS[Math.abs(index) % PAGE_COLORS.length];
  return (
    <Column
      alignment="center"
      spacing={8}
      style={{
        width: '100%',
        height: '100%',
        backgroundColor: color,
        padding: 24,
        borderRadius: 12,
      }}>
      <Spacer />
      <Text textStyle={{ color: '#FFFFFF', fontSize: 24, fontWeight: 'bold' }}>
        {label ?? `Page ${index + 1}`}
      </Text>
      <Text textStyle={{ color: '#FFFFFF', fontSize: 14 }}>{`Index ${index}`}</Text>
      <Spacer />
    </Column>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={styles.section}>
      <RNText style={styles.sectionTitle}>{title}</RNText>
      {children}
    </View>
  );
}

export default function CommunityPagerViewScreen() {
  const basicRef = useRef<PagerView>(null);
  const [basicPage, setBasicPage] = useState(0);
  const [basicState, setBasicState] = useState<'idle' | 'dragging' | 'settling'>('idle');

  const [scrollEnabled, setScrollEnabled] = useState(true);
  const [scrollPage, setScrollPage] = useState(0);

  // Reorderable notes — negative index lets prepended notes keep stable identity
  // while existing ones don't shift in the array. The number IS the React key.
  const [notes, setNotes] = useState<number[]>([0, 1, 2]);
  const [notesPage, setNotesPage] = useState(0);
  const prependNote = () => setNotes((prev) => [Math.min(...prev, 0) - 1, ...prev]);
  const appendNote = () => setNotes((prev) => [...prev, Math.max(...prev, 0) + 1]);
  const removeNote = () =>
    setNotes((prev) => (prev.length > 1 ? prev.slice(0, prev.length - 1) : prev));

  return (
    <ScrollView contentContainerStyle={styles.scroll}>
      {/* 1. Basic horizontal swipe + onPageSelected + onPageScrollStateChanged */}
      <Section title="1. Basic swipe">
        <RNText style={styles.status}>
          Page {basicPage + 1}/5 — state: {basicState}
        </RNText>
        <PagerView
          ref={basicRef}
          style={[styles.pager, { height: PAGE_HEIGHT }]}
          initialPage={0}
          onPageSelected={(e) => setBasicPage(e.nativeEvent.position)}
          onPageScrollStateChanged={(e) => setBasicState(e.nativeEvent.pageScrollState)}>
          {Array.from({ length: 5 }, (_, i) => (
            <ColorPage key={`basic-${i}`} index={i} />
          ))}
        </PagerView>
      </Section>

      {/* 2. Programmatic navigation */}
      <Section title="2. Programmatic navigation">
        <View style={styles.row}>
          <Button
            title="Prev"
            onPress={() => basicRef.current?.setPage(Math.max(0, basicPage - 1))}
          />
          <Button
            title="Next"
            onPress={() => basicRef.current?.setPage(Math.min(4, basicPage + 1))}
          />
          <Button
            title="Jump to 0 (no anim)"
            onPress={() => basicRef.current?.setPageWithoutAnimation(0)}
          />
          <Button
            title="Jump to 4 (no anim)"
            onPress={() => basicRef.current?.setPageWithoutAnimation(4)}
          />
        </View>
        <RNText style={styles.note}>
          On iOS, both setPage and setPageWithoutAnimation animate — SwiftUI page transitions are
          always animated.
        </RNText>
      </Section>

      {/* 3. scrollEnabled toggle */}
      <Section title="3. scrollEnabled">
        <View style={styles.row}>
          <RNText>Allow swipe</RNText>
          <Switch value={scrollEnabled} onValueChange={setScrollEnabled} />
        </View>
        <RNText style={styles.status}>
          Page {scrollPage + 1}/3 — swipe is {scrollEnabled ? 'enabled' : 'disabled'}
        </RNText>
        <PagerView
          style={[styles.pager, { height: PAGE_HEIGHT }]}
          scrollEnabled={scrollEnabled}
          onPageSelected={(e) => setScrollPage(e.nativeEvent.position)}>
          <ColorPage key="lock-0" index={0} label="Try swiping" />
          <ColorPage key="lock-1" index={1} label="Try swiping" />
          <ColorPage key="lock-2" index={2} label="Try swiping" />
        </PagerView>
        <RNText style={styles.note}>
          Android: lock is enforced. iOS: SwiftUI page-style TabView does not expose this — a dev
          warning is logged and swiping still works (documented limitation).
        </RNText>
      </Section>

      {/* 4. Reorderable pages — verifies key/value stability */}
      <Section title="4. Reorder pages (keys)">
        <View style={styles.row}>
          <Button title="Prepend note" onPress={prependNote} />
          <Button title="Append note" onPress={appendNote} />
          <Button title="Remove last" onPress={removeNote} />
        </View>
        <RNText style={styles.status}>
          {notes.length} pages — current index {notesPage}
        </RNText>
        <PagerView
          style={[styles.pager, { height: PAGE_HEIGHT }]}
          onPageSelected={(e) => setNotesPage(e.nativeEvent.position)}>
          {notes.map((n) => (
            <ColorPage key={n} index={n} label={`Note ${n}`} />
          ))}
        </PagerView>
        <RNText style={styles.note}>
          Each note's number is its React key. On iOS that key is the TabView.Tab value, so
          prepending a new note does not shift the visible page to a different note. On Android the
          keys keep the page identities stable across reorders.
        </RNText>
      </Section>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: {
    padding: 16,
    gap: 24,
    paddingBottom: 64,
  },
  section: {
    gap: 8,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  pager: {
    width: '100%',
    backgroundColor: '#00000010',
    borderRadius: 12,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 12,
  },
  status: {
    fontSize: 13,
    color: '#444',
  },
  note: {
    fontSize: 12,
    color: '#666',
    fontStyle: 'italic',
  },
});
