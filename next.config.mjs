/** @type {import('next').NextConfig} */
const nextConfig = {
  serverExternalPackages: ['pg', 'bcryptjs'],
  images: {
    unoptimized: true
  }
};

export default nextConfig;
