'use client';

import { useCallback, useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { Calendar, Check, ChevronDown, Copy, Heart, MapPin, MessageCircle, Phone, Share2, X } from 'lucide-react';
import LeadForm from '@/components/LeadForm';
import MortgageCalculator from '@/components/MortgageCalculator';
import PropertyGallery from '@/components/PropertyGallery';
import ThaiText from '@/components/ThaiText';
import PropertyVariantsTable from '@/components/PropertyVariantsTable';
import Toast from '@/components/Toast';
import { CONTACT, PRIMARY_CHAT_LABEL, PRIMARY_CHAT_URL } from '@/constants/contact';
import { getPropertyLabel } from '@/constants/propertyTypes';
import { useDialog } from '@/hooks/useDialog';
import { isValidImageUrl } from '@/lib/cloudinary';
import { isFavorite, toggleFavorite } from '@/lib/favorites';
import type { Property } from '@/lib/firestore';
import { popIcon } from '@/lib/popIcon';
import { DIRECT_INSTALLMENT_PER_BAHT, formatMonthlyRange, formatPrice, hasMaskedPriceRange } from '@/lib/priceFormat';
import { getPropertyLocations, getPropertyVariants } from '@/lib/propertyGroups';
import { getPropertyMapEmbed } from '@/lib/propertyMap';
import { track } from '@/lib/track';

/** LIFF สำหรับปุ่ม "แชร์การ์ดไป LINE" — ดู src/app/liff/share/page.tsx */
const LIFF_ID = process.env.NEXT_PUBLIC_LIFF_ID?.trim() || '';
const FALLBACK_IMAGE = 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=1200';

const NeighborhoodData = dynamic(() => import('@/components/NeighborhoodData'), {
  ssr: false,
});

const H2 = 'm-0 text-xl font-medium text-ink';
const PRIMARY = 'inline-flex min-h-[52px] items-center justify-center gap-2 rounded bg-blue-900 px-5 font-semibold text-white no-underline hover:bg-ink';
const SECONDARY = 'inline-flex min-h-[52px] items-center justify-center gap-2 rounded border border-blue-900 px-5 font-semibold text-blue-900 no-underline hover:bg-mist';
const QUIET = 'inline-flex min-h-11 items-center gap-2 rounded px-2 text-[15px] font-medium text-ink hover:bg-mist';

interface PropertyDetail extends Property {
  displayId?: string;
  propertyId?: string;
  propertySubStatus?: string;
  totalFloors?: number;
  nearbyPlaces?: unknown[];
}

export default function PropertyDetailClient({ property }: { property: PropertyDetail }) {
  const [locationIndex, setLocationIndex] = useState(0);
  const [favorited, setFavorited] = useState(false);
  const [copied, setCopied] = useState(false);
  const [isSharing, setIsSharing] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [showToast, setShowToast] = useState(false);
  const [showMobileForm, setShowMobileForm] = useState(false);
  const closeMobileForm = useCallback(() => setShowMobileForm(false), []);
  const mobileFormDialogRef = useDialog(showMobileForm, closeMobileForm);
  const typeLabel = getPropertyLabel(property.type || property.propertyType || '') || 'อสังหาริมทรัพย์';

  useEffect(() => {
    track('view_item', { item_id: property.id, item_category: typeLabel });
    const timer = window.setTimeout(() => setFavorited(isFavorite(property.id)), 0);
    return () => window.clearTimeout(timer);
  }, [property.id, typeLabel]);

  const handleShare = async () => {
    setIsSharing(true);
    track('share', { method: 'share_page', item_id: property.id });
    try {
      const { createOrReuseShareLink } = await import('@/lib/firestore');
      const link = await createOrReuseShareLink({
        propertyId: property.id,
        createdBy: 'public_share',
        ttlHours: 24,
      });
      const shareUrl = `${window.location.origin}/share/${link.id}`;
      window.open(shareUrl, '_blank', 'noopener,noreferrer');
    } catch (error) {
      console.error('Share error:', error);
      setToastMessage('ไม่สามารถสร้างลิงก์แชร์ได้');
      setShowToast(true);
    } finally {
      setIsSharing(false);
    }
  };

  const handleCopyLink = async () => {
    try {
      // ลิงก์สั้นตัวอังกฤษล้วนของโดเมนเรา — LINE/Facebook ตรวจจับลิงก์ได้ครบและดึงการ์ดพรีวิวได้
      // (ลิงก์ slug ภาษาไทยมักถูก LINE ตัดกลางทาง) /properties/{id} จะ redirect ไปหน้าเต็มเอง
      const shortUrl = `${window.location.origin}/properties/${property.id}`;
      await navigator.clipboard.writeText(shortUrl);
      track('share', { method: 'copy_link', item_id: property.id });
      setToastMessage('คัดลอกลิงก์แล้ว');
      setShowToast(true);
      setCopied(true);
      setTimeout(() => setCopied(false), 3000);
    } catch (err) {
      console.error('Copy error:', err);
      setToastMessage('ไม่สามารถคัดลอกลิงก์ได้');
      setShowToast(true);
    }
  };

  const loc = typeof property.location === 'object' && property.location !== null ? property.location : {};
  const agent = property.agentContact || {};
  const isRental = property.isRental || property.listingType === 'rent';
  const isInstallment = property.subListingType === 'installment_only' || property.directInstallment;
  const title = property.title || typeLabel;
  const code = property.displayId || property.propertyId;

  const images = [...new Set([property.coverImageUrl, ...(property.images || [])])].filter((image): image is string => Boolean(image) && isValidImageUrl(image as string));
  const areaSqWa = Number(property.area) > 0 ? Math.round(Number(property.area) / 4) : null;

  // Map: พิกัดจริง → ลิงก์ที่บันทึกไว้ → แผนที่ระดับพื้นที่
  // ทรัพย์ที่มีหลายทำเล: แผนที่เปลี่ยนตามทำเลที่เลือก (ไม่มีหมุด = แผนที่ระดับตำบล)
  const locations = getPropertyLocations(property);
  const variants = getPropertyVariants(property);
  const activeLocation = locations[Math.min(locationIndex, locations.length - 1)];
  const mapEmbed = locations.length > 1
    ? getPropertyMapEmbed({ mapUrl: activeLocation.mapUrl, lat: activeLocation.lat, lng: activeLocation.lng, location: { subDistrict: activeLocation.subDistrict, district: activeLocation.district, province: activeLocation.province } })
    : getPropertyMapEmbed(property);
  const hasNearby = (property.lat != null && property.lng != null) || Boolean(property.nearbyPlaces?.length);

  const place = locations.length > 1
    ? `${locations.length} ทำเล: ${locations.map((l) => l.label || l.locationDisplay || l.subDistrict).filter(Boolean).join(', ')}`
    : [loc.subDistrict, loc.district, loc.province].filter(Boolean).join(', ');
  const specs = [
    { label: 'ห้องนอน', value: property.bedrooms },
    { label: 'ห้องน้ำ', value: property.bathrooms },
    { label: 'ที่ดิน', value: areaSqWa && `${areaSqWa} ตร.ว.` },
    { label: 'จำนวนชั้น', value: property.totalFloors },
    { label: 'สภาพ', value: property.propertyCondition },
  ].filter(({ value }) => value != null && value !== '' && value !== 0);

  const notify = (message: string) => { setToastMessage(message); setShowToast(true); };
  const leadForm = (onDone?: () => void) => (
    <LeadForm
      titled={Boolean(onDone)}
      propertyId={code || property.id}
      propertyTitle={property.title}
      onSuccess={(message) => { notify(message); onDone?.(); }}
    />
  );

  return (
    <>
      <div className="grid gap-x-12 gap-y-8 pb-14 lg:grid-cols-[minmax(0,1fr)_380px] lg:pb-20">
        <div className="min-w-0">
          <div className="-mx-5 sm:mx-0">
            <PropertyGallery images={images.length > 0 ? images : [FALLBACK_IMAGE]} alt={`${typeLabel} ${place}`.trim()} />
          </div>

          <h1 className="m-0 mt-6 text-[clamp(23px,3vw,34px)] font-medium leading-[1.35] tracking-[-0.01em] text-pretty text-ink sm:mt-8"><ThaiText>{title}</ThaiText></h1>
          <p className="m-0 mt-2 flex items-start gap-1.5 text-slate-ink"><MapPin className="mt-1 h-4 w-4 shrink-0" aria-hidden="true" />{place}</p>
          <p className="m-0 mt-4 text-[clamp(26px,3vw,34px)] font-semibold leading-tight text-ink tabular-nums">
            {formatPrice(property.price, isRental && !isInstallment)}
            {hasMaskedPriceRange(property.price, property.priceMax) && ` – ${formatPrice(property.priceMax, isRental && !isInstallment)}`}
          </p>
          {isInstallment && property.price > 0 && (
            <p className="m-0 mt-1 text-slate-ink">ผ่อนตรงประมาณ {formatMonthlyRange(property.price, DIRECT_INSTALLMENT_PER_BAHT)} บาท/เดือน</p>
          )}

          {specs.length > 0 && (
            <dl className="m-0 mt-6 flex flex-wrap gap-x-10 gap-y-4 border-y border-hairline py-5">
              {specs.map(({ label, value }) => (
                <div key={label}>
                  <dt className="text-sm text-slate-ink">{label}</dt>
                  <dd className="m-0 mt-0.5 text-lg font-medium text-ink tabular-nums">{value}</dd>
                </div>
              ))}
            </dl>
          )}

          <div className="-ml-2 mt-3 flex flex-wrap items-center gap-x-2">
            <button type="button" aria-pressed={favorited} onClick={(event) => { const next = toggleFavorite(property.id); setFavorited(next); popIcon(event.currentTarget); if (next) track('add_to_wishlist', { item_id: property.id }); }} className={QUIET}>
              <Heart className={`h-[18px] w-[18px] ${favorited ? 'fill-red-600 text-red-600' : ''}`} aria-hidden="true" />{favorited ? 'บันทึกแล้ว' : 'บันทึก'}
            </button>
            <button type="button" onClick={handleShare} disabled={isSharing} className={QUIET}>
              <Share2 className="h-[18px] w-[18px]" aria-hidden="true" />แชร์
            </button>
            <button type="button" onClick={handleCopyLink} className={QUIET}>
              {copied ? <Check className="h-[18px] w-[18px]" aria-hidden="true" /> : <Copy className="h-[18px] w-[18px]" aria-hidden="true" />}{copied ? 'คัดลอกแล้ว' : 'คัดลอกลิงก์'}
            </button>
            {LIFF_ID && (
              <a href={`https://liff.line.me/${LIFF_ID}?id=${encodeURIComponent(property.id)}`} target="_blank" rel="noopener noreferrer" className={`${QUIET} no-underline`}>
                <MessageCircle className="h-[18px] w-[18px]" aria-hidden="true" />ส่งการ์ดไป LINE
              </a>
            )}
            {code && <span className="ml-2 text-sm text-slate-ink sm:ml-auto">รหัส {code}</span>}
          </div>

          {(property.description || variants.length > 1) && (
            <section className="mt-9">
              <h2 className={H2}>รายละเอียด</h2>
              {property.description && <p className="m-0 mt-3 max-w-[72ch] whitespace-pre-line text-[17px] leading-[1.85] text-[#2b3a5e]">{property.description}</p>}
              <div className="mt-6"><PropertyVariantsTable variants={variants} isRental={isRental} /></div>
            </section>
          )}

          <section className="mt-10">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className={H2}>ที่ตั้ง</h2>
              {mapEmbed.externalUrl && (
                <a href={mapEmbed.externalUrl} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center font-medium text-blue-900 underline underline-offset-4">เปิดใน Google Maps</a>
              )}
            </div>
            {locations.length > 1 && (
              <div role="group" aria-label="เลือกทำเลที่จะดูบนแผนที่" className="mt-3 flex flex-wrap gap-2">
                {locations.map((l, i) => (
                  <button key={i} type="button" aria-pressed={l === activeLocation} onClick={() => setLocationIndex(i)}
                    className={`min-h-11 rounded-full border px-4 text-[15px] ${l === activeLocation ? 'border-blue-900 bg-blue-900 text-white' : 'border-hairline text-ink hover:border-blue-900'}`}>
                    {[l.label, l.locationDisplay || l.subDistrict].filter(Boolean).join(' ')}
                  </button>
                ))}
              </div>
            )}
            {mapEmbed.url ? (
              <>
                <div className="mt-3 aspect-[4/3] overflow-hidden rounded bg-mist sm:aspect-video">
                  <iframe title="แผนที่ตำแหน่งที่ตั้งของทรัพย์" src={mapEmbed.url} className="h-full w-full border-0" allowFullScreen loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
                </div>
                {mapEmbed.mode === 'area' && <p className="m-0 mt-2 text-sm text-slate-ink">ตำแหน่งโดยประมาณ{mapEmbed.areaQuery ? ` (${mapEmbed.areaQuery})` : ''}</p>}
              </>
            ) : <p className="m-0 mt-3 text-slate-ink">สอบถามตำแหน่งจากทีมงานได้ก่อนนัดชม</p>}
          </section>

          {hasNearby && <NeighborhoodData property={property} />}

          {!isRental && property.price > 0 && (
            <details className="group mt-10 border-y border-hairline">
              <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between text-xl font-medium text-ink [&::-webkit-details-marker]:hidden">
                คำนวณค่างวด<ChevronDown className="h-5 w-5 transition-transform group-open:rotate-180" aria-hidden="true" />
              </summary>
              <div className="pb-6"><MortgageCalculator price={property.price} /></div>
            </details>
          )}
        </div>

        <aside>
          <div className="space-y-4 lg:sticky lg:top-[84px]">
            <div className="hidden gap-3 md:grid md:grid-cols-2 lg:grid-cols-1">
              <a href={PRIMARY_CHAT_URL} target="_blank" rel="noopener noreferrer" className={PRIMARY}>
                <MessageCircle className="h-5 w-5" aria-hidden="true" />สอบถามผ่าน {PRIMARY_CHAT_LABEL}
              </a>
              {CONTACT.phone && <a href={`tel:${CONTACT.phone.replace(/[^+\d]/g, '')}`} className={SECONDARY}><Phone className="h-5 w-5" aria-hidden="true" />{CONTACT.phone}</a>}
            </div>
            <div className="rounded border border-hairline p-5 sm:p-6">{leadForm()}</div>
            {agent.name && (
              <p className="m-0 text-[15px] text-slate-ink">ผู้ประกาศ <span className="font-medium text-ink">{agent.name}</span>{agent.phone && ` ${agent.phone}`}</p>
            )}
          </div>
        </aside>
      </div>

      <Toast message={toastMessage} isVisible={showToast} onClose={() => setShowToast(false)} duration={3000} />

      <div className="fixed inset-x-0 bottom-0 z-40 flex gap-2 border-t border-hairline bg-white p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:hidden">
        {CONTACT.phone && <a href={`tel:${CONTACT.phone.replace(/[^+\d]/g, '')}`} aria-label={`โทร ${CONTACT.phone}`} className={`${SECONDARY} px-4`}><Phone className="h-5 w-5" aria-hidden="true" /></a>}
        <a href={PRIMARY_CHAT_URL} target="_blank" rel="noopener noreferrer" className={`${SECONDARY} flex-1 px-3`}>
          <MessageCircle className="h-5 w-5" aria-hidden="true" />{PRIMARY_CHAT_LABEL}
        </a>
        <button type="button" onClick={() => setShowMobileForm(true)} className={`${PRIMARY} flex-[1.4] px-3`}>
          <Calendar className="h-5 w-5" aria-hidden="true" />นัดชมทรัพย์
        </button>
      </div>

      {showMobileForm && (
        <div className="fixed inset-0 z-[110] md:hidden">
          <div className="absolute inset-0 bg-ink/50" onClick={closeMobileForm} aria-hidden="true" />
          <div ref={mobileFormDialogRef} role="dialog" aria-modal="true" aria-labelledby="mobile-form-title" tabIndex={-1} className="absolute inset-x-0 bottom-0 max-h-[90dvh] overflow-y-auto overscroll-contain rounded-t-2xl bg-white">
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-hairline bg-white py-2 pl-5 pr-2">
              <h2 id="mobile-form-title" className="m-0 text-lg font-medium text-ink">นัดชมทรัพย์</h2>
              <button type="button" onClick={closeMobileForm} aria-label="ปิดฟอร์มนัดชม" className="flex h-11 w-11 items-center justify-center rounded hover:bg-mist"><X className="h-5 w-5" aria-hidden="true" /></button>
            </div>
            <div className="p-5 pb-8">{leadForm(closeMobileForm)}</div>
          </div>
        </div>
      )}
    </>
  );
}
