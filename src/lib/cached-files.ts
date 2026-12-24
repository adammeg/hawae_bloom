import { Directory, Paths } from "expo-file-system";
import { Platform } from "react-native";

/** Readable copy made to open a document of the record. */
export const OPENED_FOLDER = "OpenedDocuments";
/** Folders where the document picker, the PDF export and the opened documents leave copies, outside the encrypted database. */
const CACHE_FOLDERS = ["DocumentPicker", "Print", OPENED_FOLDER];

/** Deletes the copies of attached documents and exported reports kept on this phone. */
export async function clearCachedFiles(): Promise<void> {
  if (Platform.OS === "web") return;
  for (const name of CACHE_FOLDERS) {
    const folder = new Directory(Paths.cache, name);
    if (folder.exists) folder.delete();
  }
}
