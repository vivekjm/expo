import type { ReactNode, Ref } from 'react';
import type { NativeSyntheticEvent, ViewProps } from 'react-native';
/**
 * Imperative methods exposed via ref on the `PagerView` component.
 * Compatible with `react-native-pager-view` `PagerViewMethods`.
 */
export interface PagerViewMethods {
    /**
     * Animate to the given page index.
     */
    setPage: (selectedPage: number) => void;
    /**
     * Jump to the given page index without animation.
     *
     * @remarks On iOS, the underlying SwiftUI `TabView` always animates page
     * transitions. This method updates the selection but the transition is
     * still animated.
     */
    setPageWithoutAnimation: (selectedPage: number) => void;
    /**
     * Toggle whether the user can swipe between pages.
     *
     * @remarks On iOS, this is currently a no-op — SwiftUI's page-style
     * `TabView` does not expose a way to disable user-driven page changes.
     * Use the `scrollEnabled` prop or a controlled wrapper if you need this
     * behavior on iOS.
     */
    setScrollEnabled: (scrollEnabled: boolean) => void;
}
export interface PagerViewOnPageScrollEventData {
    /** Index of the first visible page. */
    position: number;
    /** Value from `[0, 1)` indicating the offset from `position`. */
    offset: number;
}
export type PagerViewOnPageScrollEvent = NativeSyntheticEvent<PagerViewOnPageScrollEventData>;
export interface PagerViewOnPageSelectedEventData {
    /** Index of the page that has become selected. */
    position: number;
}
export type PagerViewOnPageSelectedEvent = NativeSyntheticEvent<PagerViewOnPageSelectedEventData>;
export interface PageScrollStateChangedNativeEventData {
    pageScrollState: 'idle' | 'dragging' | 'settling';
}
export type PageScrollStateChangedNativeEvent = NativeSyntheticEvent<PageScrollStateChangedNativeEventData>;
/**
 * Props for the `PagerView` component.
 * API-compatible with `react-native-pager-view`'s `PagerViewProps`.
 *
 * @remarks This implementation is built on top of expo-ui's native pager
 * primitives — `HorizontalPager` (Jetpack Compose) on Android and `TabView`
 * with `tabViewStyle({ type: 'page' })` (SwiftUI) on iOS — so most props map
 * 1:1 but some have platform-specific caveats (called out per-prop below).
 *
 * Each direct child is rendered as one page and must have a stable `key`.
 */
export interface PagerViewProps extends ViewProps {
    /**
     * Ref to the pager component. Exposes imperative methods (`setPage`,
     * `setPageWithoutAnimation`, `setScrollEnabled`).
     */
    ref?: Ref<PagerViewMethods>;
    /**
     * Index of the page to mount on.
     * @default 0
     */
    initialPage?: number;
    /**
     * Whether the user can swipe between pages.
     * @default true
     *
     * @remarks On iOS, this is currently a no-op — SwiftUI's page-style
     * `TabView` does not expose a way to disable user-driven page changes.
     */
    scrollEnabled?: boolean;
    /**
     * Scroll axis.
     * @default 'horizontal'
     *
     * @remarks Only `'horizontal'` is supported. `'vertical'` is accepted for
     * API compatibility but logs a development warning and behaves as
     * `'horizontal'`.
     */
    orientation?: 'horizontal' | 'vertical';
    /**
     * Blank space rendered between adjacent pages, in dp.
     * @default 0
     *
     * @remarks Android only. On iOS this is a no-op (SwiftUI's page-style
     * `TabView` has no spacing knob); a development warning is logged when a
     * non-zero value is passed.
     */
    pageMargin?: number;
    /**
     * Whether to dismiss the keyboard when the user begins dragging.
     * @default 'none'
     *
     * @remarks Implemented as a JS-side shim that calls
     * `Keyboard.dismiss()` when a page change begins.
     */
    keyboardDismissMode?: 'none' | 'on-drag';
    /**
     * Forces RTL/LTR layout. `'locale'` defers to `I18nManager.isRTL`.
     * @default 'locale'
     *
     * @remarks Android only — maps to `HorizontalPager`'s `reverseLayout`. On
     * iOS the `TabView` follows the system layout direction; this prop is a
     * no-op.
     */
    layoutDirection?: 'ltr' | 'rtl' | 'locale';
    /**
     * Number of pages to keep mounted on each side of the current page.
     *
     * @remarks Android only — maps to `HorizontalPager`'s
     * `beyondViewportPageCount`. iOS no-op.
     */
    offscreenPageLimit?: number;
    /**
     * Android over-scroll mode.
     * @default 'auto'
     *
     * @remarks Accepted for API compatibility but currently a no-op —
     * `HorizontalPager` does not expose this knob.
     */
    overScrollMode?: 'auto' | 'always' | 'never';
    /**
     * iOS rubber-band overscroll past the first/last page.
     * @default false
     *
     * @remarks Accepted for API compatibility but currently a no-op —
     * SwiftUI's page-style `TabView` does not expose this knob.
     */
    overdrag?: boolean;
    /**
     * Fires continuously while scrolling.
     *
     * @remarks Currently a no-op — neither `HorizontalPager` nor SwiftUI's
     * page-style `TabView` exposes continuous scroll progress to JS today.
     * A development warning is logged once per mount when this callback is
     * passed. Use `onPageSelected` for discrete page changes.
     */
    onPageScroll?: (event: PagerViewOnPageScrollEvent) => void;
    /**
     * Fires when a page becomes the selected one (after the swipe or
     * programmatic scroll has settled).
     */
    onPageSelected?: (event: PagerViewOnPageSelectedEvent) => void;
    /**
     * Fires when the scroll state changes.
     *
     * @remarks Approximated from page-change events. `'dragging'` is not
     * observable from the underlying primitives today — Android emits
     * `'settling'` → `'idle'`; iOS emits `'settling'` → `'idle'` synthetically
     * around each selection change.
     */
    onPageScrollStateChanged?: (event: PageScrollStateChangedNativeEvent) => void;
    /**
     * Pages to render. Each direct child becomes one page.
     *
     * @remarks Each child must have a stable `key`. On iOS the key is used as
     * the `TabView.Tab` `value`, so reordering or inserting pages keeps the
     * selection on the same logical page. The component does **not**
     * auto-wrap children in `<RNHostView>` — wrap your own RN content if a
     * page renders React Native views.
     */
    children: ReactNode;
}
//# sourceMappingURL=types.d.ts.map