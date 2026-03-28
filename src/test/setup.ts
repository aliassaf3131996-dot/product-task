// Mock MMKV
jest.mock("react-native-mmkv", () => ({
  MMKV: jest.fn().mockImplementation(() => ({
    getString: jest.fn(),
    set: jest.fn(),
    delete: jest.fn(),
    clearAll: jest.fn(),
    getNumber: jest.fn(),
    getBoolean: jest.fn(),
  })),
}));

// Mock Reanimated
jest.mock("react-native-reanimated", () =>
  require("react-native-reanimated/mock"),
);

// Mock react-native-config
jest.mock("react-native-config", () => ({
  API_BASE_URL: "http://localhost:8001/api/v0",
  APP_NAME: "Test App",
  APP_VERSION: "1.0.0",
}));

// Mock react-native-bootsplash
jest.mock("react-native-bootsplash", () => ({
  hide: jest.fn().mockResolvedValue(undefined),
  show: jest.fn().mockResolvedValue(undefined),
  getVisibilityStatus: jest.fn().mockResolvedValue("hidden"),
}));

// Mock NativeWind
jest.mock("nativewind", () => ({
  useColorScheme: () => ({ colorScheme: "light", setColorScheme: jest.fn() }),
  styled: (component) => component,
}));

// Mock lottie-react-native
jest.mock("lottie-react-native", () => "LottieView");

// Mock react-native-haptic-feedback
jest.mock("react-native-haptic-feedback", () => ({
  __esModule: true,
  default: { trigger: jest.fn() },
}));

// Mock react-native-localize
jest.mock("react-native-localize", () => ({
  getLocales: () => [{ countryCode: "US", languageTag: "en-US", languageCode: "en", isRTL: false }],
  getNumberFormatSettings: () => ({ decimalSeparator: ".", groupingSeparator: "," }),
  getCalendar: () => "gregorian",
  getCountry: () => "US",
  getTemperatureUnit: () => "celsius",
  getTimeZone: () => "America/New_York",
  uses24HourClock: () => true,
  usesMetricSystem: () => true,
  addEventListener: jest.fn(),
  removeEventListener: jest.fn(),
  findBestAvailableLanguage: () => ({ languageTag: "en", isRTL: false }),
}));

// Mock i18next
jest.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key: string) => key,
    i18n: { language: "en", changeLanguage: jest.fn(), dir: () => "ltr" },
  }),
  initReactI18next: { type: "3rdParty", init: jest.fn() },
}));

// Silence console.warn in tests
const originalWarn = console.warn;
beforeAll(() => {
  console.warn = (...args) => {
    if (typeof args[0] === "string" && args[0].includes("NativeWind")) return;
    originalWarn.call(console, ...args);
  };
});
afterAll(() => { console.warn = originalWarn; });
