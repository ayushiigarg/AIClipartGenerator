import { useState, useCallback } from "react";
import * as ImagePicker from "expo-image-picker";
import { Alert } from "react-native";
import { ImageSource } from "@/types";

export function useImagePicker() {
  const [image, setImage] = useState<ImageSource | null>(null);

  const requestPermissions = useCallback(async () => {
    const cameraResult = await ImagePicker.requestCameraPermissionsAsync();
    const mediaResult = await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!cameraResult.granted || !mediaResult.granted) {
      Alert.alert(
        "Permissions Required",
        "Camera and gallery permissions are needed to use this feature."
      );
      return false;
    }
    return true;
  }, []);

  const pickFromGallery = useCallback(async () => {
    const hasPermission = await requestPermissions();
    if (!hasPermission) return;

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"] as any,
      allowsEditing: false,
      quality: 0.9,
      base64: false,
    });

    if (!result.canceled && result.assets[0]) {
      const asset = result.assets[0];
      setImage({
        uri: asset.uri,
        width: asset.width,
        height: asset.height,
        type: (asset.type as string) ?? "image",
        fileSize: asset.fileSize,
      });
    }
  }, [requestPermissions]);

  const takePhoto = useCallback(async () => {
    const hasPermission = await requestPermissions();
    if (!hasPermission) return;

    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ["images"] as any,
      allowsEditing: false,
      quality: 0.9,
      base64: false,
    });

    if (!result.canceled && result.assets[0]) {
      const asset = result.assets[0];
      setImage({
        uri: asset.uri,
        width: asset.width,
        height: asset.height,
        type: (asset.type as string) ?? "image",
        fileSize: asset.fileSize,
      });
    }
  }, [requestPermissions]);

  const clearImage = useCallback(() => {
    setImage(null);
  }, []);

  return { image, pickFromGallery, takePhoto, clearImage };
}
