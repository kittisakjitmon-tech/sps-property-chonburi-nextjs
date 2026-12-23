import type { ReactNode } from 'react';
import OptimizedImage from '@/components/OptimizedImage';
import { Phrases } from '@/components/ThaiText';

/** หัวหน้าเพจด้านใน: รูปบ้านจริงของทีม มุมโค้งชุดเดียวกับแบนเนอร์หน้าแรก */
export default function PageHero({ title, text, photo, children }: { title: string; text?: ReactNode; photo: string; children?: ReactNode }) {
  return (
    <section className="px-3 pt-1 sm:px-5">
      <div className="relative mx-auto flex min-h-[320px] max-w-[1680px] items-end overflow-hidden rounded-[28px] bg-ink text-white sm:min-h-[400px] sm:rounded-[36px]">
        <OptimizedImage src={photo} alt="" fill loading="eager" fetchPriority="high" decoding="sync" sizes="(max-width: 768px) 100vw, 960px" className="object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink/95 via-ink/60 via-55% to-ink/10" aria-hidden="true" />
        <div className="relative mx-auto w-full max-w-[1360px] px-6 pb-9 pt-24 sm:px-8 sm:pb-14">
          <h1 className="m-0 max-w-[26ch] text-[clamp(32px,4.6vw,64px)] font-semibold leading-[1.22] tracking-[-0.02em]"><Phrases>{title}</Phrases></h1>
          {text && <p className="m-0 mt-4 max-w-[58ch] text-pretty text-[17px] leading-relaxed text-white/90 sm:text-lg">{text}</p>}
          {children}
        </div>
      </div>
    </section>
  );
}
