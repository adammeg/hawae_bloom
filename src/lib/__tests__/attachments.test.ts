import {
  AttachmentMissingError,
  AttachmentTooLargeError,
  deleteAttachmentFile,
  MAX_ATTACHMENT_BYTES,
  openAttachment,
  safeFileName,
  storeAttachment,
} from "@/src/lib/attachments";

const mockFiles = new Map<string, { content: string; size: number }>();
const mockStore = new Map<string, string>();
const mockShare = jest.fn((_uri: string, _options?: object) => Promise.resolve());

jest.mock("expo-crypto", () => ({ randomUUID: () => "abc" }));
jest.mock("expo-sharing", () => ({ shareAsync: (uri: string, options: object) => mockShare(uri, options) }));
jest.mock("expo-file-system", () => {
  const join = (parts: (string | { uri: string })[]) =>
    parts.map((part) => (typeof part === "string" ? part : part.uri)).join("/");
  class File {
    uri: string;
    constructor(...parts: (string | { uri: string })[]) {
      this.uri = join(parts);
    }
    get exists() {
      return mockFiles.has(this.uri);
    }
    get size() {
      return mockFiles.get(this.uri)?.size ?? 0;
    }
    base64() {
      return Promise.resolve(mockFiles.get(this.uri)!.content);
    }
    write(content: string) {
      mockFiles.set(this.uri, { content, size: content.length });
    }
    delete() {
      mockFiles.delete(this.uri);
    }
  }
  class Directory {
    uri: string;
    constructor(...parts: string[]) {
      this.uri = join(parts);
    }
    get exists() {
      return [...mockFiles.keys()].some((key) => key.startsWith(this.uri));
    }
    create() {}
    delete() {
      for (const key of mockFiles.keys()) if (key.startsWith(this.uri)) mockFiles.delete(key);
    }
  }
  return { File, Directory, Paths: { cache: "cache" } };
});
jest.mock("@/src/lib/health-store", () => ({
  getHealthValue: (key: string) => Promise.resolve(mockStore.get(key) ?? null),
  setHealthValue: (key: string, value: string) => Promise.resolve(void mockStore.set(key, value)),
  removeHealthValue: (key: string) => Promise.resolve(void mockStore.delete(key)),
}));

const picked = { name: "Bilan/sanguin.pdf", uri: "cache/DocumentPicker/1.pdf", mimeType: "application/pdf" };
beforeEach(() => {
  mockFiles.clear();
  mockStore.clear();
  mockShare.mockClear();
});

describe("documents of the record", () => {
  it("move into the encrypted store, and the picker's copy is deleted", async () => {
    mockFiles.set(picked.uri, { content: "UERG", size: 4 });
    const stored = await storeAttachment(picked);
    expect(stored.uri).toBe("health:hawae-attachment-abc");
    expect(mockStore.get("hawae-attachment-abc")).toBe("UERG");
    expect(mockFiles.size).toBe(0);

    const item = { ...stored, id: "1", addedAt: "2026-12-24T10:00:00.000Z" };
    await openAttachment(item);
    expect(mockShare).toHaveBeenCalledWith("cache/OpenedDocuments/Bilan_sanguin.pdf", expect.anything());
    await openAttachment(item);
    expect(mockFiles.size).toBe(1);

    await deleteAttachmentFile(item);
    expect(mockStore.size).toBe(0);
    await expect(openAttachment(item)).rejects.toBeInstanceOf(AttachmentMissingError);
  });

  it("refuse a file that is too large, and leave no copy", async () => {
    mockFiles.set(picked.uri, { content: "", size: MAX_ATTACHMENT_BYTES + 1 });
    await expect(storeAttachment(picked)).rejects.toBeInstanceOf(AttachmentTooLargeError);
    expect(mockFiles.size + mockStore.size).toBe(0);
  });

  it("say when a document added before is gone", async () => {
    const old = { id: "1", name: "a.pdf", uri: "cache/DocumentPicker/old.pdf", addedAt: "2026-12-01T10:00:00.000Z" };
    await expect(openAttachment(old)).rejects.toBeInstanceOf(AttachmentMissingError);
  });

  it("keep Arabic names readable", () => {
    expect(safeFileName("تحليل دم.pdf")).toBe("تحليل دم.pdf");
  });
});
