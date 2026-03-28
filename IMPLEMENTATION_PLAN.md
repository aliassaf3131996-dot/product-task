# ArchitectX — Product Explorer: Full Implementation Plan

> Senior-level execution plan. Every file, every decision, every edge case documented.
> Read top to bottom before touching a single file.

---

## Architecture Decisions (Document in README)

| Decision | Choice | Rationale |
|---|---|---|
| **Infinite scroll vs pagination** | Infinite scroll | Better UX for browsing; dummyjson supports `skip`+`limit`; TanStack `useInfiniteQuery` handles it cleanly with no page-count mental overhead |
| **State management** | Zustand + MMKV | Already in project; synchronous reads (vs AsyncStorage async); persists seamlessly |
| **Data fetching** | TanStack Query v5 | Already in project; cache, deduplication, background refetch, infinite scroll all built-in |
| **i18n** | react-i18next | Already configured with RTL wiring; I18nManager integration already present in App.tsx |
| **Styling** | NativeWind (Tailwind) | Project standard; more expressive than StyleSheet.create; RTL logical properties (`ms-*`, `me-*`) handle direction automatically |
| **Persistence** | MMKV | Accepted alternative to AsyncStorage; synchronous; already in project for auth + ui stores |
| **External API client** | Separate axios instance for dummyjson | The existing `api-client.ts` injects auth tokens for the backend — dummyjson is public and needs no auth headers |
| **Navigation** | React Navigation v7 Native Stack + Bottom Tabs | Already installed; native stack gives OS-level transitions (swipe-back on iOS, slide on Android) |

---

## Existing Assets We Leverage (Do NOT recreate)

- `useDebounce` hook → `@/hooks/useDebounce`
- `useInfiniteList` hook → `@/hooks/useInfiniteList` (wraps `useInfiniteQuery` with flat data + onEndReached)
- `useSearch` hook → `@/hooks/useSearch` (debounced query state)
- `Skeleton` + `SkeletonCard` → `@/components/ui/Skeleton` (needs shimmer upgrade)
- `EmptyState` → `@/components/ui/EmptyState`
- `LazyImage` → `@/components/ui/LazyImage`
- `AppText` → `@/components/ui/AppText`
- `ScreenWrapper` → `@/components/ui/ScreenWrapper`
- `Badge` → `@/components/ui/Badge`
- `storage` (MMKV) → `@/utils/storage`
- `cn()` → `@/utils/cn`
- `theme` → `@/config/theme`
- `i18n` (already configured with RTL) → `@/lib/i18n`
- `useUIStore` (dark mode toggle already works) → `@/stores/ui.store`

---

## Step 0 — Pre-flight Check

**Files to read before any code:**
- `src/types/api.types.ts` — understand existing type patterns
- `src/navigation/MainNavigator.tsx` — understand what we're replacing
- `src/navigation/linking.ts` — understand deep link structure
- `src/locales/en.json` + `ar.json` — understand key naming convention
- `src/constants/index.ts` — understand SCREENS + QUERY_KEYS patterns

**No new packages needed.** Everything required is already installed:
- `react-native-reanimated` ✅
- `@tanstack/react-query` ✅
- `zustand` ✅
- `react-i18next` ✅
- `react-native-mmkv` ✅

> **One package to add**: `react-native-haptic-feedback` for the bonus haptic on heart toggle.
> Run: `npm install react-native-haptic-feedback` then `cd ios && pod install`

---

## Step 1 — Types: Product API Schema

**File to CREATE:** `src/types/product.types.ts`

Define the FULL dummyjson product schema. No `any`. Every field typed.

```typescript
// dummyjson.com/products full response schema

export interface ProductDimensions {
  width: number;
  height: number;
  depth: number;
}

export interface ProductReview {
  rating: number;
  comment: string;
  date: string;
  reviewerName: string;
  reviewerEmail: string;
}

export interface ProductMeta {
  createdAt: string;
  updatedAt: string;
  barcode: string;
  qrCode: string;
}

export interface Product {
  id: number;
  title: string;
  description: string;
  category: string;
  price: number;
  discountPercentage: number;
  rating: number;
  stock: number;
  tags: string[];
  brand: string;
  sku: string;
  weight: number;
  dimensions: ProductDimensions;
  warrantyInformation: string;
  shippingInformation: string;
  availabilityStatus: string;
  reviews: ProductReview[];
  returnPolicy: string;
  minimumOrderQuantity: number;
  meta: ProductMeta;
  thumbnail: string;
  images: string[];
}

export interface ProductsResponse {
  products: Product[];
  total: number;
  skip: number;
  limit: number;
}

export interface ProductCategory {
  slug: string;
  name: string;
  url: string;
}

export interface ProductSearchParams {
  q?: string;
  category?: string;
  limit?: number;
  skip?: number;
}
```

---

## Step 2 — Navigation Types Update

**File to MODIFY:** `src/types/navigation.types.ts`

Add to the existing file:

```typescript
// --- Products Stack ---
export type ProductsStackParamList = {
  ProductList: undefined;
  ProductDetail: { productId: number; productTitle: string };
};

// --- Main Tabs (REPLACE existing MainTabParamList) ---
export type MainTabParamList = {
  ProductsTab: NavigatorScreenParams<ProductsStackParamList>;
  FavoritesTab: undefined;
  SettingsTab: undefined;
};
```

Also update the global `ReactNavigation.RootParamList` interface extension to include `ProductDetail`.

---

## Step 3 — Constants Update

**File to MODIFY:** `src/constants/index.ts`

Add to existing SCREENS, QUERY_KEYS, STORAGE_KEYS:

```typescript
// SCREENS additions
PRODUCTS: {
  LIST: 'ProductList',
  DETAIL: 'ProductDetail',
},
TABS: {
  PRODUCTS: 'ProductsTab',
  FAVORITES: 'FavoritesTab',
  SETTINGS: 'SettingsTab',
},

// QUERY_KEYS additions
PRODUCTS: {
  ALL: 'products',
  DETAIL: 'product',
  CATEGORIES: 'categories',
  SEARCH: 'products-search',
  BY_CATEGORY: 'products-by-category',
},

// STORAGE_KEYS additions
FAVORITES: 'favorites-storage',
LANGUAGE: 'language-preference', // already exists, confirm key
```

---

## Step 4 — External API Client (dummyjson)

**File to CREATE:** `src/services/dummyjson-client.ts`

This is a SEPARATE axios instance from `api-client.ts`. Reasons:
- dummyjson is a public API — no auth headers needed
- Different base URL
- No token refresh logic needed
- The existing `api-client.ts` interceptors would break (adds Bearer token, expects our backend error format)

