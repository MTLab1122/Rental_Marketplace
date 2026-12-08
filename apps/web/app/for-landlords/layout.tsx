import type { Metadata } from 'next';
import { constructMetadata } from '../../lib/seo';

export const metadata: Metadata = constructMetadata({
  title: 'List Your Property in Peshawar | For Landlords | PeshawarRent',
  description:
    'List houses, portions, hostels, rooms, and apartments directly to verified tenants in Peshawar.',
  canonical: '/for-landlords',
});

export default function ForLandlordsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
