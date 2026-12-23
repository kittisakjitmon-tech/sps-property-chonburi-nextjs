'use client';

import { ViewTransition, useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import OptimizedImage from '@/components/OptimizedImage';
import PhotoImage from '@/components/PhotoImage';
import { useDialog } from '@/hooks/useDialog';
import { getCloudinaryThumbUrl } from '@/lib/cloudinary';

const arrow = 'absolute top-1/2 z-10 h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full';

/** รูปทรัพย์: ปัดได้บนมือถือ ลูกศรและแถวรูปย่อบนจอใหญ่ กดรูปเพื่อดูเต็มจอ */
export default function PropertyGallery({ propertyId, images, alt }: { propertyId: string; images: string[]; alt: string }) {
  const [index, setIndex] = useState(0);
  const [open, setOpen] = useState(false);
  // โหลดเฉพาะรูปที่เคยเลื่อนถึง และรูปถัดไปหลังรูปแรกขึ้นแล้ว
  const [reached, setReached] = useState(0);
  const trackRef = useRef<HTMLDivElement>(null);
  const thumbsRef = useRef<HTMLDivElement>(null);
  // รูปที่กำลังเลื่อนไปหลังกดปุ่ม ระหว่างทางไม่ให้ตำแหน่งเลื่อนเปลี่ยนเลขรูปกลับ
  const goingTo = useRef<number | null>(null);
  const close = useCallback(() => setOpen(false), []);
  const dialogRef = useDialog(open, close);
  const last = images.length - 1;

  const select = (next: number) => {
    const target = Math.min(last, Math.max(0, next));
    setIndex(target);
    setReached((value) => Math.max(value, target + 1));
    const track = trackRef.current;
    if (!track) return;
    goingTo.current = target;
    track.scrollTo({ left: target * track.clientWidth, behavior: open || Math.abs(target - index) > 1 ? 'instant' : 'smooth' });
  };

  const onScroll = () => {
    const track = trackRef.current;
    if (!track || !track.clientWidth) return;
    const current = Math.round(track.scrollLeft / track.clientWidth);
    if (goingTo.current !== null) {
      if (current !== goingTo.current) return;
      goingTo.current = null;
    }
    if (current !== index) {
      setIndex(current);
      setReached((value) => Math.max(value, current + 1));
    }
  };

  const release = () => { goingTo.current = null; };

  useEffect(() => {
    const row = thumbsRef.current;
    const thumb = row?.children[index] as HTMLElement | undefined;
    if (row && thumb) row.scrollTo({ left: thumb.offsetLeft - row.clientWidth / 2 + thumb.clientWidth / 2, behavior: 'smooth' });
  }, [index]);

  return (
    <div>
      {/* ชื่อเดียวกับรูปบนการ์ด รูปจึงขยายต่อเนื่องมาจากหน้าที่กดเข้ามา */}
      <ViewTransition name={`photo-${propertyId}`} share="photo-morph" default="none">
      <div className="group relative overflow-hidden bg-ink sm:rounded-[28px]">
        <div ref={trackRef} onScroll={onScroll} onPointerDown={release} onWheel={release} className="flex aspect-[4/3] snap-x snap-mandatory overflow-x-auto overscroll-x-contain [scrollbar-width:none] sm:aspect-[3/2] [&::-webkit-scrollbar]:hidden">
          {images.map((image, i) => (
            <button key={`${image}-${i}`} type="button" tabIndex={i === index ? 0 : -1} onClick={() => setOpen(true)} aria-label={`ดูรูปที่ ${i + 1} จาก ${images.length} แบบเต็มจอ`} className="relative h-full w-full shrink-0 snap-center cursor-zoom-in overflow-hidden">
              {i <= reached && (
                <>
                  {/* พื้นหลังเบลอเติมช่องว่าง เมื่อรูปไม่ใช่แนวนอน (เช่น โปสเตอร์ A4) */}
                  <OptimizedImage src={getCloudinaryThumbUrl(image) || image} alt="" aria-hidden fill sizes="64px" className="scale-110 object-cover opacity-50 blur-2xl" draggable={false} />
                  <PhotoImage
                    src={image}
                    alt={i === 0 ? alt : `${alt} รูปที่ ${i + 1}`}
                    fill
                    sizes="(max-width: 640px) 80vw, (max-width: 1024px) 100vw, 800px"
                    {...(i === 0 ? { loading: 'eager' as const, fetchPriority: 'high' as const, decoding: 'sync' as const } : {})}
                    className="object-contain"
                    draggable={false}
                    onLoad={i === 0 ? () => setReached((value) => Math.max(value, 1)) : undefined}
                  />
                </>
              )}
            </button>
          ))}
        </div>
        {images.length > 1 && (
          <>
            <span className="pointer-events-none absolute bottom-3 right-3 rounded-full bg-ink/75 px-3 py-1 text-sm text-white tabular-nums">{index + 1} / {images.length}</span>
            {index > 0 && <button type="button" onClick={() => select(index - 1)} aria-label="รูปก่อนหน้า" className={`${arrow} left-3 hidden bg-white/90 text-ink hover:bg-white sm:flex`}><ChevronLeft className="h-6 w-6" aria-hidden="true" /></button>}
            {index < last && <button type="button" onClick={() => select(index + 1)} aria-label="รูปถัดไป" className={`${arrow} right-3 hidden bg-white/90 text-ink hover:bg-white sm:flex`}><ChevronRight className="h-6 w-6" aria-hidden="true" /></button>}
          </>
        )}
      </div>
      </ViewTransition>

      {images.length > 1 && (
        <div ref={thumbsRef} aria-label="เลือกรูป" className="relative mt-3 hidden gap-2 overflow-x-auto pb-1 sm:flex">
          {images.map((image, i) => (
            <button key={`${image}-${i}`} type="button" onClick={() => select(i)} aria-label={`รูปที่ ${i + 1}`} aria-pressed={i === index} className={`relative h-[66px] w-[92px] shrink-0 overflow-hidden rounded-[14px] border-[3px] ${i === index ? 'border-blue-900' : 'border-transparent opacity-75 hover:opacity-100'}`}>
              <OptimizedImage src={getCloudinaryThumbUrl(image) || image} alt="" fill sizes="92px" className="object-cover" draggable={false} />
            </button>
          ))}
        </div>
      )}

      {open && (
        <div
          ref={dialogRef}
          role="dialog"
          aria-modal="true"
          aria-label={`รูปที่ ${index + 1} จาก ${images.length}`}
          tabIndex={-1}
          className="fixed inset-0 z-[110] flex items-center justify-center bg-black"
          onClick={(event) => { if (event.target === event.currentTarget) close(); }}
          onKeyDown={(event) => {
            if (event.key === 'ArrowLeft') select(index - 1);
            if (event.key === 'ArrowRight') select(index + 1);
          }}
        >
          <div className="relative h-[86dvh] w-full max-w-6xl">
            <PhotoImage key={images[index]} src={images[index]} alt={`${alt} รูปที่ ${index + 1}`} fill sizes="100vw" className="object-contain" />
          </div>
          <button type="button" onClick={close} aria-label="ปิด" className="absolute right-3 top-3 z-10 flex h-12 w-12 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25"><X className="h-6 w-6" aria-hidden="true" /></button>
          {index > 0 && <button type="button" onClick={() => select(index - 1)} aria-label="รูปก่อนหน้า" className={`${arrow} left-3 flex bg-white/15 text-white hover:bg-white/25`}><ChevronLeft className="h-6 w-6" aria-hidden="true" /></button>}
          {index < last && <button type="button" onClick={() => select(index + 1)} aria-label="รูปถัดไป" className={`${arrow} right-3 flex bg-white/15 text-white hover:bg-white/25`}><ChevronRight className="h-6 w-6" aria-hidden="true" /></button>}
          <span className="absolute bottom-4 left-1/2 -translate-x-1/2 rounded-full bg-white/15 px-4 py-1.5 text-white tabular-nums">{index + 1} / {images.length}</span>
        </div>
      )}
    </div>
  );
}
