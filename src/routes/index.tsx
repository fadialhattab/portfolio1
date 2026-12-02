import { useMemo, useState } from "react";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { ArrowDownLeft, ExternalLink, FileText, Film, Globe, Play, Presentation } from "lucide-react";
import heroEditorial from "@/assets/hero-editorial.jpg";
import { ArtworkModal } from "@/components/ArtworkModal";
import { ContactSection } from "@/components/ContactSection";
import { getDrivePortfolio } from "@/lib/drive.functions";
import {
  CONTACT_EMAIL,
  DRIVE_FOLDER_URL,
  PORTFOLIO_BRAND,
  type DriveWorkItem,
} from "@/lib/portfolio-config";

const drivePortfolioQueryOptions = queryOptions({
  queryKey: ["drive-portfolio"],
  queryFn: () => getDrivePortfolio(),
  staleTime: 1000 * 60 * 5,
});

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "fadi hattab — معرض أعمال الذكاء الاصطناعي" },
      {
        name: "description",
        content: "معرض تحريري مختار لأعمال fadi hattab البصرية والإبداعية المنجزة بالذكاء الاصطناعي.",
      },
      { property: "og:title", content: "fadi hattab — معرض أعمال الذكاء الاصطناعي" },
      {
        property: "og:description",
        content: "معرض تحريري مختار لأعمال fadi hattab البصرية والإبداعية المنجزة بالذكاء الاصطناعي.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(drivePortfolioQueryOptions),
  component: Index,
});

function WorkKindIcon({ kind }: { kind: DriveWorkItem["kind"] }) {
  if (kind === "video") return <Film className="h-8 w-8 text-primary/65" />;
  if (kind === "presentation") return <Presentation className="h-8 w-8 text-primary/65" />;
  if (kind === "html") return <Globe className="h-8 w-8 text-primary/65" />;
  return <FileText className="h-8 w-8 text-primary/65" />;
}

