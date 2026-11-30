import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'แชร์ไป LINE',
  robots: { index: false, follow: false },
};

export default function LiffLayout({ children }: { children: React.ReactNode }) {
  return children;
}
