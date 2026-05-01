import { useCallback, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { I18nManager, Keyboard } from 'react-native';

import type {
  PageScrollStateChangedNativeEvent,
  PagerViewMethods,
  PagerViewOnPageSelectedEvent,
  PagerViewProps,
} from './types';
import { HorizontalPager, type HorizontalPagerHandle } from '../../jetpack-compose/HorizontalPager';
import { Host } from '../../jetpack-compose/Host';

const warnedKeys = new Set<string>();
function devWarnOnce(key: string, message: string) {
  if (!__DEV__ || warnedKeys.has(key)) return;
  warnedKeys.add(key);
  console.warn(message);
}

function resolveReverseLayout(prop: PagerViewProps['layoutDirection']): boolean {
  if (prop === 'rtl') return true;
  if (prop === 'ltr') return false;
  return I18nManager.isRTL;
}

/**
 * Android implementation of `PagerView` backed by Compose's `HorizontalPager`.
 */
export function PagerView(props: PagerViewProps) {
  const {
    ref,
    initialPage = 0,
    scrollEnabled: scrollEnabledProp = true,
    orientation,
    pageMargin = 0,
    keyboardDismissMode = 'none',
    layoutDirection,
    offscreenPageLimit,
    overScrollMode,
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
      'PagerView: orientation="vertical" is not supported on Android in this implementation. ' +
        'Why: it is built on Compose HorizontalPager, which is horizontal-only. ' +
        'How: drop the prop, or render a vertical scroller (FlatList/ScrollView) instead.'
    );
  }
  if (overScrollMode && overScrollMode !== 'auto') {
    devWarnOnce(
      'pagerview-overscrollmode',
      'PagerView: overScrollMode is currently a no-op. ' +
        'Why: Compose HorizontalPager does not expose Android over-scroll mode to JS. ' +
        'How: remove the prop or file a feature request on expo-ui to expose it.'
    );
  }
  if (onPageScroll) {
    devWarnOnce(
      'pagerview-onpagescroll',
      'PagerView: onPageScroll is currently a no-op. ' +
        'Why: continuous scroll progress is not surfaced by Compose HorizontalPager today. ' +
        'How: use onPageSelected for discrete page changes.'
    );
  }

  const handleRef = useRef<HorizontalPagerHandle>(null);
  const [scrollEnabled, setScrollEnabledState] = useState(scrollEnabledProp);
  useEffect(() => {
    setScrollEnabledState(scrollEnabledProp);
  }, [scrollEnabledProp]);

  // Stable callback refs so the handlers below stay referentially stable
  // and the methods object doesn't churn on every parent render.
  const onPageSelectedRef = useRef(onPageSelected);
  onPageSelectedRef.current = onPageSelected;
  const onPageScrollStateChangedRef = useRef(onPageScrollStateChanged);
  onPageScrollStateChangedRef.current = onPageScrollStateChanged;
  const keyboardDismissModeRef = useRef(keyboardDismissMode);
  keyboardDismissModeRef.current = keyboardDismissMode;

  useImperativeHandle(
    ref,
    (): PagerViewMethods => ({
      setPage: (i: number) => {
        handleRef.current?.animateScrollToPage(i);
      },
      setPageWithoutAnimation: (i: number) => {
        handleRef.current?.scrollToPage(i);
      },
      setScrollEnabled: (b: boolean) => {
        setScrollEnabledState(b);
      },
    }),
    []
  );

  const handleCurrentPageChange = useCallback(() => {
    if (keyboardDismissModeRef.current === 'on-drag') {
      Keyboard.dismiss();
    }
    onPageScrollStateChangedRef.current?.({
      nativeEvent: { pageScrollState: 'settling' },
    } as PageScrollStateChangedNativeEvent);
  }, []);

  const handleSettledPageChange = useCallback((page: number) => {
    onPageSelectedRef.current?.({
      nativeEvent: { position: page },
    } as PagerViewOnPageSelectedEvent);
    onPageScrollStateChangedRef.current?.({
      nativeEvent: { pageScrollState: 'idle' },
    } as PageScrollStateChangedNativeEvent);
  }, []);

  const beyondViewportPageCount =
    offscreenPageLimit != null ? Math.max(0, offscreenPageLimit - 1) : undefined;

  return (
    <Host style={style} {...rest}>
      <HorizontalPager
        ref={handleRef}
        initialPage={initialPage}
        userScrollEnabled={scrollEnabled}
        pageSpacing={pageMargin}
        beyondViewportPageCount={beyondViewportPageCount}
        reverseLayout={resolveReverseLayout(layoutDirection)}
        onCurrentPageChange={handleCurrentPageChange}
        onSettledPageChange={handleSettledPageChange}>
        {children}
      </HorizontalPager>
    </Host>
  );
}
