import React, { useEffect } from "react";
import { View, StyleSheet } from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  Easing,
} from "react-native-reanimated";
import { Colors, BorderRadius } from "@/constants/Colors";

const AnimatedView = Animated.createAnimatedComponent(View);

interface SkeletonCardProps {
  width?: number | string;
  height?: number;
  borderRadius?: number;
}

export function SkeletonCard({
  width = "100%",
  height = 160,
  borderRadius = BorderRadius.md,
}: SkeletonCardProps) {
  const opacity = useSharedValue(0.3);

  useEffect(() => {
    opacity.value = withRepeat(
      withTiming(1, { duration: 1000, easing: Easing.inOut(Easing.ease) }),
      -1,
      true
    );
  }, [opacity]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  return (
    <AnimatedView
      style={[
        styles.skeleton,
        {
          width: width as any,
          height,
          borderRadius,
          backgroundColor: Colors.light.skeletonBase,
        },
        animatedStyle,
      ]}
    />
  );
}

interface SkeletonGridProps {
  count?: number;
}

export function SkeletonGrid({ count = 5 }: SkeletonGridProps) {
  return (
    <View style={styles.grid}>
      {Array.from({ length: count }).map((_, i) => (
        <View key={i} style={styles.gridItem}>
          <SkeletonCard height={140} />
          <SkeletonCard width="60%" height={14} borderRadius={4} />
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  skeleton: {
    overflow: "hidden",
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    paddingHorizontal: 4,
  },
  gridItem: {
    width: "48%",
    gap: 8,
    alignItems: "center",
  },
});