```typescript
import axios from 'axios';

const DUMMYJSON_BASE_URL = 'https://dummyjson.com';

export const dummyJsonClient = axios.create({
  baseURL: DUMMYJSON_BASE_URL,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});
```

No interceptors needed. Keep it minimal.

---

## Step 5 — Product Service

**File to CREATE:** `src/features/products/services/product.service.ts`

```typescript
import { dummyJsonClient } from '@/services/dummyjson-client';
import type {
  Product,
  ProductsResponse,
  ProductCategory,
  ProductSearchParams,
} from '@/types/product.types';

const PRODUCTS_LIMIT = 20; // per page for infinite scroll

export const productService = {
  getProducts: (skip: number = 0, limit: number = PRODUCTS_LIMIT) =>
    dummyJsonClient
      .get<ProductsResponse>('/products', { params: { limit, skip } })
      .then(r => r.data),

  getProductById: (id: number) =>
    dummyJsonClient
      .get<Product>(`/products/${id}`)
      .then(r => r.data),

  searchProducts: (params: ProductSearchParams) =>
    dummyJsonClient
      .get<ProductsResponse>('/products/search', {
        params: {
          q: params.q,
          limit: params.limit ?? PRODUCTS_LIMIT,
          skip: params.skip ?? 0,
        },
      })
      .then(r => r.data),

  getProductsByCategory: (category: string, skip: number = 0, limit: number = PRODUCTS_LIMIT) =>
    dummyJsonClient
      .get<ProductsResponse>(`/products/category/${category}`, { params: { limit, skip } })
      .then(r => r.data),

  getCategories: () =>
    dummyJsonClient
      .get<ProductCategory[]>('/products/categories')
      .then(r => r.data),
};
```

---

## Step 6 — Favorites Store

**File to CREATE:** `src/stores/favorites.store.ts`

Zustand + MMKV persist. Synchronous reads means no flickering on mount.

```typescript
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { mmkvStorage } from '@/utils/storage';
import type { Product } from '@/types/product.types';
import { STORAGE_KEYS } from '@/constants';

interface FavoritesState {
  favorites: Product[];
  addFavorite: (product: Product) => void;
  removeFavorite: (productId: number) => void;
  isFavorite: (productId: number) => boolean;
  clearFavorites: () => void;
}

export const useFavoritesStore = create<FavoritesState>()(
  persist(
    (set, get) => ({
      favorites: [],
      addFavorite: (product) =>
        set(s => ({
          favorites: s.favorites.some(f => f.id === product.id)
            ? s.favorites
            : [...s.favorites, product],
        })),
      removeFavorite: (productId) =>
        set(s => ({ favorites: s.favorites.filter(f => f.id !== productId) })),
      isFavorite: (productId) => get().favorites.some(f => f.id === productId),
      clearFavorites: () => set({ favorites: [] }),
    }),
    {
      name: STORAGE_KEYS.FAVORITES,
      storage: createJSONStorage(() => mmkvStorage),
    }
  )
);
```

---

## Step 7 — Product Hooks

### 7a. useProducts — infinite scroll

**File to CREATE:** `src/features/products/hooks/useProducts.ts`

```typescript
import { useInfiniteQuery } from '@tanstack/react-query';
import { productService } from '../services/product.service';
import { QUERY_KEYS } from '@/constants';
import type { Product } from '@/types/product.types';

const LIMIT = 20;

interface UseProductsReturn {
  products: Product[];
  isLoading: boolean;
  isFetchingNextPage: boolean;
  isError: boolean;
  error: Error | null;
  hasNextPage: boolean;
  fetchNextPage: () => void;
  refetch: () => void;
  isRefreshing: boolean;
}

export function useProducts(): UseProductsReturn {
  // uses base product listing with infinite scroll
  // see useProductSearch for filtered version
}
```

**Full logic:**
- `queryKey: [QUERY_KEYS.PRODUCTS.ALL]`
- `queryFn`: calls `productService.getProducts(pageParam, LIMIT)`
- `initialPageParam: 0`
- `getNextPageParam`: `(lastPage) => lastPage.skip + lastPage.products.length < lastPage.total ? lastPage.skip + LIMIT : undefined`
- Flatten pages: `data?.pages.flatMap(p => p.products) ?? []`
- Return: `{ products, isLoading, isFetchingNextPage, isError, error, hasNextPage, fetchNextPage, refetch, isRefreshing }`
- `isRefreshing` tracks pull-to-refresh state separately

### 7b. useProductSearch — search + category filter with infinite scroll

**File to CREATE:** `src/features/products/hooks/useProductSearch.ts`

```typescript
interface UseProductSearchReturn {
  products: Product[];
  isLoading: boolean;
  isFetchingNextPage: boolean;
  isError: boolean;
  error: Error | null;
  hasNextPage: boolean;
  fetchNextPage: () => void;
  refetch: () => void;
}
```

**Logic:**
- Accepts `debouncedQuery: string` and `selectedCategory: string | null`
- Decision tree:
  - If `debouncedQuery` → `productService.searchProducts({ q, skip, limit })`
  - Elif `selectedCategory` → `productService.getProductsByCategory(category, skip, limit)`
  - Else → `productService.getProducts(skip, limit)`
- `queryKey: [QUERY_KEYS.PRODUCTS.ALL, debouncedQuery, selectedCategory]`
- Same `getNextPageParam` logic as above

### 7c. useProductDetail

**File to CREATE:** `src/features/products/hooks/useProductDetail.ts`

```typescript
interface UseProductDetailReturn {
  product: Product | undefined;
  isLoading: boolean;
  isError: boolean;
  error: Error | null;
  refetch: () => void;
}

export function useProductDetail(id: number): UseProductDetailReturn {
  // queryKey: [QUERY_KEYS.PRODUCTS.DETAIL, id]
  // queryFn: () => productService.getProductById(id)
  // enabled: id > 0
  // staleTime: 10 * 60 * 1000 (10min — product details don't change often)
}
```

### 7d. useCategories

**File to CREATE:** `src/features/products/hooks/useCategories.ts`

```typescript
interface UseCategoriesReturn {
  categories: ProductCategory[];
  isLoading: boolean;
}

export function useCategories(): UseCategoriesReturn {
  // queryKey: [QUERY_KEYS.PRODUCTS.CATEGORIES]
  // queryFn: productService.getCategories
  // staleTime: 60 * 60 * 1000 (1 hour — categories rarely change)
}
```

### 7e. useFavorites

**File to CREATE:** `src/features/products/hooks/useFavorites.ts`

