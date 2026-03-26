import React, { useState } from "react";
import { View, Text, StyleSheet, Dimensions, Image, PanResponder } from "react-native";
import Animated, { FadeIn } from "react-native-reanimated";
import { Colors, BorderRadius, FontSize, FontWeight, Spacing } from "@/constants/Colors";

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const SLIDER_WIDTH = SCREEN_WIDTH - 48;

interface BeforeAfterSliderProps {
  beforeUri: string;
  afterBase64?: string;
  afterUri?: string;
}

export function BeforeAfterSlider({ beforeUri, afterBase64, afterUri }: BeforeAfterSliderProps) {
  const [sliderPosition, setSliderPosition] = useState(SLIDER_WIDTH / 2);

  const getAfterImageUri = () => {
    if (afterUri) return afterUri;
    if (afterBase64) return `data:image/png;base64,${afterBase64}`;
    return "";
  };

  const panResponder = PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onMoveShouldSetPanResponder: () => true,
    onPanResponderMove: (_, gestureState) => {
      const newPosition = Math.max(0, Math.min(SLIDER_WIDTH, gestureState.moveX - 24));
      setSliderPosition(newPosition);
    },
  });

  return (
    <Animated.View entering={FadeIn.duration(500)} style={styles.container}>
      <Text style={styles.title}>Before & After</Text>
      <View style={styles.sliderContainer} {...panResponder.panHandlers}>
        <View style={styles.imageContainer}>
          <Image
            source={{ uri: getAfterImageUri() }}
            style={styles.image}
            resizeMode="cover"
          />
          <View style={[styles.beforeClip, { width: sliderPosition }]}>
            <Image
              source={{ uri: beforeUri }}
              style={styles.image}
              resizeMode="cover"
            />
          </View>
          <View style={[styles.sliderLine, { left: sliderPosition }]}>
            <View style={styles.sliderHandle}>
              <Text style={styles.sliderArrow}></Text>
            </View>
          </View>
        </View>
        <View style={styles.labels}>
          <Text style={styles.label}>Original</Text>
          <Text style={styles.label}>Clipart</Text>
        </View>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: Spacing.md,
  },
  title: {
    fontSize: FontSize.lg,
    fontWeight: FontWeight.semibold,
    color: Colors.light.textPrimary,
  },
  sliderContainer: {
    borderRadius: BorderRadius.lg,
    overflow: "hidden",
    backgroundColor: Colors.light.muted,
  },
  imageContainer: {
    width: SLIDER_WIDTH,
    height: SLIDER_WIDTH,
    position: "relative",
  },
  image: {
    width: "100%",
    height: "100%",
    position: "absolute",
    top: 0,
    left: 0,
  },
  beforeClip: {
    position: "absolute",
    top: 0,
    left: 0,
    height: "100%",
    overflow: "hidden",
  },
  sliderLine: {
    position: "absolute",
    top: 0,
    width: 3,
    height: "100%",
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
  },
  sliderHandle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  sliderArrow: {
    fontSize: 16,
    color: Colors.light.textPrimary,
  },
  labels: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
  },
  label: {
    fontSize: FontSize.xs,
    fontWeight: FontWeight.medium,
    color: Colors.light.textMuted,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
});
