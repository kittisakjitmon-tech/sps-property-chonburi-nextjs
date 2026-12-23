import type { Metadata } from 'next';
import { shareImages } from '@/lib/shareImage';
import { notFound } from 'next/navigation';
import AreaLinks from '@/components/AreaLinks';
import JsonLd from '@/components/JsonLd';
import { getListingCards } from '@/lib/listingData';
import { LISTINGS_PER_PAGE, filterListings } from '@/lib/propertySearch';
import { getPropertyPath } from '@/lib/propertySlug';
import { getPropertySearchIntent } from '@/lib/searchIntent';
import { absoluteUrl } from '@/lib/site';
import PropertiesClient from './PropertiesClient';

export const dynamic = 'force-dynamic';

/** หน้าที่กรองแล้วเหลือน้อยกว่านี้ ไม่ให้ Google เก็บ */
const MIN_FILTERED_INDEX = 3;

type PageSearchParams = Promise<Record<string, string | string[] | undefined>>;

function toUrlSearchParams(searchParams: Record<string, string | string[] | undefined>) {
  const params = new URLSearchParams();
  Object.entries(searchParams).forEach(([key, value]) => {
    const single = Array.isArray(value) ? value[0] : value;
    if (single) params.set(key, single);
  });
  return params;
}

async function search(searchParams: PageSearchParams) {
  const params = toUrlSearchParams(await searchParams);
  const intent = getPropertySearchIntent(params);
  const cards = await getListingCards().catch((error) => {
    console.error('Error fetching properties:', error);
    return null;
  });
  return { params, intent, cards, matched: cards ? filterListings(cards, intent.filters) : [] };
}

export async function generateMetadata({ searchParams }: { searchParams: PageSearchParams }): Promise<Metadata> {
  const { intent, cards, matched } = await search(searchParams);
  const index = intent.indexable && (!cards || matched.length >= MIN_FILTERED_INDEX);
  return {
    title: intent.title,
    description: intent.description,
    alternates: { canonical: intent.canonicalPath },
    robots: { index, follow: true },
    openGraph: { title: intent.title, description: intent.description, url: intent.canonicalPath, type: 'website', images: shareImages('properties') },
    twitter: { title: intent.title, description: intent.description, images: shareImages('properties') },
  };
}

export default async function PropertiesPage({ searchParams }: { searchParams: PageSearchParams }) {
  const { params, intent, cards, matched } = await search(searchParams);
  const { page } = intent.filters;
  if (cards && page > 1 && page > Math.ceil(matched.length / LISTINGS_PER_PAGE)) notFound();

  const start = (page - 1) * LISTINGS_PER_PAGE;
  const items = matched.slice(start, start + LISTINGS_PER_PAGE);
  const pageUrl = absoluteUrl(intent.canonicalPath);

  return (
    <>
      {intent.indexable && items.length > 0 && (
        <JsonLd data={{
          '@context': 'https://schema.org',
          '@type': 'CollectionPage',
          url: pageUrl,
          name: intent.title,
          description: intent.description,
          inLanguage: 'th',
          mainEntity: {
            '@type': 'ItemList',
            numberOfItems: matched.length,
            itemListElement: items.map((property, index) => ({
              '@type': 'ListItem',
              position: start + index + 1,
              url: absoluteUrl(getPropertyPath(property)),
              name: property.title || 'อสังหาริมทรัพย์',
            })),
          },
        }} />
      )}
      <PropertiesClient initialItems={items} initialTotal={cards ? matched.length : null} initialQuery={params.toString()} />
      {cards && <AreaLinks cards={cards} />}
    </>
  );
}
