import {
  DRIVE_ROOT_FOLDER_ID,
  type DriveFolderTrack,
  type DrivePortfolioPayload,
  type DriveWorkItem,
  type WorkKind,
} from "./portfolio-config";

const GATEWAY_URL = "https://connector-gateway.lovable.dev/google_drive/drive/v3";
const FOLDER_MIME = "application/vnd.google-apps.folder";
const FILE_ID_PATTERN = /^[a-zA-Z0-9_-]{10,80}$/;

interface RawDriveFile {
  id: string;
  name: string;
  mimeType: string;
  size?: string;
  parents?: string[];
  webViewLink?: string;
  thumbnailLink?: string;
  modifiedTime?: string;
}

function getGatewayHeaders(): Record<string, string> {
  const lovableKey = process.env["LOVABLE_API_KEY"];
  const driveKey = process.env["GOOGLE_DRIVE_API_KEY"];
  if (!lovableKey || !driveKey) {
    throw new Error("Google Drive connector credentials are not configured.");
  }
  return {
    Authorization: `Bearer ${lovableKey}`,
    "X-Connection-Api-Key": driveKey,
  };
}

async function listFilesByQuery(q: string): Promise<RawDriveFile[]> {
  const params = new URLSearchParams({
    q,
    fields: "files(id,name,mimeType,size,parents,webViewLink,thumbnailLink,modifiedTime)",
    pageSize: "200",
    orderBy: "name",
    supportsAllDrives: "true",
    includeItemsFromAllDrives: "true",
  });

  const response = await fetch(`${GATEWAY_URL}/files?${params.toString()}`, {
    headers: getGatewayHeaders(),
  });
  if (!response.ok) {
    const errorBody = await response.text();
    console.error(`Drive gateway error [${response.status}]: ${errorBody}`);
    throw new Error(`Drive request failed [${response.status}]: ${errorBody}`);
  }
  const payload = (await response.json()) as { files?: RawDriveFile[] };
  return payload.files ?? [];
}

function parseFolderOrder(name: string): { order: number; cleanName: string } {
  const match = name.match(/^(\d+)\s*[.\-–]\s*(.+)$/);
  if (!match) return { order: 999, cleanName: name.trim() };
  return {
    order: Number.parseInt(match[1] ?? "999", 10),
    cleanName: (match[2] ?? name).trim(),
  };
}

function classifyFile(mimeType: string, name: string): { kind: WorkKind; label: string } {
  if (mimeType.startsWith("image/")) return { kind: "image", label: "صورة" };
  if (mimeType.startsWith("video/")) return { kind: "video", label: "فيديو" };
  if (mimeType === "application/pdf") return { kind: "pdf", label: "ملف PDF" };
  if (mimeType === "text/html" || name.toLowerCase().endsWith(".html")) {
    return { kind: "html", label: "صفحة تفاعلية" };
  }
  if (
    mimeType === "application/vnd.google-apps.presentation" ||
    mimeType.includes("presentation") ||
    name.toLowerCase().endsWith(".pptx")
  ) {
    return { kind: "presentation", label: "عرض تقديمي" };
  }
  if (mimeType === "application/vnd.google-apps.document" || mimeType.includes("wordprocessing")) {
    return { kind: "document", label: "مستند عمل" };
  }
  return { kind: "other", label: "ملف" };
}

function cleanDisplayTitle(name: string): string {
  return name
    .replace(/\.(mp4|mov|webm|pdf|pptx|ppt|docx|doc|html|htm|png|jpg|jpeg|webp)$/i, "")
    .replace(/\s*\(\d+\)\s*$/, "")
    .replace(/_/g, " ")
    .trim();
}

