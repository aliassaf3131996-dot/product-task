import React from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  Keyboard,
  ScrollView,
  View,
} from "react-native";
import type { ReactNode } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import type { Edge } from "react-native-safe-area-context";
import { cn } from "@/utils/cn";

interface ScreenWrapperProps {
  children: ReactNode;
  scrollable?: boolean;
  keyboardAvoiding?: boolean;
  edges?: Edge[];
  contentContainerClassName?: string;
  className?: string;
  bg?: "default" | "muted";
}

export function ScreenWrapper({
  children,
  scrollable = true,
  keyboardAvoiding = true,
  edges = ["bottom"],
  contentContainerClassName,
  className,
  bg = "default",
}: ScreenWrapperProps): React.JSX.Element {
  const bgClass = bg === "muted" ? "bg-gray-50 dark:bg-gray-900" : "bg-white dark:bg-gray-900";

  const content = scrollable ? (
    <ScrollView
      className="flex-1"
      contentContainerClassName={cn("flex-grow", contentContainerClassName)}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
      showsVerticalScrollIndicator={false}
    >
      {children}
    </ScrollView>
  ) : (
    <View className={cn("flex-1", contentContainerClassName)}>{children}</View>
  );

  const wrapped = keyboardAvoiding ? (
    <KeyboardAvoidingView
      className="flex-1"
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <Pressable className="flex-1" onPress={Keyboard.dismiss} accessible={false}>
        {content}
      </Pressable>
    </KeyboardAvoidingView>
  ) : (
    content
  );

  return (
    <SafeAreaView className={cn("flex-1", bgClass, className)} edges={edges}>
      {wrapped}
    </SafeAreaView>
  );
}
