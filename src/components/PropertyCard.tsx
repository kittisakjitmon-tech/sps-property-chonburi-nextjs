'use client';

import { ViewTransition, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Bath, Bed, ChevronLeft, ChevronRight, Heart, Maximize } from 'lucide-react';
import { isFavorite, toggleFavorite } from '@/lib/favorites';
import { popIcon } from '@/lib/popIcon';
import { formatPriceShort, hasMaskedPriceRange } from '@/lib/priceFormat';
import { isPosterTop, wholePoster } from '@/lib/cloudinary';
import { getPropertyLabel } from '@/constants/propertyTypes';
import { getPropertyPath } from '@/lib/propertySlug';
import { propertyGroupBadge } from '@/lib/propertyGroups';
import type { PropertyCardPayload } from '@/lib/propertyCardPayload';
import CloudinaryImage from '@/components/CloudinaryImage';

const ARROW = 'absolute top-1/2 z-[3] hidden h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white text-ink opacity-0 shadow-[0_2px_10px_rgb(11_19_48/0.25)] transition-opacity group-hover:opacity-100 focus-visible:opacity-100 [@media(hover:hover)]:flex';

/**
 * การ์ดทรัพย์ที่ใช้ทั้งเว็บ: รูปแรกคือรูปที่ติดดาวในหลังบ้าน เลื่อนดูรูปถัดไปได้บนการ์ด
 * กดแล้วรูปขยายต่อเนื่องไปเป็นรูปแรกของหน้ารายละเอียด (View Transition)
 * featured = ช่องใหญ่ของชุด ข้อความซ้อนบนรูป · eager = รูปที่เห็นทันทีเมื่อเปิดหน้า
 */
