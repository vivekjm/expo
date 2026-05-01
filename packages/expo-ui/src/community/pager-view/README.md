# `@expo/ui/community/pager-view`

Drop-in replacement for [`react-native-pager-view`](https://github.com/callstack/react-native-pager-view) using expo-ui's native pager primitives. No extra third-party native module to ship.

| Platform | Underlying primitive |
| --- | --- |
| Android | Compose `HorizontalPager` (`@expo/ui/jetpack-compose`) |
| iOS | SwiftUI `TabView` with `tabViewStyle({ type: 'page' })` (`@expo/ui/swift-ui`) |
| Web | `ScrollView` with `pagingEnabled` (minimal fallback) |

## Usage

```tsx
import PagerView from '@expo/ui/community/pager-view';

<PagerView style={{ flex: 1 }} initialPage={0} onPageSelected={(e) => console.log(e.nativeEvent.position)}>
  <View key="one" />
  <View key="two" />
  <View key="three" />
</PagerView>;
```

Each direct child is one page and must have a stable `key`.

### Hosting React Native content in a page

The component does **not** auto-wrap children in `<RNHostView>`. If a page contains React Native views (rather than expo-ui SwiftUI/Compose primitives), wrap that page yourself:

```tsx
import { RNHostView } from '@expo/ui/swift-ui'; // or '@expo/ui/jetpack-compose'

<PagerView>
  <RNHostView key="rn"><Image source={…} /></RNHostView>
</PagerView>;
```

## Prop coverage

| Prop | Android | iOS | Web | Notes |
| --- | --- | --- | --- | --- |
| `initialPage` | yes | yes | yes | |
| `scrollEnabled` (+ `setScrollEnabled`) | yes | no-op + dev warn | yes | iOS: SwiftUI page-style TabView does not expose this. |
| `orientation` | `'horizontal'` only | `'horizontal'` only | `'horizontal'` only | `'vertical'` warns. |
| `pageMargin` | yes | no-op + dev warn | no-op | |
| `keyboardDismissMode` | `'on-drag'` shim | `'on-drag'` shim | n/a | Calls `Keyboard.dismiss()`. |
| `layoutDirection` | yes | no-op (system) | n/a | |
| `offscreenPageLimit` | yes | no-op | n/a | Maps to `beyondViewportPageCount`. |
| `overScrollMode` | no-op | n/a | n/a | Not exposed by `HorizontalPager`. |
| `overdrag` | n/a | no-op | n/a | Not exposed by page-style `TabView`. |
| `onPageSelected` | yes | yes | yes | |
| `onPageScrollStateChanged` | approximate | approximate | approximate | `'dragging'` not observable today. |
| `onPageScroll` | no-op + dev warn | no-op + dev warn | no-op + dev warn | Continuous progress not exposed. |
| `setPage` / `setPageWithoutAnimation` | yes | iOS always animates | yes | |

See the per-prop TSDoc in `types.ts` for the full reasoning behind each caveat.