```typescript
interface UseFavoritesReturn {
  favorites: Product[];
  isFavorite: (productId: number) => boolean;
  toggleFavorite: (product: Product) => void;
}

export function useFavorites(): UseFavoritesReturn {
  // wraps useFavoritesStore
  // toggleFavorite: if isFavorite → remove, else add
  // triggers haptic feedback (bonus) on toggle
}
```

---

## Step 8 — Translation Keys

**Files to MODIFY:** `src/locales/en.json` AND `src/locales/ar.json`

Add the following sections. Both files must be updated simultaneously.

### en.json additions:
```json
{
  "products": {
    "title": "Products",
    "searchPlaceholder": "Search products...",
    "categoryLabel": "Category",
    "allCategories": "All",
    "loading": "Loading products...",
    "loadingMore": "Loading more...",
    "noResults": "No products found",
    "noResultsDesc": "Try a different search term or category",
    "errorTitle": "Failed to load products",
    "errorDesc": "Something went wrong. Please try again.",
    "retry": "Try Again",
    "pullToRefresh": "Pull to refresh",
    "price": "Price",
    "rating": "Rating",
    "stock": "In Stock",
    "outOfStock": "Out of Stock",
    "brand": "Brand",
    "category": "Category",
    "description": "Description",
    "discount": "Discount",
    "reviews": "Reviews",
    "warranty": "Warranty",
    "shipping": "Shipping",
    "returnPolicy": "Return Policy",
    "addedToFavorites": "Added to favorites",
    "removedFromFavorites": "Removed from favorites",
    "off": "off"
  },
  "favorites": {
    "title": "Favorites",
    "empty": "No favorites yet",
    "emptyDesc": "Tap the heart on any product to save it here",
    "remove": "Remove from favorites"
  },
  "tabs": {
    "products": "Products",
    "favorites": "Favorites",
    "settings": "Settings"
  }
}
```

### ar.json additions:
```json
{
  "products": {
    "title": "المنتجات",
    "searchPlaceholder": "ابحث عن المنتجات...",
    "categoryLabel": "الفئة",
    "allCategories": "الكل",
    "loading": "جارٍ تحميل المنتجات...",
    "loadingMore": "تحميل المزيد...",
    "noResults": "لا توجد منتجات",
    "noResultsDesc": "جرّب مصطلح بحث أو فئة مختلفة",
    "errorTitle": "فشل تحميل المنتجات",
    "errorDesc": "حدث خطأ ما. الرجاء المحاولة مرة أخرى.",
    "retry": "حاول مجدداً",
    "pullToRefresh": "اسحب للتحديث",
    "price": "السعر",
    "rating": "التقييم",
    "stock": "متوفر في المخزن",
    "outOfStock": "غير متوفر",
    "brand": "الماركة",
    "category": "الفئة",
    "description": "الوصف",
    "discount": "الخصم",
    "reviews": "التقييمات",
    "warranty": "الضمان",
    "shipping": "الشحن",
    "returnPolicy": "سياسة الإرجاع",
    "addedToFavorites": "تمت الإضافة إلى المفضلة",
    "removedFromFavorites": "تمت الإزالة من المفضلة",
    "off": "خصم"
  },
  "favorites": {
    "title": "المفضلة",
    "empty": "لا توجد مفضلات بعد",
    "emptyDesc": "اضغط على القلب على أي منتج لحفظه هنا",
    "remove": "إزالة من المفضلة"
  },
  "tabs": {
    "products": "المنتجات",
    "favorites": "المفضلة",
    "settings": "الإعدادات"
  }
}
```

---

## Step 9 — Shimmer Skeleton Component

**File to MODIFY:** `src/components/ui/Skeleton.tsx`

The existing `Skeleton` uses opacity pulse. **Replace with a proper shimmer** using Reanimated's `useSharedValue` + `withRepeat` + `withTiming` + a `LinearGradient` mask moving across the gray box.

**Implementation approach:**
- Use `useSharedValue(0)` for shimmer position
- `withRepeat(withTiming(1, { duration: 1200, easing: Easing.linear }), -1, false)`
- Animated style: `translateX` from `-width` to `+width` (the shimmer sweep)
- Use `MaskedView` (from `@react-native-masked-view/masked-view`) OR use an `Animated.View` with a semi-transparent gradient effect using `react-native-linear-gradient`

> **Wait**: check if `@react-native-masked-view/masked-view` or `react-native-linear-gradient` is installed.

If not installed, use a **simpler shimmer**: two overlapping Views — base gray + animated white-ish overlay that moves across using `translateX`. This avoids adding packages.

**ProductCardSkeleton to CREATE:** `src/features/products/components/ProductCardSkeleton.tsx`

Structure matching the ProductCard layout:
```
[  image placeholder (w-full h-48)  ]
[  title line (w-3/4 h-4 mt-2)      ]
[  subtitle line (w-1/2 h-3 mt-1)   ]
[  price + rating row (mt-2)         ]
```

All skeleton pieces use the `<Skeleton>` component with shimmer.

---

## Step 10 — RatingStars Component

**File to CREATE:** `src/features/products/components/RatingStars.tsx`

```typescript
interface RatingStarsProps {
  rating: number;         // e.g. 4.3
  maxRating?: number;     // default 5
  size?: number;          // star size, default 14
  showValue?: boolean;    // show "4.3" text alongside
}
```

**Logic:**
- Render 5 stars. Full star for `Math.floor(rating)`, half star if decimal >= 0.5, empty star otherwise.
- Use unicode ★/½/☆ or SF Symbols via text characters — no external icon package needed.
- **Critical**: Wrap the rating number text in `<View style={{ direction: 'ltr' }}>` so the numeral stays LTR in RTL context.

---

## Step 11 — ProductCard Component

**File to CREATE:** `src/features/products/components/ProductCard.tsx`

```typescript
interface ProductCardProps {
  product: Product;
  onPress: (product: Product) => void;
  onFavoriteToggle: (product: Product) => void;
  isFavorite: boolean;
}
```

**Visual layout (NativeWind):**
```
┌─────────────────────────────┐
│  [LazyImage thumbnail]      │  ← full width, h-48, rounded-t-xl
│                    [♥ icon] │  ← absolute top-2 end-2
├─────────────────────────────┤
│  Title (bold, body variant) │
│  Category (caption, muted)  │
│  ─────────────────────────  │
│  $Price      [★ 4.3]        │  ← price + rating row
└─────────────────────────────┘
```

**Animations (Reanimated):**

