import { useCallback } from "react";
import { Paths, File } from "expo-file-system";
import * as MediaLibrary from "expo-media-library";
import * as Sharing from "expo-sharing";
import { Alert } from "react-native";

export function useFileActions() {
  const downloadImage = useCallback(async (base64: string, filename: string) => {
    try {
      const permission = await MediaLibrary.requestPermissionsAsync();
      if (!permission.granted) {
        Alert.alert("Permission Required", "Media library access is needed to save images.");
        return false;
      }

      const file = new File(Paths.cache, `${filename}.png`);
      file.write(base64, { encoding: "base64" });

      const asset = await MediaLibrary.createAssetAsync(file.uri);
      await MediaLibrary.createAlbumAsync("AIClipart", asset, false);

      Alert.alert("Saved", "Image saved to your gallery!");
      return true;
    } catch (error) {
      console.error("Download error:", error);
      Alert.alert("Error", "Failed to save image");
      return false;
    }
  }, []);

  const shareImage = useCallback(async (base64: string) => {
    try {
      const isAvailable = await Sharing.isAvailableAsync();
      if (!isAvailable) {
        Alert.alert("Unavailable", "Sharing is not available on this device");
        return;
      }

      const file = new File(Paths.cache, "shared_clipart.png");
      file.write(base64, { encoding: "base64" });

      await Sharing.shareAsync(file.uri, {
        mimeType: "image/png",
        dialogTitle: "Share your clipart",
      });
    } catch (error) {
      console.error("Share error:", error);
      Alert.alert("Error", "Failed to share image");
    }
  }, []);

  return { downloadImage, shareImage };
}
