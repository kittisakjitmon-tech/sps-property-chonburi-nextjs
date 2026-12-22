import Link from 'next/link';
import JsonLd from '@/components/JsonLd';
import { absoluteUrl } from '@/lib/site';

export interface Crumb {
  name: string;
  href: string;
}

/** เส้นทางของหน้า พร้อม BreadcrumbList ให้ Google (รายการสุดท้ายคือหน้าปัจจุบัน) */
export default function Breadcrumbs({ items }: { items: Crumb[] }) {
  const trail = [{ name: 'หน้าแรก', href: '/' }, ...items];
  return (
    <nav aria-label="เส้นทางของหน้า">
      <JsonLd data={{
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: trail.map((crumb, index) => ({ '@type': 'ListItem', position: index + 1, name: crumb.name, item: absoluteUrl(crumb.href) })),
      }} />
      <ol className="m-0 flex list-none flex-wrap items-center gap-x-2 p-0 text-sm text-slate-ink">
        {trail.map((crumb, index) => index < trail.length - 1 ? (
          <li key={crumb.href} className="flex items-center gap-x-2">
            <Link href={crumb.href} className="inline-flex min-h-8 items-center text-slate-ink no-underline hover:text-ink hover:underline">{crumb.name}</Link>
            <span aria-hidden="true">/</span>
          </li>
        ) : (
          <li key={crumb.href} aria-current="page" className="min-w-0 max-w-full truncate text-ink">{crumb.name}</li>
        ))}
      </ol>
    </nav>
  );
}
