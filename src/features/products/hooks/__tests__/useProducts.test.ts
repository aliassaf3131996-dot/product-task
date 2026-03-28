import { renderHook, waitFor, act } from "@testing-library/react-native";
import { mockFactory, resetMockIds } from "@/test/mock-factory";
import { createWrapper } from "@/test/test-utils";
import { productService } from "../../services/product.service";
import { useProducts } from "../useProducts";

jest.mock("../../services/product.service");

const mockProductService = productService as jest.Mocked<typeof productService>;

const PAGE_1 = mockFactory.productsResponse(mockFactory.productList(20), {
  total: 35,
  skip: 0,
  limit: 20,
});
const PAGE_2 = mockFactory.productsResponse(mockFactory.productList(15), {
  total: 35,
  skip: 20,
  limit: 20,
});

describe("useProducts", () => {
  beforeEach(() => {
    resetMockIds();
    jest.clearAllMocks();
    mockProductService.getProducts.mockResolvedValue(PAGE_1);
  });

  it("returns empty array and loading state on mount", () => {
    const { result } = renderHook(() => useProducts(), { wrapper: createWrapper() });
    expect(result.current.isLoading).toBe(true);
    expect(result.current.data).toEqual([]);
  });

  it("fetches and exposes first page of products", async () => {
    const { result } = renderHook(() => useProducts(), { wrapper: createWrapper() });

    await waitFor(() => expect(result.current.isLoading).toBe(false));

    expect(mockProductService.getProducts).toHaveBeenCalledWith(0);
    expect(result.current.data).toHaveLength(20);
    expect(result.current.hasNextPage).toBe(true);
  });

  it("indicates no next page when all products are loaded", async () => {
    mockProductService.getProducts.mockResolvedValue(
      mockFactory.productsResponse(mockFactory.productList(10), {
        total: 10,
        skip: 0,
        limit: 20,
      }),
    );

    const { result } = renderHook(() => useProducts(), { wrapper: createWrapper() });

    await waitFor(() => expect(result.current.isLoading).toBe(false));

    expect(result.current.hasNextPage).toBe(false);
  });

  it("accumulates pages on fetchNextPage", async () => {
    mockProductService.getProducts
      .mockResolvedValueOnce(PAGE_1)
      .mockResolvedValueOnce(PAGE_2);

    const { result } = renderHook(() => useProducts(), { wrapper: createWrapper() });

    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.data).toHaveLength(20);

    result.current.onEndReached();

    await waitFor(() => expect(result.current.data).toHaveLength(35));

    expect(mockProductService.getProducts).toHaveBeenCalledWith(20);
    expect(result.current.hasNextPage).toBe(false);
  });

  it("sets refreshing=false after pull-to-refresh completes", async () => {
    const { result } = renderHook(() => useProducts(), { wrapper: createWrapper() });

    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.refreshing).toBe(false);

    await act(async () => {
      await result.current.onRefresh();
    });

    expect(result.current.refreshing).toBe(false);
    // getProducts was called at least twice: initial load + refresh
    expect(mockProductService.getProducts).toHaveBeenCalledTimes(2);
  });

  it("reports error state when API call fails", async () => {
    mockProductService.getProducts.mockRejectedValue(new Error("Network error"));

    const { result } = renderHook(() => useProducts(), { wrapper: createWrapper() });

    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(result.current.error?.message).toBe("Network error");
  });

  it("onEndReached triggers fetchNextPage when hasNextPage is true", async () => {
    mockProductService.getProducts
      .mockResolvedValueOnce(PAGE_1)
      .mockResolvedValueOnce(PAGE_2);

    const { result } = renderHook(() => useProducts(), { wrapper: createWrapper() });

    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.hasNextPage).toBe(true);

    result.current.onEndReached();

    await waitFor(() => expect(result.current.data).toHaveLength(35));
    expect(mockProductService.getProducts).toHaveBeenCalledWith(20);
  });
});
