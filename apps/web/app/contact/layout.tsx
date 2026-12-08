import type { Metadata } from 'next';
import { constructMetadata } from '../../lib/seo';

export const metadata: Metadata = constructMetadata({
  title: 'Contact PeshawarRent | Local Peshawar Support Desk',
  description:
    'Reach the PeshawarRent local support team for student hostels, family housing verification, landlord listings, and tenancy inquiries.',
  canonical: '/contact',
});

export default function ContactLayout({ children }: { children: React.ReactNode }) {
  return children;
}