1. **Press scale animation:**
```typescript
const scale = useSharedValue(1);
const animatedStyle = useAnimatedStyle(() => ({
  transform: [{ scale: scale.value }],
}));
// onPressIn: scale.value = withSpring(0.96, { damping: 15, stiffness: 300 })
// onPressOut: scale.value = withSpring(1, { damping: 15, stiffness: 300 })
```

2. **Heart bounce animation:**
```typescript
const heartScale = useSharedValue(1);
// on toggle: heartScale.value = withSequence(
//   withSpring(1.4, { damping: 5, stiffness: 400 }),
//   withSpring(1, { damping: 10, stiffness: 300 })
// )
```

**Accessibility:**
```typescript
accessibilityRole="button"
accessibilityLabel={t('products.title') + ': ' + product.title}
// Heart button:
accessibilityRole="button"
accessibilityLabel={isFavorite ? t('favorites.remove') : t('products.addedToFavorites')}
accessibilityState={{ checked: isFavorite }}
```

**RTL:**
- Use `ms-*` / `me-*` for all horizontal spacing
- Price uses `<View style={{ direction: 'ltr' }}>` wrapper so "$9.99" stays LTR
- Rating number wrapped same way
- Heart icon uses `absolute top-2 end-2` (logical: `end-2` flips to left in RTL)

---

## Step 12 — CategoryFilter Component

**File to CREATE:** `src/features/products/components/CategoryFilter.tsx`

```typescript
interface CategoryFilterProps {
  categories: ProductCategory[];
  selectedCategory: string | null;
  onSelectCategory: (slug: string | null) => void;
  isLoading: boolean;
}
```

**Layout:**
- Horizontal `FlatList` (NOT ScrollView — could have many categories)
- First item: "All" pill (selects null → clears filter)
- Each pill: Pressable with `rounded-full px-4 py-2`
- Selected: `bg-primary-500` with white text
- Unselected: `bg-gray-100` with gray text
- `showsHorizontalScrollIndicator={false}`
- `contentContainerStyle={{ paddingHorizontal: 16, gap: 8 }}`
- Loading: 5 Skeleton pills (w-20 h-8 rounded-full)
- `keyExtractor={(item) => item.slug}`

**Accessibility:**
- Each pill: `accessibilityRole="radio"` + `accessibilityState={{ checked: selected }}`

---

## Step 13 — ImageGallery Component

**File to CREATE:** `src/features/products/components/ImageGallery.tsx`

```typescript
interface ImageGalleryProps {
  images: string[];
  title: string;       // for accessibility
}
```

**Layout:**
- Horizontal `FlatList` of full-width images
- `pagingEnabled` for swipe-between-images feel
- Pagination dots below (FlatList of dots, active dot highlighted)
- Track current index via `onViewableItemsChanged` (useCallback wrapped — dependency: [])
- `viewabilityConfig={{ itemVisiblePercentThreshold: 50 }}`
- Image: `LazyImage` with `resizeMode="contain"` on white bg
- Dots: small circles, active = primary, inactive = gray-300
- Handles 1 image gracefully (no dots shown)
- `keyExtractor={(item, index) => `${item}-${index}`}` (URLs can repeat)

---

## Step 14 — Product List Screen

**File to CREATE:** `src/features/products/screens/ProductListScreen.tsx`

**Structure:**
```typescript
export function ProductListScreen(): React.JSX.Element {
  const { t } = useTranslation();
  const navigation = useNavigation<NativeStackNavigationProp<ProductsStackParamList>>();

  // Search state (from useSearch hook)
  const { query, debouncedQuery, setQuery, clear } = useSearch(300);

  // Category filter state
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  // Data
  const { categories, isLoading: catsLoading } = useCategories();
  const {
    products,
    isLoading,
    isFetchingNextPage,
    isError,
    error,
    hasNextPage,
    fetchNextPage,
    refetch,
    isRefreshing,
  } = useProductSearch({ debouncedQuery, selectedCategory });

  // Favorites
  const { isFavorite, toggleFavorite } = useFavorites();

  // Navigation
  const handleProductPress = useCallback((product: Product) => {
    navigation.navigate('ProductDetail', {
      productId: product.id,
      productTitle: product.title,
    });
  }, [navigation]);
}
```

**Full screen layout (ScreenWrapper with `scrollable={false}` and `keyboardAvoiding={false}`):**

```
┌──────────────────────────────────────┐
│ [Search bar — full width]            │  ← Input with search icon, clearable
│ [CategoryFilter — horizontal scroll] │  ← sticky below search
├──────────────────────────────────────┤
│                                      │
│  FlatList of ProductCard             │  ← main content
│    └─ ListEmptyComponent:            │
│         isLoading → SkeletonList     │
│         isError → ErrorState         │
│         else → EmptyState            │
│    └─ ListFooterComponent:           │
│         isFetchingNextPage → spinner │
│    └─ onEndReached → fetchNextPage   │
│    └─ onEndReachedThreshold={0.4}    │
│    └─ refreshing + onRefresh         │
│                                      │
└──────────────────────────────────────┘
```

**Skeleton list:** 6 × `ProductCardSkeleton` rendered in a `FlatList` with dummy data `[1,2,3,4,5,6]`.

**Error state:** `EmptyState` component with:
- title: `t('products.errorTitle')`
- description: `t('products.errorDesc')`
- action: `{ label: t('products.retry'), onPress: refetch }`

**FlatList config:**
```typescript
numColumns={2}
columnWrapperStyle={{ gap: 12, paddingHorizontal: 16 }}
contentContainerStyle={{ paddingTop: 8, paddingBottom: 100 }}
keyExtractor={(item) => String(item.id)}
initialNumToRender={10}
maxToRenderPerBatch={10}
windowSize={10}
removeClippedSubviews={true}
onEndReachedThreshold={0.4}
onEndReached={() => { if (hasNextPage && !isFetchingNextPage) fetchNextPage(); }}
```

**Header title:** Set via `navigation.setOptions({ title: t('products.title') })` in `useEffect([t])`.

**Search bar clear:** When `debouncedQuery` changes and category is set, don't reset category — they stack.

---

## Step 15 — Product Detail Screen

**File to CREATE:** `src/features/products/screens/ProductDetailScreen.tsx`

**Route params:** `{ productId: number; productTitle: string }`

```typescript
export function ProductDetailScreen(): React.JSX.Element {
  const { t } = useTranslation();
  const route = useRoute<RouteProp<ProductsStackParamList, 'ProductDetail'>>();
  const navigation = useNavigation();
  const { productId, productTitle } = route.params;

  const { product, isLoading, isError, refetch } = useProductDetail(productId);
  const { isFavorite, toggleFavorite } = useFavorites();
}
```

