import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // the browser keeps the fonts, so a reload never waits for them. A changed font needs a new file name.
  headers: async () => [
    { source: "/fonts/:file*.woff2", headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }] },
  ],
};

export default nextConfig;
