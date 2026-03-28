import React, { useEffect, useRef, useState } from "react";
import { Animated, Text } from "react-native";
import NetInfo from "@react-native-community/netinfo";
import { useTranslation } from "react-i18next";

/**
 * OfflineBanner — shows a red banner at the top when the device is offline.
 * Auto-hides when connection is restored with a brief "Back online" message.
 */
export const OfflineBanner = React.memo(function OfflineBanner() {
  const { t } = useTranslation();
  const [isConnected, setIsConnected] = useState(true);
  const [showRestored, setShowRestored] = useState(false);
  const translateY = useRef(new Animated.Value(-60)).current;
  const wasOfflineRef = useRef(false);

  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener((state) => {
      const connected = state.isConnected ?? true;

      if (!connected) {
        wasOfflineRef.current = true;
        setIsConnected(false);
        setShowRestored(false);
        Animated.spring(translateY, { toValue: 0, useNativeDriver: true }).start();
      } else if (wasOfflineRef.current) {
        setIsConnected(true);
        setShowRestored(true);
        setTimeout(() => {
          Animated.timing(translateY, { toValue: -60, duration: 300, useNativeDriver: true }).start(() => {
            setShowRestored(false);
            wasOfflineRef.current = false;
          });
        }, 2000);
      }
    });

    return () => unsubscribe();
  }, [translateY]);

  if (isConnected && !showRestored) return null;

  return (
    <Animated.View
      className={isConnected ? "bg-green-500 px-4 py-2" : "bg-red-500 px-4 py-2"}
      style={{ transform: [{ translateY }] }}
      accessibilityRole="alert"
      accessibilityLabel={isConnected ? t("offline.backOnline") : t("offline.noConnection")}
      accessibilityLiveRegion="assertive"
    >
      <Text className="text-center text-sm font-medium text-white">
        {isConnected ? t("offline.backOnline") : t("offline.noConnection")}
      </Text>
    </Animated.View>
  );
});
