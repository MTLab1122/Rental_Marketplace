import type { Metadata } from 'next';
import { constructMetadata } from '../../lib/seo';

export const metadata: Metadata = constructMetadata({
  title: 'Student Hostels & Rooms in Peshawar | PeshawarRent',
  description:
    'Discover moderated student hostels, single rooms, and shared accommodations near UET Peshawar, University of Peshawar, and KMC.',
  canonical: '/students',
});

export default function StudentsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
