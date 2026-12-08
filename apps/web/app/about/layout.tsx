import type { Metadata } from 'next';
import { constructMetadata } from '../../lib/seo';

export const metadata: Metadata = constructMetadata({
  title: 'About PeshawarRent | Verified Peshawar Rental Marketplace',
  description:
    'Learn how PeshawarRent connects students, families, working professionals, and short-stay visitors with moderated rental accommodations in Peshawar.',
  canonical: '/about',
});

export default function AboutLayout({ children }: { children: React.ReactNode }) {
  return children;
}
