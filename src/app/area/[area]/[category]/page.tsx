import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import AreaPage, { areaMetadata } from '@/components/AreaPage';
import { getArea } from '@/lib/areas';
import { getAreaCategory, indexedAreaPages } from '@/lib/areaPages';
import { getListingCards } from '@/lib/listingData';

export const revalidate = 300;

type Props = { params: Promise<{ area: string; category: string }> };

export async function generateStaticParams() {
  return indexedAreaPages(await getListingCards())
    .flatMap(({ area, category }) => (category ? [{ area: area.slug, category: category.id }] : []));
}

async function resolve(params: Props['params']) {
  const { area, category } = await params;
  return { area: getArea(area), category: getAreaCategory(category) };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { area, category } = await resolve(params);
  return area && category ? areaMetadata(area, category) : {};
}

export default async function Page({ params }: Props) {
  const { area, category } = await resolve(params);
  if (!area || !category) notFound();
  return <AreaPage area={area} category={category} />;
}
