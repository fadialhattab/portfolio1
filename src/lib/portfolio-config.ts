export const PORTFOLIO_BRAND = "fadi hattab";
export const CONTACT_EMAIL = "fff@gmail.com";
export const DRIVE_ROOT_FOLDER_ID = "15-ixNcYy1sZ3JmS9WgS9XXIPvga_QfMY";
export const DRIVE_FOLDER_URL =
  "https://drive.google.com/drive/folders/15-ixNcYy1sZ3JmS9WgS9XXIPvga_QfMY?usp=sharing";

export type WorkKind =
  | "image"
  | "video"
  | "document"
  | "presentation"
  | "pdf"
  | "html"
  | "other";

export interface DriveFolderTrack {
  id: string;
  order: number;
  name: string;
  cleanName: string;
  webViewLink: string;
  itemCount: number;
}

export interface DriveWorkItem {
  id: string;
  number: string;
  rawName: string;
  title: string;
  mimeType: string;
  kind: WorkKind;
  kindLabel: string;
  folderId: string;
  folderName: string;
  subfolderName: string | null;
  sizeLabel: string | null;
  modifiedDate: string;
  webViewLink: string;
  thumbnailUrl: string | null;
  mediaUrl: string;
}

export interface DrivePortfolioPayload {
  folders: DriveFolderTrack[];
  works: DriveWorkItem[];
  error: string | null;
}