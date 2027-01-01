export default {
  poweredByHeader: false,
  devIndicators: false,
  serverExternalPackages: ["exceljs"],
  experimental: { cpus: 2, proxyClientMaxBodySize: "55mb" },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "same-origin" },
        ],
      },
    ];
  },
};
