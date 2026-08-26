/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Izinkan host proxy preview (Daytona/Freebuff) mengakses resource dev Next.js
  allowedDevOrigins: ['*.daytonaproxy01.net', '3000-d252e443-70c3-481a-a9bd-32744ca69c62.daytonaproxy01.net'],
  // Kita pastikan Next.js tidak mencoba menjalankan file API secara khusus jika kita akan menggunakan app/api
};

export default nextConfig;
