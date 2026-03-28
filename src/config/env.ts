import Config from "react-native-config";

export const env = {
  APP_NAME: Config.APP_NAME ?? "ArchitectX",
  APP_VERSION: Config.APP_VERSION ?? "1.0.0",
  IS_DEV: __DEV__,
} as const;
