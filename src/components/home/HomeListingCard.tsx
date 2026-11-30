'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Bath, BedDouble, Heart, MapPin, Square } from 'lucide-react';
import { isFavorite, toggleFavorite } from '@/lib/favorites';
import { formatPriceShort } from '@/lib/priceFormat';
import { getCloudinaryThumbUrl } from '@/lib/cloudinary';
import { getPropertyLabel } from '@/constants/propertyTypes';
import { generatePropertySlug } from '@/lib/propertySlug';
import type { Property } from '@/lib/firestore';
import OptimizedImage from '@/components/OptimizedImage';

/** การ์ดทรัพย์บนหน้าแรก (ดีไซน์ "แบบผสม"): ขอบบาง ราคาใต้รูป ป้ายมุมรูป และสเปกใต้เส้นคั่น */
export default function HomeListingCard({ property, isNew = false }: { property: Property; isNew?: boolean }) {
  const [favorited, setFavorited] = useState(false);
  useEffect(() => {
    const timer = window.setTimeout(() => setFavorited(isFavorite(property.id)), 0);
    return () => window.clearTimeout(timer);
  }, [property.id]);

  const listingType = property.listingType || (property.isRental ? 'rent' : 'sale');
  const isInstallment = property.subListingType === 'installment_only' || property.directInstallment;
  const badge = `${isInstallment ? 'ผ่อนตรง' : listingType === 'rent' ? 'เช่า' : 'ขาย'}${isNew ? 'ใหม่' : ''}`;
  const loc = typeof property.location === 'object' ? property.location : null;
  const location = loc ? [loc.district, loc.province].filter(Boolean).join(', ') : (property.district || property.province || '');
  const typeLabel = getPropertyLabel(property.type || property.propertyType || '') || 'อสังหาริมทรัพย์';
  const title = property.title?.trim() || typeLabel;
  const area = property.area != null && Number(property.area) > 0 ? Math.round(Number(property.area) / 4) : null;
  const slug = generatePropertySlug(property);
  const href = `/properties/${slug || property.id}`;
  const cover = property.coverImageUrl || property.images?.[0];
  const showPrice = property.showPrice !== false;

  return (
    <article className="group flex w-full flex-col overflow-hidden rounded border border-[#DCE4F2] bg-white">
      <div className="relative aspect-[4/3] bg-[#DCE4F2]">
        <Link href={href} className="absolute inset-0" aria-label={`ดูรายละเอียด ${title}`}>
          {cover && (
            <OptimizedImage
              src={getCloudinaryThumbUrl(cover) || cover}
              alt={title}
              fill
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 380px"
              className="object-cover"
            />
          )}
        </Link>
        <span className="pointer-events-none absolute left-3 top-3 inline-flex min-h-[26px] items-center rounded-[3px] border border-[#DCE4F2] bg-white px-2.5 text-[13px] font-semibold text-[#0F1B3D]">
          {badge}
        </span>
        <button
          type="button"
          onClick={() => setFavorited(toggleFavorite(property.id))}
          aria-pressed={favorited}
          aria-label={favorited ? 'ลบออกจากรายการโปรด' : 'บันทึกเป็นรายการโปรด'}
          className="absolute right-1 top-1 flex h-11 w-11 items-center justify-center"
        >
          <Heart
            className={`h-[22px] w-[22px] drop-shadow ${favorited ? 'fill-blue-900 text-blue-900' : 'fill-white text-[#0F1B3D]'}`}
            strokeWidth={1.7}
            aria-hidden="true"
          />
        </button>
      </div>

      <div className="flex flex-1 flex-col gap-3 p-5">
        <div className="text-2xl font-bold leading-tight tracking-[-0.01em] text-blue-900 tabular-nums">
          {formatPriceShort(property.price, listingType === 'rent', showPrice)}
          {property.priceMax != null && property.priceMax > property.price && (
            <span> – {formatPriceShort(property.priceMax, listingType === 'rent', showPrice)}</span>
          )}
        </div>
        <div>
          <Link href={href} className="block text-base font-semibold leading-snug text-[#0F1B3D] line-clamp-2 group-hover:underline">
            {title}
          </Link>
          {location && (
            <div className="mt-1.5 flex items-center gap-1.5 text-sm text-[#4A5878]">
              <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span className="truncate">{location}</span>
            </div>
          )}
        </div>
        <div className="mt-auto flex items-center gap-[18px] border-t border-[#DCE4F2] pt-3.5 text-sm text-[#0F1B3D] tabular-nums">
          <span className="inline-flex items-center gap-1.5">
            <BedDouble className="h-[18px] w-[18px] text-[#4A5878]" aria-label="ห้องนอน" role="img" />
            {property.bedrooms ?? '-'}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Bath className="h-[18px] w-[18px] text-[#4A5878]" aria-label="ห้องน้ำ" role="img" />
            {property.bathrooms ?? '-'}
          </span>
          {area != null && (
            <span className="inline-flex items-center gap-1.5">
              <Square className="h-[18px] w-[18px] text-[#4A5878]" aria-label="พื้นที่" role="img" />
              {area} ตร.ว.
            </span>
          )}
          {property.availability === 'available' ? (
            <span className="ml-auto inline-flex items-center gap-1.5 text-[13px] font-medium text-[#166534]">
              <span className="h-[7px] w-[7px] rounded-full bg-[#166534]" />ว่าง
            </span>
          ) : (
            <span className="ml-auto inline-flex items-center gap-1.5 text-[13px] font-medium text-[#92400E]">
              <span className="h-[7px] w-[7px] rounded-full bg-[#92400E]" />ติดจอง
            </span>
          )}
        </div>
      </div>
    </article>
  );
}
