module.exports = {
  preset: "react-native",
  setupFilesAfterFramework: ["./src/test/setup.ts"],
  moduleNameMapper: {
    "^@/(.*)$": "<rootDir>/src/$1",
  },
  transformIgnorePatterns: [
    "node_modules/(?!(react-native|@react-native|react-native-reanimated|react-native-gesture-handler|react-native-safe-area-context|react-native-screens|@react-navigation|react-native-mmkv|nativewind|react-native-css-interop|react-native-config|react-native-bootsplash|react-native-svg|lucide-react-native|lottie-react-native|react-native-haptic-feedback|react-native-localize)/)",
  ],
  collectCoverageFrom: [
    "src/**/*.{ts,tsx}",
    "!src/**/*.d.ts",
    "!src/test/**",
  ],
  coverageThreshold: {
    global: {
      branches: 80,
      functions: 80,
      lines: 80,
      statements: 80,
    },
  },
};
