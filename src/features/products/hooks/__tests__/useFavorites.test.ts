import { renderHook, act } from "@testing-library/react-native";
import { mockFactory, resetMockIds } from "@/test/mock-factory";
import { createWrapper } from "@/test/test-utils";
import { useFavoritesStore } from "@/stores/favorites.store";
import { useFavorites } from "../useFavorites";

// Mock haptic feedback — native module not available in Jest
jest.mock("react-native-haptic-feedback", () => ({
  __esModule: true,
  default: { trigger: jest.fn() },
}));

// Mock toast — avoids needing the full ToastProvider in tests
const mockShowToast = jest.fn();
jest.mock("@/components/feedback/ToastProvider", () => ({
  useToast: () => ({ showToast: mockShowToast }),
}));

describe("useFavorites", () => {
  beforeEach(() => {
    resetMockIds();
    jest.clearAllMocks();
    // Clear Zustand store state between tests
    useFavoritesStore.setState({ items: {} });
  });

  it("returns isFavorite=false when product is not in store", () => {
    const product = mockFactory.product();
    const { result } = renderHook(() => useFavorites(product), {
      wrapper: createWrapper(),
    });
    expect(result.current.isFavorite).toBe(false);
  });

  it("returns isFavorite=true when product is already in store", () => {
    const product = mockFactory.product();
    useFavoritesStore.setState({ items: { [product.id]: product } });

    const { result } = renderHook(() => useFavorites(product), {
      wrapper: createWrapper(),
    });

    expect(result.current.isFavorite).toBe(true);
  });

  it("adds product to store on toggle when not favorite", () => {
    const product = mockFactory.product();
    const { result } = renderHook(() => useFavorites(product), {
      wrapper: createWrapper(),
    });

    act(() => {
      result.current.toggle();
    });

    expect(result.current.isFavorite).toBe(true);
    expect(useFavoritesStore.getState().isFavorite(product.id)).toBe(true);
  });

  it("removes product from store on toggle when already favorite", () => {
    const product = mockFactory.product();
    useFavoritesStore.setState({ items: { [product.id]: product } });

    const { result } = renderHook(() => useFavorites(product), {
      wrapper: createWrapper(),
    });

    act(() => {
      result.current.toggle();
    });

    expect(result.current.isFavorite).toBe(false);
    expect(useFavoritesStore.getState().isFavorite(product.id)).toBe(false);
  });

  it("shows success toast when adding to favorites", () => {
    const product = mockFactory.product();
    const { result } = renderHook(() => useFavorites(product), {
      wrapper: createWrapper(),
    });

    act(() => {
      result.current.toggle();
    });

    expect(mockShowToast).toHaveBeenCalledWith(
      expect.any(String),
      { type: "success" },
    );
  });

  it("shows info toast when removing from favorites", () => {
    const product = mockFactory.product();
    useFavoritesStore.setState({ items: { [product.id]: product } });

    const { result } = renderHook(() => useFavorites(product), {
      wrapper: createWrapper(),
    });

    act(() => {
      result.current.toggle();
    });

    expect(mockShowToast).toHaveBeenCalledWith(
      expect.any(String),
      { type: "info" },
    );
  });

  it("triggers haptic feedback on toggle", () => {
    const ReactNativeHapticFeedback = require("react-native-haptic-feedback").default;
    const product = mockFactory.product();

    const { result } = renderHook(() => useFavorites(product), {
      wrapper: createWrapper(),
    });

    act(() => {
      result.current.toggle();
    });

    expect(ReactNativeHapticFeedback.trigger).toHaveBeenCalledWith(
      "impactMedium",
      expect.any(Object),
    );
  });

  it("does nothing when product is undefined", () => {
    const { result } = renderHook(() => useFavorites(undefined), {
      wrapper: createWrapper(),
    });

    act(() => {
      result.current.toggle();
    });

    expect(mockShowToast).not.toHaveBeenCalled();
    expect(result.current.isFavorite).toBe(false);
  });

  it("isFavorite remains false when product is undefined", () => {
    const { result } = renderHook(() => useFavorites(undefined), {
      wrapper: createWrapper(),
    });
    expect(result.current.isFavorite).toBe(false);
  });
});