**Header setup:**
```typescript
useEffect(() => {
  navigation.setOptions({
    title: product?.title ?? productTitle,  // update when loaded
    headerRight: () => (
      // Favorite heart button in header
      <HeartButton ... />
    ),
  });
}, [product, isFavorite]);
```

**Screen layout (ScreenWrapper scrollable):**
```
[  ImageGallery — full width, h-72  ]
─────────────────────────────────────
[  Title (h2)                       ]
[  Brand · Category (caption)       ]
─────────────────────────────────────
[  $Price row:                      ]
[    $19.99  (-7% OFF)  ★ 4.3      ]  ← All LTR-locked numbers
─────────────────────────────────────
[  Stock badge (In Stock / Low / Out)]
[  SKU                              ]
─────────────────────────────────────
[  Description heading              ]
[  Description text                 ]
─────────────────────────────────────
[  Details section:                 ]
[    Warranty / Shipping / Return   ]
─────────────────────────────────────
[  Reviews section (if any)         ]
[    Each review: name, rating, comment, date ]
─────────────────────────────────────
```

**LTR-lock for numbers in RTL:**
```typescript
// Wrap any numeric display (price, rating, stock count) in:
<View style={{ flexDirection: 'row' }}>
  <AppText>$</AppText>
  <AppText>{product.price.toFixed(2)}</AppText>
</View>
// The View's natural LTR flow keeps numbers reading left-to-right
```

**Screen entry animation:**
- Use Reanimated `FadeIn` entering animation on the main scroll container:
```typescript
<Animated.View entering={FadeIn.duration(300)}>
```

**Loading state:**
- Skeleton layout matching the detail screen structure (not a spinner)
- Same shimmer Skeleton components

**Error state:**
- EmptyState with retry

**Accessibility:**
- Image gallery: `accessibilityLabel={t('products.imageGallery', { title: product.title })}`
- Price: `accessibilityLabel={`Price: $${product.price}`}`
- Heart button in header: same as ProductCard

**Back button in RTL:**
- React Navigation native stack automatically flips the chevron direction in RTL
- No manual handling needed — just use `headerBackTitle` from navigation options
- Add translation for back: `navigation.setOptions({ headerBackTitle: t('common.back') })`

---

## Step 16 — Favorites Screen

**File to CREATE:** `src/features/favorites/screens/FavoritesScreen.tsx`

```typescript
export function FavoritesScreen(): React.JSX.Element {
  const { t } = useTranslation();
  const navigation = useNavigation();
  const { favorites, isFavorite, toggleFavorite } = useFavorites();

  const handleProductPress = useCallback((product: Product) => {
    // Navigate to ProductDetail — needs access to ProductsTab navigator
    // Use root navigation to navigate cross-tab
    navigation.navigate('ProductsTab', {
      screen: 'ProductDetail',
      params: { productId: product.id, productTitle: product.title },
    });
  }, [navigation]);
}
```

**Layout:**
- `ScreenWrapper scrollable={false} keyboardAvoiding={false}`
- `FlatList` with same 2-column grid as ProductListScreen
- Same `ProductCard` component (reuse completely)
- `ListEmptyComponent`: `EmptyState` with heart icon, title: `t('favorites.empty')`, desc: `t('favorites.emptyDesc')`
- NO loading state (data is synchronous from MMKV)
- NO error state (local data, cannot fail)
- Pull-to-refresh: not needed (local data)

**Header:** `t('favorites.title')`

---

## Step 17 — Feature index files

**File to CREATE:** `src/features/products/index.ts`

```typescript
export { ProductListScreen } from './screens/ProductListScreen';
export { ProductDetailScreen } from './screens/ProductDetailScreen';
export { useProducts } from './hooks/useProducts';
export { useProductSearch } from './hooks/useProductSearch';
export { useProductDetail } from './hooks/useProductDetail';
export { useCategories } from './hooks/useCategories';
export { useFavorites } from './hooks/useFavorites';
```

**File to CREATE:** `src/features/favorites/index.ts`

```typescript
export { FavoritesScreen } from './screens/FavoritesScreen';
```

---

## Step 18 — Navigation: Products Stack

**File to CREATE:** `src/navigation/ProductsNavigator.tsx`

```typescript
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { ProductListScreen } from '@/features/products';
import { ProductDetailScreen } from '@/features/products';
import type { ProductsStackParamList } from '@/types/navigation.types';
import { theme } from '@/config/theme';
import { useTranslation } from 'react-i18next';

const Stack = createNativeStackNavigator<ProductsStackParamList>();

export function ProductsNavigator(): React.JSX.Element {
  const { t } = useTranslation();
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: theme.colors.primary[500] },
        headerTintColor: '#ffffff',
        headerTitleStyle: { fontWeight: '600' },
        // Screen transition animation (slide from right in LTR, left in RTL)
        animation: 'slide_from_right',
        gestureEnabled: true,   // iOS swipe-back
      }}
    >
      <Stack.Screen
        name="ProductList"
        component={ProductListScreen}
        options={{ title: t('products.title') }}
      />
      <Stack.Screen
        name="ProductDetail"
        component={ProductDetailScreen}
        options={({ route }) => ({
          title: route.params.productTitle,
          // animation: 'fade_from_bottom' — chosen for detail to add visual depth
          animation: 'fade_from_bottom',
        })}
      />
    </Stack.Navigator>
  );
}
```

**Animation rationale:**
- List → Detail: `fade_from_bottom` (feels like detail "rises" into view — common in product apps)
- Detail → back: auto-reversed (slides/fades back down)
- Swipe back gesture works on iOS automatically with `gestureEnabled: true`
- Android: hardware back button handled by React Navigation automatically

---

## Step 19 — Navigation: Main Navigator (Replace)

**File to MODIFY:** `src/navigation/MainNavigator.tsx`

**Replace** the existing Dashboard/Profile/Settings tabs with Products/Favorites/Settings.

