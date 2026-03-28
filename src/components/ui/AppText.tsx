import React from "react";
import { Text as RNText } from "react-native";
import type { TextProps as RNTextProps } from "react-native";
import { cn } from "@/utils/cn";

type TextVariant = "h1" | "h2" | "h3" | "body" | "caption" | "label" | "error";
type TextColor = "default" | "primary" | "secondary" | "error" | "muted";

interface TextProps extends RNTextProps {
  variant?: TextVariant;
  color?: TextColor;
  /**
   * Override text alignment. Defaults to "text-left" which auto-mirrors to
   * right-aligned in RTL via I18nManager — no manual RTL check needed.
   * Use "text-center" for centered text.
   */
  align?: "text-left" | "text-right" | "text-center";
}

const variantClasses: Record<TextVariant, string> = {
  h1: "text-3xl font-bold",
  h2: "text-2xl font-bold",
  h3: "text-xl font-semibold",
  body: "text-base",
  caption: "text-sm",
  label: "text-sm font-medium",
  error: "text-xs",
};

const colorClasses: Record<TextColor, string> = {
  default: "text-gray-900 dark:text-white",
  primary: "text-primary-500",
  secondary: "text-gray-600 dark:text-gray-400",
  error: "text-red-500 dark:text-red-400",
  muted: "text-gray-400 dark:text-gray-500",
};

export function AppText({
  variant = "body",
  color = "default",
  align,
  className,
  children,
  ...rest
}: TextProps): React.JSX.Element {
  const dirClass = align ?? "text-left";

  return (
    <RNText
      className={cn(variantClasses[variant], color === "default" && variant === "error" ? colorClasses.error : colorClasses[color], dirClass, className)}
      {...rest}
    >
      {children}
    </RNText>
  );
}
