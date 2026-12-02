import { useEffect } from "react";
import { ChevronLeft, ChevronRight, ExternalLink, FileText, Film, Globe, Presentation, X } from "lucide-react";
import type { DriveWorkItem } from "@/lib/portfolio-config";

interface ArtworkModalProps {
  work: DriveWorkItem | null;
  onClose: () => void;
  onNext: () => void;
  onPrev: () => void;
}

export function ArtworkModal({ work, onClose, onNext, onPrev }: ArtworkModalProps) {
  useEffect(() => {
    if (!work) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
      if (event.key === "ArrowLeft") onNext();
      if (event.key === "ArrowRight") onPrev();
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [work, onClose, onNext, onPrev]);

  if (!work) return null;

  const renderFallbackIcon = () => {
    if (work.kind === "video") return <Film className="h-12 w-12 text-primary/60" />;
    if (work.kind === "presentation") return <Presentation className="h-12 w-12 text-primary/60" />;
    if (work.kind === "html") return <Globe className="h-12 w-12 text-primary/60" />;
    return <FileText className="h-12 w-12 text-primary/60" />;
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="artwork-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/75 p-4 backdrop-blur-xs sm:p-8"
      onClick={onClose}
    >
      <div
        className="relative grid max-h-[92vh] w-full max-w-5xl grid-cols-1 overflow-y-auto bg-card text-card-foreground shadow-2xl lg:grid-cols-12"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="إغلاق المعاينة"
          className="absolute top-4 left-4 z-10 inline-flex h-10 w-10 items-center justify-center rounded-sm border border-border bg-card/90 text-foreground transition-colors hover:border-primary hover:text-primary"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="flex items-center justify-center bg-surface-warm lg:col-span-7">
          {work.kind === "video" ? (
            <video
              key={work.id}
              controls
              playsInline
              poster={work.thumbnailUrl ?? undefined}
              src={work.mediaUrl}
              className="max-h-[60vh] w-full bg-hero-surface object-contain lg:max-h-[85vh]"
            />
          ) : work.kind === "image" ? (
            <img
              src={work.mediaUrl}
              alt={work.title}
              className="h-full max-h-[60vh] w-full object-contain lg:max-h-[85vh]"
            />
          ) : work.thumbnailUrl ? (
            <img
              src={work.thumbnailUrl}
              alt={work.title}
              className="h-full max-h-[60vh] w-full object-contain p-4 lg:max-h-[85vh]"
            />
          ) : (
            <div className="flex min-h-72 flex-col items-center justify-center gap-3 p-10 text-muted-foreground">
              {renderFallbackIcon()}
              <span className="text-sm">{work.kindLabel}</span>
            </div>
          )}
        </div>

        <div className="flex flex-col justify-between p-6 sm:p-10 lg:col-span-5">
          <div>
            <p className="text-xs font-medium tracking-widest text-primary">
              عمل {work.number} — {work.kindLabel}
            </p>
            <h3 id="artwork-modal-title" className="mt-3 text-3xl font-bold text-foreground sm:text-4xl">
              {work.title}
            </h3>
            <p className="mt-2 text-sm text-muted-foreground">{work.folderName}</p>
            {work.subfolderName && (
              <p className="mt-1 text-xs text-primary">مجموعة فرعية: {work.subfolderName}</p>
            )}

            <div className="mt-6 space-y-3 border-t border-border pt-5 text-sm">
              <div className="flex items-center justify-between gap-4">
                <span className="text-muted-foreground">نوع الملف</span>
                <span className="font-medium text-foreground">{work.kindLabel}</span>
              </div>
              <div className="flex items-center justify-between gap-4">
                <span className="text-muted-foreground">آخر تحديث</span>
                <span className="font-medium text-foreground">{work.modifiedDate}</span>
              </div>
              {work.sizeLabel && (
                <div className="flex items-center justify-between gap-4">
                  <span className="text-muted-foreground">الحجم</span>
                  <span dir="ltr" className="font-medium text-foreground">
                    {work.sizeLabel}
                  </span>
                </div>
              )}
            </div>
          </div>

          <div className="mt-8 flex flex-col gap-4 border-t border-border pt-6">
            <a
              href={work.webViewLink}
              target="_blank"
              rel="noreferrer"
              className="editorial-btn-primary w-full"
            >
              <span>فتح العمل في Google Drive</span>
              <ExternalLink className="h-4 w-4" />
            </a>

            <div className="flex items-center justify-between gap-3">
              <button type="button" onClick={onPrev} className="editorial-btn-outline flex-1">
                <ChevronRight className="h-4 w-4" />
                <span>العمل السابق</span>
              </button>
              <button type="button" onClick={onNext} className="editorial-btn-outline flex-1">
                <span>العمل التالي</span>
                <ChevronLeft className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}