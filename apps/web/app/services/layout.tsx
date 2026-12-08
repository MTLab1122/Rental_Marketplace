import type { Metadata } from 'next';
import { constructMetadata } from '../../lib/seo';

export const metadata: Metadata = constructMetadata({
  title: 'Platform Services | Student, Family, Professional & Short-Stay Rentals',
  description:
    'Explore PeshawarRent discovery filters, landlord verification workflows, digital lease documentation, and moderation safeguards in Peshawar.',
  canonical: '/services',
});

export default function ServicesLayout({ children }: { children: React.ReactNode }) {
  return children;
}
