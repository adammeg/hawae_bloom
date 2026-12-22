import { Directory, Paths } from "expo-file-system";
import { Platform } from "react-native";

/** Folders where the document picker and the PDF export leave copies, outside the encrypted database. */
const CACHE_FOLDERS = ["DocumentPicker", "Print"];

/** Deletes the copies of attached documents and exported reports kept on this phone. */
export async function clearCachedFiles(): Promise<void> {
  if (Platform.OS === "web") return;
  for (const name of CACHE_FOLDERS) {
    const folder = new Directory(Paths.cache, name);
    if (folder.exists) folder.delete();
  }
}
