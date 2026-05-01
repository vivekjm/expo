import {
  Children,
  isValidElement,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import {
  type LayoutChangeEvent,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  ScrollView,
  View,
} from 'react-native';

import type {
  PageScrollStateChangedNativeEvent,
  PagerViewMethods,
  PagerViewOnPageSelectedEvent,
  PagerViewProps,
} from './types';

/**
 * Web fallback for `PagerView`, implemented as a horizontal `ScrollView` with
 * paging enabled.
 *
 * @remarks This is a minimal fallback so the component compiles for the web
 * platform. It does not aim to be feature-equivalent with the native
 * implementations — for example, gesture-driven page-scroll progress is not
 * surfaced, and orientation/RTL/etc. follow standard web ScrollView behavior.
 */
export function PagerView(props: PagerViewProps) {
  const {
    ref,
    initialPage = 0,
    scrollEnabled: scrollEnabledProp = true,
    onPageSelected,
    onPageScrollStateChanged,
    children,
    style,
    ...rest
  } = props;

  const scrollRef = useRef<ScrollView>(null);
  const [width, setWidth] = useState(0);
  const [scrollEnabled, setScrollEnabled] = useState(scrollEnabledProp);
  useEffect(() => {
    setScrollEnabled(scrollEnabledProp);
  }, [scrollEnabledProp]);

  const indexRef = useRef(initialPage);

  const onPageSelectedRef = useRef(onPageSelected);
  onPageSelectedRef.current = onPageSelected;
  const onPageScrollStateChangedRef = useRef(onPageScrollStateChanged);
  onPageScrollStateChangedRef.current = onPageScrollStateChanged;

  const onLayout = useCallback((e: LayoutChangeEvent) => {
    const w = e.nativeEvent.layout.width;
    setWidth(w);
    if (w > 0) {
      scrollRef.current?.scrollTo({ x: indexRef.current * w, animated: false });
    }
  }, []);

  const onMomentumScrollEnd = useCallback(
    (e: NativeSyntheticEvent<NativeScrollEvent>) => {
      const measured = e.nativeEvent.layoutMeasurement.width || width;
      if (measured === 0) return;
      const next = Math.round(e.nativeEvent.contentOffset.x / measured);
      if (next !== indexRef.current) {
        indexRef.current = next;
        onPageSelectedRef.current?.({
          nativeEvent: { position: next },
        } as PagerViewOnPageSelectedEvent);
        onPageScrollStateChangedRef.current?.({
          nativeEvent: { pageScrollState: 'idle' },
        } as PageScrollStateChangedNativeEvent);
      }
    },
    [width]
  );

  useImperativeHandle(
    ref,
    (): PagerViewMethods => ({
      setPage: (i: number) => {
        indexRef.current = i;
        if (width > 0) scrollRef.current?.scrollTo({ x: i * width, animated: true });
      },
      setPageWithoutAnimation: (i: number) => {
        indexRef.current = i;
        if (width > 0) scrollRef.current?.scrollTo({ x: i * width, animated: false });
      },
      setScrollEnabled: (b: boolean) => setScrollEnabled(b),
    }),
    [width]
  );

  const childArray = Children.toArray(children).filter(Boolean);

  return (
    <ScrollView
      ref={scrollRef}
      style={style}
      horizontal
      pagingEnabled
      scrollEnabled={scrollEnabled}
      showsHorizontalScrollIndicator={false}
      onLayout={onLayout}
      onMomentumScrollEnd={onMomentumScrollEnd}
      {...rest}>
      {childArray.map((child, i) => {
        const key = isValidElement(child) && child.key != null ? child.key : i;
        return (
          <View key={key} style={{ width }}>
            {child}
          </View>
        );
      })}
    </ScrollView>
  );
}