```typescript
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { ProductsNavigator } from './ProductsNavigator';
import { FavoritesScreen } from '@/features/favorites';
import { SettingsScreen } from '@/features/settings';
import type { MainTabParamList } from '@/types/navigation.types';
import { theme } from '@/config/theme';
import { useTranslation } from 'react-i18next';
// Icons: use lucide-react-native (already in project deps)

const Tab = createBottomTabNavigator<MainTabParamList>();

export function MainNavigator(): React.JSX.Element {
  const { t } = useTranslation();

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: theme.colors.primary[500],
        tabBarInactiveTintColor: theme.colors.gray[400],
        tabBarStyle: {
          backgroundColor: '#ffffff',
          borderTopColor: theme.colors.gray[200],
        },
        tabBarIcon: ({ focused, color, size }) => {
          // Tab icon with scale animation
          return <AnimatedTabIcon name={iconName} focused={focused} color={color} size={size} />;
        },
      })}
    >
      <Tab.Screen
        name="ProductsTab"
        component={ProductsNavigator}
        options={{ title: t('tabs.products'), tabBarLabel: t('tabs.products') }}
      />
      <Tab.Screen
        name="FavoritesTab"
        component={FavoritesScreen}
        options={{
          title: t('tabs.favorites'),
          tabBarLabel: t('tabs.favorites'),
          headerShown: true,
          headerStyle: { backgroundColor: theme.colors.primary[500] },
          headerTintColor: '#ffffff',
        }}
      />
      <Tab.Screen
        name="SettingsTab"
        component={SettingsScreen}
        options={{
          title: t('tabs.settings'),
          tabBarLabel: t('tabs.settings'),
          headerShown: true,
          headerStyle: { backgroundColor: theme.colors.primary[500] },
          headerTintColor: '#ffffff',
        }}
      />
    </Tab.Navigator>
  );
}
```

**AnimatedTabIcon** (inline component in same file or extracted):
```typescript
// Reanimated scale animation on tab icon
function AnimatedTabIcon({ name, focused, color, size }) {
  const scale = useSharedValue(focused ? 1.2 : 1);

  useEffect(() => {
    scale.value = withSpring(focused ? 1.2 : 1, { damping: 12, stiffness: 200 });
  }, [focused]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <Animated.View style={animatedStyle}>
      <Icon name={name} size={size} color={color} />
    </Animated.View>
  );
}
```

**Tab icons mapping:**
- `ProductsTab` → `ShoppingBag` (lucide)
- `FavoritesTab` → `Heart` (lucide)
- `SettingsTab` → `Settings` (lucide)

---

## Step 20 — Deep Linking Update

**File to MODIFY:** `src/navigation/linking.ts`

Add products deep link routes:

```typescript
// Existing prefixes stay
// Add to screens config:
screens: {
  Main: {
    screens: {
      ProductsTab: {
        screens: {
          ProductList: 'products',
          ProductDetail: 'products/:productId',
        },
      },
      FavoritesTab: 'favorites',
      SettingsTab: 'settings',
    },
  },
  // Auth screens stay
}
```

Deep link test: `npx uri-scheme open "architectx://products/1" --ios`

---

## Step 21 — Language Persistence (i18n update)

**File to MODIFY:** `src/lib/i18n.ts`

The existing file auto-detects device language. Add **manual persistence to MMKV:**

```typescript
import { storage, STORAGE_KEYS } from '@/utils/storage';
// OR directly from mmkv instance

// On init: read persisted language
const persistedLanguage = storage.getString(STORAGE_KEYS.LANGUAGE);
if (persistedLanguage) {
  // use it as lng in i18next init
}

// Export a helper:
export function changeLanguage(lang: 'en' | 'ar'): void {
  i18n.changeLanguage(lang);
  storage.setString(STORAGE_KEYS.LANGUAGE, lang);
  // RTL switching (forces app restart — existing pattern in SettingsScreen)
  const isRTL = lang === 'ar';
  if (I18nManager.isRTL !== isRTL) {
    I18nManager.forceRTL(isRTL);
    // Trigger app restart (react-native-restart already in project)
    RNRestart.restart();
  }
}
```

**SettingsScreen already handles this pattern** — verify it calls `changeLanguage` properly. If it directly calls `I18nManager.forceRTL` without persisting to MMKV, fix it to use the new `changeLanguage()` helper.

**Language toggle smooth transition:**
```typescript
// In SettingsScreen, when toggling:
// Reanimated Layout animation for the language row
import { Layout, FadeIn, FadeOut } from 'react-native-reanimated';

// Wrap the settings list in:
<Animated.View layout={Layout.springify()}>
```

---

## Step 22 — Haptic Feedback (Bonus)

**File to MODIFY:** `src/features/products/hooks/useFavorites.ts`

```typescript
import ReactNativeHapticFeedback from 'react-native-haptic-feedback';

// In toggleFavorite:
const toggleFavorite = useCallback((product: Product) => {
  const wasFavorite = isFavorite(product.id);
  if (wasFavorite) {
    removeFavorite(product.id);
    ReactNativeHapticFeedback.trigger('impactLight');
  } else {
    addFavorite(product);
    ReactNativeHapticFeedback.trigger('impactMedium');
  }
  // Toast notification
  showToast(wasFavorite ? t('products.removedFromFavorites') : t('products.addedToFavorites'));
}, [isFavorite, addFavorite, removeFavorite]);
```

> `react-native-haptic-feedback` installation required (Step 0).
> If not installed, skip haptic and note in README trade-offs.

---

## Step 23 — Accessibility

**Applied across all new components:**

| Component | `accessibilityRole` | `accessibilityLabel` | `accessibilityState` |
|---|---|---|---|
| ProductCard (whole card) | `"button"` | `product.title` | — |
| Heart button | `"button"` | `isFavorite ? t('favorites.remove') : t('products.addedToFavorites')` | `{ checked: isFavorite }` |
| Category pill | `"radio"` | `category.name` | `{ checked: isSelected }` |
| Search input | — | `t('products.searchPlaceholder')` | — |
| Retry button | `"button"` | `t('products.retry')` | — |
| Gallery image | `"image"` | `product.title + ' image ' + index` | — |
| Tab icons | (handled by Tab.Navigator) | `t('tabs.X')` | — |
| Favorite (Settings) | `"switch"` | — | — |

---

## Step 24 — Unit Tests (Bonus)

### Test 1: `useProducts`

**File to CREATE:** `src/features/products/hooks/__tests__/useProducts.test.ts`

