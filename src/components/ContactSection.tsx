import { useState, type FormEvent } from "react";
import { Check, Copy, ExternalLink, Mail, Send } from "lucide-react";
import { CONTACT_EMAIL, DRIVE_FOLDER_URL } from "@/lib/portfolio-config";

interface FormErrors {
  name?: string;
  email?: string;
  message?: string;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function ContactSection() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitted, setSubmitted] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(CONTACT_EMAIL);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors: FormErrors = {};
    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedMessage = message.trim();

    if (trimmedName.length < 2) nextErrors.name = "يرجى إدخال اسمك الكامل.";
    if (!EMAIL_PATTERN.test(trimmedEmail)) nextErrors.email = "يرجى إدخال بريد إلكتروني صحيح.";
    if (trimmedMessage.length < 10) nextErrors.message = "يرجى كتابة نبذة مختصرة عن المشروع أو التعاون.";

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;
    setSubmitted(true);
  };

  const mailtoHref = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(
    `طلب تعاون جديد من ${name.trim() || "زائر المعرض"}`,
  )}&body=${encodeURIComponent(
    `الاسم: ${name.trim()}\nالبريد: ${email.trim()}\n\nتفاصيل المشروع:\n${message.trim()}`,
  )}`;

  return (
    <section id="contact" className="border-t border-border bg-background py-20 sm:py-28">
      <div className="editorial-container grid grid-cols-1 gap-14 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-5">
          <p className="text-xs font-medium tracking-widest text-primary">التواصل والتعاون</p>
          <h2 className="mt-3 text-4xl font-bold leading-tight text-foreground sm:text-5xl">
            هل لديك مشروع بصري أو فكرة تعاون؟
          </h2>
          <p className="mt-5 text-base leading-relaxed text-muted-foreground">
            أرحب بطلبات الإخراج الفني، الحملات البصرية، وبناء العوالم الإبداعية باستخدام الذكاء
            الاصطناعي. أرسل تفاصيل مشروعك وسأعود إليك في أقرب وقت.
          </p>

          <div className="mt-10 space-y-5 border-t border-border pt-7">
            <div>
              <p className="text-xs text-muted-foreground">البريد الإلكتروني المباشر</p>
              <div className="mt-2 flex flex-wrap items-center gap-3">
                <a
                  href={`mailto:${CONTACT_EMAIL}`}
                  dir="ltr"
                  className="inline-flex items-center gap-2 text-lg font-medium text-foreground transition-colors hover:text-primary"
                >
                  <Mail className="h-4 w-4 text-primary" />
                  <span>{CONTACT_EMAIL}</span>
                </a>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="inline-flex items-center gap-1.5 rounded-sm border border-border px-2.5 py-1 text-xs text-muted-foreground transition-colors hover:border-primary hover:text-primary"
                >
                  {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  <span>{copied ? "تم النسخ" : "نسخ"}</span>
                </button>
              </div>
            </div>

            <div>
              <p className="text-xs text-muted-foreground">مجلد الأعمال الكامل</p>
              <a
                href={DRIVE_FOLDER_URL}
                target="_blank"
                rel="noreferrer"
                className="mt-2 inline-flex items-center gap-2 text-sm font-medium text-primary transition-opacity hover:opacity-80"
              >
                <span>تصفّح ملفات الأعمال على Google Drive</span>
                <ExternalLink className="h-4 w-4" />
              </a>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7">
          {submitted ? (
            <div className="border border-border bg-card p-8 sm:p-10">
              <p className="text-xs font-medium tracking-widest text-primary">رسالتك جاهزة للإرسال</p>
              <h3 className="mt-3 text-3xl font-bold text-foreground">شكراً لتواصلك، {name.trim()}</h3>
              <p className="mt-3 text-base leading-relaxed text-muted-foreground">
                تم تجهيز تفاصيل طلبك بنجاح. اضغط على الزر أدناه لفتح رسالتك الجاهزة في تطبيق البريد
                وإرسالها مباشرة إلى <span dir="ltr">{CONTACT_EMAIL}</span>.
              </p>
              <div className="mt-7 flex flex-wrap items-center gap-3">
                <a href={mailtoHref} className="editorial-btn-primary">
                  <Send className="h-4 w-4" />
                  <span>إرسال عبر البريد الإلكتروني</span>
                </a>
                <button
                  type="button"
                  onClick={() => {
                    setSubmitted(false);
                    setName("");
                    setEmail("");
                    setMessage("");
                  }}
                  className="editorial-btn-outline"
                >
                  كتابة رسالة أخرى
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="space-y-6 border border-border bg-card p-7 sm:p-10">
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                <div>
                  <label htmlFor="contact-name" className="block text-sm font-medium text-foreground">
                    الاسم
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="الاسم الكامل أو الجهة"
                    className="editorial-input mt-2"
                  />
                  {errors.name && <p className="mt-1.5 text-xs text-destructive">{errors.name}</p>}
                </div>

                <div>
                  <label htmlFor="contact-email" className="block text-sm font-medium text-foreground">
                    البريد الإلكتروني
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    dir="ltr"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="editorial-input mt-2 text-left"
                  />
                  {errors.email && <p className="mt-1.5 text-xs text-destructive">{errors.email}</p>}
                </div>
              </div>

              <div>
                <label htmlFor="contact-message" className="block text-sm font-medium text-foreground">
                  تفاصيل المشروع أو التعاون
                </label>
                <textarea
                  id="contact-message"
                  rows={5}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="صف فكرة المشروع، نوع الأعمال المطلوبة، والجدول الزمني المقترح..."
                  className="editorial-input mt-2 resize-y"
                />
                {errors.message && <p className="mt-1.5 text-xs text-destructive">{errors.message}</p>}
              </div>

              <button type="submit" className="editorial-btn-primary">
                <Send className="h-4 w-4" />
                <span>تجهيز رسالة التواصل</span>
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}