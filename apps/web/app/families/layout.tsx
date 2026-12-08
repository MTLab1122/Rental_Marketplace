import type { Metadata } from 'next';
import { constructMetadata } from '../../lib/seo';

export const metadata: Metadata = constructMetadata({
  title: 'Family Houses & Portions in Peshawar | PeshawarRent',
  description:
    'Find family-eligible houses, upper and lower portions, and apartments across Hayatabad, University Town, Regi Model Town, and Warsak Road.',
  canonical: '/families',
});

export default function FamiliesLayout({ children }: { children: React.ReactNode }) {
  return children;
}
