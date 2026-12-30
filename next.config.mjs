/** @type {import('next').NextConfig} */
const nextConfig = {
    serverExternalPackages: ["pdf-parse", "pdf2json"],
    images: {
        remotePatterns: [
            {
                protocol: 'https',
                hostname: 'randomuser.me'
            },
        ],
    },
    experimental: {
        serverActions: {
            bodySizeLimit: '10mb',
        },
    },
};

export default nextConfig;
