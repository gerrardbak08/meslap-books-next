/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,

  // 외부 패키지를 서버 컴포넌트에서 번들 제외 (파일 시스템 접근용)
  serverExternalPackages: ['fs', 'path'],

  images: {
    unoptimized: true,
  },

  // Vercel 배포: standalone 제거 (Vercel이 자동 최적화)
  // output: 'standalone',

  // 빌드 타임에 articles_classified.json 경로를 환경에 맞게 설정
  env: {
    BUILDER_ROOT: process.env.BUILDER_ROOT || '../3-book-builder',
  },
}

export default nextConfig
