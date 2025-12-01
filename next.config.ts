const nextConfig = {
  reactStrictMode: true,
  experimental: {
    appDir: true
  },
  headers() {
    return [
      {
        source: "/_next/static/css/(.*)",
        headers: [
          { key: "Cache-Control", value: "public, max-age=0, must-revalidate" }
        ]
      }
    ];
  }
};

export default nextConfig;
