# ArchitectX — Product Explorer

> **Take-Home Task Submission** — Senior React Native Developer
> Candidate: ArchitectX Group Frontend Lead Assessment
> API: [dummyjson.com/products](https://dummyjson.com/products)

---

## Overview

A polished **Product Explorer** mobile app built with React Native CLI (0.76.7). Features infinite scroll product browsing, full-text search, category filtering, animated favorites, RTL/LTR support, and full Arabic localization — all with zero TypeScript errors and a clean MVVM architecture.

---

## Tech Stack

| Technology | Version | Purpose |
|-----------|---------|---------|
| React Native CLI | 0.76.7 | Mobile framework (NOT Expo) |
| TypeScript | 5 (strict) | Type safety — zero `any` |
| NativeWind | 4.1.23 | TailwindCSS v3 for React Native |
| TanStack Query | v5 | Server state, infinite scroll, caching |
| Zustand | v5 + MMKV | Favorites persistence |
| React Navigation | v7 | Native stack + bottom tabs |
| React Native Reanimated | 3.16.7 | All animations (scale, heart bounce, shimmer) |
| Lottie React Native | latest | Empty state animations |
| Axios | 1.7+ | HTTP client (dedicated dummyjson instance) |
| i18next | latest | Full i18n — English + Arabic (RTL) |
| MMKV | latest | Synchronous storage (no AsyncStorage) |
| react-native-haptic-feedback | latest | Haptic on favorite toggle |
| Jest + RNTL | latest | Unit tests |

---

## Features

### Product List Screen
- **Infinite scroll** via `useInfiniteQuery` (TanStack Query v5)
- **Full-text search** with 400ms debounce — switches to `/products/search` API
- **Category filter chips** — horizontal scroll, tap to filter by category
- **Shimmer skeleton** loading placeholders (Reanimated)
- **Pull-to-refresh** supported
- **Card scale animation** on press (Reanimated spring)
- **Heart bounce animation** on favorite toggle
- **Lottie empty state** when no results found

### Product Detail Screen
- **Swipeable image gallery** with animated pagination dots
- Full product info: description, brand, category, SKU, shipping, warranty, return policy
- **Star rating** display (LTR-locked)
- **Discount badge** with strikethrough original price
- **Stock badge** (In Stock / Low Stock / Out of Stock) with color coding
- **Reviews section** with per-reviewer rating stars
- **Tags** as styled pills
- Floating back + favorite buttons overlay on the gallery
- **Heart bounce animation** on favorite toggle

### Favorites Screen
- Persisted via Zustand + MMKV — survives app restarts
- **Lottie empty state** when no favorites saved
- Tab badge shows favorites count
- Tapping a favorite navigates to its detail screen

### Settings Screen
- **Theme toggle** — Light / Dark / System
- **Language switcher** — English / Arabic with restart prompt
- RTL layout applied automatically on language change

### RTL / i18n
- Full Arabic translation in `src/locales/ar.json`
- All user-facing strings use `t()` from react-i18next — zero hardcoded English
- Logical NativeWind classes (`ms-*`, `me-*`, `ps-*`, `pe-*`) used throughout
- Price and star displays wrapped in `direction: "ltr"` to stay LTR-locked in RTL mode
- No `I18nManager` imports in screens — RTL handled automatically

---

## Architecture — MVVM

```
View (Screens)
    ↓  calls
ViewModel (Hooks)
    ↓  calls
Model (Services + Stores)
    ↓  calls
dummyjson.com API
```

| Layer | Location | Responsibility |
|-------|----------|----------------|
| **View** | `src/features/*/screens/` | UI rendering only — no business logic |
| **ViewModel** | `src/features/*/hooks/` | Data fetching, state, transformations |
| **Model** | `src/features/*/services/` + `src/stores/` | API calls, persistence |

Data flow is strictly one-way: **Service → Hook → Screen**

---

## Project Structure

```
src/
├── App.tsx                          # Root (providers + navigation + toast + offline)
├── assets/
│   └── lottie/                      # Lottie JSON animations (empty states)
├── components/
│   ├── ui/                          # Primitive components
│   │   ├── AppText.tsx              # Typed typography
│   │   ├── PriceDisplay.tsx         # LTR-locked price with discount
│   │   ├── RatingStars.tsx          # Star rating (LTR-locked)
│   │   ├── SearchBar.tsx            # Animated, animated border on focus
│   │   ├── Skeleton.tsx             # Reanimated shimmer
│   │   ├── ScreenWrapper.tsx        # SafeArea + Keyboard + optional scroll
│   │   └── StockBadge.tsx           # Colored availability badge
│   ├── feedback/                    # Toast, ErrorBoundary, OfflineBanner, LoadingOverlay
│   └── forms/                       # Modal
├── config/                          # env, query-client, theme
├── constants/                       # SCREENS, QUERY_KEYS, STORAGE_KEYS
├── features/
│   ├── products/
│   │   ├── components/
│   │   │   ├── CategoryFilter.tsx   # Horizontal category chip pills
│   │   │   ├── ImageGallery.tsx     # Swipeable gallery + dots
│   │   │   ├── ProductCard.tsx      # Card with scale + heart animations
│   │   │   └── ProductCardSkeleton.tsx  # Shimmer loading cards
│   │   ├── hooks/
│   │   │   ├── useCategories.ts     # Category list (cached indefinitely)
│   │   │   ├── useFavorites.ts      # ViewModel: toggle + haptic + toast
│   │   │   ├── useProductDetail.ts  # Single product query
│   │   │   ├── useProductSearch.ts  # Search + category filter (infinite)
│   │   │   ├── useProducts.ts       # All products (infinite scroll)
│   │   │   └── __tests__/           # Unit tests
│   │   ├── screens/
│   │   │   ├── ProductListScreen.tsx
│   │   │   └── ProductDetailScreen.tsx
│   │   └── services/
│   │       └── product.service.ts   # dummyjson API calls
│   ├── favorites/
│   │   └── screens/FavoritesScreen.tsx
│   └── settings/
│       └── screens/SettingsScreen.tsx
├── hooks/                           # useDebounce, useInfiniteList, useSearch, ...
├── lib/                             # i18n, logger
├── locales/
│   ├── en.json                      # English strings
│   └── ar.json                      # Arabic strings (RTL-ready)
├── navigation/
│   ├── FavoritesNavigator.tsx       # Favorites stack (FavoritesList + ProductDetail)
│   ├── MainNavigator.tsx            # Bottom tabs with animated icons + badge
│   ├── ProductsNavigator.tsx        # Products stack (ProductList + ProductDetail)
│   └── linking.ts                   # Deep linking config
├── services/
│   └── dummyjson-client.ts          # Dedicated axios instance (no auth headers)
├── stores/
│   ├── favorites.store.ts           # Zustand + MMKV favorites (O(1) lookup map)
│   └── ui.store.ts                  # Theme + locale
├── test/
│   ├── mock-factory.ts              # Product/category test data factories
│   ├── setup.ts                     # Jest global mocks
│   └── test-utils.tsx               # Custom render + createWrapper
└── types/
    ├── navigation.types.ts          # Typed screen params
    └── product.types.ts             # Full dummyjson Product schema
```

---

## Getting Started

### Prerequisites

- Node.js 18+
- Xcode 15+ (iOS) or Android Studio (Android)
- CocoaPods (iOS)

### Installation

```bash
# Install JS dependencies
npm install

# Install iOS native pods
cd ios && pod install && cd ..

# Copy environment file
cp .env.example .env
```

### Running

```bash
npm start          # Start Metro bundler
npm run ios        # Run on iOS simulator
npm run android    # Run on Android emulator
```

### Quality Commands

```bash
npm test                # Run Jest tests (16 unit tests)
npm run lint            # ESLint
npm run format          # Prettier
npx tsc --noEmit        # TypeScript strict check (zero errors)
```

---

## Unit Tests

Two hook test suites covering all critical paths:

```
src/features/products/hooks/__tests__/
├── useProducts.test.ts     # 7 tests — infinite scroll, pagination, refresh, error
└── useFavorites.test.ts    # 9 tests — toggle, haptic, toast, undefined product
```

Run: `npm test`

---

## Deep Linking

| URL | Destination |
|-----|-------------|
| `architectx://products` | Product list |
| `architectx://products/:productId` | Product detail |
| `architectx://favorites` | Favorites list |
| `architectx://settings` | Settings |

---

## Key Design Decisions

1. **Separate dummyjson axios instance** — no auth headers attached, no backend interceptors
2. **Favorites as a map** `Record<number, Product>` — O(1) isFavorite check, no array find
3. **FavoritesNavigator has its own stack** — allows navigating to ProductDetail from Favorites tab without cross-tab navigation hacks
4. **All animations via Reanimated** — no legacy `Animated` API from React Native core
5. **Logical NativeWind classes throughout** — `ms-*`/`me-*` instead of `ml-*`/`mr-*` for correct RTL flip
6. **Price + Stars always LTR-locked** via `style={{ direction: "ltr" }}` wrapper

---

## Common Issues

### Metro cache
```bash
npx react-native start --reset-cache
```

### iOS pod issues
```bash
cd ios && rm -rf Pods Podfile.lock && pod install
```

### Android build
```bash
cd android && ./gradlew clean && cd ..
```
