import type { Metadata } from 'next';
import { constructMetadata } from '../../lib/seo';

export const metadata: Metadata = constructMetadata({
  title: 'Browse Verified Rentals in Peshawar | PeshawarRent',
  description:
    'Filter student, family, working professional, and short-stay rentals in Peshawar by locality, monthly budget, rooms, furnishing, and stay duration.',
  canonical: '/properties',
});

export default function PropertiesLayout({ children }: { children: React.ReactNode }) {
  return children;
}
