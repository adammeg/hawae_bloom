import { randomUUID } from "expo-crypto";
import { File, Directory, Paths } from "expo-file-system";
import * as Sharing from "expo-sharing";
import { Platform } from "react-native";
import { OPENED_FOLDER } from "@/src/lib/cached-files";
import { getHealthValue, removeHealthValue, setHealthValue } from "@/src/lib/health-store";
import type { PatientAttachment } from "@/src/types/patient";

/**
 * Documents she adds to her record. The content goes into the encrypted
 * database, like her other health data: the copy left by the picker sits in a
 * cache the system may empty at any time, and is not encrypted.
 */
export const MAX_ATTACHMENT_BYTES = 8 * 1024 * 1024;
const PREFIX = "health:";

export class AttachmentTooLargeError extends Error {}
export class AttachmentMissingError extends Error {}

const storageKey = (uri: string) => (uri.startsWith(PREFIX) ? uri.slice(PREFIX.length) : null);

/** Name safe for a file, with its extension. */
export const safeFileName = (name: string) => name.replace(/[^\p{L}\p{N}._ -]/gu, "_").slice(-120) || "document";

export async function storeAttachment(file: {
  name: string;
  uri: string;
  mimeType?: string;
}): Promise<Omit<PatientAttachment, "id" | "addedAt">> {
  // The web preview has no encrypted store: only the link of this session is kept.
  if (Platform.OS === "web") return { name: file.name, uri: file.uri, mimeType: file.mimeType };
  const picked = new File(file.uri);
  if ((picked.size ?? 0) > MAX_ATTACHMENT_BYTES) {
    picked.delete();
    throw new AttachmentTooLargeError();
  }
  const key = `hawae-attachment-${randomUUID()}`;
  await setHealthValue(key, await picked.base64());
  picked.delete();
  return { name: file.name, uri: `${PREFIX}${key}`, mimeType: file.mimeType };
}

/** Opens the system sheet: view, print or send with the app of her choice. */
export async function openAttachment(item: PatientAttachment): Promise<void> {
  if (Platform.OS === "web") {
    window.open(item.uri, "_blank");
    return;
  }
  const key = storageKey(item.uri);
  let uri = item.uri;
  if (key) {
    const content = await getHealthValue(key);
    if (content === null) throw new AttachmentMissingError();
    const folder = new Directory(Paths.cache, OPENED_FOLDER);
    if (folder.exists) folder.delete();
    folder.create();
    const copy = new File(folder, safeFileName(item.name));
    copy.write(content, { encoding: "base64" });
    uri = copy.uri;
  } else if (!new File(uri).exists) throw new AttachmentMissingError(); // Added before 24/12/2026, cache emptied since.
  await Sharing.shareAsync(uri, { mimeType: item.mimeType, dialogTitle: item.name });
}

export async function deleteAttachmentFile(item: PatientAttachment): Promise<void> {
  if (Platform.OS === "web") return;
  const key = storageKey(item.uri);
  if (key) return removeHealthValue(key);
  const file = new File(item.uri);
  if (file.exists) file.delete();
}
