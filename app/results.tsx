import React, { useEffect, useState, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  StatusBar,
  Modal,
  Image,
  Dimensions,
  TouchableOpacity,
} from "react-native";
import Animated, { FadeIn } from "react-native-reanimated";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import { Colors, BorderRadius, FontSize, FontWeight, Spacing } from "@/constants/Colors";
import { Button } from "@/components/Button";
import { StyleCard } from "@/components/StyleCard";
import { SkeletonGrid } from "@/components/SkeletonCard";
import { BeforeAfterSlider } from "@/components/BeforeAfterSlider";
import { useImageGeneration } from "@/hooks/useImageGeneration";
import { useFileActions } from "@/hooks/useFileActions";
import { useHistory } from "@/hooks/useHistory";
import { GeneratedImage } from "@/types";
import { STYLE_PRESETS } from "@/constants/Styles";

const { width: SCREEN_WIDTH } = Dimensions.get("window");

export default function ResultsScreen() {
  const params = useLocalSearchParams<{ imageUri: string; styles?: string; historyId?: string; isNew?: string }>();
  const imageUri = params.imageUri || "";
  const stylesParam = params.styles || "";
  const historyId = params.historyId;
  const isNew = params.isNew === "true";
  const insets = useSafeAreaInsets();
  const { results, status, error, generate, retry, setResults } = useImageGeneration();
  const { getHistoryItem, addToHistory, loaded } = useHistory();
  const { downloadImage, shareImage } = useFileActions();
  const [viewerImage, setViewerImage] = useState<GeneratedImage | null>(null);
  const [showBeforeAfter, setShowBeforeAfter] = useState(false);

  const isProcessing = status === "uploading" || status === "processing";
  const isDone = status === "success" || status === "error";

  useEffect(() => {
    if (isNew && isDone && results.length > 0 && imageUri) {
      addToHistory(imageUri, results);
    }
  }, [isNew, isDone, results, imageUri, addToHistory]);

  const getSelectedStyles = useCallback(() => {
    if (stylesParam) {
      const ids = stylesParam.split(",");
      return STYLE_PRESETS.filter((s) => ids.includes(s.id));
    }
    return STYLE_PRESETS;
  }, [stylesParam]);

  const hasStartedRef = React.useRef(false);

  useEffect(() => {
    if (historyId && !isNew) {
      const historyItem = getHistoryItem(historyId);
      if (historyItem?.results && historyItem.results.length > 0) {
        setResults(historyItem.results);
        return;
      }
    }

    if (imageUri && isNew && !hasStartedRef.current) {
      hasStartedRef.current = true;
      generate(imageUri, getSelectedStyles());
    }
  }, [loaded, getHistoryItem]);

  const handleCardPress = useCallback((result: GeneratedImage) => {
    setViewerImage(result);
  }, []);

  const handleDownload = useCallback(async () => {
    if (!viewerImage || !viewerImage.base64) return;
    await downloadImage(viewerImage.base64, `clipart_${viewerImage.styleId}`);
  }, [viewerImage, downloadImage]);

  const handleShare = useCallback(async () => {
    if (!viewerImage || !viewerImage.base64) return;
    await shareImage(viewerImage.base64);
  }, [viewerImage, shareImage]);

  const handleRetry = useCallback(async () => {
    if (imageUri) {
      await retry(imageUri, getSelectedStyles());
    }
  }, [imageUri, retry, getSelectedStyles]);

  const handleGoBack = useCallback(() => {
    router.back();
  }, []);

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" backgroundColor={Colors.light.background} />

      <View style={[styles.header, { paddingTop: insets.top + Spacing.sm }]}>
        <TouchableOpacity onPress={handleGoBack} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={22} color={Colors.light.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>
          {isDone ? "Your Clipart" : "Generating"}
        </Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + Spacing.xxl }]}
        showsVerticalScrollIndicator={false}
      >
        {isProcessing && (
          <Animated.View entering={FadeIn.duration(400)} style={styles.section}>
            <Text style={styles.sectionTitle}>Creating your clipart</Text>
            <SkeletonGrid count={STYLE_PRESETS.length} />
          </Animated.View>
        )}

        {isDone && (
          <Animated.View entering={FadeIn.duration(400)} style={styles.section}>
            <View style={styles.resultsHeader}>
              <Text style={styles.sectionTitle}>Your Clipart</Text>
              <TouchableOpacity onPress={handleRetry} style={styles.retryBtn}>
                <Ionicons name="refresh-outline" size={16} color={Colors.light.textSecondary} />
                <Text style={styles.retryBtnText}>Retry</Text>
              </TouchableOpacity>
            </View>

            {error && (
              <Animated.View entering={FadeIn.duration(300)} style={styles.errorBanner}>
                <Ionicons name="warning-outline" size={18} color={Colors.light.warning} />
                <Text style={styles.errorText}>{error}</Text>
              </Animated.View>
            )}

            <View style={styles.grid}>
              {results.map((result, index) => (
                <StyleCard
                  key={result.styleId}
                  result={result}
                  index={index}
                  onPress={handleCardPress}
                />
              ))}
            </View>

            <TouchableOpacity
              style={styles.compareBtn}
              onPress={() => setShowBeforeAfter(true)}
              activeOpacity={0.7}
            >
              <Ionicons name="git-compare-outline" size={18} color={Colors.light.primaryDark} />
              <Text style={styles.compareText}>Compare Before & After</Text>
            </TouchableOpacity>
          </Animated.View>
        )}
      </ScrollView>

      <Modal
        visible={viewerImage !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setViewerImage(null)}
      >
        <View style={styles.modalOverlay}>
          <Animated.View entering={FadeIn.duration(300)} style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{viewerImage?.styleName}</Text>
              <TouchableOpacity onPress={() => setViewerImage(null)} style={styles.modalClose}>
                <Ionicons name="close" size={22} color={Colors.light.textPrimary} />
              </TouchableOpacity>
            </View>
            {viewerImage && (
              <Image
                source={{ uri: getImageUri(viewerImage) }}
                style={styles.modalImage}
                resizeMode="contain"
              />
            )}
            <View style={styles.modalActions}>
              <Button
                title="Download"
                onPress={handleDownload}
                variant="primary"
                size="md"
                icon={<Ionicons name="download-outline" size={18} color="#fff" />}
              />
              <Button
                title="Share"
                onPress={handleShare}
                variant="outline"
                size="md"
                icon={<Ionicons name="share-outline" size={18} color={Colors.light.textPrimary} />}
              />
            </View>
          </Animated.View>
        </View>
      </Modal>

      <Modal visible={showBeforeAfter} animationType="slide" onRequestClose={() => setShowBeforeAfter(false)}>
        <SafeAreaView style={styles.baSafe}>
          <View style={styles.baHeader}>
            <Text style={styles.headerTitle}>Compare</Text>
            <TouchableOpacity onPress={() => setShowBeforeAfter(false)} style={styles.modalClose}>
              <Ionicons name="close" size={22} color={Colors.light.textPrimary} />
            </TouchableOpacity>
          </View>
          <View style={styles.baContent}>
            {imageUri && results[0]?.base64 && (
              <BeforeAfterSlider beforeUri={imageUri} afterBase64={results[0].base64} />
            )}
          </View>
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