```typescript
import { renderHook, waitFor } from '@testing-library/react-native';
import { useProducts } from '../useProducts';
import { productService } from '../../services/product.service';
import { createWrapper } from '@/test/test-utils';

jest.mock('../../services/product.service');

const mockProductsResponse = {
  products: [
    { id: 1, title: 'Test Product', price: 9.99, rating: 4.5, category: 'beauty', thumbnail: 'https://...' },
  ],
  total: 1,
  skip: 0,
  limit: 20,
};

describe('useProducts', () => {
  it('returns products on success', async () => {
    (productService.getProducts as jest.Mock).mockResolvedValue(mockProductsResponse);
    const { result } = renderHook(() => useProducts(), { wrapper: createWrapper() });

    expect(result.current.isLoading).toBe(true);
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.products).toHaveLength(1);
    expect(result.current.products[0].title).toBe('Test Product');
  });

  it('sets isError on API failure', async () => {
    (productService.getProducts as jest.Mock).mockRejectedValue(new Error('Network Error'));
    const { result } = renderHook(() => useProducts(), { wrapper: createWrapper() });

    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(result.current.products).toHaveLength(0);
  });

  it('hasNextPage false when all products loaded', async () => {
    const exhaustedResponse = { ...mockProductsResponse, total: 1 }; // 1 product = no next page
    (productService.getProducts as jest.Mock).mockResolvedValue(exhaustedResponse);
    const { result } = renderHook(() => useProducts(), { wrapper: createWrapper() });

    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.hasNextPage).toBe(false);
  });
});
```

### Test 2: `useFavorites`

**File to CREATE:** `src/features/products/hooks/__tests__/useFavorites.test.ts`

```typescript
import { renderHook, act } from '@testing-library/react-native';
import { useFavorites } from '../useFavorites';
import { useFavoritesStore } from '@/stores/favorites.store';

// Reset store before each test
beforeEach(() => {
  useFavoritesStore.getState().clearFavorites();
});

const mockProduct = {
  id: 1, title: 'Test', price: 9.99, rating: 4.5,
  category: 'beauty', thumbnail: '', images: [],
  // ... other required Product fields
};

describe('useFavorites', () => {
  it('starts with empty favorites', () => {
    const { result } = renderHook(() => useFavorites());
    expect(result.current.favorites).toHaveLength(0);
  });

  it('adds a product to favorites', () => {
    const { result } = renderHook(() => useFavorites());
    act(() => { result.current.toggleFavorite(mockProduct); });
    expect(result.current.favorites).toHaveLength(1);
    expect(result.current.isFavorite(1)).toBe(true);
  });

  it('removes a product from favorites on second toggle', () => {
    const { result } = renderHook(() => useFavorites());
    act(() => { result.current.toggleFavorite(mockProduct); });
    act(() => { result.current.toggleFavorite(mockProduct); });
    expect(result.current.favorites).toHaveLength(0);
    expect(result.current.isFavorite(1)).toBe(false);
  });

  it('does not add duplicate favorites', () => {
    const { result } = renderHook(() => useFavorites());
    act(() => { result.current.toggleFavorite(mockProduct); });
    act(() => { result.current.toggleFavorite(mockProduct); }); // 2nd toggle = remove
    act(() => { result.current.toggleFavorite(mockProduct); }); // 3rd = add again
    expect(result.current.favorites).toHaveLength(1); // still only 1
  });
});
```

---

## Step 25 — README.md (Final Submission)

**File to MODIFY:** `README.md`

Must contain (per task requirements):

1. **Setup steps** (prerequisites, clone, npm install, pod install, run)
2. **Folder structure** with explanation (feature-based: each feature is self-contained with screens/hooks/services/components)
3. **Infinite scroll choice**: Chosen over pagination because (a) better UX for browsing, (b) `useInfiniteQuery` integrates cleanly, (c) dummyjson supports skip/limit natively, (d) total count available so we know when to stop
4. **State management**: Zustand for favorites (synchronous MMKV persistence), TanStack Query for server data (cache, deduplication, background refetch)
5. **Trade-offs**: NativeWind used instead of StyleSheet.create (project standard, RTL logical properties), MMKV instead of AsyncStorage (synchronous, faster, already integrated)
6. **What to improve**: Offline support for favorites sync, product image caching (react-native-fast-image), more granular error types, E2E tests with Detox
7. **Bonus items completed**: List them

---

## Step 26 — Final QA Checklist

Run through EVERY requirement from the PDF before submitting:

### Product Listing ✓
- [ ] Fetches from `https://dummyjson.com/products`
- [ ] Custom hook `useProducts` with typed return
- [ ] Card shows: image, title, price, category, rating
- [ ] Infinite scroll (not pagination)
- [ ] Search bar debounced 300ms
- [ ] Category filter dynamic from API
- [ ] Skeleton shimmer (NOT ActivityIndicator)
- [ ] Error state with retry button

### Product Detail ✓
- [ ] Navigate via React Navigation on card press
- [ ] Shows: description, price, discount, rating, stock, brand, category
- [ ] Image gallery horizontal swipe
- [ ] Back button works LTR + RTL

### Navigation ✓
- [ ] React Navigation v7 native stack
- [ ] Bottom tab: Products + Favorites (+ Settings)
- [ ] Deep link `/products/:id` working
- [ ] Header title updates per screen
- [ ] Back gesture works iOS + Android

### RTL & Arabic ✓
- [ ] Language toggle in Settings
- [ ] Full layout mirrors in Arabic
- [ ] Screen titles translated
- [ ] Search placeholder translated
- [ ] Category label translated
- [ ] Loading text translated
- [ ] Error message translated
- [ ] Tab labels translated
- [ ] Back button translated
- [ ] Prices/ratings/stock stay LTR within RTL
- [ ] Language persists across restarts (MMKV)

### TypeScript ✓
- [ ] `tsconfig.json` strict mode on (already)
- [ ] All API responses typed (no `any`)
- [ ] Full `Product` interface matching dummyjson schema
- [ ] All hooks have typed return values
- [ ] All component props typed with interfaces
- [ ] Navigation params typed in `navigation.types.ts`

### Architecture ✓
- [ ] Feature-based folder structure
- [ ] API layer separated (product.service.ts, dummyjson-client.ts)
- [ ] No fetch() in screens
- [ ] At least 2 custom hooks: `useProducts` + `useFavorites`
- [ ] No class components
- [ ] NativeWind classes (StyleSheet.create alternative — documented in README)

### Favorites ✓
- [ ] Heart icon on every ProductCard
- [ ] Add/remove toggles correctly
- [ ] Favorites tab shows saved products
- [ ] Persists across app restarts (MMKV)
- [ ] Empty state UI

### Animations ✓
- [ ] ALL via Reanimated (zero `Animated` API usage)
- [ ] Card press scale 0.96 spring
- [ ] Screen transition fade/slide
- [ ] Skeleton shimmer/pulse
- [ ] Heart bounce/pop on toggle
- [ ] Language toggle smooth layout transition
- [ ] Tab icon scale on active

### Bonus ✓
- [ ] Unit tests (useProducts + useFavorites)
- [ ] Zustand state management
- [ ] TanStack Query data fetching
- [ ] Dark mode toggle (already in Settings)
- [ ] accessibilityLabel + accessibilityRole on all interactive elements
- [ ] Haptic feedback on heart toggle

