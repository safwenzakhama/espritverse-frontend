import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  eslint: {
    // Warning: This allows production builds to successfully complete even if
    // your project has ESLint errors.
    ignoreDuringBuilds: true,
  },
  typescript: {
    // Warning: This allows production builds to successfully complete even if
    // your project has type errors.
    ignoreBuildErrors: true,
  },
  async rewrites() {
    const apiBase = process.env.NEXT_PUBLIC_API_BASE || 'https://espritversebackend-production.up.railway.app/api';
    const mediaBase = apiBase.replace('/api', '');
    
    return [
      {
        source: '/media/:path*',
        destination: `${mediaBase}/media/:path*`,
      },
    ];
  },
};

export default nextConfig;
