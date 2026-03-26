import React from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Colors, BorderRadius, FontSize, FontWeight, Spacing } from "@/constants/Colors";
import { StylePreset } from "@/types";

interface StylePickerProps {
  styles_list: StylePreset[];
  selectedIds: Set<string>;
  onToggle: (id: string) => void;
}

export function StylePicker({ styles_list, selectedIds, onToggle }: StylePickerProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Styles</Text>
      <View style={styles.chipContainer}>
        {styles_list.map((style) => {
          const isSelected = selectedIds.has(style.id);
          return (
            <TouchableOpacity
              key={style.id}
              style={[
                styles.chip,
                isSelected ? styles.chipSelected : styles.chipUnselected
              ]}
              onPress={() => onToggle(style.id)}
              activeOpacity={0.7}
            >
              <Ionicons
                name={style.icon as any}
                size={14}
                color={isSelected ? "#fff" : Colors.light.textMuted}
              />
              <Text style={[styles.chipText, isSelected && styles.chipTextSelected]}>
                {style.name}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: Spacing.sm,
  },
  title: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.semibold,
    color: Colors.light.textMuted,
    textTransform: "uppercase",
    letterSpacing: 0.8,
  },
  chipContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.sm,
  },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
  },
  chipSelected: {
    backgroundColor: Colors.light.primaryDark,
    borderColor: Colors.light.primaryDark,
  },
  chipUnselected: {
    backgroundColor: "#f9fafb",
    borderColor: "#e5e7eb",
  },
  chipText: {
    fontSize: FontSize.xs,
    fontWeight: FontWeight.medium,
    color: Colors.light.textMuted,
  },
  chipTextSelected: {
    color: "#fff",
  },
});
