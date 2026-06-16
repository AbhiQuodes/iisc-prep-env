/**
 * @file next.config.mjs
 * @description Next.js build configuration wrapped with advanced PWA settings 
 * to handle offline caching and background service worker generation.
 */

import withPWAInit from "@ducanh2912/next-pwa";

const withPWA = withPWAInit({
  dest: "public",
  disable: process.env.NODE_ENV === "development", // Disable PWA caching in dev for easier debugging
  register: true,
  skipWaiting: true,
  cacheOnFrontEndNav: true,
  aggressiveFrontEndNavCaching: true,
  reloadOnOnline: true,
  // Prevent caching API routes to ensure MongoDB sync behaves correctly
  publicExcludes: ['!api/**/*'],
});

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  swcMinify: true,
  images: {
    formats: ['image/avif', 'image/webp'],
  },
  experimental: {
    optimizeCss: true, // Speeds up initial CSS parsing for faster paint
  }
};

export default withPWA(nextConfig);