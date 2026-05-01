import {
  Children,
  isValidElement,
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from 'react';
import { Keyboard } from 'react-native';

import type {
  PageScrollStateChangedNativeEvent,
  PagerViewMethods,
  PagerViewOnPageSelectedEvent,
  PagerViewProps,
} from './types';
import { Host } from '../../swift-ui/Host';
import { TabView } from '../../swift-ui/TabView';
import { tabViewStyle } from '../../swift-ui/modifiers/tabViewModifiers';

const warnedKeys = new Set<string>();
function devWarnOnce(key: string, message: string) {
  if (!__DEV__ || warnedKeys.has(key)) return;
  warnedKeys.add(key);
  console.warn(message);
}

type Page = { key: string; child: React.ReactNode };

function clampIndex(index: number, length: number): number {
  if (length <= 0) return 0;
  return Math.min(Math.max(index, 0), length - 1);
}

/**
 * iOS implementation of `PagerView` backed by SwiftUI's `TabView` with the
 * page-style `tabViewStyle`.
 */
export function PagerView(props: PagerViewProps) {
  const {
    ref,
    initialPage = 0,
    scrollEnabled = true,
    orientation,
    pageMargin = 0,
    keyboardDismissMode = 'none',
    layoutDirection: _layoutDirection,
    offscreenPageLimit: _offscreenPageLimit,
    overScrollMode: _overScrollMode,
    overdrag: _overdrag,
    onPageScroll,
    onPageSelected,
    onPageScrollStateChanged,
    children,
    style,
    ...rest
  } = props;

  if (orientation === 'vertical') {
    devWarnOnce(
      'pagerview-orientation-vertical',
      'PagerView: orientation="vertical" is not supported on iOS in this implementation. ' +
        'Why: it is built on SwiftUI page-style TabView, which is horizontal-only. ' +
        'How: drop the prop, or render a vertical scroller (FlatList/ScrollView) instead.'
    );
  }
  if (pageMargin !== 0) {
    devWarnOnce(
      'pagerview-pagemargin',
      'PagerView: pageMargin has no effect on iOS in this implementation. ' +
        'Why: SwiftUI page-style TabView does not expose page spacing. ' +
        'How: drop the prop on iOS, or wrap each page in a View that adds its own padding.'
    );
  }
  if (!scrollEnabled) {
    devWarnOnce(
      'pagerview-scrollenabled-false',
      'PagerView: scrollEnabled={false} has no effect on iOS in this implementation. ' +
        'Why: SwiftUI page-style TabView does not expose a way to disable user-driven page changes. ' +
        'How: drop the prop on iOS, or gate page changes by controlling the visible content yourself.'
    );
  }
  if (onPageScroll) {
    devWarnOnce(
      'pagerview-onpagescroll',
      'PagerView: onPageScroll is currently a no-op. ' +
        'Why: continuous scroll progress is not surfaced by SwiftUI page-style TabView today. ' +
        'How: use onPageSelected for discrete page changes.'
    );
  }

  // Flatten children into a [{ key, child }] list. Each direct child is one
  // page; the React key becomes the TabView.Tab `value`, so selection is
  // stable across reorders/inserts (TabView's value-based API survives
  // children reorder, an index-based one would not).
  const pages = useMemo<Page[]>(() => {
    const arr: Page[] = [];
    let missingKeyWarned = false;
    Children.forEach(children, (child, index) => {
      if (child == null || child === false) return;
      const childKey = isValidElement(child) ? child.key : null;
      if (childKey == null && !missingKeyWarned) {
        missingKeyWarned = true;
        devWarnOnce(
          'pagerview-missing-key',
          'PagerView: each child should have a stable `key` prop. ' +
            'Why: on iOS the key is used as the TabView.Tab value, so without it, ' +
            'the selection cannot follow a page across reorders or inserts. ' +
            'How: add a unique `key={…}` to each direct child of <PagerView>.'
        );
      }
      arr.push({ key: childKey != null ? String(childKey) : String(index), child });
    });
    return arr;
  }, [children]);

  // Initial selection from initialPage (only used at mount). Subsequent
  // changes go through `selection` state.
  const initialSelectionRef = useRef<string>(
    pages[clampIndex(initialPage, pages.length)]?.key ?? '0'
  );

  const [selection, setSelection] = useState<string>(initialSelectionRef.current);
  // Tracks the last index we know the TabView is on, used to suppress no-op
  // selection updates and to dedupe `onPageSelected`.
  const currentIndexRef = useRef<number>(clampIndex(initialPage, pages.length));

  // Stable callback refs.
  const onPageSelectedRef = useRef(onPageSelected);
  onPageSelectedRef.current = onPageSelected;
  const onPageScrollStateChangedRef = useRef(onPageScrollStateChanged);
  onPageScrollStateChangedRef.current = onPageScrollStateChanged;
  const keyboardDismissModeRef = useRef(keyboardDismissMode);
  keyboardDismissModeRef.current = keyboardDismissMode;

  // If pages change such that the current selection is gone, fall back to
  // the first available page.
  useEffect(() => {
    const first = pages[0];
    if (!first) return;
    if (!pages.some((p) => p.key === selection)) {
      currentIndexRef.current = 0;
      setSelection(first.key);
    }
  }, [pages, selection]);

  const fireSelected = useCallback((index: number) => {
    onPageScrollStateChangedRef.current?.({
      nativeEvent: { pageScrollState: 'settling' },
    } as PageScrollStateChangedNativeEvent);
    onPageSelectedRef.current?.({
      nativeEvent: { position: index },
    } as PagerViewOnPageSelectedEvent);
    // Settle on the next microtask so consumers see settling → idle as a
    // distinct sequence rather than a single synchronous burst.
    Promise.resolve().then(() => {
      onPageScrollStateChangedRef.current?.({
        nativeEvent: { pageScrollState: 'idle' },
      } as PageScrollStateChangedNativeEvent);
    });
  }, []);

  const handleSelectionChange = useCallback(
    (nextKey: string) => {
      const idx = pages.findIndex((p) => p.key === nextKey);
      if (idx < 0 || idx === currentIndexRef.current) return;
      if (keyboardDismissModeRef.current === 'on-drag') {
        Keyboard.dismiss();
      }
      currentIndexRef.current = idx;
      setSelection(nextKey);
      fireSelected(idx);
    },
    [pages, fireSelected]
  );

  useImperativeHandle(
    ref,
    (): PagerViewMethods => ({
      setPage: (i: number) => {
        const clamped = clampIndex(i, pages.length);
        const target = pages[clamped];
        if (!target || clamped === currentIndexRef.current) return;
        currentIndexRef.current = clamped;
        setSelection(target.key);
        fireSelected(clamped);
      },
      // SwiftUI's TabView always animates page changes; no native primitive
      // for an instant jump. Same effect as setPage; documented in types.ts.
      setPageWithoutAnimation: (i: number) => {
        const clamped = clampIndex(i, pages.length);
        const target = pages[clamped];
        if (!target || clamped === currentIndexRef.current) return;
        currentIndexRef.current = clamped;
        setSelection(target.key);
        fireSelected(clamped);
      },
      setScrollEnabled: (b: boolean) => {
        if (!b) {
          devWarnOnce(
            'pagerview-setscrollenabled-false',
            'PagerView.setScrollEnabled(false) has no effect on iOS in this implementation. ' +
              'Why: SwiftUI page-style TabView does not expose a way to disable user-driven page changes. ' +
              'How: gate page changes by controlling visible content yourself.'
          );
        }
      },
    }),
    [pages, fireSelected]
  );

  const tabViewModifiers = useMemo(
    () => [tabViewStyle({ type: 'page', indexDisplayMode: 'never' })],
    []
  );

  return (
    <Host style={style} {...rest}>
      <TabView
        selection={selection}
        onSelectionChange={handleSelectionChange}
        modifiers={tabViewModifiers}>
        {pages.map(({ key, child }) => (
          <TabView.Tab key={key} value={key}>
            {child}
          </TabView.Tab>
        ))}
      </TabView>
    </Host>
  );
}