function getImageUri(result: GeneratedImage): string {
  if (result.base64) return `data:image/png;base64,${result.base64}`;
  if (result.outputUri) return result.outputUri;
  return "";
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: Colors.light.background,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.light.border,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.light.secondary,
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: {
    fontSize: FontSize.lg,
    fontWeight: FontWeight.semibold,
    color: Colors.light.textPrimary,
  },
  scroll: {
    flex: 1,
  },
  content: {
    padding: Spacing.xl,
  },
  section: {
    gap: Spacing.lg,
  },
  sectionTitle: {
    fontSize: FontSize.xl,
    fontWeight: FontWeight.semibold,
    color: Colors.light.textPrimary,
  },
  resultsHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  retryBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.light.secondary,
  },
  retryBtnText: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.medium,
    color: Colors.light.textSecondary,
  },
  errorBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
    backgroundColor: "#fffbeb",
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: "#fde68a",
  },
  errorText: {
    flex: 1,
    fontSize: FontSize.sm,
    color: "#92400e",
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    gap: 12,
  },
  compareBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: Spacing.sm,
    paddingVertical: Spacing.lg,
    backgroundColor: "#ecfdf5",
    borderRadius: BorderRadius.lg,
    marginTop: Spacing.md,
  },
  compareText: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.semibold,
    color: Colors.light.primaryDark,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.6)",
    justifyContent: "center",
    alignItems: "center",
    padding: Spacing.xxl,
  },
  modalContent: {
    width: "100%",
    backgroundColor: Colors.light.card,
    borderRadius: BorderRadius.xl,
    overflow: "hidden",
  },
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: Spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: Colors.light.border,
  },
  modalTitle: {
    fontSize: FontSize.lg,
    fontWeight: FontWeight.semibold,
    color: Colors.light.textPrimary,
  },
  modalClose: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.light.secondary,
    alignItems: "center",
    justifyContent: "center",
  },
  modalImage: {
    width: "100%",
    height: SCREEN_WIDTH - 48,
    backgroundColor: Colors.light.muted,
  },
  modalActions: {
    flexDirection: "row",
    gap: Spacing.md,
    padding: Spacing.lg,
    borderTopWidth: 1,
    borderTopColor: Colors.light.border,
  },
  baSafe: {
    flex: 1,
    backgroundColor: Colors.light.background,
  },
  baHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.light.border,
  },
  baContent: {
    flex: 1,
    padding: Spacing.xl,
  },
});
