import { cache } from 'react';
import { notFound, permanentRedirect } from 'next/navigation';
import type { Metadata } from 'next';
import { getLocationString, getPropertyById, recordPropertyView } from '@/lib/firestore';

export const dynamic = 'force-dynamic';
import { extractIdFromSlug, getPropertyPath } from '@/lib/propertySlug';
import { withResolvedMapUrl } from '@/lib/propertyMapServer';
import { getPropertyLabel, groupOfType } from '@/constants/propertyTypes';
import { formatMaskedPrice } from '@/lib/priceFormat';
import { SITE_URL, absoluteUrl } from '@/lib/site';
import { mainAreaOf } from '@/lib/areas';
import { areaPath, getAreaCategory, relatedListings } from '@/lib/areaPages';
import { getListingCards, getListingTitle } from '@/lib/listingData';
import { listingCode } from '@/lib/listingTitle';
import { galleryPhotos } from '@/lib/listingPhotos';
import Breadcrumbs from '@/components/Breadcrumbs';
import JsonLd from '@/components/JsonLd';
import RelatedProperties from '@/components/RelatedProperties';
import PropertyDetailClient from './PropertyDetailClient';

interface PropertyDetailPageProps {
  params: Promise<{ id: string }>;
}

const getProperty = cache(async (id: string) => getPropertyById(id));

function toIsoDate(value: unknown): string | undefined {
  if (!value) return undefined;
  if (typeof value === 'object' && 'toDate' in value && typeof value.toDate === 'function') {
    return value.toDate().toISOString();
  }
  if (typeof value === 'string' || typeof value === 'number') {
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? undefined : date.toISOString();
  }
  return undefined;
}

export async function generateMetadata({ params }: PropertyDetailPageProps): Promise<Metadata> {
  const { id } = await params;
  const property = await getProperty(extractIdFromSlug(id) || id);

  if (!property) {
    return { title: 'ไม่พบทรัพย์สิน', robots: { index: false, follow: true } };
  }

  const typeLabel = getPropertyLabel(property.type || property.propertyType || '') || 'อสังหาริมทรัพย์';
  const location = getLocationString(property.location) || property.province || 'ชลบุรี';
  const isRental = property.isRental || property.listingType === 'rent';
  const isInstallment = property.subListingType === 'installment_only' || property.directInstallment;
  const listingLabel = isInstallment ? 'ผ่อนตรง' : isRental ? 'ให้เช่า' : 'ขาย';
  const title = property.title ? await getListingTitle(property.id, property.title.trim()) : `${listingLabel}${typeLabel} ${location}`;
  const code = listingCode(property as { displayId?: string; propertyId?: string });
  const facts = [
    `${listingLabel}${typeLabel} ${location}`,
    property.bedrooms != null ? `${property.bedrooms} ห้องนอน` : '',
    property.bathrooms != null ? `${property.bathrooms} ห้องน้ำ` : '',
    property.area > 0 ? `พื้นที่ ${Math.round(property.area / 4)} ตารางวา` : '',
    property.price > 0 ? `ราคา ${formatMaskedPrice(property.price, isRental && !isInstallment)}` : '',
    code ? `รหัส ${code}` : '',
  ].filter(Boolean).join(' • ');
  const description = `${facts} ดูรูปภาพ รายละเอียด และนัดชมทรัพย์กับ SPS Property Solution`;
  const canonicalPath = getPropertyPath(property);
  // รูปการ์ดพรีวิว 1200×630 (รูปบ้าน + ชื่อ ราคา ห้อง) สำหรับ LINE / Facebook — ดู src/app/og/property/[id]/route.tsx
  const ogImage = `/og/property/${property.id}`;

  return {
    title,
    description,
    alternates: { canonical: canonicalPath },
    robots: { index: property.status === 'available', follow: true },
    openGraph: {
      title,
      description,
      url: canonicalPath,
      type: 'website',
      images: [{ url: ogImage, width: 1200, height: 630, alt: title }],
    },
    twitter: { card: 'summary_large_image', title, description, images: [ogImage] },
  };
}

export default async function PropertyDetailPage({ params }: PropertyDetailPageProps) {
  const { id } = await params;
  const property = await getProperty(extractIdFromSlug(id) || id);
  if (!property) notFound();

  const canonicalPath = getPropertyPath(property);
  if (decodeURIComponent(id) !== canonicalPath.split('/').pop()) permanentRedirect(encodeURI(canonicalPath));

  recordPropertyView({ propertyId: property.id, type: property.type }).catch(() => {});

  const title = property.title || 'อสังหาริมทรัพย์';
  const typeLabel = getPropertyLabel(property.type || property.propertyType || '') || 'อสังหาริมทรัพย์';
  const location = typeof property.location === 'object' ? property.location : null;
  const isRental = property.isRental || property.listingType === 'rent';
  const residenceType = typeLabel.includes('ที่ดิน') ? 'LandPlot' : typeLabel.includes('บ้าน') ? 'SingleFamilyResidence' : 'Residence';
  const residenceId = `${absoluteUrl(canonicalPath)}#residence`;
  const description = property.description?.replace(/\s+/g, ' ').trim() || `${isRental ? 'ให้เช่า' : 'ขาย'}${typeLabel} ${getLocationString(property.location)}`;
  const [propertyWithMap, cards, images] = await Promise.all([
    withResolvedMapUrl(property),
    getListingCards().catch(() => []),
    galleryPhotos(property),
  ]);
  const datePosted = toIsoDate(property.createdAt);
  const structuredData = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'RealEstateListing',
        '@id': `${absoluteUrl(canonicalPath)}#listing`,
        name: title,
        description,
        url: absoluteUrl(canonicalPath),
        image: images,
        ...(datePosted ? { datePosted } : {}),
        inLanguage: 'th',
        provider: { '@id': `${SITE_URL}/#business` },
        about: { '@id': residenceId },
      },
      {
        '@type': residenceType,
        '@id': residenceId,
        name: `${typeLabel} ${getLocationString(property.location)}`.trim(),
        ...(property.bedrooms != null ? { numberOfBedrooms: property.bedrooms } : {}),
        ...(property.bathrooms != null ? { numberOfBathroomsTotal: property.bathrooms } : {}),
        ...(property.area > 0 ? { additionalProperty: { '@type': 'PropertyValue', name: 'พื้นที่', value: `${Math.round(property.area / 4)} ตารางวา` } } : {}),
        address: {
          '@type': 'PostalAddress',
          ...(property.address ? { streetAddress: property.address } : {}),
          addressLocality: location?.district || getLocationString(property.location) || property.district || '',
          addressRegion: location?.province || property.province || 'ชลบุรี',
          addressCountry: 'TH',
        },
      },
    ],
  };

  const area = mainAreaOf(property);
  const group = groupOfType(property.type || property.propertyType || '');
  const category = group && getAreaCategory(group.id);

  return (
    <div className="bg-white pb-20 text-ink md:pb-0">
      <JsonLd data={structuredData} />
      <div className="mx-auto max-w-[1360px] px-5 pt-4 sm:px-8 sm:pt-6">
        <div className="mb-4">
          <Breadcrumbs items={[
            { name: 'ทรัพย์ทั้งหมด', href: '/properties' },
            ...(area ? [{ name: area.name, href: areaPath(area) }] : []),
            ...(area && category ? [{ name: category.label, href: areaPath(area, category) }] : []),
            { name: title, href: canonicalPath },
          ]} />
        </div>
        <PropertyDetailClient property={propertyWithMap} photos={images} />
      </div>
      <RelatedProperties listings={relatedListings(cards, property.id)} />
    </div>
  );
}
