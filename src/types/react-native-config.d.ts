declare module "react-native-config" {
  export interface NativeConfig {
    API_BASE_URL?: string;
    APP_NAME?: string;
    APP_VERSION?: string;
    BUNDLE_ID?: string;
    TENANT_ID?: string;
    ROLE_ID?: string;
    [key: string]: string | undefined;
  }

  const Config: NativeConfig;
  export default Config;
}
