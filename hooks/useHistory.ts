import { GeneratedImage } from "@/types";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Paths, Directory, File } from "expo-file-system";
import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";

export interface HistoryItem {
  id: string;
  originalUri: string;
  results: GeneratedImage[];
  timestamp: number;
}

const STORAGE_KEY = "clipart_history";
const MAX_HISTORY = 10;
const HISTORY_DIR = "clipart_history";

function getHistoryDir(): Directory {
  const dir = new Directory(Paths.document, HISTORY_DIR);
  if (!dir.exists) {
    dir.create();
  }
  return dir;
}

/** Save base64 images as files, return results with outputUri set and base64 stripped. */
function saveResultImages(historyId: string, results: GeneratedImage[]): GeneratedImage[] {
  const dir = getHistoryDir();
  return results.map((r) => {
    if (!r.base64) return { ...r, base64: undefined };
    const file = new File(dir, `${historyId}_${r.styleId}.png`);
    file.write(r.base64, { encoding: "base64" });
    return { ...r, base64: undefined, outputUri: file.uri };
  });
}

/** Delete all saved image files for a history item. */
function deleteHistoryImages(historyId: string): void {
  try {
    const dir = getHistoryDir();
    for (const child of [...dir.list()]) {
      if (child instanceof File && child.name.startsWith(`${historyId}_`)) {
        child.delete();
      }
    }
  } catch { }
}

export function useHistory() {
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [loaded, setLoaded] = useState(false);

  useFocusEffect(
    useCallback(() => {
      loadHistory();
    }, [])
  );

  const loadHistory = async () => {
    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEY);
      if (raw) {
        setHistory(JSON.parse(raw));
      }
    } catch { }
    setLoaded(true);
  };

  const addToHistory = useCallback(async (originalUri: string, results: GeneratedImage[]) => {
    const id = Date.now().toString();
    // Save images as files and strip base64 to keep AsyncStorage small
    const savedResults = saveResultImages(id, results);
    const item: HistoryItem = {
      id,
      originalUri,
      results: savedResults,
      timestamp: Date.now(),
    };
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    const prev: HistoryItem[] = raw ? JSON.parse(raw) : [];
    const next = [item, ...prev].slice(0, MAX_HISTORY);
    // Clean up images for evicted items
    const evicted = [item, ...prev].slice(MAX_HISTORY);
    for (const old of evicted) {
      deleteHistoryImages(old.id);
    }
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    setHistory(next);
  }, []);

  const getHistoryItem = useCallback((id: string): HistoryItem | undefined => {
    return history.find((h) => h.id === id);
  }, [history]);

  const clearHistory = useCallback(async () => {
    for (const item of history) {
      deleteHistoryImages(item.id);
    }
    setHistory([]);
    await AsyncStorage.removeItem(STORAGE_KEY);
  }, [history]);

  const removeItem = useCallback(async (id: string) => {
    deleteHistoryImages(id);
    setHistory((prev) => {
      const next = prev.filter((h) => h.id !== id);
      AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next)).catch(() => { });
      return next;
    });
  }, []);

  return { history, loaded, addToHistory, getHistoryItem, clearHistory, removeItem };
}
