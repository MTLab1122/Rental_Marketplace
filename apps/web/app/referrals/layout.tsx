import type { Metadata } from 'next';
import { constructMetadata } from '../../lib/seo';

export const metadata: Metadata = constructMetadata({
  title: 'Referrals & Community Rewards | PeshawarRent',
  description:
    'Share PeshawarRent across Peshawar student and residential communities and earn eligible platform credits.',
  canonical: '/referrals',
});

export default function ReferralsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