function Index() {
  const { data } = useSuspenseQuery(drivePortfolioQueryOptions);
  const [activeFolderId, setActiveFolderId] = useState<string>("all");
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  const populatedFolders = useMemo(
    () => data.folders.filter((folder) => folder.itemCount > 0),
    [data.folders],
  );

  const visibleWorks = useMemo(
    () =>
      activeFolderId === "all"
        ? data.works
        : data.works.filter((work) => work.folderId === activeFolderId),
    [activeFolderId, data.works],
  );

  const selectedWork: DriveWorkItem | null =
    selectedIndex !== null ? (visibleWorks[selectedIndex] ?? null) : null;

  const handleNext = () => {
    if (visibleWorks.length === 0) return;
    setSelectedIndex((current) =>
      current === null ? 0 : (current + 1) % visibleWorks.length,
    );
  };

  const handlePrev = () => {
    if (visibleWorks.length === 0) return;
    setSelectedIndex((current) =>
      current === null ? 0 : (current - 1 + visibleWorks.length) % visibleWorks.length,
    );
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="relative flex min-h-[88vh] flex-col justify-between overflow-hidden bg-hero-surface text-hero-foreground">
        <img
          src={heroEditorial}
          alt="عمل فني معماري مضيء لمعرض fadi hattab"
          className="absolute inset-0 h-full w-full object-cover object-center"
        />
        <div className="hero-scrim-overlay absolute inset-0" aria-hidden="true" />

        <nav className="editorial-container relative z-10 flex items-center justify-between py-7">
          <a href="#" dir="ltr" className="text-lg font-medium tracking-wide text-hero-foreground">
            {PORTFOLIO_BRAND}
          </a>
          <div className="flex items-center gap-6 text-sm text-hero-muted sm:gap-8">
            <a href="#works" className="transition-colors hover:text-hero-foreground">
              الأعمال
            </a>
            <a href="#about" className="transition-colors hover:text-hero-foreground">
              عن التجربة
            </a>
            <a href="#contact" className="transition-colors hover:text-hero-foreground">
              تواصل
            </a>
          </div>
        </nav>

        <div className="editorial-container relative z-10 pb-16 pt-20 sm:pb-24">
          <div className="max-w-2xl">
            <p className="text-xs font-medium tracking-widest text-hero-muted">
              معرض الأعمال البصرية بالذكاء الاصطناعي
            </p>
            <h1 className="mt-6 text-5xl font-bold leading-[1.32] text-hero-foreground sm:text-6xl lg:text-7xl">
              صور مولدة بالذكاء الاصطناعي، ومخرجة بعين فنية
            </h1>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-hero-muted sm:text-lg">
              مجموعة مختارة من التجارب البصرية والمفاهيم المعمارية والإخراج الفني التي أبدعها{" "}
              <span dir="ltr" className="font-medium text-hero-foreground">
                {PORTFOLIO_BRAND}
              </span>{" "}
              بأدوات الذكاء الاصطناعي التوليدي.
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-4">
              <a href="#works" className="editorial-btn-hero">
                <span>استعراض الأعمال</span>
                <ArrowDownLeft className="h-4 w-4" />
              </a>
              <a
                href={DRIVE_FOLDER_URL}
                target="_blank"
                rel="noreferrer"
                className="editorial-btn-hero-ghost"
              >
                <span>مجلد Google Drive</span>
                <ExternalLink className="h-4 w-4" />
              </a>
            </div>
          </div>
        </div>
      </header>

      <main>
        <section id="works" className="py-20 sm:py-28">
          <div className="editorial-container">
            <div className="flex flex-col justify-between gap-6 border-b border-border pb-8 md:flex-row md:items-end">
              <div>
                <h2 className="text-4xl font-bold text-foreground sm:text-5xl">أعمال المحفظة</h2>
                <p className="mt-3 max-w-xl text-base text-muted-foreground">
                  أعمال منجزة ومرتبة مباشرة من مجلد Google Drive؛ اضغط على أي عمل للمعاينة أو فتح
                  الملف الأصلي.
                </p>
              </div>
              <a
                href={DRIVE_FOLDER_URL}
                target="_blank"
                rel="noreferrer"
                className="editorial-btn-outline shrink-0 self-start md:self-auto"
              >
                <span>فتح المجلد الكامل على Google Drive</span>
                <ExternalLink className="h-4 w-4" />
              </a>
            </div>

            {populatedFolders.length > 1 && (
              <div className="mt-8 flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setActiveFolderId("all");
                    setSelectedIndex(null);
                  }}
                  className={
                    activeFolderId === "all"
                      ? "editorial-btn-primary py-2 text-xs sm:text-sm"
                      : "editorial-btn-outline py-2 text-xs sm:text-sm"
                  }
                >
                  جميع الأعمال ({data.works.length})
                </button>
                {populatedFolders.map((folder) => (
                  <button
                    key={folder.id}
                    type="button"
                    onClick={() => {
                      setActiveFolderId(folder.id);
                      setSelectedIndex(null);
                    }}
                    className={
                      activeFolderId === folder.id
                        ? "editorial-btn-primary py-2 text-xs sm:text-sm"
                        : "editorial-btn-outline py-2 text-xs sm:text-sm"
                    }
                  >
                    {folder.cleanName} ({folder.itemCount})
                  </button>
                ))}
              </div>
            )}

            {data.error ? (
              <div className="mt-12 border border-border bg-card p-8 text-center">
                <p className="text-base text-muted-foreground">{data.error}</p>
                <a
                  href={DRIVE_FOLDER_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="editorial-btn-primary mt-5"
                >
                  <span>فتح المجلد على Google Drive</span>
                  <ExternalLink className="h-4 w-4" />
                </a>
              </div>
            ) : (
              <div className="mt-12 grid grid-cols-1 gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
                {visibleWorks.map((work, index) => (
                  <article key={work.id}>
                    <button
                      type="button"
                      onClick={() => setSelectedIndex(index)}
                      className="group block w-full text-right focus:outline-none"
                    >
                      <div className="artwork-plate relative aspect-[4/3]">
                        {work.thumbnailUrl ? (
                          <img
                            src={work.thumbnailUrl}
                            alt={work.title}
                            loading="lazy"
                            className="h-full w-full object-cover object-top transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center bg-surface-warm">
                            <WorkKindIcon kind={work.kind} />
                          </div>
                        )}
                        {work.kind === "video" && (
                          <span className="absolute right-3 bottom-3 inline-flex h-10 w-10 items-center justify-center rounded-full bg-hero-surface/85 text-hero-foreground">
                            <Play className="h-4 w-4 fill-current" />
                          </span>
                        )}
                      </div>
                      <div className="mt-4 flex items-baseline justify-between gap-3 border-b border-border pb-2.5">
                        <h3 className="truncate text-xl font-bold text-foreground transition-colors group-hover:text-primary sm:text-2xl">
                          {work.title}
                        </h3>
                        <span className="shrink-0 text-xs font-medium text-primary">
                          {work.number}
                        </span>
                      </div>
                      <div className="mt-2 flex items-center justify-between gap-3 text-xs text-muted-foreground">
                        <span className="truncate">{work.folderName}</span>
                        <span className="shrink-0">{work.kindLabel}</span>
                      </div>
                    </button>
                  </article>
                ))}
              </div>
            )}

            {data.folders.length > 0 && (
              <div className="mt-20 border-t border-border pt-12">
                <h3 className="text-2xl font-bold text-foreground sm:text-3xl">
                  مسارات المحفظة في Google Drive
                </h3>
                <div className="mt-6 grid grid-cols-1 gap-x-8 gap-y-3 sm:grid-cols-2">
                  {data.folders.map((folder) => (
                    <a
                      key={folder.id}
                      href={folder.webViewLink}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center justify-between gap-4 border-b border-border py-3 text-sm transition-colors hover:text-primary"
                    >
                      <span className="truncate text-foreground">
                        <span className="ml-2 font-medium text-primary">
                          {folder.order.toLocaleString("ar-EG", { minimumIntegerDigits: 2 })}.
                        </span>
                        {folder.cleanName}
                      </span>
                      <span className="shrink-0 text-xs text-muted-foreground">
                        {folder.itemCount > 0 ? `${folder.itemCount} أعمال` : "قريباً"}
                      </span>
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>

        <section id="about" className="border-y border-border bg-surface-warm py-20 sm:py-28">
          <div className="editorial-container grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-4">
              <h2 className="text-4xl font-bold text-foreground sm:text-5xl">عن التجربة</h2>
            </div>
            <div className="space-y-6 lg:col-span-8">
              <p className="font-display text-2xl leading-relaxed text-foreground sm:text-3xl">
                يبدأ كل عمل هنا من فكرة بصرية دقيقة، ثم يُصاغ عبر الذكاء الاصطناعي التوليدي بوصفه
                مختبراً للضوء والملمس والتكوين، لا مجرد أداة إنتاج سريعة.
              </p>
              <p className="max-w-2xl text-base leading-relaxed text-muted-foreground">
                يضم أرشيف{" "}
                <span dir="ltr" className="font-medium text-foreground">
                  {PORTFOLIO_BRAND}
                </span>{" "}
                سلاسل متنوعة تشمل التصور المعماري، الطبيعة الصامتة التجريبية، والإخراج الفني للحملات
                والمشاريع الإبداعية، مع تركيز دائم على الهدوء البصري والاتزان التحريري.
              </p>
            </div>
          </div>
        </section>

        <ContactSection />
      </main>

      <footer className="border-t border-border bg-background py-8">
        <div className="editorial-container flex flex-col items-start justify-between gap-4 text-sm text-muted-foreground sm:flex-row sm:items-center">
          <p>
            <span dir="ltr" className="font-medium text-foreground">
              {PORTFOLIO_BRAND}
            </span>{" "}
            — معرض أعمال الذكاء الاصطناعي © ٢٠٢٦
          </p>
          <div className="flex items-center gap-6">
            <a
              href={`mailto:${CONTACT_EMAIL}`}
              dir="ltr"
              className="transition-colors hover:text-primary"
            >
              {CONTACT_EMAIL}
            </a>
            <a
              href={DRIVE_FOLDER_URL}
              target="_blank"
              rel="noreferrer"
              className="transition-colors hover:text-primary"
            >
              Google Drive
            </a>
          </div>
        </div>
      </footer>

      <ArtworkModal
        work={selectedWork}
        onClose={() => setSelectedIndex(null)}
        onNext={handleNext}
        onPrev={handlePrev}
      />
    </div>
  );
}
