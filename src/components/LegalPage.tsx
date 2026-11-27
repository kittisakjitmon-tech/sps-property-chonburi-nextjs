import type { ReactNode } from 'react';

type LegalPageProps = {
  title: string;
  updatedAt: string;
  titleEn?: string;
  updatedAtEn?: string;
  children: ReactNode;
};

export default function LegalPage({ title, updatedAt, titleEn, updatedAtEn, children }: LegalPageProps) {
  return (
    <div className="min-h-screen bg-gray-50">
      <section className="bg-blue-900 py-12">
        <div className="max-w-3xl mx-auto px-4 sm:px-6">
          <h1 className="text-3xl sm:text-4xl font-bold text-white">
            {titleEn ? (
              <span lang="en" className="block">
                {titleEn}
              </span>
            ) : null}
            <span lang="th" className={titleEn ? 'block mt-1 text-2xl sm:text-3xl text-white/85' : undefined}>
              {title}
            </span>
          </h1>
          <p className="mt-2 text-sm text-white/70">
            {updatedAtEn ? <span lang="en">Last updated: {updatedAtEn} · </span> : null}
            <span lang="th">อัปเดตล่าสุด: {updatedAt}</span>
          </p>
          {titleEn ? (
            <nav className="mt-4 flex gap-4 text-sm">
              <a href="#en" className="text-white underline">
                English
              </a>
              <a href="#th" className="text-white underline">
                ภาษาไทย
              </a>
            </nav>
          ) : null}
        </div>
      </section>
      <article className="max-w-3xl mx-auto px-4 sm:px-6 py-10 space-y-8">{children}</article>
    </div>
  );
}

// One card per language. English comes first on bilingual pages (Meta reviewers read it).
export function LegalLanguage({ id, lang, children }: { id: string; lang: string; children: ReactNode }) {
  return (
    <div
      id={id}
      lang={lang}
      className="scroll-mt-6 bg-white rounded-xl shadow-sm border border-gray-100 p-6 sm:p-8 space-y-6 text-gray-700 leading-relaxed"
    >
      {children}
    </div>
  );
}

export function LegalSection({ heading, children }: { heading: string; children: ReactNode }) {
  return (
    <section className="space-y-3">
      <h2 className="text-xl font-bold text-blue-900">{heading}</h2>
      {children}
    </section>
  );
}
