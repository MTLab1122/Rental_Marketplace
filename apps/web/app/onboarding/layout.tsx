import type { Metadata } from 'next';
import { constructMetadata } from '../../lib/seo';

export const metadata: Metadata = constructMetadata({
  title: 'Personalized Rental Discovery Onboarding | PeshawarRent',
  description:
    'Choose your stay category—student, family, working professional, or short stay—to discover tailored rentals in Peshawar.',
  canonical: '/onboarding',
});

export default function OnboardingLayout({ children }: { children: React.ReactNode }) {
  return children;
}
