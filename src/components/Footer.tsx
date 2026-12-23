import Link from 'next/link';
import OptimizedImage from '@/components/OptimizedImage';
import { COMPANY, COMPANY_ADDRESS, CONTACT, PRIMARY_CHAT_LABEL, PRIMARY_CHAT_URL } from '@/constants/contact';
import { AREA_LINKS, PAGE_LINKS, TYPE_LINKS } from '@/constants/navigation';

const GROUPS = [
  { title: 'บ้านตามทำเล', links: AREA_LINKS },
  { title: 'บ้านในชลบุรี', links: TYPE_LINKS },
  { title: 'บริการ', links: [...PAGE_LINKS, { href: '/post', label: 'ฝากขาย ฝากเช่า' }, { href: '/privacy', label: 'นโยบายความเป็นส่วนตัว' }] },
];

const LINK = 'inline-flex min-h-9 items-center text-[15px] text-[#C8D3EA] no-underline hover:text-white hover:underline';

export default function Footer() {
  return (
    <footer className="mx-3 mb-3 rounded-[36px] bg-ink text-white sm:mx-5 sm:mb-5">
      <div className="mx-auto max-w-[1360px] px-5 pb-10 pt-12 sm:px-8 sm:pt-16">
        <div className="grid gap-x-8 gap-y-10 sm:grid-cols-3 lg:grid-cols-[1.5fr_1fr_1fr_1fr]">
          <div className="sm:col-span-3 lg:col-span-1">
            <div className="flex items-center gap-3">
              <OptimizedImage src="/logo.png" alt="" width={44} height={44} className="h-11 w-11 rounded object-contain" />
              <p className="m-0 text-lg font-semibold">SPS Property Solution</p>
            </div>
            <address className="mt-4 max-w-[36ch] text-[15px] not-italic leading-relaxed text-[#C8D3EA]">
              {COMPANY.legalName}<br />{COMPANY_ADDRESS}
            </address>
            <div className="mt-3 flex flex-col items-start">
              {CONTACT.phone && <a href={`tel:${CONTACT.phone.replace(/[^+\d]/g, '')}`} className={LINK}>{CONTACT.phone}</a>}
              <a href={PRIMARY_CHAT_URL} target="_blank" rel="noopener noreferrer" className={LINK}>แชทผ่าน {PRIMARY_CHAT_LABEL} ได้ตลอด 24 ชั่วโมง</a>
              <a href={`mailto:${CONTACT.email}`} className={LINK}>{CONTACT.email}</a>
              <a href={CONTACT.facebookUrl} target="_blank" rel="noopener noreferrer" className={LINK}>Facebook</a>
            </div>
          </div>
          {GROUPS.map(({ title, links }) => (
            <nav key={title} aria-label={title}>
              <h2 className="m-0 mb-2 text-base font-medium">{title}</h2>
              <ul className="m-0 grid list-none grid-cols-2 gap-x-4 p-0 sm:grid-cols-1">
                {links.map(({ href, label }) => <li key={href}><Link href={href} prefetch={false} className={LINK}>{label}</Link></li>)}
              </ul>
            </nav>
          ))}
        </div>
        <p className="m-0 mt-10 border-t border-white/15 pt-6 text-sm text-[#C8D3EA]">© {new Date().getFullYear()} SPS Property Solution</p>
      </div>
    </footer>
  );
}
