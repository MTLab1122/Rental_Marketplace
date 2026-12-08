import type { Metadata } from 'next';
import { constructMetadata } from '../../../lib/seo';

export const metadata: Metadata = constructMetadata({
  title: 'Review Preferences | Onboarding | PeshawarRent',
  canonical: '/onboarding/review',
  noIndex: true,
});

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
