'use client';

import { useEffect } from 'react';
import { track } from '@/lib/track';

const METHODS: [RegExp, string][] = [
  [/^tel:/, 'phone'],
  [/^mailto:/, 'email'],
  [/\/\/(www\.)?m\.me\//, 'messenger'],
  [/\/\/([a-z]+\.)?(line\.me|lin\.ee)\//, 'line'],
];

/** นับการกดปุ่มติดต่อทุกปุ่มบนเว็บจากจุดเดียว */
export default function ContactTracking() {
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const href = (event.target as Element | null)?.closest?.('a[href]')?.getAttribute('href') ?? '';
      const method = METHODS.find(([pattern]) => pattern.test(href))?.[1];
      if (method) track('contact', { method, page_path: window.location.pathname });
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, []);
  return null;
}
