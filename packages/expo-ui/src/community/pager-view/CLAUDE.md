# `@expo/ui/community/pager-view`

Drop-in replacement for `react-native-pager-view` using native pager primitives.

## Architecture

```
index.tsx                 Barrel exports + JSDoc-as-overview
types.ts                  RNPV-compatible type definitions with @remarks TSDoc
PagerView.android.tsx     Compose HorizontalPager-backed impl
PagerView.ios.tsx         SwiftUI TabView (page style) impl
PagerView.tsx             Web fallback (horizontal ScrollView + pagingEnabled)
```

### Platform implementations

- **Android**: Wraps `jetpack-compose/HorizontalPager` inside `Host`. Uses the pager's `HorizontalPagerHandle` ref for `setPage`/`setPageWithoutAnimation`. State machine: `onCurrentPageChange` → `'settling'`, `onSettledPageChange` → `'idle'` + `onPageSelected`. `'dragging'` is not observable from the JS API today.

- **iOS**: Wraps `swift-ui/TabView` with `tabViewStyle({ type: 'page', indexDisplayMode: 'never' })`. Each child is wrapped in `<TabView.Tab value={key}>` so the React key drives selection — selection survives child reorders/inserts. Selection is internally controlled state. `setPageWithoutAnimation` is the same as `setPage` since SwiftUI page transitions always animate.

- **Web**: `ScrollView` with `pagingEnabled` and per-page `View` of the measured viewport width. `setPage` calls `scrollTo`. Minimal — not a full feature parity target.

### Children policy

Children are forwarded as-is. The component does **not** wrap children in `<RNHostView>` — that's the consumer's job when their page contains React Native views. This keeps the component a thin shim and matches expo-ui's "as little abstraction as possible" core principle.

### Selection identity

On iOS, selection is the React `key` of the child rendered in that tab — that's what makes value-based `TabView` tolerate page reorders. The `currentIndexRef` mirrors the index so we can dedupe `onPageSelected` events and synthesize the index back from the key in `handleSelectionChange`.

### Stable callback refs

User callbacks (`onPageSelected`, `onPageScrollStateChanged`, `keyboardDismissMode`) live in `useRef`s so the inner handlers stay referentially stable. Without this, parent re-renders would recreate the imperative methods object every render and destabilize the ref handle.

## What's NOT supported

- `onPageScroll` continuous scroll progress. Neither `HorizontalPager` nor SwiftUI page-style `TabView` exposes this to JS today. The prop is a documented no-op + dev warn.
- `'dragging'` state in `onPageScrollStateChanged`. Approximated as `'settling' → 'idle'` only.
- `orientation: 'vertical'`. Both primitives are horizontal-only.
- iOS `scrollEnabled={false}`. SwiftUI page-style `TabView` does not expose this.
- iOS `pageMargin`. SwiftUI page-style `TabView` does not expose page spacing.
- Lazy page mounting. Same as `react-native-pager-view` — pages are React-rendered eagerly.

## TSDoc convention

Every prop that differs from `react-native-pager-view` behavior has a `@remarks` line explaining what / why / how, matching the `community/bottom-sheet` convention.
