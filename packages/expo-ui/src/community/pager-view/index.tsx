import { PagerView as PagerViewComponent } from './PagerView';
import type { PagerViewMethods } from './types';

/**
 * A drop-in replacement for `react-native-pager-view`'s `PagerView` built on
 * top of expo-ui's native pager primitives:
 *
 * - **Android** — Compose `HorizontalPager`.
 * - **iOS** — SwiftUI `TabView` with `tabViewStyle({ type: 'page' })`.
 * - **Web** — fallback horizontal `ScrollView` with paging enabled.
 *
 * Each direct child is one page and must have a stable `key`. The component
 * does not auto-wrap children in `<RNHostView>` — wrap your own content
 * with `<RNHostView>` from `@expo/ui/swift-ui` or `@expo/ui/jetpack-compose`
 * if a page renders React Native views inside the native pager.
 *
 * See `react-native-pager-view`'s README for the full prop surface; per-prop
 * platform caveats are documented on the corresponding TSDoc in `types.ts`.
 */
const PagerView = PagerViewComponent;
// eslint-disable-next-line @typescript-eslint/no-redeclare -- declaration merging so useRef<PagerView> resolves to PagerViewMethods
type PagerView = PagerViewMethods;

export default PagerView;
// Named export needed for the docs generator and for consumers that prefer it.
export { PagerView };

export type {
  PagerViewMethods,
  PagerViewProps,
  PagerViewOnPageScrollEvent,
  PagerViewOnPageScrollEventData,
  PagerViewOnPageSelectedEvent,
  PagerViewOnPageSelectedEventData,
  PageScrollStateChangedNativeEvent,
  PageScrollStateChangedNativeEventData,
} from './types';