---

## Execution Order (Dependency Graph)

```
Step 0 (pre-flight + haptic install)
    ↓
Step 1 (product.types.ts)
    ↓
Step 2 (navigation.types.ts update)
    ↓
Step 3 (constants update) ─────────────────────────────────────────────┐
    ↓                                                                   │
Step 4 (dummyjson-client.ts)                                            │
    ↓                                                                   │
Step 5 (product.service.ts)                                             │
    ↓                                                                   │
Step 6 (favorites.store.ts) ──────────────────────┐                    │
    ↓                                             │                    │
Step 7a (useProducts) ──────────────────────┐    │                    │
Step 7b (useProductSearch)                  │    │                    │
Step 7c (useProductDetail)                  ├────┤                    │
Step 7d (useCategories)                     │    │                    │
Step 7e (useFavorites) ─────────────────────┘    │                    │
    ↓                                             │                    │
Step 8 (translation keys) ───────────────────────┤                    │
    ↓                                             │                    │
Step 9 (shimmer skeleton upgrade)                 │                    │
Step 10 (RatingStars)                             │                    │
Step 11 (ProductCard) ────────────────────────────┤                    │
Step 12 (CategoryFilter)                          │                    │
Step 13 (ImageGallery)                            │                    │
    ↓                                             │                    │
Step 14 (ProductListScreen) ─────────────────────┤                    │
Step 15 (ProductDetailScreen)                     │                    │
Step 16 (FavoritesScreen)   ─────────────────────┘                    │
Step 17 (index.ts files)                                               │
    ↓                                                                   │
Step 18 (ProductsNavigator) ──────────────────────────────────────────┤
    ↓                                                                   │
Step 19 (MainNavigator replace) ──────────────────────────────────────┘
    ↓
Step 20 (deep linking update)
    ↓
Step 21 (i18n language persistence)
    ↓
Step 22 (haptic feedback)
Step 23 (accessibility — applied throughout, verified here)
    ↓
Step 24 (unit tests)
    ↓
Step 25 (README)
    ↓
Step 26 (QA checklist)
```

---

## Critical Edge Cases & Pitfalls

1. **`useInfiniteQuery` pageParam**: dummyjson uses `skip`, NOT `page`. `initialPageParam` must be `0`, `getNextPageParam` returns the next `skip` value (`lastPage.skip + lastPage.products.length`). If that equals `lastPage.total`, return `undefined` (no more pages).

2. **Category filter + search stacking**: When user selects a category AND types a search, the search takes priority (dummyjson's search is global, not scoped to category). Document this UX decision.

3. **Image gallery `viewabilityConfig`**: Must be defined OUTSIDE the component or wrapped in `useRef` — if defined inline it causes a React Native FlatList warning and re-renders.

4. **Reanimated `useAnimatedStyle` must not access component state** directly — use `useSharedValue` and `runOnJS` for callbacks that need to trigger state.

5. **RTL double-swap risk**: Never set `text-right` on `<Text>` for RTL — use `text-left` which auto-mirrors. Never use `I18nManager.isRTL` conditionally in components.

6. **Deep link `productId` is a string from URL**: Parse it with `Number(route.params.productId)` before passing to `useProductDetail`.

7. **`useInfiniteQuery` flattening**: `data?.pages.flatMap(p => p.products) ?? []` — the `?? []` prevents FlatList receiving `undefined`.

8. **Cross-tab navigation** from FavoritesScreen to ProductDetail: use `navigation.navigate('ProductsTab', { screen: 'ProductDetail', params: { ... } })`. This requires correct typing in `RootParamList` and `MainTabParamList`.

9. **Tab labels on language change**: Tab labels must reactively update when language switches. Use `useFocusEffect` or pass `t` as a dependency to `navigation.setOptions`. Since the whole app restarts on RTL switch (react-native-restart), this is naturally handled.

10. **Haptic on Android**: `react-native-haptic-feedback` works on both platforms but Android needs `HapticFeedbackTypes.impactMedium` — verify the type string is cross-platform.

11. **`numColumns` on FlatList**: Changing `numColumns` requires a `key` prop on FlatList to remount when it changes (e.g., from skeleton to real data). The column count is fixed at 2, so this is not an issue here.

12. **Skeleton count**: Always render a fixed number of skeletons (6) — never derive count from data length since data is undefined while loading.

---

## Files Created/Modified Summary

### NEW files:
```
src/types/product.types.ts
src/services/dummyjson-client.ts
src/stores/favorites.store.ts
src/features/products/
  services/product.service.ts
  hooks/useProducts.ts
  hooks/useProductSearch.ts
  hooks/useProductDetail.ts
  hooks/useCategories.ts
  hooks/useFavorites.ts
  hooks/__tests__/useProducts.test.ts
  hooks/__tests__/useFavorites.test.ts
  components/ProductCard.tsx
  components/ProductCardSkeleton.tsx
  components/CategoryFilter.tsx
  components/ImageGallery.tsx
  components/RatingStars.tsx
  screens/ProductListScreen.tsx
  screens/ProductDetailScreen.tsx
  index.ts
src/features/favorites/
  screens/FavoritesScreen.tsx
  index.ts
src/navigation/ProductsNavigator.tsx
```

### MODIFIED files:
```
src/types/navigation.types.ts       (add ProductsStack + update MainTabParamList)
src/constants/index.ts              (add SCREENS.PRODUCTS, QUERY_KEYS.PRODUCTS, STORAGE_KEYS.FAVORITES)
src/locales/en.json                 (add products + favorites + tabs keys)
src/locales/ar.json                 (add Arabic translations)
src/navigation/MainNavigator.tsx    (replace Dashboard/Profile tabs with Products/Favorites/Settings)
src/navigation/linking.ts           (add /products + /products/:productId routes)
src/lib/i18n.ts                     (add language persistence to MMKV)
src/components/ui/Skeleton.tsx      (upgrade to shimmer animation)
README.md                           (full submission documentation)
```

### UNTOUCHED (intentionally):
```
src/App.tsx                         (providers already correct)
src/services/api-client.ts          (separate client used for dummyjson)
src/stores/auth.store.ts            (auth unrelated to this feature)
src/stores/ui.store.ts              (dark mode already works)
src/features/auth/                  (auth flow unchanged)
src/features/settings/              (only minor verification needed)
src/config/query-client.ts          (already configured correctly)
```

---

*Plan authored against: React Native 0.76.7, TanStack Query v5, Zustand v5, Reanimated 3.16.7, React Navigation v7, NativeWind 4.1.23*
