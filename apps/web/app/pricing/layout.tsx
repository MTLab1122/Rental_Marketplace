import type { Metadata } from 'next';
import { constructMetadata } from '../../lib/seo';

export const metadata: Metadata = constructMetadata({
  title: 'Pricing & Landlord Plans | PeshawarRent',
  description:
    'Transparent pricing tiers for Peshawar landlords, hostel operators, and optional promoted property placements.',
  canonical: '/pricing',
});

export default function PricingLayout({ children }: { children: React.ReactNode }) {
  return children;
}
