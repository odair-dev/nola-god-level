import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Habilitar standalone output para Docker
  output: 'standalone',
  
  // Otimizações para produção
  experimental: {
    optimizeCss: true,
  },
  
  // Compressão de imagens
  images: {
    domains: [],
    formats: ['image/webp', 'image/avif'],
  },
  
  // Headers de segurança
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'X-Frame-Options',
            value: 'DENY',
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'Referrer-Policy',
            value: 'strict-origin-when-cross-origin',
          },
        ],
      },
    ];
  },
};

export default nextConfig;
