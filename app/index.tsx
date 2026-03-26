import { Button } from "@/components/Button";
import { ImageSourceModal } from "@/components/ImageSourceModal";
import { StylePicker } from "@/components/StylePicker";
import { BorderRadius, Colors, FontSize, FontWeight, Spacing } from "@/constants/Colors";
import { STYLE_PRESETS } from "@/constants/Styles";
import { HistoryItem, useHistory } from "@/hooks/useHistory";
import { useImagePicker } from "@/hooks/useImagePicker";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import React, { useCallback, useState } from "react";
import {
  FlatList,
  Image,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from "react-native";
import Animated, { FadeIn, FadeInDown } from "react-native-reanimated";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";

export default function HomeScreen() {
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const { image, pickFromGallery, takePhoto, clearImage } = useImagePicker();
  const { history, loaded } = useHistory();
  const [selectedStyles, setSelectedStyles] = useState<Set<string>>(
    new Set(STYLE_PRESETS.map((s) => s.id))
  );
  const [showPicker, setShowPicker] = useState(false);

  const hasHistory = loaded && history.length > 0;
  const screenPadding = width > 400 ? Spacing.xl : Spacing.lg;

  const toggleStyle = useCallback((id: string) => {
    setSelectedStyles((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        if (next.size > 1) next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }, []);

  const handleGenerate = useCallback(async () => {
    if (!image) return;

    const selectedStyleIds = Array.from(selectedStyles).join(",");
    router.push({
      pathname: "/results" as any,
      params: {
        imageUri: image.uri,
        styles: selectedStyleIds,
        isNew: "true"
      }
    } as any);
  }, [image, selectedStyles]);

  const handleHistoryPress = useCallback((item: HistoryItem) => {
    router.push({
      pathname: "/results" as any,
      params: {
        imageUri: item.originalUri,
        historyId: item.id
      }
    } as any);
  }, []);

  const formatTime = (ts: number) => {
    const d = new Date(ts);
    const now = new Date();
    const diff = now.getTime() - d.getTime();
    if (diff < 60000) return "Just now";
    if (diff < 3600000) return `${Math.floor(diff / 60000)}m`;
    if (diff < 86400000) return `${Math.floor(diff / 3600000)}h`;
    return d.toLocaleDateString();
  };

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.light.background} />

      <View style={[styles.header, { paddingTop: insets.top + Spacing.sm }]}>
        <Text style={styles.headerTitle}>AI Clipart</Text>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.content,
          { paddingHorizontal: screenPadding, paddingBottom: insets.bottom + Spacing.xxl },
        ]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {!image ? (
          <>
            <Animated.View
              entering={FadeInDown.delay(100).duration(500)}
              style={[styles.uploadSection, { minHeight: 280 }]}
            >
              <TouchableOpacity
                style={styles.uploadArea}
                onPress={() => setShowPicker(true)}
                activeOpacity={0.7}
              >
                <View style={styles.uploadIconWrapper}>
                  <Ionicons name="add-circle-outline" size={48} color={Colors.light.primaryDark} />
                </View>
                <Text style={styles.uploadTitle}>Select Photo</Text>
                <Text style={styles.uploadHint}>Choose from camera or gallery</Text>
              </TouchableOpacity>
            </Animated.View>

            {hasHistory && (
              <Animated.View entering={FadeIn.duration(400)} style={styles.historySection}>
                <Text style={styles.sectionLabel}>Recent</Text>
                <FlatList
                  data={history}
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  keyExtractor={(item) => item.id}
                  contentContainerStyle={styles.historyList}
                  renderItem={({ item }) => {
                    const firstResult = item.results?.[0];
                    const displayUri = firstResult?.base64
                      ? `data:image/png;base64,${firstResult.base64}`
                      : firstResult?.outputUri || item.originalUri;
                    return (
                      <TouchableOpacity
                        style={styles.historyCard}
                        onPress={() => handleHistoryPress(item)}
                        activeOpacity={0.7}
                      >
                        <Image source={{ uri: displayUri }} style={styles.historyImage} />
                        <View style={styles.historyInfo}>
                          <Text style={styles.historyTime}>{formatTime(item.timestamp)}</Text>
                        </View>
                      </TouchableOpacity>
                    );
                  }}
                />
              </Animated.View>
            )}

            {!hasHistory && (
              <Animated.View entering={FadeIn.delay(300).duration(400)} style={styles.emptyTip}>
                <Ionicons name="images-outline" size={20} color={Colors.light.textMuted} />
                <Text style={styles.emptyTipText}>
                  Your recent edits will appear here
                </Text>
              </Animated.View>
            )}
          </>
        ) : (
          <>
            <Animated.View entering={FadeIn.duration(300)} style={styles.previewContainer}>
              <View style={styles.previewImageWrapper}>
                <Image
                  source={{ uri: image.uri }}
                  style={styles.previewImage}
                  resizeMode="cover"
                />
                <TouchableOpacity style={styles.removeBtn} onPress={clearImage} activeOpacity={0.7}>
                  <Ionicons name="close" size={18} color="#fff" />
                </TouchableOpacity>
              </View>
            </Animated.View>

            <Animated.View entering={FadeInDown.delay(100).duration(400)}>
              <StylePicker
                styles_list={STYLE_PRESETS}
                selectedIds={selectedStyles}
                onToggle={toggleStyle}
              />
            </Animated.View>

            <Animated.View entering={FadeInDown.delay(200).duration(400)} style={styles.generateBtn}>
              <Button
                title="Generate Clipart"
                onPress={handleGenerate}
                variant="primary"
                size="lg"
                fullWidth
                icon={<Ionicons name="sparkles" size={18} color="#fff" />}
              />
            </Animated.View>
          </>
        )}
      </ScrollView>

      <ImageSourceModal
        visible={showPicker}
        onClose={() => setShowPicker(false)}
        onCamera={takePhoto}
        onGallery={pickFromGallery}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: Colors.light.background,
  },
  header: {
    paddingHorizontal: Spacing.xl,
    paddingBottom: Spacing.md,
  },
  headerTitle: {
    fontSize: FontSize.xxl,
    fontWeight: FontWeight.bold,
    color: Colors.light.textPrimary,
    letterSpacing: -0.3,
  },
  scroll: {
    flex: 1,
  },
  content: {
    gap: Spacing.xxl,
    alignItems: "stretch",
  },
  uploadSection: {
    width: "100%",
    justifyContent: "center",
  },
  uploadArea: {
    width: "100%",
    paddingVertical: Spacing.xxxl,
    borderRadius: BorderRadius.xl,
    borderWidth: 1.5,
    borderColor: Colors.light.border,
    backgroundColor: Colors.light.card,
    alignItems: "center",
    justifyContent: "center",
    gap: Spacing.md,
    shadowColor: Colors.light.cardShadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 8,
    elevation: 2,
  },
  uploadIconWrapper: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "#ecfdf5",
    alignItems: "center",
    justifyContent: "center",
  },
  uploadTitle: {
    fontSize: FontSize.lg,
    fontWeight: FontWeight.semibold,
    color: Colors.light.textPrimary,
    marginTop: Spacing.xs,
  },
  uploadHint: {
    fontSize: FontSize.sm,
    color: Colors.light.textMuted,
  },
  historySection: {
    gap: Spacing.sm,
  },
  sectionLabel: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.semibold,
    color: Colors.light.textMuted,
    textTransform: "uppercase",
    letterSpacing: 0.8,
  },
  historyList: {
    gap: Spacing.md,
    paddingVertical: Spacing.xs,
  },
  historyCard: {
    width: 100,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.light.card,
    overflow: "hidden",
    shadowColor: Colors.light.cardShadow,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 1,
    shadowRadius: 4,
    elevation: 1,
  },
  historyImage: {
    width: "100%",
    height: 80,
    backgroundColor: Colors.light.muted,
  },
  historyInfo: {
    padding: Spacing.xs,
  },
  historyTime: {
    fontSize: 10,
    color: Colors.light.textMuted,
    textAlign: "center",
  },
  emptyTip: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: Spacing.sm,
    paddingVertical: Spacing.lg,
  },
  emptyTipText: {
    fontSize: FontSize.sm,
    color: Colors.light.textMuted,
  },
  previewContainer: {
    width: "100%",
  },
  previewImageWrapper: {
    width: "100%",
    height: 280,
    borderRadius: BorderRadius.xl,
    overflow: "hidden",
    backgroundColor: Colors.light.muted,
    position: "relative",
  },
  previewImage: {
    width: "100%",
    height: "100%",
  },
  removeBtn: {
    position: "absolute",
    top: Spacing.md,
    right: Spacing.md,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "rgba(0,0,0,0.5)",
    alignItems: "center",
    justifyContent: "center",
  },
  generateBtn: {
    marginTop: Spacing.sm,
  },
});
