import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import AreaPage, { areaMetadata } from '@/components/AreaPage';
import { AREAS, getArea } from '@/lib/areas';

export const revalidate = 300;

type Props = { params: Promise<{ area: string }> };

export function generateStaticParams() {
  return AREAS.map((area) => ({ area: area.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const area = getArea((await params).area);
  return area ? areaMetadata(area) : {};
}

export default async function Page({ params }: Props) {
  const area = getArea((await params).area);
  if (!area) notFound();
  return <AreaPage area={area} />;
}