export default function PropertyCard({
  property,
  featured = false,
  eager = false,
}: {
  property: PropertyCardPayload;
  featured?: boolean;
  eager?: boolean;
}) {
  const [favorited, setFavorited] = useState(false);
  // รูปที่สองเป็นต้นไปโหลดเมื่อผู้ใช้แตะหรือชี้การ์ดใบนั้น
  const [armed, setArmed] = useState(false);
  const [photo, setPhoto] = useState(0);
  const trackRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const timer = window.setTimeout(() => setFavorited(isFavorite(property.id)), 0);
    return () => window.clearTimeout(timer);
  }, [property.id]);

  const listingType = property.listingType || (property.isRental ? 'rent' : 'sale');
  const isInstallment = property.subListingType === 'installment_only' || property.directInstallment;
  // ผ่อนตรงบันทึกไว้เป็น "เช่า" แต่ราคาคือราคาบ้าน ไม่ใช่ค่าเช่าต่อเดือน
  const isMonthly = listingType === 'rent' && !isInstallment;
  const badges = [
    isInstallment ? 'ผ่อนตรง' : listingType === 'rent' ? 'เช่า' : null,
    property.availability && property.availability !== 'available' ? 'ติดจอง' : null,
    propertyGroupBadge(property) || null,
  ].filter(Boolean);
  const loc = typeof property.location === 'object' ? property.location : null;
  const location = loc ? [loc.district, loc.province].filter(Boolean).join(', ') : (property.district || property.province || '');
  const typeLabel = getPropertyLabel(property.type || property.propertyType || '') || 'อสังหาริมทรัพย์';
  const title = property.title?.trim() || typeLabel;
  const area = property.area != null && Number(property.area) > 0 ? Math.round(Number(property.area) / 4) : null;
  const href = getPropertyPath(property);
  const photos = property.images?.length ? property.images : property.coverImageUrl ? [property.coverImageUrl] : [];
  // หน้าปกเป็นใบปลิว: หัวข้ออยู่มุมบนซ้าย ป้ายจึงย้ายลงล่าง
  const poster = isPosterTop(photos[0] ?? '');
  const showPrice = property.showPrice !== false;
  const alt = [typeLabel, location].filter(Boolean).join(' ');
  const specs = [
    property.bedrooms != null ? { icon: Bed, value: property.bedrooms, label: 'ห้องนอน' } : null,
    property.bathrooms != null ? { icon: Bath, value: property.bathrooms, label: 'ห้องน้ำ' } : null,
    area != null ? { icon: Maximize, value: `${area} ตร.ว.`, label: 'ที่ดิน' } : null,
  ].filter((spec) => spec !== null);

  const slide = (step: number) => {
    const track = trackRef.current;
    setArmed(true);
    track?.scrollTo({ left: (photo + step) * track.clientWidth, behavior: 'smooth' });
  };

  const price = (
    <>
      {formatPriceShort(property.price, isMonthly, showPrice)}
      {hasMaskedPriceRange(property.price, property.priceMax) && (
        <span> – {formatPriceShort(property.priceMax, isMonthly, showPrice)}</span>
      )}
      {property.installment && <span className="block text-[0.68em] font-normal">ผ่อน {property.installment} บาท/เดือน</span>}
    </>
  );

  const favoriteButton = (
    <button
      type="button"
      onClick={(event) => { setFavorited(toggleFavorite(property.id)); popIcon(event.currentTarget); }}
      aria-pressed={favorited}
      aria-label={favorited ? 'ลบออกจากรายการโปรด' : 'บันทึกเป็นรายการโปรด'}
      className="absolute right-1.5 top-1.5 z-[3] flex h-11 w-11 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-[-6px] focus-visible:outline-white"
    >
      <Heart
        className={`h-6 w-6 drop-shadow-md ${favorited ? 'fill-[#ff4d5e] text-white' : 'fill-black/30 text-white'}`}
        strokeWidth={1.8}
        aria-hidden="true"
      />
    </button>
  );

  const tags = (badges.length > 0 || property.isNew) && (
    <span className={`pointer-events-none flex flex-wrap gap-1.5 ${featured && poster ? '' : `absolute left-3 z-[2] pr-12 ${poster ? 'bottom-3' : 'top-3'}`}`}>
      {property.isNew && <span className="inline-flex min-h-7 items-center rounded-full bg-blue-900 px-3 text-[13px] font-medium text-white">ใหม่</span>}
      {badges.map((badge) => (
        <span key={badge} className="inline-flex min-h-7 items-center rounded-full bg-white px-3 text-[13px] font-medium text-ink">{badge}</span>
      ))}
    </span>
  );

  const facts = (className: string) => (
    <ul className={`m-0 flex list-none flex-wrap gap-x-2.5 gap-y-1 p-0 text-sm sm:gap-x-4 ${className}`}>
      {specs.map(({ icon: Icon, value, label }) => (
        <li key={label} className="inline-flex items-center gap-1.5 tabular-nums">
          <Icon className="h-4 w-4 shrink-0" strokeWidth={1.7} aria-hidden="true" /><span className="sr-only">{label} </span>{value}
        </li>
      ))}
    </ul>
  );

  if (featured) {
    return (
      <article className="group relative flex min-h-[440px] w-full overflow-hidden rounded-[28px] bg-ink sm:min-h-[520px]">
        {photos[0] && (
          <ViewTransition name={`photo-${property.id}`} share="photo-morph" default="none">
            <CloudinaryImage
              shape={poster ? 'poster' : 'feature'}
              src={wholePoster(photos[0])}
              alt={alt}
              eager={eager}
              sizes="(max-width: 1024px) 100vw, 620px"
              className={`tile-zoom object-cover ${poster ? 'object-top' : ''}`}
            />
          </ViewTransition>
        )}
        <div className={`absolute inset-0 bg-gradient-to-t to-transparent ${poster ? 'from-ink via-ink/80 via-35% to-65%' : 'from-ink/90 via-ink/20 via-45%'}`} aria-hidden="true" />
        {!poster && tags}
        {favoriteButton}
        <div className="relative mt-auto flex w-full flex-col gap-2.5 p-6 text-white sm:p-9">
          {poster && tags}
          <div className="text-[clamp(32px,3.6vw,48px)] font-semibold leading-tight tracking-[-0.02em] tabular-nums">{price}</div>
          <h3 className="m-0 max-w-[30ch] text-lg font-medium leading-snug text-pretty sm:text-xl">
            <Link href={href} className="text-white no-underline after:absolute after:inset-0 after:content-['']">{title}</Link>
          </h3>
          {location && <p className="m-0 text-[15px] text-white/85">{location}</p>}
          {facts('text-white')}
        </div>
      </article>
    );
  }

  return (
    <article
      className="group relative flex w-full flex-col"
      onPointerEnter={() => setArmed(true)}
      onPointerDown={() => setArmed(true)}
    >
      <div className="relative z-[1] aspect-[4/3] overflow-hidden rounded-[14px] bg-mist sm:rounded-[20px]">
        <div
          ref={trackRef}
          onScroll={(event) => {
            const track = event.currentTarget;
            const next = Math.round(track.scrollLeft / Math.max(1, track.clientWidth));
            if (next !== photo) setPhoto(next);
          }}
          className="scrollbar-hide flex h-full snap-x snap-mandatory overflow-x-auto overscroll-x-contain"
        >
          {photos.map((src, i) => {
            const image = (i === 0 || armed) && (
              <CloudinaryImage
                shape="card"
                src={src}
                alt={i === 0 ? alt : ''}
                eager={eager && i === 0}
                sizes="(max-width: 1024px) 50vw, 300px"
                className="tile-zoom object-cover"
                draggable={false}
              />
            );
            return (
              <Link key={src} href={href} tabIndex={-1} aria-hidden="true" className="relative h-full w-full shrink-0 snap-center overflow-hidden">
                {i === 0
                  ? <ViewTransition name={`photo-${property.id}`} share="photo-morph" default="none">{image}</ViewTransition>
                  : image}
              </Link>
            );
          })}
        </div>
        {photos.length > 1 && (
          <>
            {photo > 0 && <button type="button" tabIndex={-1} aria-hidden="true" onClick={() => slide(-1)} className={`${ARROW} left-2.5`}><ChevronLeft className="h-5 w-5" /></button>}
            {photo < photos.length - 1 && <button type="button" tabIndex={-1} aria-hidden="true" onClick={() => slide(1)} className={`${ARROW} right-2.5`}><ChevronRight className="h-5 w-5" /></button>}
            <span className="pointer-events-none absolute inset-x-0 bottom-2.5 z-[2] flex justify-center gap-1.5" aria-hidden="true">
              {photos.map((src, i) => <i key={src} className={`h-1.5 rounded-full bg-white shadow-[0_0_4px_rgb(0_0_0/0.45)] transition-all duration-300 ${i === photo ? 'w-4' : 'w-1.5 opacity-65'}`} />)}
            </span>
          </>
        )}
        {tags}
        {favoriteButton}
      </div>
      <div className="flex flex-1 flex-col gap-1.5 pt-4">
        <span className="text-xl font-semibold leading-tight tracking-[-0.01em] text-ink tabular-nums sm:text-2xl">{price}</span>
        <h3 className="m-0 text-[15px] font-normal leading-normal text-ink line-clamp-2">
          <Link href={href} className="text-ink no-underline after:absolute after:inset-0 after:content-[''] group-hover:text-blue-900">{title}</Link>
        </h3>
        {location && <p className="m-0 text-sm text-slate-ink">{location}</p>}
        {facts('text-slate-ink')}
      </div>
    </article>
  );
}
