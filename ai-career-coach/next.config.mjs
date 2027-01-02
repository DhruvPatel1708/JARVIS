/** @type {import('next').NextConfig} */
const codespacesName = process.env.CODESPACE_NAME;
const forwardingDomain = process.env.GITHUB_CODESPACES_PORT_FORWARDING_DOMAIN;
const allowedOrigins =
  codespacesName && forwardingDomain
    ? [
        "localhost:3000",
        ...[3000, 3001].map(
          (port) => `${codespacesName}-${port}.${forwardingDomain}`
        ),
      ]
    : ["localhost:3000"];

const nextConfig = {
  experimental: {
    serverActions: {
      allowedOrigins,
    },
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "randomuser.me",
      },
    ],
  },
};

export default nextConfig;
