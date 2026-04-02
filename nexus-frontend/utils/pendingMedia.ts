export type PendingMediaPayload = {
  content?: string;
  messageType: "audio" | "video" | "image" | "file";
  media: {
    kind: "audio" | "video" | "image" | "file";
    name: string;
    mimeType: string;
    dataUrl: string;
    sizeBytes?: number;
    durationMs?: number;
  };
};

export const PENDING_MEDIA_KEY = "pf_pending_media";

export function readFileAsDataUrl(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result ?? ""));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

export async function buildPendingMedia(
  file: File,
  kind: PendingMediaPayload["media"]["kind"],
  content?: string,
): Promise<PendingMediaPayload> {
  const dataUrl = await readFileAsDataUrl(file);
  return {
    content,
    messageType: kind,
    media: {
      kind,
      name: file.name,
      mimeType: file.type || "application/octet-stream",
      dataUrl,
      sizeBytes: file.size,
    },
  };
}

export function savePendingMedia(payload: PendingMediaPayload) {
  if (typeof window === "undefined") {
    return;
  }
  sessionStorage.setItem(PENDING_MEDIA_KEY, JSON.stringify(payload));
}

export function consumePendingMedia(): PendingMediaPayload | null {
  if (typeof window === "undefined") {
    return null;
  }

  const raw = sessionStorage.getItem(PENDING_MEDIA_KEY);
  if (!raw) {
    return null;
  }

  sessionStorage.removeItem(PENDING_MEDIA_KEY);

  try {
    return JSON.parse(raw) as PendingMediaPayload;
  } catch {
    return null;
  }
}
