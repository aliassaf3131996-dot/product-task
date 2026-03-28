import React, { Component } from "react";
import { View, Text, TouchableOpacity, ScrollView } from "react-native";
import type { ErrorInfo, ReactNode } from "react";
import i18n from "@/lib/i18n";

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
  onError?: (error: Error, errorInfo: ErrorInfo) => void;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error: Error): Partial<State> {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    this.setState({ errorInfo });
    console.error("ErrorBoundary caught:", error, errorInfo);
    this.props.onError?.(error, errorInfo);
  }

  private handleRetry = (): void => {
    this.setState({ hasError: false, error: null, errorInfo: null });
  };

  render(): ReactNode {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <View className="flex-1 items-center justify-center bg-white px-6 dark:bg-gray-900" accessibilityRole="alert">
          <Text className="mb-2 text-2xl font-bold text-gray-900 dark:text-white">
            {i18n.t("errors.somethingWentWrong")}
          </Text>
          <Text className="mb-6 text-center text-gray-600 dark:text-gray-300">
            {i18n.t("errors.unexpectedError")}
          </Text>
          <TouchableOpacity
            onPress={this.handleRetry}
            className="rounded-lg bg-primary-500 px-6 py-3"
            activeOpacity={0.8}
            accessibilityRole="button"
            accessibilityLabel={i18n.t("common.retry")}
          >
            <Text className="font-semibold text-white">{i18n.t("common.retry")}</Text>
          </TouchableOpacity>
          {__DEV__ && this.state.error && (
            <ScrollView className="mt-6 max-h-48 w-full rounded-lg bg-gray-100 p-4 dark:bg-gray-800">
              <Text className="mb-1 text-xs font-bold text-error">{this.state.error.toString()}</Text>
              {this.state.errorInfo?.componentStack && (
                <Text className="text-xs text-gray-500 dark:text-gray-400">
                  {this.state.errorInfo.componentStack}
                </Text>
              )}
            </ScrollView>
          )}
        </View>
      );
    }

    return this.props.children;
  }
}
