# ArchitectX — Codebase Guide

Every file that exists in `src/` is documented here: what it is, what it does, and where it is used.
All unused/dead-code files have been removed. Everything listed below is actively wired into the app.

---

## Table of Contents

1. [Entry Points](#1-entry-points)
2. [App Root](#2-app-root)
3. [Configuration](#3-configuration)
4. [Constants](#4-constants)
5. [UI Components](#5-ui-components)
6. [Feedback Components](#6-feedback-components)
7. [Navigation](#7-navigation)
8. [Feature: Products](#8-feature-products)
9. [Feature: Favorites](#9-feature-favorites)
10. [Feature: Settings](#10-feature-settings)
11. [Global Hooks](#11-global-hooks)
12. [State Stores (Zustand)](#12-state-stores-zustand)
13. [Services & API](#13-services--api)
14. [Utilities](#14-utilities)
15. [Libraries](#15-libraries)
16. [Types](#16-types)
17. [Testing Infrastructure](#17-testing-infrastructure)
18. [Assets](#18-assets)

---

## 1. Entry Points

### `index.js`
**What it is:** The React Native app entry point (required by Metro bundler).
**What it does:** Registers the root `App` component with `AppRegistry` so the native layer knows what component to render.
**Used by:** Android/iOS native bootstrap — not imported by any JS file.

---

## 2. App Root

### `src/App.tsx`
**What it is:** The root React component of the entire app.
**What it does:**
- Wraps the whole app in required providers: `QueryClientProvider` (TanStack Query), error boundary, toast system, offline banner
- Reads `useUIStore` to apply the correct color scheme (`light` / `dark` / `system`) via NativeWind's `useColorScheme`
- Initialises i18n (side-effect import of `src/lib/i18n.ts`)
- Renders `NavigationContainer` with deep-linking config, which then renders `MainNavigator`

**Used by:** `index.js`

---

## 3. Configuration

### `src/config/env.ts`
**What it is:** Environment variable accessor.
**What it does:** Reads `react-native-config` (values from `.env.*` files) and exports a typed `env` object — `APP_NAME`, `APP_VERSION`, `IS_DEV`.
**Used by:** `SettingsScreen` (displays app version and environment name in the About section).

---

### `src/config/query-client.ts`
**What it is:** TanStack Query client configuration.
**What it does:**
- Creates and exports the `queryClient` singleton used by `QueryClientProvider` in `App.tsx`
- Sets global defaults: `staleTime`, `gcTime`, `retry` count
- On query errors, calls `showToastFromOutside` with a translated error message so API failures surface as toasts automatically

**Used by:** `App.tsx`

---

### `src/config/theme.ts`
**What it is:** Single source of truth for the app's colour palette.
**What it does:**
- Exports a `theme` object with `colors` (primary, secondary, gray, success, warning, error, info) and `font`
- All navigation chrome (tab bar, header) and themed components read colours from here — nothing is hardcoded
- `tailwind.config.js` reads from this file so NativeWind class names (`bg-primary-500`) resolve to the same values

**Used by:** `MainNavigator`, `SearchBar`, `CategoryFilter`, `RatingStars`, `PriceDisplay`, `StockBadge`, `ImageGallery`, `LoadingOverlay`, `ProductCard`

---

## 4. Constants

### `src/constants/index.ts`
**What it is:** App-wide constants in one place.
**What it does:** Exports:
- `SCREENS` — navigation screen name strings (avoids typos when navigating)
- `QUERY_KEYS` — TanStack Query key constants (used for cache invalidation)
- `STORAGE_KEYS` — MMKV storage key strings (e.g. `"hasSeenOnboarding"`, `"locale"`)

**Used by:** `SettingsScreen`

---

## 5. UI Components

### `src/components/ui/AppText.tsx`
**What it is:** The app's universal typography component.
**What it does:**
- Wraps React Native `Text` with a `variant` prop (`h1`, `h2`, `h3`, `body`, `label`, `caption`) that maps to predefined font sizes/weights
- Accepts a `color` prop (`primary`, `secondary`, `error`, `success`) that maps to theme-aware NativeWind classes
- Accepts an `align` prop for text alignment (`text-left`, `text-center`, `text-right`)
- All user-facing text in the app goes through this component for visual consistency

**Used by:** Almost every screen and component — `ProductListScreen`, `ProductDetailScreen`, `FavoritesScreen`, `SettingsScreen`, `ProductCard`, `CategoryFilter`, `SearchBar`, `RatingStars`, `PriceDisplay`, `StockBadge`, `ScreenWrapper`, `ErrorBoundary`, `OfflineBanner`

---

### `src/components/ui/LazyImage.tsx`
**What it is:** A remote image loader with built-in placeholder and error states.
**What it does:**
- Renders a `Skeleton` placeholder while the image loads
- Falls back to a text/icon placeholder if the image URL fails
- Accepts `uri`, `containerClassName`, and `fallbackText` props

**Used by:** `ProductCard` (product thumbnail in the grid)

---

### `src/components/ui/PriceDisplay.tsx`
**What it is:** A price display component that handles discounted prices.
**What it does:**
- Accepts `price` and `discountPercentage`
- Calculates and shows the discounted price (via `calcDiscountedPrice` helper inside the component)
- Shows the original price struck through when a discount exists
- Supports `size` prop (`sm` / `lg`) for card vs. detail-screen usage

**Used by:** `ProductCard` (grid card price row), `ProductDetailScreen` (price section)

---

### `src/components/ui/RatingStars.tsx`
**What it is:** Star rating display with review count.
**What it does:**
- Renders filled/half/empty star icons based on a `rating` (0–5 float)
- Displays the `reviewCount` next to the stars
- Accepts a `size` prop to scale stars

**Used by:** `ProductCard` (compact rating row), `ProductDetailScreen` (full rating section)

---

### `src/components/ui/ScreenWrapper.tsx`
**What it is:** The standard screen container used by screens that need scroll + keyboard handling.
**What it does:**
- Combines `SafeAreaView` + `KeyboardAvoidingView` + `ScrollView` into one composable component
- Accepts `edges` (which safe-area edges to apply), `scrollable` (toggle scroll), `bg` (background colour), `contentContainerClassName`
- Eliminates boilerplate from every screen that needs these three wrappers

**Used by:** `ProductDetailScreen`, `SettingsScreen`

---

### `src/components/ui/SearchBar.tsx`
**What it is:** Animated search input component.
**What it does:**
- Animated expand/contract width using Reanimated when focused
- Shows a search icon and a clear (`×`) button when text is present
- Reads theme colours and dark mode for correct styling
- Fires `onChangeText` and `onClear` callbacks to the parent

**Used by:** `ProductListScreen`

---

### `src/components/ui/Skeleton.tsx`
**What it is:** Loading skeleton placeholder.
**What it does:**
- Exports `Skeleton` — a single animated shimmer box of configurable width/height/borderRadius
- Exports `SkeletonCard` — a pre-composed card-sized skeleton that matches the `ProductCard` layout

**Used by:** `ProductCardSkeleton` (builds the grid skeleton from `SkeletonCard`), `ProductDetailScreen` (inline skeletons while product detail loads)

---

### `src/components/ui/StockBadge.tsx`
**What it is:** Stock availability status badge.
**What it does:**
- Accepts an `availabilityStatus` string from the API (e.g. `"In Stock"`, `"Low Stock"`, `"Out of Stock"`)
- Maps status to colour and translated label
- Rendered as a coloured pill

**Used by:** `ProductDetailScreen`

---

## 6. Feedback Components

### `src/components/feedback/ErrorBoundary.tsx`
**What it is:** React class-based error boundary.
**What it does:**
- Catches unhandled JS render errors below it in the tree (`componentDidCatch`)
- Shows a friendly error screen with a "Try again" button that calls `resetErrorBoundary`
- Uses `i18n.t()` directly (not the hook) because class components can't use hooks

**Used by:** `App.tsx` — wraps the entire navigation tree

---

### `src/components/feedback/OfflineBanner.tsx`
**What it is:** Network offline indicator.
**What it does:**
- Uses `@react-native-community/netinfo` to watch connectivity state
- Slides in a red banner at the top of the screen when the device goes offline
- Slides out automatically when connectivity returns

**Used by:** `App.tsx` — rendered above the navigator so it overlays every screen

---

### `src/components/feedback/ToastProvider.tsx`
**What it is:** In-app toast notification system.
**What it does:**
- Exports `ToastProvider` — renders the invisible toast host that sits above all content
- Exports `useToast()` hook — returns `showToast({ message, type })` for use inside components
- Exports `showToastFromOutside()` — imperative toast trigger usable outside React tree (used by `query-client.ts` for automatic API error toasts)
- Exports `setToastRef()` — internal wiring used by `ToastProvider` to expose the ref

**Used by:** `App.tsx` (provider), `useFavorites` (shows "Added/Removed" toast on favorite toggle), `query-client.ts` (shows API error toasts automatically)

---

## 7. Navigation

### `src/navigation/linking.ts`
**What it is:** Deep linking configuration object.
**What it does:**
- Defines the URL scheme `architectx://` and maps URL paths to screen names
- Passed to `NavigationContainer`'s `linking` prop in `App.tsx`

**Used by:** `App.tsx`

---

### `src/navigation/MainNavigator.tsx`
**What it is:** The root bottom-tab navigator.
**What it does:**
- Renders three tabs: **Products**, **Favorites**, **Settings**
- Each tab icon is animated with Reanimated (scale spring on focus)
- The Favorites icon has a fully custom animated badge that spring-pops when the count increases and spring-shrinks to zero when all favorites are removed
- Reads `useFavoritesStore` (count) and `theme` for colours — no hardcoded values

**Used by:** `App.tsx`

---

### `src/navigation/ProductsNavigator.tsx`
**What it is:** Native stack navigator for the Products tab.
**What it does:**
- Stack: `ProductList` → `ProductDetail`
- Both screens use `headerShown: false` (custom in-screen headers handle the title and safe area)

**Used by:** `MainNavigator`

---

### `src/navigation/FavoritesNavigator.tsx`
**What it is:** Native stack navigator for the Favorites tab.
**What it does:**
- Stack: `FavoritesList` → `ProductDetail`
- Allows tapping a favorited product to open its full detail screen without leaving the Favorites tab

**Used by:** `MainNavigator`

---

## 8. Feature: Products

### `src/features/products/screens/ProductListScreen.tsx`
**What it is:** The main product catalogue screen (home screen of the Products tab).
**What it does:**
- Renders an animated `SearchBar` and a horizontal `CategoryFilter` chip row
- Shows a `ProductGridSkeleton` on initial load
- Shows a Lottie "searching" animation for a minimum of 900ms while a search/filter is active (prevents flickering)
- On no results: Lottie empty-box animation
- Infinite-scroll 2-column `FlatList` of `ProductCard` items (loads more on scroll end)
- Tap a card → navigate to `ProductDetail`

**Used by:** `ProductsNavigator`

---

### `src/features/products/screens/ProductDetailScreen.tsx`
**What it is:** Full product detail screen.
**What it does:**
- Shows the `ImageGallery` (swipeable thumbnails + main image), title, brand/category, `RatingStars`, `StockBadge`, `PriceDisplay`, description, dimensions, and user reviews
- Skeleton state while loading
- Error state with retry
- Animated heart button in the header to toggle the product as a favorite (with haptic feedback)
- Back button in the custom header

**Used by:** `ProductsNavigator`, `FavoritesNavigator`

---

### `src/features/products/components/ProductCard.tsx`
**What it is:** Product tile used in the 2-column grid.
**What it does:**
- Displays thumbnail (`LazyImage`), brand/category, title, `RatingStars`, `PriceDisplay`, and a heart button
- Scale-spring animation on card press
- Bounce animation on heart press
- Heart button calls `useFavorites.toggle()` — updates Zustand store and shows a toast

**Used by:** `ProductListScreen`, `FavoritesScreen`

---

### `src/features/products/components/ProductCardSkeleton.tsx`
**What it is:** Loading skeleton for the product grid.
**What it does:**
- Exports `ProductCardSkeleton` — a single card-shaped skeleton (image area + text bars)
- Exports `ProductGridSkeleton` — renders a grid of skeletons that matches the 2-column FlatList layout

**Used by:** `ProductListScreen` (shown during initial data load)

---

### `src/features/products/components/CategoryFilter.tsx`
**What it is:** Horizontal scrollable category chip bar.
**What it does:**
- Renders an "All" chip + one chip per product category
- Highlights the selected chip
- Shows skeleton chips while categories are loading
- Fires `onSelect(slug)` when a chip is tapped

**Used by:** `ProductListScreen`

---

### `src/features/products/components/ImageGallery.tsx`
**What it is:** Swipeable product image gallery.
**What it does:**
- Renders a large main image + a horizontal row of thumbnail images below it
- Tapping a thumbnail updates the main image
- Active thumbnail is highlighted with a coloured border

**Used by:** `ProductDetailScreen`

---

### `src/features/products/services/product.service.ts`
**What it is:** All API calls for the products feature.
**What it does:** Exports `productService` with methods:
- `getProducts(params)` — paginated product list (infinite scroll)
- `searchProducts(query, params)` — search by keyword
- `getProductsByCategory(slug, params)` — filter by category
- `getProductById(id)` — single product detail
- `getCategories()` — list of all categories

**Used by:** `useProducts`, `useProductSearch`, `useProductDetail`, `useCategories`

---

### `src/features/products/hooks/useProducts.ts`
**What it is:** Hook for fetching the paginated product list.
**What it does:**
- Wraps `useInfiniteList` with `productService.getProducts`
- Exposes `data`, `isLoading`, `isError`, `refreshing`, `onRefresh`, `onEndReached`, `isFetchingNextPage`

**Used by:** `ProductListScreen`

---

### `src/features/products/hooks/useProductSearch.ts`
**What it is:** Hook for search + category-filter results.
**What it does:**
- Wraps `useInfiniteList` with `productService.searchProducts` or `productService.getProductsByCategory` depending on which filter is active
- Same interface as `useProducts` so `ProductListScreen` can swap between them without any structural change

**Used by:** `ProductListScreen`

---

### `src/features/products/hooks/useProductDetail.ts`
**What it is:** Hook for fetching a single product.
**What it does:**
- Uses `useQuery` with `productService.getProductById(id)`
- `enabled: !!id` guards against fetching with an undefined ID

**Used by:** `ProductDetailScreen`

---

### `src/features/products/hooks/useCategories.ts`
**What it is:** Hook for fetching all product categories.
**What it does:**
- Uses `useQuery` with `productService.getCategories()`
- Result is passed to `CategoryFilter` to render the chip bar

**Used by:** `ProductListScreen`

---

### `src/features/products/hooks/useFavorites.ts`
**What it is:** Hook that wires a product into the favorites store.
**What it does:**
- Accepts a `product` object
- Returns `isFavorite` (boolean) and `toggle()` function
- `toggle()` calls `addFavorite` or `removeFavorite` on the Zustand store, triggers haptic feedback, and shows a translated toast

**Used by:** `ProductCard`, `ProductDetailScreen`

---

### `src/features/products/hooks/__tests__/useProducts.test.ts`
**What it is:** Unit tests for `useProducts`.
**What it does:** Tests infinite scroll behaviour, empty state, error state, and pagination using mocked `productService`.

---

### `src/features/products/hooks/__tests__/useFavorites.test.ts`
**What it is:** Unit tests for `useFavorites`.
**What it does:** Tests add/remove toggle, toast messages, haptic calls, and `isFavorite` flag.

---

## 9. Feature: Favorites

### `src/features/favorites/screens/FavoritesScreen.tsx`
**What it is:** The Favorites tab screen — shows all saved products.
**What it does:**
- Custom header (title + subtitle) with `useSafeAreaInsets` for correct top spacing
- Renders favorites in a 2-column `FlatList` using `ProductCard`
- Each card has a `···` (MoreHorizontal) button that, when tapped, overlays the card with a semi-transparent dark layer and a red "Remove" pill button — the same overlay pattern used by Instagram/Pinterest for narrow grid cards
- Removing closes the overlay and calls `removeFavorite` on the Zustand store
- Scrolling closes any open overlay (`onScrollBeginDrag`)
- Empty state: Lottie empty-heart animation + translated message

**Used by:** `FavoritesNavigator`

---

## 10. Feature: Settings

### `src/features/settings/screens/SettingsScreen.tsx`
**What it is:** The Settings tab screen.
**What it does:**
- **Theme section:** Three buttons (Light / Dark / System) that call `useUIStore.setTheme()`
- **Language section:** Two buttons (English / Arabic) that update MMKV, call `I18nManager.forceRTL()`, and restart the app via `react-native-restart`
- **About section:** Displays app name, version, and environment from `env.ts`

**Used by:** `MainNavigator`

---

## 11. Global Hooks

### `src/hooks/useDebounce.ts`
**What it is:** Generic value debounce hook.
**What it does:** Returns a debounced copy of any value. Updates only after the specified delay with no new changes.
**Used by:** `ProductListScreen` (debounces the search text before firing a query), `useSearch` (internal)

---

### `src/hooks/useInfiniteList.ts`
**What it is:** Infinite scroll abstraction on top of TanStack Query's `useInfiniteQuery`.
**What it does:**
- Accepts a `queryKey`, a `fetchFn(page)`, and optional `pageSize`
- Returns a flat `data` array, `isLoading`, `isError`, `refreshing`, `onRefresh`, `onEndReached`, `onEndReachedThreshold`, `isFetchingNextPage`
- Handles all pagination logic (next page calculation, flattening pages) in one place

**Used by:** `useProducts`, `useProductSearch`

---

## 12. State Stores (Zustand)

### `src/stores/favorites.store.ts`
**What it is:** Zustand store for the user's favorites list.
**What it does:**
- State: `items` — a `Record<number, Product>` map (product ID → product object)
- Actions: `addFavorite(product)`, `removeFavorite(id)`, `clearFavorites()`
- Persisted to MMKV so favorites survive app restarts

**Used by:** `FavoritesScreen` (reads + removes), `useFavorites` (adds/removes), `MainNavigator` (reads count for badge)

---

### `src/stores/ui.store.ts`
**What it is:** Zustand store for UI preferences.
**What it does:**
- State: `theme` (`"light"` | `"dark"` | `"system"`), `resolvedTheme` (actual `"light"`/`"dark"` after resolving `"system"` via `Appearance`)
- Actions: `setTheme(theme)` — updates preference and persists to MMKV
- Persisted to MMKV so theme choice survives restarts

**Used by:** `App.tsx` (applies color scheme), `SettingsScreen` (reads + sets theme)

---

## 13. Services & API

### `src/services/dummyjson-client.ts`
**What it is:** Configured Axios instance pointing at the DummyJSON API.
**What it does:**
- Base URL: `https://dummyjson.com`
- Sets `Content-Type: application/json` header
- Request/response interceptors for logging in development

**Used by:** `product.service.ts`

---

## 14. Utilities

### `src/utils/cn.ts`
**What it is:** NativeWind class name merger.
**What it does:** Re-exports `clsx` as `cn()`. Used for conditionally combining NativeWind/Tailwind class strings cleanly: `cn("base-class", condition && "conditional-class")`.
**Used by:** `AppText`, `LazyImage`, `Skeleton`, `SearchBar`, `ScreenWrapper`, `StockBadge`, `ToastProvider`, and others

---

### `src/utils/storage.ts`
**What it is:** MMKV storage instance and adapter.
**What it does:**
- Exports `mmkv` — the raw MMKV instance
- Exports `mmkvStorage` — a Zustand-compatible storage adapter (`getItem`, `setItem`, `removeItem`)
- Exports `storage` — a simple helper object with `getString`, `setString`, `getBoolean`, `setBoolean`, `delete`

**Used by:** `favorites.store`, `ui.store`, `i18n` (stores selected locale), `SettingsScreen` (reads/writes locale preference)

---

### `src/utils/secure-storage.ts` *(if present)*
**What it is:** Keychain wrapper for sensitive values.
**What it does:** Wraps `react-native-keychain` to store/retrieve/delete sensitive strings (tokens, passwords) securely.

---

## 15. Libraries

### `src/lib/i18n.ts`
**What it is:** i18next configuration and initialisation.
**What it does:**
- Configures `react-i18next` with English (`en.json`) and Arabic (`ar.json`) translation files
- Reads the saved locale from MMKV on startup to restore the user's language choice
- Sets `fallbackLng: "en"` so the app never shows a missing-key error

**Used by:** `App.tsx` (side-effect import to run initialisation), `ErrorBoundary` (direct `i18n.t()` call), `query-client.ts` (direct `i18n.t()` call)

---

## 16. Types

### `src/types/api.types.ts`
**What it is:** Shared API response/error types.
**What it does:** Defines:
- `ApiResponse<T>` — generic wrapper for successful responses
- `ApiErrorData` — shape of error responses from the server
- `ApiError` — Axios error typed with `ApiErrorData`

**Used by:** `query-client.ts`

---

### `src/types/navigation.types.ts`
**What it is:** Navigation param-list types for all navigators and screens.
**What it does:** Defines:
- `MainTabParamList` — tab names and their params
- `ProductsStackParamList` — `ProductList` (none) and `ProductDetail` (`productId`, `productTitle`)
- `FavoritesStackParamList` — `FavoritesList` (none) and `ProductDetail` (same params)

**Used by:** All navigators and every screen that calls `useNavigation` or `useRoute`

---

### `src/types/product.types.ts`
**What it is:** Domain types for the products feature.
**What it does:** Defines `Product`, `ProductReview`, `ProductMeta`, `ProductDimensions`, `ProductCategory`, `ProductsResponse`, `ProductSearchParams`.
**Used by:** `product.service.ts`, all product hooks, `ProductCard`, `FavoritesScreen`, `favorites.store`, `mock-factory.ts`, tests

---

### `src/types/react-native-config.d.ts`
**What it is:** TypeScript declaration file for `react-native-config`.
**What it does:** Tells TypeScript the shape of `Config` from `react-native-config` so `env.ts` compiles without errors.
**Used by:** `env.ts` (implicitly, via TypeScript module augmentation)

---

## 17. Testing Infrastructure

### `src/test/setup.ts`
**What it is:** Jest global setup file (run before every test suite).
**What it does:** Mocks native modules that aren't available in Node: `react-native-mmkv`, `react-native-haptic-feedback`, `react-native-restart`, `@react-native-community/netinfo`, Reanimated, and others.

---

### `src/test/test-utils.tsx`
**What it is:** Custom render helper for tests.
**What it does:**
- Exports `renderWithProviders(ui)` — wraps the component under test in `QueryClientProvider` + `NavigationContainer` + i18n provider, so hooks and navigation work in tests
- Re-exports everything from `@testing-library/react-native` for convenience

**Used by:** All test files

---

### `src/test/mock-factory.ts`
**What it is:** Test data factory.
**What it does:**
- Exports `mockFactory.product(overrides?)` — returns a valid `Product` object with auto-incrementing IDs
- Exports `mockFactory.category(overrides?)` — returns a valid `ProductCategory`
- Exports `resetMockIds()` — resets the auto-increment counter between tests

**Used by:** `useProducts.test.ts`, `useFavorites.test.ts`

---

## 18. Assets

### `src/assets/lottie/empty-box.json`
**What it is:** Lottie animation — animated empty box.
**Used by:** `ProductListScreen` (shown when search/filter returns no results)

### `src/assets/lottie/empty-heart.json`
**What it is:** Lottie animation — animated empty heart.
**Used by:** `FavoritesScreen` (shown when the favorites list is empty)

### `src/assets/lottie/searching.json`
**What it is:** Lottie animation — three bouncing dots (searching indicator).
**Used by:** `ProductListScreen` (shown for at least 900ms while a search or category filter is loading)

### `src/locales/en.json`
**What it is:** English translation strings.
**Used by:** `i18n.ts` (loaded as default language)

### `src/locales/ar.json`
**What it is:** Arabic translation strings (full RTL support).
**Used by:** `i18n.ts` (loaded when user switches to Arabic in Settings)

---

## Deleted Files (Dead Code Removed)

These files existed in the scaffold but were never imported anywhere. They have been deleted to keep the codebase clean.

| File | Reason Deleted |
|------|---------------|
| `src/components/ui/Badge.tsx` | Never imported by any screen or component |
| `src/components/ui/Button.tsx` | Never imported — screens use `TouchableOpacity` or `Pressable` directly |
| `src/components/ui/Card.tsx` | Never imported |
| `src/components/ui/EmptyState.tsx` | Never imported — screens use inline Lottie + `AppText` |
| `src/components/ui/Input.tsx` | Never imported — no forms in this app |
| `src/components/ui/Label.tsx` | Never imported |
| `src/components/ui/Switch.tsx` | Never imported — Settings uses `TouchableOpacity` pill buttons |
| `src/components/feedback/LoadingOverlay.tsx` | Never imported |
| `src/components/forms/Modal.tsx` | Never imported |
| `src/hooks/useBackHandler.ts` | Never imported |
| `src/hooks/useNetworkStatus.ts` | Never imported — offline detection is in `OfflineBanner` directly |
| `src/hooks/useReducedMotion.ts` | Never imported |
| `src/hooks/useRefreshableQuery.ts` | Never imported — `useInfiniteList` covers this use case |
| `src/hooks/useSearch.ts` | Never imported — search logic lives in `ProductListScreen` directly |
| `src/hooks/useThrottle.ts` | Never imported |
| `src/utils/format.ts` | Never imported in app code (only in its own deleted test) |
| `src/utils/format.test.ts` | Test for deleted `format.ts` |
| `src/lib/logger.ts` | Never imported — no structured logging needed in this scope |
| `src/types/errors.ts` | Custom error classes defined but never thrown or caught |
| `src/features/products/index.ts` | Empty barrel re-export — nothing imported from it |
| `src/features/favorites/index.ts` | Empty barrel re-export — nothing imported from it |
| `src/features/settings/index.ts` | Empty file |
