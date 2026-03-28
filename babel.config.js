module.exports = {
  presets: ["module:@react-native/babel-preset", "nativewind/babel"],
  plugins: [
    [
      "module-resolver",
      {
        root: ["./src"],
        alias: {
          "@": "./src",
          "@/components": "./src/components",
          "@/hooks": "./src/hooks",
          "@/services": "./src/services",
          "@/stores": "./src/stores",
          "@/types": "./src/types",
          "@/utils": "./src/utils",
          "@/config": "./src/config",
          "@/theme": "./src/theme",
          "@/navigation": "./src/navigation",
          "@/features": "./src/features",
          "@/assets": "./src/assets",
        },
      },
    ],
    "react-native-reanimated/plugin",
  ],
};