function formatFileSize(sizeStr?: string): string | null {
  if (!sizeStr) return null;
  const bytes = Number.parseInt(sizeStr, 10);
  if (!Number.isFinite(bytes) || bytes <= 0) return null;
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

function formatArabicDate(iso?: string): string {
  if (!iso) return "٢٠٢٦";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "٢٠٢٦";
  return new Intl.DateTimeFormat("ar-EG", {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(date);
}

function toArabicNumber(n: number): string {
  return n.toLocaleString("ar-EG", { minimumIntegerDigits: 2, useGrouping: false });
}

export async function loadPortfolioFromDrive(): Promise<DrivePortfolioPayload> {
  try {
    const topEntries = await listFilesByQuery(
      `'${DRIVE_ROOT_FOLDER_ID}' in parents and trashed = false`,
    );

    const folderEntries = topEntries
      .filter((item) => item.mimeType === FOLDER_MIME)
      .map((item) => {
        const parsed = parseFolderOrder(item.name);
        return {
          id: item.id,
          order: parsed.order,
          name: item.name,
          cleanName: parsed.cleanName,
          webViewLink: item.webViewLink ?? `https://drive.google.com/drive/folders/${item.id}`,
          itemCount: 0,
        };
      })
      .sort((a, b) => a.order - b.order);

    const folderById = new Map<string, DriveFolderTrack>(folderEntries.map((f) => [f.id, f]));
    const rawWorks: Array<{ file: RawDriveFile; track: DriveFolderTrack; subfolderName: string | null }> = [];

    if (folderEntries.length > 0) {
      const parentClause = folderEntries.map((f) => `'${f.id}' in parents`).join(" or ");
      const levelOneItems = await listFilesByQuery(`(${parentClause}) and trashed = false`);
      const nestedFolders: Array<{ folder: RawDriveFile; track: DriveFolderTrack }> = [];

      for (const item of levelOneItems) {
        const parentId = item.parents?.[0];
        const track = parentId ? folderById.get(parentId) : undefined;
        if (!track) continue;
        if (item.mimeType === FOLDER_MIME) {
          nestedFolders.push({ folder: item, track });
        } else {
          rawWorks.push({ file: item, track, subfolderName: null });
        }
      }

      if (nestedFolders.length > 0) {
        const nestedMap = new Map(nestedFolders.map((entry) => [entry.folder.id, entry]));
        const nestedClause = nestedFolders.map((n) => `'${n.folder.id}' in parents`).join(" or ");
        const levelTwoItems = await listFilesByQuery(`(${nestedClause}) and trashed = false`);
        for (const item of levelTwoItems) {
          if (item.mimeType === FOLDER_MIME) continue;
          const parentId = item.parents?.[0];
          const nested = parentId ? nestedMap.get(parentId) : undefined;
          if (!nested) continue;
          rawWorks.push({ file: item, track: nested.track, subfolderName: nested.folder.name });
        }
      }
    }

    // Also include any direct files placed at the root folder
    for (const item of topEntries) {
      if (item.mimeType === FOLDER_MIME) continue;
      const fallbackTrack: DriveFolderTrack = {
        id: DRIVE_ROOT_FOLDER_ID,
        order: 0,
        name: "أعمال عامة",
        cleanName: "أعمال عامة",
        webViewLink: `https://drive.google.com/drive/folders/${DRIVE_ROOT_FOLDER_ID}`,
        itemCount: 0,
      };
      rawWorks.push({ file: item, track: fallbackTrack, subfolderName: null });
    }

    // Sort by track order, then visually rich media first (video/image/pdf/presentation/html/doc), then name
    const kindPriority: Record<WorkKind, number> = {
      image: 1,
      video: 2,
      presentation: 3,
      pdf: 4,
      html: 5,
      document: 6,
      other: 7,
    };

    rawWorks.sort((a, b) => {
      if (a.track.order !== b.track.order) return a.track.order - b.track.order;
      const kindA = classifyFile(a.file.mimeType, a.file.name).kind;
      const kindB = classifyFile(b.file.mimeType, b.file.name).kind;
      if (kindPriority[kindA] !== kindPriority[kindB]) {
        return kindPriority[kindA] - kindPriority[kindB];
      }
      return a.file.name.localeCompare(b.file.name, "ar");
    });

    const works: DriveWorkItem[] = rawWorks.map(({ file, track, subfolderName }, index) => {
      track.itemCount += 1;
      const { kind, label } = classifyFile(file.mimeType, file.name);
      return {
        id: file.id,
        number: toArabicNumber(index + 1),
        rawName: file.name,
        title: cleanDisplayTitle(file.name),
        mimeType: file.mimeType,
        kind,
        kindLabel: label,
        folderId: track.id,
        folderName: track.cleanName,
        subfolderName,
        sizeLabel: formatFileSize(file.size),
        modifiedDate: formatArabicDate(file.modifiedTime),
        webViewLink: file.webViewLink ?? `https://drive.google.com/file/d/${file.id}/view`,
        thumbnailUrl: file.thumbnailLink || kind === "image" ? `/api/drive-media/${file.id}?mode=thumb` : null,
        mediaUrl: `/api/drive-media/${file.id}?mode=media`,
      };
    });

    return { folders: folderEntries, works, error: null };
  } catch (err) {
    const message = err instanceof Error ? err.message : "تعذّر الاتصال بمجلد Google Drive حالياً.";
    console.error("loadPortfolioFromDrive failed:", message);
    return {
      folders: [],
      works: [],
      error: "تعذّر تحميل الأعمال من Google Drive في هذه اللحظة. يمكنك فتح المجلد مباشرة أو إعادة المحاولة.",
    };
  }
}

export async function fetchDriveMediaResponse(fileId: string, mode: string): Promise<Response> {
  if (!FILE_ID_PATTERN.test(fileId)) {
    return new Response("Invalid file identifier", { status: 400 });
  }

  const headers = getGatewayHeaders();

  if (mode === "thumb") {
    const metaRes = await fetch(
      `${GATEWAY_URL}/files/${fileId}?fields=id,mimeType,thumbnailLink&supportsAllDrives=true`,
      { headers },
    );
    if (!metaRes.ok) {
      return new Response("Unable to load file metadata", { status: metaRes.status });
    }
    const meta = (await metaRes.json()) as { mimeType?: string; thumbnailLink?: string };

    if (meta.thumbnailLink) {
      const highResUrl = meta.thumbnailLink.replace(/=s\d+$/, "=s960");
      const thumbRes = await fetch(highResUrl);
      if (thumbRes.ok) {
        return new Response(thumbRes.body, {
          status: 200,
          headers: {
            "Content-Type": thumbRes.headers.get("content-type") ?? "image/jpeg",
            "Cache-Control": "public, max-age=3600",
          },
        });
      }
    }

    if (meta.mimeType && !meta.mimeType.startsWith("image/")) {
      return new Response("Thumbnail not available", { status: 404 });
    }
  }

  const mediaRes = await fetch(`${GATEWAY_URL}/files/${fileId}?alt=media&supportsAllDrives=true`, {
    headers,
  });
  if (!mediaRes.ok) {
    const body = await mediaRes.text();
    console.error(`Drive media fetch failed [${mediaRes.status}]: ${body}`);
    return new Response("Unable to fetch file content", { status: mediaRes.status });
  }

  return new Response(mediaRes.body, {
    status: 200,
    headers: {
      "Content-Type": mediaRes.headers.get("content-type") ?? "application/octet-stream",
      "Cache-Control": "public, max-age=3600",
    },
  });
}