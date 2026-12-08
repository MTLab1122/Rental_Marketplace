import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  transpilePackages: [
    '@rental-peshawar/ui',
    '@rental-peshawar/shared-types',
    '@rental-peshawar/config',
  ],
  async rewrites() {
    const apiBase = (process.env['NEXT_PUBLIC_API_URL'] || 'http://localhost:4000').replace(
      /\/api\/v1\/?$/,
      '',
    );
    return [
      {
        source: '/api/v1/:path*',
        destination: `${apiBase}/api/v1/:path*`,
      },
    ];
  },
};

export default nextConfig;
