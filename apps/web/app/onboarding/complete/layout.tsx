import type { Metadata } from 'next';
import { constructMetadata } from '../../../lib/seo';

export const metadata: Metadata = constructMetadata({
  title: 'Matched Accommodations | Onboarding | PeshawarRent',
  canonical: '/onboarding/complete',
  noIndex: true,
});

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
