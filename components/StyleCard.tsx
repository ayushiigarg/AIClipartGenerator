import React from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  Image,
} from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  FadeInDown,
} from "react-native-reanimated";
import { Ionicons } from "@expo/vector-icons";
import { Colors, BorderRadius, FontSize, FontWeight, Spacing } from "@/constants/Colors";
import { GeneratedImage } from "@/types";
import { SkeletonCard } from "./SkeletonCard";

const AnimatedTouchable = Animated.createAnimatedComponent(TouchableOpacity);
const { width: SCREEN_WIDTH } = Dimensions.get("window");
const CARD_WIDTH = (SCREEN_WIDTH - 56) / 2;

interface StyleCardProps {
  result: GeneratedImage;
  index: number;
  onPress: (result: GeneratedImage) => void;
}

export function StyleCard({ result, index, onPress }: StyleCardProps) {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    scale.value = withSpring(0.95, { damping: 15, stiffness: 300 });
  };

  const handlePressOut = () => {
    scale.value = withSpring(1, { damping: 15, stiffness: 300 });
  };

  const getImageUri = () => {
    if (result.outputUri) return result.outputUri;
    if (result.base64) return `data:image/png;base64,${result.base64}`;
    return "";
  };

  if (result.status === "processing") {
    return (
      <Animated.View
        entering={FadeInDown.delay(index * 100).duration(400)}
        style={styles.card}
      >
        <SkeletonCard height={CARD_WIDTH - 16} />
        <View style={styles.labelContainer}>
          <Text style={styles.label}>{result.styleName}</Text>
          <View style={styles.processingBadge}>
            <Text style={styles.processingText}>Generating...</Text>
          </View>
        </View>
      </Animated.View>
    );
  }

  if (result.status === "error") {
    return (
      <Animated.View
        entering={FadeInDown.delay(index * 100).duration(400)}
        style={styles.card}
      >
        <View style={styles.errorContainer}>
          <Ionicons name="alert-circle-outline" size={32} color={Colors.light.error} />
          <Text style={styles.errorText}>{result.error || "Failed"}</Text>
        </View>
        <View style={styles.labelContainer}>
          <Text style={styles.label}>{result.styleName}</Text>
        </View>
      </Animated.View>
    );
  }

  return (
    <AnimatedTouchable
      entering={FadeInDown.delay(index * 100).duration(400)}
      style={[styles.card, animatedStyle]}
      onPress={() => onPress(result)}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      activeOpacity={0.85}
    >
      <Image
        source={{ uri: getImageUri() }}
        style={styles.image}
        resizeMode="cover"
      />
      <View style={styles.labelContainer}>
        <Text style={styles.label}>{result.styleName}</Text>
        <Ionicons name="expand-outline" size={16} color={Colors.light.textMuted} />
      </View>
    </AnimatedTouchable>
  );
}

const styles = StyleSheet.create({
  card: {
    width: CARD_WIDTH,
    backgroundColor: Colors.light.card,
    borderRadius: BorderRadius.lg,
    overflow: "hidden",
    shadowColor: Colors.light.cardShadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 8,
    elevation: 3,
  },
  image: {
    width: "100%",
    height: CARD_WIDTH - 16,
    backgroundColor: Colors.light.muted,
  },
  labelContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: Spacing.sm + 2,
  },
  label: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.semibold,
    color: Colors.light.textPrimary,
  },
  errorContainer: {
    width: "100%",
    height: CARD_WIDTH - 16,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#fef2f2",
    gap: Spacing.sm,
  },
  errorText: {
    fontSize: FontSize.xs,
    color: Colors.light.error,
    textAlign: "center",
    paddingHorizontal: Spacing.sm,
  },
  processingBadge: {
    backgroundColor: Colors.light.muted,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    borderRadius: BorderRadius.sm,
  },
  processingText: {
    fontSize: 10,
    color: Colors.light.textMuted,
    fontWeight: FontWeight.medium,
  },
});
