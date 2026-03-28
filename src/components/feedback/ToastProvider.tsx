import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { Animated, Pressable, Text, View } from "react-native";
import type { ReactNode } from "react";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { CheckCircle2, XCircle, Info, AlertTriangle } from "lucide-react-native";
import { cn } from "@/utils/cn";

type ToastType = "success" | "error" | "info" | "warning";

interface ToastOptions {
  type?: ToastType;
  duration?: number;
  action?: { label: string; onPress: () => void };
}

interface Toast {
  id: number;
  message: string;
  type: ToastType;
  duration: number;
  action?: { label: string; onPress: () => void };
  translateY: Animated.Value;
}

interface ToastContextValue {
  showToast: (message: string, options?: ToastOptions) => void;
}

const ToastContext = createContext<ToastContextValue>({ showToast: () => {} });

export function useToast(): ToastContextValue {
  return useContext(ToastContext);
}

// ── Module-level ref for outside-component usage ────────────
let toastRef: ((message: string, options?: ToastOptions) => void) | null = null;

export function setToastRef(fn: (message: string, options?: ToastOptions) => void): void {
  toastRef = fn;
}

export function showToastFromOutside(message: string, options?: ToastOptions): void {
  toastRef?.(message, options);
}

const iconMap: Record<ToastType, React.ElementType> = {
  success: CheckCircle2,
  error: XCircle,
  info: Info,
  warning: AlertTriangle,
};

const bgClasses: Record<ToastType, string> = {
  success: "bg-primary-500",
  error: "bg-red-500",
  warning: "bg-amber-500",
  info: "bg-blue-500",
};

function ToastItem({ toast, onDismiss }: { toast: Toast; onDismiss: (id: number) => void }) {
  const Icon = iconMap[toast.type];

  useEffect(() => {
    Animated.spring(toast.translateY, {
      toValue: 0,
      useNativeDriver: true,
      tension: 80,
      friction: 12,
    }).start();

    const timer = setTimeout(() => onDismiss(toast.id), toast.duration);
    return () => clearTimeout(timer);
  }, [toast, onDismiss]);

  return (
    <Animated.View style={{ transform: [{ translateY: toast.translateY }] }}>
      <View className={cn("flex-row items-center rounded-lg px-4 py-3 shadow-lg", bgClasses[toast.type])}>
        <Icon size={20} color="#ffffff" />
        <Text className="ms-2 flex-1 text-sm font-medium text-white">{toast.message}</Text>
        {toast.action && (
          <Pressable onPress={toast.action.onPress} hitSlop={8}>
            <Text className="ms-2 text-sm font-bold text-white underline">{toast.action.label}</Text>
          </Pressable>
        )}
      </View>
    </Animated.View>
  );
}

export function ToastProvider({ children }: { children: ReactNode }): React.JSX.Element {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const counter = useRef(0);
  const insets = useSafeAreaInsets();

  const showToast = useCallback((message: string, options?: ToastOptions) => {
    const id = ++counter.current;
    const type = options?.type ?? "info";
    const duration = options?.duration ?? 3500;
    const action = options?.action;
    const translateY = new Animated.Value(-100);

    setToasts((prev) => [...prev, { id, message, type, duration, action, translateY }]);
  }, []);

  const dismissToast = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  useEffect(() => {
    setToastRef(showToast);
    return () => { setToastRef(null as unknown as typeof showToast); };
  }, [showToast]);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <View
        className="absolute left-4 right-4 z-50 gap-2"
        style={{ top: insets.top + 8 }}
        pointerEvents="box-none"
      >
        {toasts.map((toast) => (
          <ToastItem key={toast.id} toast={toast} onDismiss={dismissToast} />
        ))}
      </View>
    </ToastContext.Provider>
  );
}
