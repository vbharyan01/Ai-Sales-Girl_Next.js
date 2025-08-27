/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    domains: ['localhost', 'lh3.googleusercontent.com'],
  },
  env: {
    CUSTOM_KEY: process.env.CUSTOM_KEY,
  },
  typescript: {
    ignoreBuildErrors: false,
  },
  eslint: {
    ignoreDuringBuilds: false,
  },
  // Development mode: normal Next.js with API routes
  // Production mode: normal Next.js with API routes (removed static export)
  // Note: API routes are required for authentication to work
}

module.exports = nextConfig
