'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Heart } from 'lucide-react';
import { isFavorite, toggleFavorite } from '@/lib/favorites';
import { popIcon } from '@/lib/popIcon';
import { formatPriceShort, hasMaskedPriceRange } from '@/lib/priceFormat';
import { getCloudinaryMediumUrl, getCloudinaryThumbUrl } from '@/lib/cloudinary';
import { getPropertyLabel } from '@/constants/propertyTypes';
import { generatePropertySlug } from '@/lib/propertySlug';
import type { Property } from '@/lib/firestore';
import OptimizedImage from '@/components/OptimizedImage';

/**
 * ทรัพย์บนหน้าแรก: รูปเป็นตัวเอก ไม่มีกรอบการ์ด ราคาอยู่ใต้รูป
 * featured = ช่องใหญ่ของชุด ข้อความซ้อนบนรูป
 */
export default function HomeListingCard({
  property,
  isNew = false,
  featured = false,
}: {
  property: Property;
  isNew?: boolean;
  featured?: boolean;
}) {
  const [favorited, setFavorited] = useState(false);
  useEffect(() => {
    const timer = window.setTimeout(() => setFavorited(isFavorite(property.id)), 0);
    return () => window.clearTimeout(timer);
  }, [property.id]);

  const listingType = property.listingType || (property.isRental ? 'rent' : 'sale');
  const isInstallment = property.subListingType === 'installment_only' || property.directInstallment;
  const badge = isInstallment ? 'ผ่อนตรง' : listingType === 'rent' ? 'เช่า' : 'ขาย';
  const loc = typeof property.location === 'object' ? property.location : null;
  const location = loc ? [loc.district, loc.province].filter(Boolean).join(', ') : (property.district || property.province || '');
  const typeLabel = getPropertyLabel(property.type || property.propertyType || '') || 'อสังหาริมทรัพย์';
  const title = property.title?.trim() || typeLabel;
  const area = property.area != null && Number(property.area) > 0 ? Math.round(Number(property.area) / 4) : null;
  const slug = generatePropertySlug(property);
  const href = `/properties/${slug || property.id}`;
  const cover = property.coverImageUrl || property.images?.[0];
  const showPrice = property.showPrice !== false;
  const available = property.availability === 'available';
  const specs = [
    property.bedrooms != null ? `${property.bedrooms} นอน` : null,
    property.bathrooms != null ? `${property.bathrooms} น้ำ` : null,
    area != null ? `${area} ตร.ว.` : null,
  ].filter(Boolean);

  const price = (
    <>
      {formatPriceShort(property.price, listingType === 'rent', showPrice)}
      {hasMaskedPriceRange(property.price, property.priceMax) && (
        <span> – {formatPriceShort(property.priceMax, listingType === 'rent', showPrice)}</span>
      )}
    </>
  );

  const favoriteButton = (
    <button
      type="button"
      onClick={(event) => { setFavorited(toggleFavorite(property.id)); popIcon(event.currentTarget); }}
      aria-pressed={favorited}
      aria-label={favorited ? 'ลบออกจากรายการโปรด' : 'บันทึกเป็นรายการโปรด'}
      className="absolute right-1 top-1 z-[2] flex h-11 w-11 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-[-6px] focus-visible:outline-white"
    >
      <Heart
        className={`h-[22px] w-[22px] drop-shadow ${favorited ? 'fill-lamp text-lamp' : 'fill-black/25 text-white'}`}
        strokeWidth={1.7}
        aria-hidden="true"
      />
    </button>
  );

  const tags = (
    <span className="pointer-events-none absolute left-3 top-3 z-[1] flex gap-1.5">
      <span className="inline-flex min-h-[26px] items-center rounded-[3px] bg-white px-2.5 text-[13px] font-medium text-ink">{badge}</span>
      {isNew && <span className="inline-flex min-h-[26px] items-center rounded-[3px] bg-lamp px-2.5 text-[13px] font-medium text-ink">ใหม่</span>}
    </span>
  );

  if (featured) {
    return (
      <article className="group relative flex min-h-[420px] w-full overflow-hidden rounded bg-ink sm:min-h-[480px]">
        {cover && (
          <OptimizedImage
            src={getCloudinaryMediumUrl(cover) || cover}
            alt=""
            fill
            sizes="(max-width: 1024px) 100vw, 620px"
            className="tile-zoom object-cover"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/35 to-transparent" aria-hidden="true" />
        {tags}
        {favoriteButton}
        <div className="relative mt-auto flex w-full flex-col gap-2 p-6 text-white sm:p-8">
          <div className="text-[clamp(26px,3.1vw,38px)] font-medium leading-tight tracking-[-0.015em] tabular-nums">{price}</div>
          <h3 className="m-0 max-w-[30ch] text-lg font-medium leading-snug text-pretty">
            <Link href={href} className="text-white no-underline after:absolute after:inset-0 after:content-[''] group-hover:underline">
              {title}
            </Link>
          </h3>
          <p className="m-0 flex flex-wrap gap-x-4 gap-y-1 text-[15px] text-[#C9D5F2]">
            {location && <span>{location}</span>}
            {specs.map((spec) => <span key={spec} className="tabular-nums">{spec}</span>)}
            <span className={available ? 'text-[#8EE3B0]' : 'text-[#F6C177]'}>{available ? 'ว่าง' : 'ติดจอง'}</span>
          </p>
        </div>
      </article>
    );
  }

  return (
    <article className="group relative flex w-full flex-col">
      <div className="relative aspect-[4/3] overflow-hidden rounded bg-mist">
        {cover && (
          <OptimizedImage
            src={getCloudinaryThumbUrl(cover) || cover}
            alt=""
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 50vw, 300px"
            className="tile-zoom object-cover"
          />
        )}
        {tags}
        {favoriteButton}
      </div>
      <div className="flex flex-1 flex-col gap-1 pt-3.5">
        <div className="flex items-baseline justify-between gap-3">
          <span className="text-lg font-semibold leading-tight text-ink tabular-nums sm:text-[21px]">{price}</span>
          <span className={`shrink-0 text-[13px] font-medium ${available ? 'text-[#166534]' : 'text-[#92400E]'}`}>
            {available ? 'ว่าง' : 'ติดจอง'}
          </span>
        </div>
        <h3 className="m-0 text-[15px] font-normal leading-snug text-ink line-clamp-2">
          <Link href={href} className="text-ink no-underline after:absolute after:inset-0 after:content-[''] group-hover:underline">
            {title}
          </Link>
        </h3>
        <p className="m-0 flex flex-wrap gap-x-3 text-sm text-slate-ink">
          {location && <span>{location}</span>}
          {specs.map((spec) => <span key={spec} className="tabular-nums">{spec}</span>)}
        </p>
      </div>
    </article>
  );
}
