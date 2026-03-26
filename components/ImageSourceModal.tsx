import React from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  useWindowDimensions,
} from "react-native";
import Animated, { SlideInDown } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { Colors, BorderRadius, FontSize, FontWeight, Spacing } from "@/constants/Colors";

interface ImageSourceModalProps {
  visible: boolean;
  onClose: () => void;
  onCamera: () => void;
  onGallery: () => void;
}

export function ImageSourceModal({ visible, onClose, onCamera, onGallery }: ImageSourceModalProps) {
  const { height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  
  const handleCamera = () => {
    onClose();
    setTimeout(onCamera, 250);
  };

  const handleGallery = () => {
    onClose();
    setTimeout(onGallery, 250);
  };

  return (
    <Modal 
      visible={visible} 
      transparent 
      animationType="fade" 
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <TouchableOpacity 
        style={styles.overlay} 
        activeOpacity={1} 
        onPress={onClose}
      >
        <Animated.View 
          entering={SlideInDown.duration(350).springify()} 
          style={[styles.sheet, { height: height * 0.45 }]}
        >
          {/* Drag Handle */}
          <View style={styles.handleContainer}>
            <View style={styles.handle} />
          </View>

          {/* Title */}
          <View style={styles.titleSection}>
            <Text style={styles.title}>Add Photo</Text>
            <Text style={styles.subtitle}>Choose how to add your image</Text>
          </View>

          {/* Options */}
          <View style={styles.optionsContainer}>
            <TouchableOpacity 
              style={styles.option} 
              onPress={handleCamera} 
              activeOpacity={0.7}
            >
              <View style={[styles.optionIcon, { backgroundColor: "#fef3c7" }]}>
                <Ionicons name="camera" size={24} color="#f59e0b" />
              </View>
              <View style={styles.optionContent}>
                <Text style={styles.optionTitle}>Take Photo</Text>
                <Text style={styles.optionDesc}>Capture a new photo with camera</Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color={Colors.light.textMuted} />
            </TouchableOpacity>

            <TouchableOpacity 
              style={styles.option} 
              onPress={handleGallery} 
              activeOpacity={0.7}
            >
              <View style={[styles.optionIcon, { backgroundColor: "#ecfdf5" }]}>
                <Ionicons name="images" size={24} color="#10b981" />
              </View>
              <View style={styles.optionContent}>
                <Text style={styles.optionTitle}>Choose from Gallery</Text>
                <Text style={styles.optionDesc}>Select an existing photo</Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color={Colors.light.textMuted} />
            </TouchableOpacity>
          </View>

          {/* Cancel Button */}
          <TouchableOpacity 
            style={[styles.cancelBtn, { marginBottom: insets.bottom + Spacing.md }]} 
            onPress={onClose} 
            activeOpacity={0.7}
          >
            <Text style={styles.cancelText}>Cancel</Text>
          </TouchableOpacity>
        </Animated.View>
      </TouchableOpacity>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "flex-end",
  },
  sheet: {
    backgroundColor: Colors.light.card,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.sm,
    paddingBottom: Spacing.sm,
  },
  handleContainer: {
    alignItems: "center",
    paddingVertical: Spacing.sm,
  },
  handle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: "#d1d5db",
  },
  titleSection: {
    paddingVertical: Spacing.lg,
    alignItems: "center",
  },
  title: {
    fontSize: FontSize.xl,
    fontWeight: FontWeight.bold,
    color: Colors.light.textPrimary,
  },
  subtitle: {
    fontSize: FontSize.sm,
    color: Colors.light.textMuted,
    marginTop: Spacing.xs,
  },
  optionsContainer: {
    gap: Spacing.md,
    paddingTop: Spacing.sm,
  },
  option: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.lg,
    backgroundColor: Colors.light.background,
    borderRadius: BorderRadius.lg,
    gap: Spacing.lg,
  },
  optionIcon: {
    width: 52,
    height: 52,
    borderRadius: BorderRadius.md,
    alignItems: "center",
    justifyContent: "center",
  },
  optionContent: {
    flex: 1,
  },
  optionTitle: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.semibold,
    color: Colors.light.textPrimary,
    marginBottom: 2,
  },
  optionDesc: {
    fontSize: FontSize.xs,
    color: Colors.light.textMuted,
  },
  cancelBtn: {
    marginTop: Spacing.md,
    alignItems: "center",
    paddingVertical: Spacing.md,
    backgroundColor: "#f3f4f6",
    borderRadius: BorderRadius.full,
  },
  cancelText: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.semibold,
    color: Colors.light.textSecondary,
  },
});
